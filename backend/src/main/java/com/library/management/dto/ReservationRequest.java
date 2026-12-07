package com.library.management.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

/** Body for creating a reservation. expiryDate is optional (defaults to 7 days from today). */
public record ReservationRequest(
        @NotNull(message = "Book is required") Long bookId,
        @NotNull(message = "Member is required") Long memberId,
        @FutureOrPresent(message = "Expiry date cannot be in the past") LocalDate expiryDate) {}
