import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Loan } from '../../../core/models/library.models';
import { ConfirmService } from '../../../core/services/confirm.service';
import { LoanService } from '../../../core/services/loan.service';
import { ToastService } from '../../../core/services/toast.service';
import { Column, DataTableComponent } from '../../../shared/components/data-table/data-table.component';
import { addDays } from '../../../shared/validators/library.validators';

/** Lists open loans; return a copy (optionally as damaged) or renew it. */
@Component({
  selector: 'app-return-book',
  imports: [FormsModule, RouterLink, DataTableComponent],
  templateUrl: './return-book.component.html',
})
export class ReturnBookComponent implements OnInit {
  private loanService = inject(LoanService);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);

  loans = signal<Loan[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  search = signal('');
  returning = signal<Loan | null>(null);
  saving = signal(false);
  damaged = false;
  notes = '';

  filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    if (!q) return this.loans();
    return this.loans().filter(l =>
      [l.loanNumber, l.member.fullName, l.member.membershipNumber, l.copy.accessionNumber, l.copy.book.title]
        .some(v => v.toLowerCase().includes(q)));
  });

  columns: Column[] = [
    { key: 'loanNumber', label: 'Loan' },
    { key: 'member.fullName', label: 'Member' },
    { key: 'copy.book.title', label: 'Book' },
    { key: 'copy.accessionNumber', label: 'Copy' },
    { key: 'issueDate', label: 'Issued', type: 'date' },
    { key: 'dueDate', label: 'Due', type: 'date' },
    { key: 'loanStatus', label: 'Status', type: 'status' },
  ];

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.error.set(null);
    this.loanService.getOpen().subscribe({
      next: l => { this.loans.set(l); this.loading.set(false); },
      error: e => { this.error.set(e.message); this.loading.set(false); },
    });
  }

  openReturn(loan: Loan) {
    this.damaged = false;
    this.notes = '';
    this.returning.set(loan);
  }

  submitReturn() {
    const loan = this.returning()!;
    if (this.damaged && !this.notes.trim()) {
      this.toast.error('Please describe the damage');
      return;
    }
    this.saving.set(true);
    this.loanService.returnLoan(loan.loanId, { damaged: this.damaged, conditionNotes: this.notes }).subscribe({
      next: l => {
        this.toast.success(`Returned ${l.copy.accessionNumber}. Copy is now ${l.copy.copyStatus}.`);
        this.returning.set(null);
        this.saving.set(false);
        this.load();
      },
      error: e => { this.toast.error(e.message); this.saving.set(false); },
    });
  }

  async renew(loan: Loan) {
    const newDue = addDays(14);
    const ok = await this.confirm.confirm({
      title: 'Renew loan', confirmText: 'Renew',
      message: `Extend loan ${loan.loanNumber} for "${loan.copy.book.title}" to ${newDue}?`,
    });
    if (!ok) return;
    this.loanService.update(loan.loanId, newDue).subscribe({
      next: () => { this.toast.success('Loan renewed'); this.load(); },
      error: e => this.toast.error(e.message),
    });
  }
}
