package com.library.management.repository;

import com.library.management.model.Reservation;
import com.library.management.model.ReservationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    /** Optional filters by status, member and book; newest first. */
    @Query("""
            SELECT r FROM Reservation r
            WHERE (:status IS NULL OR r.reservationStatus = :status)
              AND (:memberId IS NULL OR r.member.memberId = :memberId)
              AND (:bookId IS NULL OR r.book.bookId = :bookId)
            ORDER BY r.reservationDate DESC, r.reservationId DESC""")
    List<Reservation> search(@Param("status") ReservationStatus status,
                             @Param("memberId") Long memberId,
                             @Param("bookId") Long bookId);

    long countByReservationStatus(ReservationStatus status);

    boolean existsByMember_MemberIdAndBook_BookIdAndReservationStatus(Long memberId, Long bookId, ReservationStatus status);

    boolean existsByMember_MemberIdAndBook_BookIdAndReservationStatusAndReservationIdNot(
            Long memberId, Long bookId, ReservationStatus status, Long reservationId);

    Optional<Reservation> findFirstByMember_MemberIdAndBook_BookIdAndReservationStatus(
            Long memberId, Long bookId, ReservationStatus status);

    boolean existsByBook_BookId(Long bookId);

    boolean existsByMember_MemberId(Long memberId);

    /** Marks ACTIVE reservations past their expiry date as EXPIRED. */
    @Modifying
    @Query("""
            UPDATE Reservation r SET r.reservationStatus = com.library.management.model.ReservationStatus.EXPIRED
            WHERE r.reservationStatus = com.library.management.model.ReservationStatus.ACTIVE AND r.expiryDate < :today""")
    int expireOld(@Param("today") LocalDate today);
}
