import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiError, Book } from '../../../core/models/library.models';
import { BookService } from '../../../core/services/book.service';
import { ToastService } from '../../../core/services/toast.service';
import { LibraryValidators, applyServerErrors, fieldError } from '../../../shared/validators/library.validators';

/** Create (/books/new) and edit (/books/:id/edit) form. */
@Component({
  selector: 'app-book-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './book-form.component.html',
})
export class BookFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private bookService = inject(BookService);
  private router = inject(Router);
  private toast = inject(ToastService);

  id = input<string>(); // route param
  loading = signal(false);
  saving = signal(false);
  error = signal<string | null>(null);
  maxYear = new Date().getFullYear();

  form = this.fb.group({
    isbn: ['', [Validators.required, LibraryValidators.isbn]],
    title: ['', [Validators.required, Validators.maxLength(200)]],
    authorName: ['', [Validators.required, Validators.maxLength(200)]],
    publisher: ['', Validators.maxLength(150)],
    category: ['', Validators.maxLength(100)],
    publicationYear: [null as number | null, [Validators.min(1450), Validators.max(this.maxYear)]],
  });

  ngOnInit() {
    if (this.id()) {
      this.loading.set(true);
      this.bookService.getById(+this.id()!).subscribe({
        next: b => { this.form.patchValue(b); this.loading.set(false); },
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
    const book = this.form.getRawValue() as Book;
    const req = this.id() ? this.bookService.update(+this.id()!, book) : this.bookService.create(book);
    req.subscribe({
      next: saved => {
        this.toast.success(`Book "${saved.title}" saved`);
        this.router.navigate(['/books', saved.bookId]);
      },
      error: (e: ApiError) => {
        applyServerErrors(this.form, e.fieldErrors);
        this.error.set(e.message);
        this.saving.set(false);
      },
    });
  }
}
