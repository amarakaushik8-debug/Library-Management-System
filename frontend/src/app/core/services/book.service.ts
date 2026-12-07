import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Book } from '../models/library.models';
import { toParams } from './http-params';

@Injectable({ providedIn: 'root' })
export class BookService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/books`;

  getAll(search?: string): Observable<Book[]> {
    return this.http.get<Book[]>(this.url, { params: toParams({ search }) });
  }
  getById(id: number): Observable<Book> {
    return this.http.get<Book>(`${this.url}/${id}`);
  }
  create(book: Book): Observable<Book> {
    return this.http.post<Book>(this.url, book);
  }
  update(id: number, book: Book): Observable<Book> {
    return this.http.put<Book>(`${this.url}/${id}`, book);
  }
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
