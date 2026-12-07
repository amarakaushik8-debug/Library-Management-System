import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { DashboardStats, Loan, Reservation } from '../../core/models/library.models';
import { DashboardService } from '../../core/services/dashboard.service';
import { LoanService } from '../../core/services/loan.service';
import { ReservationService } from '../../core/services/reservation.service';
import { Column, DataTableComponent } from '../../shared/components/data-table/data-table.component';

/** Live statistics plus overdue loans and active reservations, all loaded from the backend. */
@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, DataTableComponent],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private loanService = inject(LoanService);
  private reservationService = inject(ReservationService);

  stats = signal<DashboardStats | null>(null);
  overdue = signal<Loan[]>([]);
  reservations = signal<Reservation[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  overdueColumns: Column[] = [
    { key: 'loanNumber', label: 'Loan' },
    { key: 'member.fullName', label: 'Member' },
    { key: 'copy.book.title', label: 'Book' },
    { key: 'dueDate', label: 'Due', type: 'date' },
  ];
  reservationColumns: Column[] = [
    { key: 'book.title', label: 'Book' },
    { key: 'member.fullName', label: 'Member' },
    { key: 'expiryDate', label: 'Expires', type: 'date' },
  ];

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({
      stats: this.dashboardService.getStats(),
      overdue: this.loanService.getOverdue(),
      reservations: this.reservationService.getAll({ status: 'ACTIVE' }),
    }).subscribe({
      next: r => {
        this.stats.set(r.stats);
        this.overdue.set(r.overdue.slice(0, 5));
        this.reservations.set(r.reservations.slice(0, 5));
        this.loading.set(false);
      },
      error: e => { this.error.set(e.message); this.loading.set(false); },
    });
  }
}
