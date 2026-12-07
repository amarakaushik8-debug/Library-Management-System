package com.library.management.service;

import com.library.management.dto.BookCopyRequest;
import com.library.management.exception.BusinessRuleException;
import com.library.management.exception.ResourceNotFoundException;
import com.library.management.model.BookCopy;
import com.library.management.model.CopyStatus;
import com.library.management.repository.BookCopyRepository;
import com.library.management.repository.LoanRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class BookCopyService {

    private final BookCopyRepository copyRepository;
    private final LoanRepository loanRepository;
    private final BookService bookService;

    public BookCopyService(BookCopyRepository copyRepository, LoanRepository loanRepository, BookService bookService) {
        this.copyRepository = copyRepository;
        this.loanRepository = loanRepository;
        this.bookService = bookService;
    }

    @Transactional(readOnly = true)
    public List<BookCopy> findAll(Long bookId, CopyStatus status) {
        return copyRepository.search(bookId, status);
    }

    @Transactional(readOnly = true)
    public BookCopy findById(Long id) {
        return copyRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Book copy", id));
    }

    public BookCopy create(BookCopyRequest req) {
        if (copyRepository.existsByAccessionNumber(req.accessionNumber())) {
            throw new BusinessRuleException("Accession number " + req.accessionNumber() + " already exists");
        }
        CopyStatus status = req.copyStatus() == null ? CopyStatus.AVAILABLE : req.copyStatus();
        if (status == CopyStatus.ISSUED) {
            throw new BusinessRuleException("A copy becomes ISSUED only through the Issue Book process");
        }
        BookCopy copy = new BookCopy();
        copy.setBook(bookService.findById(req.bookId()));
        copy.setAccessionNumber(req.accessionNumber());
        copy.setShelfLocation(req.shelfLocation());
        copy.setCopyStatus(status);
        copy.setConditionNotes(req.conditionNotes());
        return copyRepository.save(copy);
    }

    public BookCopy update(Long id, BookCopyRequest req) {
        BookCopy copy = findById(id);
        if (copyRepository.existsByAccessionNumberAndCopyIdNot(req.accessionNumber(), id)) {
            throw new BusinessRuleException("Accession number " + req.accessionNumber() + " already exists");
        }
        CopyStatus newStatus = req.copyStatus() == null ? copy.getCopyStatus() : req.copyStatus();
        // ISSUED is controlled only by the issue/return workflow
        if (copy.getCopyStatus() == CopyStatus.ISSUED && newStatus != CopyStatus.ISSUED) {
            throw new BusinessRuleException("This copy is on loan. Use Return Book to change its status.");
        }
        if (copy.getCopyStatus() != CopyStatus.ISSUED && newStatus == CopyStatus.ISSUED) {
            throw new BusinessRuleException("A copy becomes ISSUED only through the Issue Book process");
        }
        if (copy.getCopyStatus() == CopyStatus.ISSUED && !copy.getBook().getBookId().equals(req.bookId())) {
            throw new BusinessRuleException("Cannot move a copy that is on loan to another book");
        }
        copy.setBook(bookService.findById(req.bookId()));
        copy.setAccessionNumber(req.accessionNumber());
        copy.setShelfLocation(req.shelfLocation());
        copy.setCopyStatus(newStatus);
        copy.setConditionNotes(req.conditionNotes());
        return copy;
    }

    /** Copies with loan history are kept for records; mark them LOST instead. */
    public void delete(Long id) {
        BookCopy copy = findById(id);
        if (loanRepository.existsByCopy_CopyId(id)) {
            throw new BusinessRuleException("This copy has loan history and cannot be deleted. Set status to LOST instead.");
        }
        copyRepository.delete(copy);
    }
}
