import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { ApiError } from '../models/library.models';

/**
 * Turns every failed HTTP call into an ApiError with a readable message,
 * so components only need `err.message` (and `err.fieldErrors` for forms).
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      let message: string;
      if (err.status === 0) {
        message = 'Cannot reach the server. Is the Spring Boot backend running on port 8080?';
      } else if (err.error?.message) {
        message = err.error.message;
      } else {
        message = `Request failed (${err.status} ${err.statusText})`;
      }
      return throwError(() => new ApiError(message, err.status, err.error?.fieldErrors ?? {}));
    }),
  );
