package com.library.management.service;

import com.library.management.dto.LoanRequest;
import com.library.management.dto.LoanUpdateRequest;
import com.library.management.dto.ReturnRequest;
import com.library.management.exception.BusinessRuleException;
import com.library.management.exception.ResourceNotFoundException;
import com.library.management.model.*;
import com.library.management.repository.BookCopyRepository;
import com.library.management.repository.LoanRepository;
import com.library.management.repository.MemberRepository;
import com.library.management.repository.ReservationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

/** Issue, return, renew and overdue tracking. */
@Service
@Transactional
public class LoanService {

    public static final int DEFAULT_LOAN_DAYS = 14;
    private static final DateTimeFormatter LOAN_NO = DateTimeFormatter.ofPattern("yyyyMMddHHmmssSSS");

    private final LoanRepository loanRepository;
    private final BookCopyRepository copyRepository;
    private final MemberRepository memberRepository;
    private final ReservationRepository reservationRepository;

    public LoanService(LoanRepository loanRepository, BookCopyRepository copyRepository,
                       MemberRepository memberRepository, ReservationRepository reservationRepository) {
        this.loanRepository = loanRepository;
        this.copyRepository = copyRepository;
        this.memberRepository = memberRepository;
        this.reservationRepository = reservationRepository;
    }

    /** Marks ACTIVE loans past their due date as OVERDUE. Called before loan/dashboard reads. */
    public int refreshOverdue() {
        return loanRepository.markOverdue(LocalDate.now());
    }

    public List<Loan> findAll(LoanStatus status, Long memberId, Long copyId) {
        refreshOverdue();
        return loanRepository.search(status, memberId, copyId);
    }

    public List<Loan> findOpen() {
        refreshOverdue();
        return loanRepository.findOpenLoans();
    }

    public List<Loan> findOverdue() {
        refreshOverdue();
        return loanRepository.findByLoanStatusOrderByDueDateAsc(LoanStatus.OVERDUE);
    }

    @Transactional(readOnly = true)
    public Loan findById(Long id) {
        return loanRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Loan", id));
    }

    /** Issue an AVAILABLE copy to an ACTIVE member. */
    public Loan issue(LoanRequest req) {
        Member member = memberRepository.findById(req.memberId())
                .orElseThrow(() -> new ResourceNotFoundException("Member", req.memberId()));
        BookCopy copy = copyRepository.findById(req.copyId())
                .orElseThrow(() -> new ResourceNotFoundException("Book copy", req.copyId()));

        if (member.getMemberStatus() != MemberStatus.ACTIVE) {
            throw new BusinessRuleException("Member " + member.getMembershipNumber()
                    + " is " + member.getMemberStatus() + ". Only ACTIVE members can borrow books.");
        }
        if (copy.getCopyStatus() != CopyStatus.AVAILABLE) {
            throw new BusinessRuleException("Copy " + copy.getAccessionNumber()
                    + " is not available (current status: " + copy.getCopyStatus() + ")");
        }
        if (loanRepository.existsByCopy_CopyIdAndLoanStatusNot(copy.getCopyId(), LoanStatus.RETURNED)) {
            throw new BusinessRuleException("Copy " + copy.getAccessionNumber() + " already has an active loan");
        }

        LocalDate today = LocalDate.now();
        Loan loan = new Loan();
        loan.setLoanNumber("LN-" + LocalDateTime.now().format(LOAN_NO));
        loan.setCopy(copy);
        loan.setMember(member);
        loan.setIssueDate(today);
        loan.setDueDate(req.dueDate() != null ? req.dueDate() : today.plusDays(DEFAULT_LOAN_DAYS));
        loan.setLoanStatus(LoanStatus.ACTIVE);
        copy.setCopyStatus(CopyStatus.ISSUED);

        // If this member had reserved the title, the reservation is now fulfilled.
        reservationRepository.findFirstByMember_MemberIdAndBook_BookIdAndReservationStatus(
                        member.getMemberId(), copy.getBook().getBookId(), ReservationStatus.ACTIVE)
                .ifPresent(r -> r.setReservationStatus(ReservationStatus.FULFILLED));

        return loanRepository.save(loan);
    }

    /** Return a copy. Damaged copies go to MAINTENANCE, others become AVAILABLE again. */
    public Loan returnLoan(Long id, ReturnRequest req) {
        Loan loan = findById(id);
        if (loan.getLoanStatus() == LoanStatus.RETURNED) {
            throw new BusinessRuleException("Loan " + loan.getLoanNumber() + " has already been returned");
        }
        loan.setReturnDate(LocalDate.now());
        loan.setLoanStatus(LoanStatus.RETURNED);

        BookCopy copy = loan.getCopy();
        boolean damaged = req != null && req.damaged();
        copy.setCopyStatus(damaged ? CopyStatus.MAINTENANCE : CopyStatus.AVAILABLE);
        if (req != null && req.conditionNotes() != null && !req.conditionNotes().isBlank()) {
            copy.setConditionNotes(req.conditionNotes().trim());
        }
        return loan;
    }

    /** Change the due date of an open loan (renewal). Status is recalculated. */
    public Loan update(Long id, LoanUpdateRequest req) {
        Loan loan = findById(id);
        if (loan.getLoanStatus() == LoanStatus.RETURNED) {
            throw new BusinessRuleException("A returned loan cannot be modified");
        }
        if (req.dueDate().isBefore(loan.getIssueDate())) {
            throw new BusinessRuleException("Due date cannot be before the issue date (" + loan.getIssueDate() + ")");
        }
        loan.setDueDate(req.dueDate());
        loan.setLoanStatus(req.dueDate().isBefore(LocalDate.now()) ? LoanStatus.OVERDUE : LoanStatus.ACTIVE);
        return loan;
    }

    /** Only returned loans can be deleted; open loans must be returned first. */
    public void delete(Long id) {
        Loan loan = findById(id);
        if (loan.getLoanStatus() != LoanStatus.RETURNED) {
            throw new BusinessRuleException("Cannot delete an open loan. Return the book first.");
        }
        loanRepository.delete(loan);
    }
}
