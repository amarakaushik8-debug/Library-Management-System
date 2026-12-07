import { Routes } from '@angular/router';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { BookListComponent } from './features/books/book-list/book-list.component';
import { BookFormComponent } from './features/books/book-form/book-form.component';
import { BookDetailComponent } from './features/books/book-detail/book-detail.component';
import { MemberListComponent } from './features/members/member-list/member-list.component';
import { MemberFormComponent } from './features/members/member-form/member-form.component';
import { MemberDetailComponent } from './features/members/member-detail/member-detail.component';
import { BookCopyListComponent } from './features/book-copies/book-copy-list/book-copy-list.component';
import { BookCopyFormComponent } from './features/book-copies/book-copy-form/book-copy-form.component';
import { IssueBookComponent } from './features/loans/issue-book/issue-book.component';
import { ReturnBookComponent } from './features/loans/return-book/return-book.component';
import { LoanListComponent } from './features/loans/loan-list/loan-list.component';
import { ReservationListComponent } from './features/reservations/reservation-list/reservation-list.component';
import { ReservationFormComponent } from './features/reservations/reservation-form/reservation-form.component';

export const routes: Routes = [
  { path: '', component: DashboardComponent, title: 'Dashboard' },

  { path: 'books', component: BookListComponent, title: 'Book Catalogue' },
  { path: 'books/new', component: BookFormComponent, title: 'Add Book' },
  { path: 'books/:id', component: BookDetailComponent, title: 'Book Details' },
  { path: 'books/:id/edit', component: BookFormComponent, title: 'Edit Book' },

  { path: 'members', component: MemberListComponent, title: 'Members' },
  { path: 'members/new', component: MemberFormComponent, title: 'Register Member' },
  { path: 'members/:id', component: MemberDetailComponent, title: 'Member Profile' },
  { path: 'members/:id/edit', component: MemberFormComponent, title: 'Edit Member' },

  { path: 'copies', component: BookCopyListComponent, title: 'Book Copies' },
  { path: 'copies/new', component: BookCopyFormComponent, title: 'Add Copy' },
  { path: 'copies/:id/edit', component: BookCopyFormComponent, title: 'Edit Copy' },

  { path: 'issue', component: IssueBookComponent, title: 'Issue Book' },
  { path: 'return', component: ReturnBookComponent, title: 'Return Book' },
  { path: 'loans', component: LoanListComponent, title: 'All Loans' },
  { path: 'overdue', component: LoanListComponent, data: { overdue: true }, title: 'Overdue Loans' },

  { path: 'reservations', component: ReservationListComponent, title: 'Reservations' },
  { path: 'reservations/new', component: ReservationFormComponent, title: 'New Reservation' },

  { path: '**', redirectTo: '' },
];
