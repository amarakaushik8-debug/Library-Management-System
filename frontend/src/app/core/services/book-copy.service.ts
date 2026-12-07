import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BookCopy, BookCopyRequest, CopyStatus } from '../models/library.models';
import { toParams } from './http-params';

@Injectable({ providedIn: 'root' })
export class BookCopyService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/book-copies`;

  getAll(filters: { bookId?: number | null; status?: CopyStatus | '' } = {}): Observable<BookCopy[]> {
    return this.http.get<BookCopy[]>(this.url, { params: toParams(filters) });
  }
  getById(id: number): Observable<BookCopy> {
    return this.http.get<BookCopy>(`${this.url}/${id}`);
  }
  create(copy: BookCopyRequest): Observable<BookCopy> {
    return this.http.post<BookCopy>(this.url, copy);
  }
  update(id: number, copy: BookCopyRequest): Observable<BookCopy> {
    return this.http.put<BookCopy>(`${this.url}/${id}`, copy);
  }
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
