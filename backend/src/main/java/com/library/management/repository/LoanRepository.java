package com.library.management.repository;

import com.library.management.model.Loan;
import com.library.management.model.LoanStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface LoanRepository extends JpaRepository<Loan, Long> {

    /** Optional filters by status, member and copy; newest first. */
    @Query("""
            SELECT l FROM Loan l
            WHERE (:status IS NULL OR l.loanStatus = :status)
              AND (:memberId IS NULL OR l.member.memberId = :memberId)
              AND (:copyId IS NULL OR l.copy.copyId = :copyId)
            ORDER BY l.issueDate DESC, l.loanId DESC""")
    List<Loan> search(@Param("status") LoanStatus status,
                      @Param("memberId") Long memberId,
                      @Param("copyId") Long copyId);

    /** Loans that are not yet returned (ACTIVE or OVERDUE). */
    @Query("SELECT l FROM Loan l WHERE l.loanStatus <> com.library.management.model.LoanStatus.RETURNED ORDER BY l.dueDate")
    List<Loan> findOpenLoans();

    List<Loan> findByLoanStatusOrderByDueDateAsc(LoanStatus status);

    long countByLoanStatus(LoanStatus status);

    boolean existsByCopy_CopyIdAndLoanStatusNot(Long copyId, LoanStatus status);

    boolean existsByCopy_CopyId(Long copyId);

    boolean existsByMember_MemberId(Long memberId);

    boolean existsByMember_MemberIdAndLoanStatusNot(Long memberId, LoanStatus status);

    /** Marks every ACTIVE loan whose due date has passed as OVERDUE. Returns rows updated. */
    @Modifying
    @Query("""
            UPDATE Loan l SET l.loanStatus = com.library.management.model.LoanStatus.OVERDUE
            WHERE l.loanStatus = com.library.management.model.LoanStatus.ACTIVE AND l.dueDate < :today""")
    int markOverdue(@Param("today") LocalDate today);
}
