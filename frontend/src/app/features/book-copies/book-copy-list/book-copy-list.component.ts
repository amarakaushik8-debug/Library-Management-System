import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Book, BookCopy, COPY_STATUSES, CopyStatus } from '../../../core/models/library.models';
import { BookCopyService } from '../../../core/services/book-copy.service';
import { BookService } from '../../../core/services/book.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { ToastService } from '../../../core/services/toast.service';
import { Column, DataTableComponent } from '../../../shared/components/data-table/data-table.component';

/** Copy-level inventory with filters by book and status. */
@Component({
  selector: 'app-book-copy-list',
  imports: [RouterLink, FormsModule, DataTableComponent],
  templateUrl: './book-copy-list.component.html',
})
export class BookCopyListComponent implements OnInit {
  private copyService = inject(BookCopyService);
  private bookService = inject(BookService);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);

  bookIdParam = input<string>(undefined, { alias: 'bookId' }); // optional ?bookId=
  copies = signal<BookCopy[]>([]);
  books = signal<Book[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  bookId: number | null = null;
  status: CopyStatus | '' = '';
  statuses = COPY_STATUSES;

  columns: Column[] = [
    { key: 'accessionNumber', label: 'Accession No.' },
    { key: 'book.title', label: 'Book' },
    { key: 'book.authorName', label: 'Author' },
    { key: 'shelfLocation', label: 'Shelf' },
    { key: 'copyStatus', label: 'Status', type: 'status' },
    { key: 'conditionNotes', label: 'Condition' },
  ];

  ngOnInit() {
    if (this.bookIdParam()) this.bookId = +this.bookIdParam()!;
    this.bookService.getAll().subscribe({ next: b => this.books.set(b) });
    this.load();
  }

  load() {
    this.loading.set(true);
    this.error.set(null);
    this.copyService.getAll({ bookId: this.bookId, status: this.status }).subscribe({
      next: c => { this.copies.set(c); this.loading.set(false); },
      error: e => { this.error.set(e.message); this.loading.set(false); },
    });
  }

  async remove(c: BookCopy) {
    const ok = await this.confirm.confirm({
      title: 'Delete copy', danger: true, confirmText: 'Delete',
      message: `Delete copy ${c.accessionNumber}? Copies with loan history cannot be deleted; mark them LOST instead.`,
    });
    if (!ok) return;
    this.copyService.delete(c.copyId).subscribe({
      next: () => { this.toast.success('Copy deleted'); this.load(); },
      error: e => this.toast.error(e.message),
    });
  }
}
