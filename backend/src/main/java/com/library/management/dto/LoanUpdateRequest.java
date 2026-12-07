package com.library.management.dto;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

/** Body for updating an open loan (renew / change due date). */
public record LoanUpdateRequest(@NotNull(message = "Due date is required") LocalDate dueDate) {}
