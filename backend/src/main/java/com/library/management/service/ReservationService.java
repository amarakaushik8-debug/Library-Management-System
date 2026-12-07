package com.library.management.service;

import com.library.management.dto.ReservationRequest;
import com.library.management.dto.ReservationUpdateRequest;
import com.library.management.exception.BusinessRuleException;
import com.library.management.exception.ResourceNotFoundException;
import com.library.management.model.*;
import com.library.management.repository.ReservationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class ReservationService {

    public static final int DEFAULT_HOLD_DAYS = 7;

    private final ReservationRepository reservationRepository;
    private final BookService bookService;
    private final MemberService memberService;

    public ReservationService(ReservationRepository reservationRepository, BookService bookService,
                              MemberService memberService) {
        this.reservationRepository = reservationRepository;
        this.bookService = bookService;
        this.memberService = memberService;
    }

    /** Marks ACTIVE reservations past their expiry date as EXPIRED. */
    public int refreshExpired() {
        return reservationRepository.expireOld(LocalDate.now());
    }

    public List<Reservation> findAll(ReservationStatus status, Long memberId, Long bookId) {
        refreshExpired();
        return reservationRepository.search(status, memberId, bookId);
    }

    @Transactional(readOnly = true)
    public Reservation findById(Long id) {
        return reservationRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Reservation", id));
    }

    public Reservation create(ReservationRequest req) {
        refreshExpired();
        Member member = memberService.findById(req.memberId());
        Book book = bookService.findById(req.bookId());
        if (member.getMemberStatus() != MemberStatus.ACTIVE) {
            throw new BusinessRuleException("Only ACTIVE members can reserve books (member is "
                    + member.getMemberStatus() + ")");
        }
        if (reservationRepository.existsByMember_MemberIdAndBook_BookIdAndReservationStatus(
                member.getMemberId(), book.getBookId(), ReservationStatus.ACTIVE)) {
            throw new BusinessRuleException(member.getFullName() + " already has an active reservation for \""
                    + book.getTitle() + "\"");
        }
        LocalDate today = LocalDate.now();
        Reservation r = new Reservation();
        r.setMember(member);
        r.setBook(book);
        r.setReservationDate(today);
        r.setExpiryDate(req.expiryDate() != null ? req.expiryDate() : today.plusDays(DEFAULT_HOLD_DAYS));
        r.setReservationStatus(ReservationStatus.ACTIVE);
        return reservationRepository.save(r);
    }

    /** Update expiry date and/or status (e.g. cancel). Re-activating checks for duplicates. */
    public Reservation update(Long id, ReservationUpdateRequest req) {
        Reservation r = findById(id);
        if (req.expiryDate().isBefore(r.getReservationDate())) {
            throw new BusinessRuleException("Expiry date cannot be before the reservation date (" + r.getReservationDate() + ")");
        }
        if (req.reservationStatus() == ReservationStatus.ACTIVE
                && reservationRepository.existsByMember_MemberIdAndBook_BookIdAndReservationStatusAndReservationIdNot(
                r.getMember().getMemberId(), r.getBook().getBookId(), ReservationStatus.ACTIVE, id)) {
            throw new BusinessRuleException("Member already has another active reservation for this book");
        }
        r.setExpiryDate(req.expiryDate());
        r.setReservationStatus(req.reservationStatus());
        return r;
    }

    public void delete(Long id) {
        reservationRepository.delete(findById(id));
    }
}
