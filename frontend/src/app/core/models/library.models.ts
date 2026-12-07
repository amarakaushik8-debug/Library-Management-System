/** TypeScript types that mirror the Spring Boot JSON contract exactly. */

export type MemberStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
export type CopyStatus = 'AVAILABLE' | 'ISSUED' | 'MAINTENANCE' | 'LOST';
export type LoanStatus = 'ACTIVE' | 'OVERDUE' | 'RETURNED';
export type ReservationStatus = 'ACTIVE' | 'FULFILLED' | 'CANCELLED' | 'EXPIRED';

export const MEMBER_STATUSES: MemberStatus[] = ['ACTIVE', 'INACTIVE', 'SUSPENDED'];
export const COPY_STATUSES: CopyStatus[] = ['AVAILABLE', 'ISSUED', 'MAINTENANCE', 'LOST'];
export const LOAN_STATUSES: LoanStatus[] = ['ACTIVE', 'OVERDUE', 'RETURNED'];
export const RESERVATION_STATUSES: ReservationStatus[] = ['ACTIVE', 'FULFILLED', 'CANCELLED', 'EXPIRED'];

export interface Book {
  bookId?: number;
  isbn: string;
  title: string;
  authorName: string;
  publisher?: string | null;
  category?: string | null;
  publicationYear?: number | null;
}

export interface Member {
  memberId?: number;
  membershipNumber: string;
  fullName: string;
  email: string;
  phone?: string | null;
  joinDate: string; // yyyy-MM-dd
  memberStatus: MemberStatus;
}

export interface BookCopy {
  copyId: number;
  book: Book;
  accessionNumber: string;
  shelfLocation?: string | null;
  copyStatus: CopyStatus;
  conditionNotes?: string | null;
}

export interface BookCopyRequest {
  bookId: number;
  accessionNumber: string;
  shelfLocation?: string | null;
  copyStatus?: CopyStatus;
  conditionNotes?: string | null;
}

export interface Loan {
  loanId: number;
  loanNumber: string;
  copy: BookCopy;
  member: Member;
  issueDate: string;
  dueDate: string;
  returnDate?: string | null;
  loanStatus: LoanStatus;
}

export interface LoanRequest {
  copyId: number;
  memberId: number;
  dueDate?: string | null;
}

export interface ReturnRequest {
  damaged: boolean;
  conditionNotes?: string | null;
}

export interface Reservation {
  reservationId: number;
  book: Book;
  member: Member;
  reservationDate: string;
  expiryDate: string;
  reservationStatus: ReservationStatus;
}

export interface ReservationRequest {
  bookId: number;
  memberId: number;
  expiryDate?: string | null;
}

export interface ReservationUpdateRequest {
  expiryDate: string;
  reservationStatus: ReservationStatus;
}

export interface DashboardStats {
  totalBooks: number;
  totalCopies: number;
  availableCopies: number;
  issuedCopies: number;
  maintenanceCopies: number;
  totalMembers: number;
  activeMembers: number;
  openLoans: number;
  overdueLoans: number;
  activeReservations: number;
}

/** Error thrown by the HTTP interceptor; mirrors the backend ApiError JSON. */
export class ApiError extends Error {
  constructor(message: string, public status: number, public fieldErrors: Record<string, string> = {}) {
    super(message);
  }
}
