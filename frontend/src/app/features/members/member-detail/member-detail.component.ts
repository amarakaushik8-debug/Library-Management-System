import { Component, OnInit, inject, input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Loan, Member, MemberStatus, Reservation } from '../../../core/models/library.models';
import { ConfirmService } from '../../../core/services/confirm.service';
import { LoanService } from '../../../core/services/loan.service';
import { MemberService } from '../../../core/services/member.service';
import { ReservationService } from '../../../core/services/reservation.service';
import { ToastService } from '../../../core/services/toast.service';
import { Column, DataTableComponent } from '../../../shared/components/data-table/data-table.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';

/** Member profile with status management, loan history and reservation history. */
@Component({
  selector: 'app-member-detail',
  imports: [RouterLink, DatePipe, DataTableComponent, StatusBadgeComponent],
  templateUrl: './member-detail.component.html',
})
export class MemberDetailComponent implements OnInit {
  private memberService = inject(MemberService);
  private loanService = inject(LoanService);
  private reservationService = inject(ReservationService);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);

  id = input.required<string>();
  member = signal<Member | null>(null);
  loans = signal<Loan[]>([]);
  reservations = signal<Reservation[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  loanColumns: Column[] = [
    { key: 'loanNumber', label: 'Loan' },
    { key: 'copy.book.title', label: 'Book' },
    { key: 'copy.accessionNumber', label: 'Copy' },
    { key: 'issueDate', label: 'Issued', type: 'date' },
    { key: 'dueDate', label: 'Due', type: 'date' },
    { key: 'returnDate', label: 'Returned', type: 'date' },
    { key: 'loanStatus', label: 'Status', type: 'status' },
  ];
  reservationColumns: Column[] = [
    { key: 'book.title', label: 'Book' },
    { key: 'reservationDate', label: 'Reserved', type: 'date' },
    { key: 'expiryDate', label: 'Expires', type: 'date' },
    { key: 'reservationStatus', label: 'Status', type: 'status' },
  ];

  ngOnInit() { this.load(); }

  load() {
    const id = +this.id();
    forkJoin({
      member: this.memberService.getById(id),
      loans: this.loanService.getAll({ memberId: id }),
      reservations: this.reservationService.getAll({ memberId: id }),
    }).subscribe({
      next: r => {
        this.member.set(r.member);
        this.loans.set(r.loans);
        this.reservations.set(r.reservations);
        this.loading.set(false);
      },
      error: e => { this.error.set(e.message); this.loading.set(false); },
    });
  }

  async setStatus(status: MemberStatus) {
    const m = this.member()!;
    const ok = await this.confirm.confirm({
      title: 'Change member status', confirmText: `Set ${status}`, danger: status !== 'ACTIVE',
      message: `Change ${m.fullName}'s status from ${m.memberStatus} to ${status}?`,
    });
    if (!ok) return;
    this.memberService.changeStatus(m.memberId!, status).subscribe({
      next: updated => { this.member.set(updated); this.toast.success(`Status changed to ${status}`); },
      error: e => this.toast.error(e.message),
    });
  }
}
