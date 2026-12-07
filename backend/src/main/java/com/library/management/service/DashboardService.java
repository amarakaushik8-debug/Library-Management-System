package com.library.management.service;

import com.library.management.dto.DashboardStats;
import com.library.management.model.CopyStatus;
import com.library.management.model.LoanStatus;
import com.library.management.model.MemberStatus;
import com.library.management.model.ReservationStatus;
import com.library.management.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Computes live dashboard counts directly from the database. */
@Service
@Transactional
public class DashboardService {

    private final BookRepository bookRepository;
    private final BookCopyRepository copyRepository;
    private final MemberRepository memberRepository;
    private final LoanRepository loanRepository;
    private final ReservationRepository reservationRepository;
    private final LoanService loanService;
    private final ReservationService reservationService;

    public DashboardService(BookRepository bookRepository, BookCopyRepository copyRepository,
                            MemberRepository memberRepository, LoanRepository loanRepository,
                            ReservationRepository reservationRepository, LoanService loanService,
                            ReservationService reservationService) {
        this.bookRepository = bookRepository;
        this.copyRepository = copyRepository;
        this.memberRepository = memberRepository;
        this.loanRepository = loanRepository;
        this.reservationRepository = reservationRepository;
        this.loanService = loanService;
        this.reservationService = reservationService;
    }

    public DashboardStats getStats() {
        loanService.refreshOverdue();
        reservationService.refreshExpired();
        long active = loanRepository.countByLoanStatus(LoanStatus.ACTIVE);
        long overdue = loanRepository.countByLoanStatus(LoanStatus.OVERDUE);
        return new DashboardStats(
                bookRepository.count(),
                copyRepository.count(),
                copyRepository.countByCopyStatus(CopyStatus.AVAILABLE),
                copyRepository.countByCopyStatus(CopyStatus.ISSUED),
                copyRepository.countByCopyStatus(CopyStatus.MAINTENANCE),
                memberRepository.count(),
                memberRepository.countByMemberStatus(MemberStatus.ACTIVE),
                active + overdue,
                overdue,
                reservationRepository.countByReservationStatus(ReservationStatus.ACTIVE));
    }
}
