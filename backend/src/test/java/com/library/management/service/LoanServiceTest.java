package com.library.management.service;

import com.library.management.dto.LoanRequest;
import com.library.management.dto.ReturnRequest;
import com.library.management.exception.BusinessRuleException;
import com.library.management.model.*;
import com.library.management.repository.BookCopyRepository;
import com.library.management.repository.LoanRepository;
import com.library.management.repository.MemberRepository;
import com.library.management.repository.ReservationRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/** Unit tests for the lending rules (no database needed). */
@ExtendWith(MockitoExtension.class)
class LoanServiceTest {

    @Mock LoanRepository loanRepository;
    @Mock BookCopyRepository copyRepository;
    @Mock MemberRepository memberRepository;
    @Mock ReservationRepository reservationRepository;
    @InjectMocks LoanService loanService;

    Member member;
    BookCopy copy;

    @BeforeEach
    void setUp() {
        Book book = new Book();
        book.setBookId(1L);
        member = new Member();
        member.setMemberId(1L);
        member.setMembershipNumber("MEM-1");
        member.setMemberStatus(MemberStatus.ACTIVE);
        copy = new BookCopy();
        copy.setCopyId(1L);
        copy.setAccessionNumber("ACC-1");
        copy.setBook(book);
        copy.setCopyStatus(CopyStatus.AVAILABLE);
    }

    private void stubLookups() {
        when(memberRepository.findById(1L)).thenReturn(Optional.of(member));
        when(copyRepository.findById(1L)).thenReturn(Optional.of(copy));
    }

    @Test
    void issueAvailableCopyToActiveMember() {
        stubLookups();
        when(loanRepository.save(any(Loan.class))).thenAnswer(inv -> inv.getArgument(0));

        Loan loan = loanService.issue(new LoanRequest(1L, 1L, null));

        assertEquals(CopyStatus.ISSUED, copy.getCopyStatus());
        assertEquals(LoanStatus.ACTIVE, loan.getLoanStatus());
        assertEquals(LocalDate.now().plusDays(14), loan.getDueDate());
    }

    @Test
    void rejectIssueToInactiveMember() {
        member.setMemberStatus(MemberStatus.SUSPENDED);
        stubLookups();
        assertThrows(BusinessRuleException.class, () -> loanService.issue(new LoanRequest(1L, 1L, null)));
        verify(loanRepository, never()).save(any());
    }

    @Test
    void rejectIssueOfAlreadyIssuedCopy() {
        copy.setCopyStatus(CopyStatus.ISSUED);
        stubLookups();
        assertThrows(BusinessRuleException.class, () -> loanService.issue(new LoanRequest(1L, 1L, null)));
    }

    @Test
    void returnDamagedCopyGoesToMaintenance() {
        copy.setCopyStatus(CopyStatus.ISSUED);
        Loan loan = new Loan();
        loan.setCopy(copy);
        loan.setLoanStatus(LoanStatus.ACTIVE);
        when(loanRepository.findById(5L)).thenReturn(Optional.of(loan));

        loanService.returnLoan(5L, new ReturnRequest(true, "Torn pages"));

        assertEquals(LoanStatus.RETURNED, loan.getLoanStatus());
        assertEquals(CopyStatus.MAINTENANCE, copy.getCopyStatus());
        assertEquals("Torn pages", copy.getConditionNotes());
    }

    @Test
    void rejectReturningTwice() {
        Loan loan = new Loan();
        loan.setCopy(copy);
        loan.setLoanStatus(LoanStatus.RETURNED);
        when(loanRepository.findById(5L)).thenReturn(Optional.of(loan));
        assertThrows(BusinessRuleException.class, () -> loanService.returnLoan(5L, new ReturnRequest(false, null)));
    }
}
