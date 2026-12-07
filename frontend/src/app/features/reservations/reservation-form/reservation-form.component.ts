import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ApiError, Book, BookCopy, Member, ReservationRequest } from '../../../core/models/library.models';
import { BookCopyService } from '../../../core/services/book-copy.service';
import { BookService } from '../../../core/services/book.service';
import { MemberService } from '../../../core/services/member.service';
import { ReservationService } from '../../../core/services/reservation.service';
import { ToastService } from '../../../core/services/toast.service';
import { LibraryValidators, addDays, fieldError, today } from '../../../shared/validators/library.validators';

/** Create a reservation (/reservations/new?bookId=&memberId=). */
@Component({
  selector: 'app-reservation-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './reservation-form.component.html',
})
export class ReservationFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private bookService = inject(BookService);
  private memberService = inject(MemberService);
  private copyService = inject(BookCopyService);
  private reservationService = inject(ReservationService);
  private router = inject(Router);
  private toast = inject(ToastService);

  bookIdParam = input<string>(undefined, { alias: 'bookId' });
  memberIdParam = input<string>(undefined, { alias: 'memberId' });

  books = signal<Book[]>([]);
  members = signal<Member[]>([]);
  availableCopies = signal<BookCopy[]>([]);
  loading = signal(true);
  saving = signal(false);
  error = signal<string | null>(null);
  minDate = today();

  form = this.fb.group({
    bookId: [null as number | null, Validators.required],
    memberId: [null as number | null, Validators.required],
    expiryDate: [addDays(7), [Validators.required, LibraryValidators.notPast]],
  });

  ngOnInit() {
    if (this.bookIdParam()) this.form.patchValue({ bookId: +this.bookIdParam()! });
    if (this.memberIdParam()) this.form.patchValue({ memberId: +this.memberIdParam()! });
    forkJoin({
      books: this.bookService.getAll(),
      members: this.memberService.getAll('', 'ACTIVE'),
      copies: this.copyService.getAll({ status: 'AVAILABLE' }),
    }).subscribe({
      next: r => {
        this.books.set(r.books);
        this.members.set(r.members);
        this.availableCopies.set(r.copies);
        this.loading.set(false);
      },
      error: e => { this.error.set(e.message); this.loading.set(false); },
    });
  }

  /** Number of available copies for the selected title (re-evaluated on every change). */
  availableForSelected(): number {
    const id = this.form.value.bookId;
    return id ? this.availableCopies().filter(c => c.book.bookId === id).length : 0;
  }

  err(name: string, label: string) { return fieldError(this.form, name, label); }

  save() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.saving.set(true);
    this.error.set(null);
    this.reservationService.create(this.form.getRawValue() as ReservationRequest).subscribe({
      next: r => {
        this.toast.success(`Reserved "${r.book.title}" for ${r.member.fullName}`);
        this.router.navigate(['/reservations']);
      },
      error: (e: ApiError) => { this.error.set(e.message); this.saving.set(false); },
    });
  }
}
