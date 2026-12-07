import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Loan, LoanRequest, LoanStatus, ReturnRequest } from '../models/library.models';
import { toParams } from './http-params';

@Injectable({ providedIn: 'root' })
export class LoanService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/loans`;

  getAll(filters: { status?: LoanStatus | ''; memberId?: number | null; copyId?: number | null } = {}): Observable<Loan[]> {
    return this.http.get<Loan[]>(this.url, { params: toParams(filters) });
  }
  getOpen(): Observable<Loan[]> {
    return this.http.get<Loan[]>(`${this.url}/open`);
  }
  getOverdue(): Observable<Loan[]> {
    return this.http.get<Loan[]>(`${this.url}/overdue`);
  }
  getById(id: number): Observable<Loan> {
    return this.http.get<Loan>(`${this.url}/${id}`);
  }
  /** Issue a copy (POST /api/loans). */
  issue(req: LoanRequest): Observable<Loan> {
    return this.http.post<Loan>(this.url, req);
  }
  returnLoan(id: number, req: ReturnRequest): Observable<Loan> {
    return this.http.post<Loan>(`${this.url}/${id}/return`, req);
  }
  /** Change due date (renew). */
  update(id: number, dueDate: string): Observable<Loan> {
    return this.http.put<Loan>(`${this.url}/${id}`, { dueDate });
  }
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
