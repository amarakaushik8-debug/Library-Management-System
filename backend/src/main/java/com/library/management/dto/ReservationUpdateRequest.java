package com.library.management.dto;

import com.library.management.model.ReservationStatus;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

/** Body for updating a reservation's expiry date and/or status (e.g. CANCELLED). */
public record ReservationUpdateRequest(
        @NotNull(message = "Expiry date is required") LocalDate expiryDate,
        @NotNull(message = "Status is required") ReservationStatus reservationStatus) {}
