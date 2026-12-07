import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Book, BookCopy, Reservation } from '../../../core/models/library.models';
import { BookCopyService } from '../../../core/services/book-copy.service';
import { BookService } from '../../../core/services/book.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { ReservationService } from '../../../core/services/reservation.service';
import { ToastService } from '../../../core/services/toast.service';
import { Column, DataTableComponent } from '../../../shared/components/data-table/data-table.component';

/** Book details with its copies (inventory) and reservation history. */
@Component({
  selector: 'app-book-detail',
  imports: [RouterLink, DataTableComponent],
  templateUrl: './book-detail.component.html',
})
export class BookDetailComponent implements OnInit {
  private bookService = inject(BookService);
  private copyService = inject(BookCopyService);
  private reservationService = inject(ReservationService);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);
  private router = inject(Router);

  id = input.required<string>();
  book = signal<Book | null>(null);
  copies = signal<BookCopy[]>([]);
  reservations = signal<Reservation[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  available = computed(() => this.copies().filter(c => c.copyStatus === 'AVAILABLE').length);

  copyColumns: Column[] = [
    { key: 'accessionNumber', label: 'Accession No.' },
    { key: 'shelfLocation', label: 'Shelf' },
    { key: 'copyStatus', label: 'Status', type: 'status' },
    { key: 'conditionNotes', label: 'Condition' },
  ];
  reservationColumns: Column[] = [
    { key: 'member.fullName', label: 'Member' },
    { key: 'reservationDate', label: 'Reserved', type: 'date' },
    { key: 'expiryDate', label: 'Expires', type: 'date' },
    { key: 'reservationStatus', label: 'Status', type: 'status' },
  ];

  ngOnInit() {
    const id = +this.id();
    forkJoin({
      book: this.bookService.getById(id),
      copies: this.copyService.getAll({ bookId: id }),
      reservations: this.reservationService.getAll({ bookId: id }),
    }).subscribe({
      next: r => {
        this.book.set(r.book);
        this.copies.set(r.copies);
        this.reservations.set(r.reservations);
        this.loading.set(false);
      },
      error: e => { this.error.set(e.message); this.loading.set(false); },
    });
  }

  async remove() {
    const b = this.book()!;
    const ok = await this.confirm.confirm({
      title: 'Delete book', danger: true, confirmText: 'Delete', message: `Delete "${b.title}"?`,
    });
    if (!ok) return;
    this.bookService.delete(b.bookId!).subscribe({
      next: () => { this.toast.success('Book deleted'); this.router.navigate(['/books']); },
      error: e => this.toast.error(e.message),
    });
  }
}
