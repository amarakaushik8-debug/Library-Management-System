package com.library.management.dto;

import jakarta.validation.constraints.Size;

/** Body for returning a copy. damaged=true sends the copy to MAINTENANCE. */
public record ReturnRequest(
        boolean damaged,
        @Size(max = 500, message = "Condition notes must be at most 500 characters") String conditionNotes) {}
