import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Reservation, ReservationRequest, ReservationStatus, ReservationUpdateRequest } from '../models/library.models';
import { toParams } from './http-params';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/reservations`;

  getAll(filters: { status?: ReservationStatus | ''; memberId?: number | null; bookId?: number | null } = {}): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(this.url, { params: toParams(filters) });
  }
  getById(id: number): Observable<Reservation> {
    return this.http.get<Reservation>(`${this.url}/${id}`);
  }
  create(req: ReservationRequest): Observable<Reservation> {
    return this.http.post<Reservation>(this.url, req);
  }
  update(id: number, req: ReservationUpdateRequest): Observable<Reservation> {
    return this.http.put<Reservation>(`${this.url}/${id}`, req);
  }
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
