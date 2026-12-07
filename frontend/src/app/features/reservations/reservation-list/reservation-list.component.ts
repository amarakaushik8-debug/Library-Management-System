import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { RESERVATION_STATUSES, Reservation, ReservationStatus } from '../../../core/models/library.models';
import { ConfirmService } from '../../../core/services/confirm.service';
import { ReservationService } from '../../../core/services/reservation.service';
import { ToastService } from '../../../core/services/toast.service';
import { Column, DataTableComponent } from '../../../shared/components/data-table/data-table.component';

@Component({
  selector: 'app-reservation-list',
  imports: [FormsModule, RouterLink, DataTableComponent],
  templateUrl: './reservation-list.component.html',
})
export class ReservationListComponent implements OnInit {
  private reservationService = inject(ReservationService);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);

  reservations = signal<Reservation[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  status: ReservationStatus | '' = '';
  statuses = RESERVATION_STATUSES;

  columns: Column[] = [
    { key: 'book.title', label: 'Book' },
    { key: 'member.fullName', label: 'Member' },
    { key: 'member.membershipNumber', label: 'Membership No.' },
    { key: 'reservationDate', label: 'Reserved', type: 'date' },
    { key: 'expiryDate', label: 'Expires', type: 'date' },
    { key: 'reservationStatus', label: 'Status', type: 'status' },
  ];

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.error.set(null);
    this.reservationService.getAll({ status: this.status }).subscribe({
      next: r => { this.reservations.set(r); this.loading.set(false); },
      error: e => { this.error.set(e.message); this.loading.set(false); },
    });
  }

  async cancel(r: Reservation) {
    const ok = await this.confirm.confirm({
      title: 'Cancel reservation', danger: true, confirmText: 'Cancel reservation',
      message: `Cancel ${r.member.fullName}'s reservation for "${r.book.title}"?`,
    });
    if (!ok) return;
    this.reservationService.update(r.reservationId, { expiryDate: r.expiryDate, reservationStatus: 'CANCELLED' }).subscribe({
      next: () => { this.toast.success('Reservation cancelled'); this.load(); },
      error: e => this.toast.error(e.message),
    });
  }

  async remove(r: Reservation) {
    const ok = await this.confirm.confirm({
      title: 'Delete reservation', danger: true, confirmText: 'Delete',
      message: `Permanently delete this reservation record for "${r.book.title}"?`,
    });
    if (!ok) return;
    this.reservationService.delete(r.reservationId).subscribe({
      next: () => { this.toast.success('Reservation deleted'); this.load(); },
      error: e => this.toast.error(e.message),
    });
  }
}
