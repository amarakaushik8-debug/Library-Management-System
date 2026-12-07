package com.library.management.dto;

import com.library.management.model.CopyStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Body for creating/updating a book copy. copyStatus is optional on create (defaults to AVAILABLE). */
public record BookCopyRequest(
        @NotNull(message = "Book is required") Long bookId,
        @NotBlank(message = "Accession number is required")
        @Size(max = 30, message = "Accession number must be at most 30 characters") String accessionNumber,
        @Size(max = 50, message = "Shelf location must be at most 50 characters") String shelfLocation,
        CopyStatus copyStatus,
        @Size(max = 500, message = "Condition notes must be at most 500 characters") String conditionNotes) {}
