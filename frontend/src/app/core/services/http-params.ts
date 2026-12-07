import { HttpParams } from '@angular/common/http';

/** Builds HttpParams, skipping null/undefined/empty values. */
export function toParams(filters: Record<string, string | number | null | undefined>): HttpParams {
  let params = new HttpParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== null && value !== undefined && value !== '') params = params.set(key, String(value));
  }
  return params;
}
