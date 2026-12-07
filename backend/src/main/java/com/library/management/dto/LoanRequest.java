package com.library.management.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

/** Body for issuing a copy. dueDate is optional (defaults to 14 days from today). */
public record LoanRequest(
        @NotNull(message = "Copy is required") Long copyId,
        @NotNull(message = "Member is required") Long memberId,
        @FutureOrPresent(message = "Due date cannot be in the past") LocalDate dueDate) {}
