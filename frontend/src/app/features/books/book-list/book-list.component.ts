import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Book } from '../../../core/models/library.models';
import { BookService } from '../../../core/services/book.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { ToastService } from '../../../core/services/toast.service';
import { Column, DataTableComponent } from '../../../shared/components/data-table/data-table.component';

@Component({
  selector: 'app-book-list',
  imports: [RouterLink, FormsModule, DataTableComponent],
  templateUrl: './book-list.component.html',
})
export class BookListComponent implements OnInit {
  private bookService = inject(BookService);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);

  books = signal<Book[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  search = '';

  columns: Column[] = [
    { key: 'isbn', label: 'ISBN' },
    { key: 'title', label: 'Title' },
    { key: 'authorName', label: 'Author' },
    { key: 'category', label: 'Category' },
    { key: 'publicationYear', label: 'Year' },
  ];

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.error.set(null);
    this.bookService.getAll(this.search).subscribe({
      next: books => { this.books.set(books); this.loading.set(false); },
      error: e => { this.error.set(e.message); this.loading.set(false); },
    });
  }

  clear() { this.search = ''; this.load(); }

  async remove(book: Book) {
    const ok = await this.confirm.confirm({
      title: 'Delete book', danger: true, confirmText: 'Delete',
      message: `Delete "${book.title}"? This is only allowed when the book has no copies or reservations.`,
    });
    if (!ok) return;
    this.bookService.delete(book.bookId!).subscribe({
      next: () => { this.toast.success('Book deleted'); this.load(); },
      error: e => this.toast.error(e.message),
    });
  }
}
