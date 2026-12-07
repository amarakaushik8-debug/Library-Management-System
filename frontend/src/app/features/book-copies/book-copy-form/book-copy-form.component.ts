import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiError, Book, BookCopyRequest, COPY_STATUSES, CopyStatus } from '../../../core/models/library.models';
import { BookCopyService } from '../../../core/services/book-copy.service';
import { BookService } from '../../../core/services/book.service';
import { ToastService } from '../../../core/services/toast.service';
import { applyServerErrors, fieldError } from '../../../shared/validators/library.validators';

/** Add (/copies/new?bookId=) and edit (/copies/:id/edit) a physical copy. */
@Component({
  selector: 'app-book-copy-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './book-copy-form.component.html',
})
export class BookCopyFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private copyService = inject(BookCopyService);
  private bookService = inject(BookService);
  private router = inject(Router);
  private toast = inject(ToastService);

  id = input<string>();
  bookIdParam = input<string>(undefined, { alias: 'bookId' });
  books = signal<Book[]>([]);
  loading = signal(false);
  saving = signal(false);
  error = signal<string | null>(null);
  isIssued = signal(false);
  // ISSUED is set only by the Issue Book process, so it is not offered here
  statuses = COPY_STATUSES.filter(s => s !== 'ISSUED');

  form = this.fb.group({
    bookId: [null as number | null, Validators.required],
    accessionNumber: ['', [Validators.required, Validators.maxLength(30)]],
    shelfLocation: ['', Validators.maxLength(50)],
    copyStatus: ['AVAILABLE' as CopyStatus, Validators.required],
    conditionNotes: ['', Validators.maxLength(500)],
  });

  ngOnInit() {
    this.bookService.getAll().subscribe({ next: b => this.books.set(b), error: e => this.error.set(e.message) });
    if (this.bookIdParam()) this.form.patchValue({ bookId: +this.bookIdParam()! });
    if (this.id()) {
      this.loading.set(true);
      this.copyService.getById(+this.id()!).subscribe({
        next: c => {
          this.form.patchValue({ ...c, bookId: c.book.bookId });
          if (c.copyStatus === 'ISSUED') {
            this.isIssued.set(true);
            this.form.controls.copyStatus.disable();
            this.form.controls.bookId.disable();
          }
          this.loading.set(false);
        },
        error: e => { this.error.set(e.message); this.loading.set(false); },
      });
    }
  }

  err(name: string, label: string) { return fieldError(this.form, name, label); }

  save() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.saving.set(true);
    this.error.set(null);
    const body = this.form.getRawValue() as BookCopyRequest;
    const req = this.id() ? this.copyService.update(+this.id()!, body) : this.copyService.create(body);
    req.subscribe({
      next: saved => {
        this.toast.success(`Copy ${saved.accessionNumber} saved`);
        this.router.navigate(['/books', saved.book.bookId]);
      },
      error: (e: ApiError) => {
        applyServerErrors(this.form, e.fieldErrors);
        this.error.set(e.message);
        this.saving.set(false);
      },
    });
  }
}
