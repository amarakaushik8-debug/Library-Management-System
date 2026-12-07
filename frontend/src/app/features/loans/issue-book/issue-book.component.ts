import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiError, BookCopy, Loan, LoanRequest, Member } from '../../../core/models/library.models';
import { BookCopyService } from '../../../core/services/book-copy.service';
import { LoanService } from '../../../core/services/loan.service';
import { MemberService } from '../../../core/services/member.service';
import { ToastService } from '../../../core/services/toast.service';
import { LibraryValidators, addDays, fieldError, today } from '../../../shared/validators/library.validators';

/** Issue an AVAILABLE copy to an ACTIVE member. Only valid choices are listed; the backend re-checks every rule. */
@Component({
  selector: 'app-issue-book',
  imports: [ReactiveFormsModule, FormsModule, RouterLink, DatePipe],
  templateUrl: './issue-book.component.html',
})
export class IssueBookComponent implements OnInit {
  private fb = inject(FormBuilder);
  private memberService = inject(MemberService);
  private copyService = inject(BookCopyService);
  private loanService = inject(LoanService);
  private toast = inject(ToastService);

  memberIdParam = input<string>(undefined, { alias: 'memberId' });
  bookIdParam = input<string>(undefined, { alias: 'bookId' });

  members = signal<Member[]>([]);
  copies = signal<BookCopy[]>([]);
  bookFilter = signal<number | null>(null);
  loading = signal(true);
  saving = signal(false);
  error = signal<string | null>(null);
  lastLoan = signal<Loan | null>(null);
  minDate = today();

  /** Distinct titles that currently have available copies (for the filter). */
  titles = computed(() => {
    const map = new Map<number, string>();
    this.copies().forEach(c => map.set(c.book.bookId!, c.book.title));
    return [...map].map(([bookId, title]) => ({ bookId, title }));
  });
  filteredCopies = computed(() => {
    const f = this.bookFilter();
    return f ? this.copies().filter(c => c.book.bookId === f) : this.copies();
  });

  form = this.fb.group({
    memberId: [null as number | null, Validators.required],
    copyId: [null as number | null, Validators.required],
    dueDate: [addDays(14), [Validators.required, LibraryValidators.notPast]],
  });

  ngOnInit() {
    if (this.memberIdParam()) this.form.patchValue({ memberId: +this.memberIdParam()! });
    if (this.bookIdParam()) this.bookFilter.set(+this.bookIdParam()!);
    this.loadOptions();
  }

  loadOptions() {
    this.loading.set(true);
    forkJoin({
      members: this.memberService.getAll('', 'ACTIVE'),
      copies: this.copyService.getAll({ status: 'AVAILABLE' }),
    }).subscribe({
      next: r => { this.members.set(r.members); this.copies.set(r.copies); this.loading.set(false); },
      error: e => { this.error.set(e.message); this.loading.set(false); },
    });
  }

  setBookFilter(id: number | null) {
    this.bookFilter.set(id);
    this.form.controls.copyId.reset(null);
  }

  err(name: string, label: string) { return fieldError(this.form, name, label); }

  issue() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.saving.set(true);
    this.error.set(null);
    this.loanService.issue(this.form.getRawValue() as LoanRequest).subscribe({
      next: loan => {
        this.lastLoan.set(loan);
        this.toast.success(`Issued "${loan.copy.book.title}" to ${loan.member.fullName}`);
        this.form.reset({ memberId: null, copyId: null, dueDate: addDays(14) });
        this.saving.set(false);
        this.loadOptions();
      },
      error: (e: ApiError) => { this.error.set(e.message); this.saving.set(false); },
    });
  }
}
