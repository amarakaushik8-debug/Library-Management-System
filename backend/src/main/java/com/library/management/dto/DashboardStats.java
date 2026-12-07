package com.library.management.dto;

/** Live counts shown on the dashboard. */
public record DashboardStats(
        long totalBooks,
        long totalCopies,
        long availableCopies,
        long issuedCopies,
        long maintenanceCopies,
        long totalMembers,
        long activeMembers,
        long openLoans,
        long overdueLoans,
        long activeReservations) {}
