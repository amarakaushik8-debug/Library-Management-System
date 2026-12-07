import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Member, MemberStatus } from '../models/library.models';
import { toParams } from './http-params';

@Injectable({ providedIn: 'root' })
export class MemberService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/members`;

  getAll(search?: string, status?: MemberStatus | ''): Observable<Member[]> {
    return this.http.get<Member[]>(this.url, { params: toParams({ search, status }) });
  }
  getById(id: number): Observable<Member> {
    return this.http.get<Member>(`${this.url}/${id}`);
  }
  create(member: Member): Observable<Member> {
    return this.http.post<Member>(this.url, member);
  }
  update(id: number, member: Member): Observable<Member> {
    return this.http.put<Member>(`${this.url}/${id}`, member);
  }
  changeStatus(id: number, status: MemberStatus): Observable<Member> {
    return this.http.patch<Member>(`${this.url}/${id}/status`, null, { params: toParams({ value: status }) });
  }
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
