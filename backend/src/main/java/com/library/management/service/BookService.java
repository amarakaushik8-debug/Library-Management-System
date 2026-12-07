package com.library.management.service;

import com.library.management.exception.BusinessRuleException;
import com.library.management.exception.ResourceNotFoundException;
import com.library.management.model.Book;
import com.library.management.repository.BookCopyRepository;
import com.library.management.repository.BookRepository;
import com.library.management.repository.ReservationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class BookService {

    private final BookRepository bookRepository;
    private final BookCopyRepository copyRepository;
    private final ReservationRepository reservationRepository;

    public BookService(BookRepository bookRepository, BookCopyRepository copyRepository,
                       ReservationRepository reservationRepository) {
        this.bookRepository = bookRepository;
        this.copyRepository = copyRepository;
        this.reservationRepository = reservationRepository;
    }

    @Transactional(readOnly = true)
    public List<Book> findAll(String search) {
        return (search == null || search.isBlank())
                ? bookRepository.findAllByOrderByTitleAsc()
                : bookRepository.search(search.trim());
    }

    @Transactional(readOnly = true)
    public Book findById(Long id) {
        return bookRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Book", id));
    }

    public Book create(Book book) {
        if (bookRepository.existsByIsbn(book.getIsbn())) {
            throw new BusinessRuleException("A book with ISBN " + book.getIsbn() + " already exists");
        }
        book.setBookId(null);
        return bookRepository.save(book);
    }

    public Book update(Long id, Book data) {
        Book book = findById(id);
        if (bookRepository.existsByIsbnAndBookIdNot(data.getIsbn(), id)) {
            throw new BusinessRuleException("A book with ISBN " + data.getIsbn() + " already exists");
        }
        book.setIsbn(data.getIsbn());
        book.setTitle(data.getTitle());
        book.setAuthorName(data.getAuthorName());
        book.setPublisher(data.getPublisher());
        book.setCategory(data.getCategory());
        book.setPublicationYear(data.getPublicationYear());
        return book;
    }

    /** A title can be deleted only if it has no copies and no reservations. */
    public void delete(Long id) {
        Book book = findById(id);
        if (copyRepository.existsByBook_BookId(id)) {
            throw new BusinessRuleException("Cannot delete a book that has copies. Delete its copies first.");
        }
        if (reservationRepository.existsByBook_BookId(id)) {
            throw new BusinessRuleException("Cannot delete a book that has reservation history.");
        }
        bookRepository.delete(book);
    }
}
