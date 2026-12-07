import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LOAN_STATUSES, Loan, LoanStatus } from '../../../core/models/library.models';
import { ConfirmService } from '../../../core/services/confirm.service';
import { LoanService } from '../../../core/services/loan.service';
import { ToastService } from '../../../core/services/toast.service';
import { Column, DataTableComponent } from '../../../shared/components/data-table/data-table.component';
import { today } from '../../../shared/validators/library.validators';

type LoanRow = Loan & { daysOverdue?: number };

/** All loans (/loans) or only overdue loans (/overdue, route data overdue=true). */
@Component({
  selector: 'app-loan-list',
  imports: [FormsModule, RouterLink, DataTableComponent],
  templateUrl: './loan-list.component.html',
})
export class LoanListComponent implements OnInit {
  private loanService = inject(LoanService);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);

  overdue = input(false); // from route data
  loans = signal<LoanRow[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  status: LoanStatus | '' = '';
  statuses = LOAN_STATUSES;

  allColumns: Column[] = [
    { key: 'loanNumber', label: 'Loan' },
    { key: 'member.fullName', label: 'Member' },
    { key: 'copy.book.title', label: 'Book' },
    { key: 'copy.accessionNumber', label: 'Copy' },
    { key: 'issueDate', label: 'Issued', type: 'date' },
    { key: 'dueDate', label: 'Due', type: 'date' },
    { key: 'returnDate', label: 'Returned', type: 'date' },
    { key: 'loanStatus', label: 'Status', type: 'status' },
  ];
  overdueColumns: Column[] = [
    { key: 'loanNumber', label: 'Loan' },
    { key: 'member.fullName', label: 'Member' },
    { key: 'member.phone', label: 'Phone' },
    { key: 'copy.book.title', label: 'Book' },
    { key: 'copy.accessionNumber', label: 'Copy' },
    { key: 'dueDate', label: 'Due', type: 'date' },
    { key: 'daysOverdue', label: 'Days Overdue' },
  ];

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.error.set(null);
    const req = this.overdue() ? this.loanService.getOverdue() : this.loanService.getAll({ status: this.status });
    req.subscribe({
      next: loans => {
        const t = Date.parse(today());
        this.loans.set(loans.map(l => ({ ...l, daysOverdue: Math.round((t - Date.parse(l.dueDate)) / 86400000) })));
        this.loading.set(false);
      },
      error: e => { this.error.set(e.message); this.loading.set(false); },
    });
  }

  async remove(loan: Loan) {
    const ok = await this.confirm.confirm({
      title: 'Delete loan record', danger: true, confirmText: 'Delete',
      message: `Delete returned loan ${loan.loanNumber}? This removes it from the member's history.`,
    });
    if (!ok) return;
    this.loanService.delete(loan.loanId).subscribe({
      next: () => { this.toast.success('Loan record deleted'); this.load(); },
      error: e => this.toast.error(e.message),
    });
  }
}
