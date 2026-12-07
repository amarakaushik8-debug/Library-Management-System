import { AbstractControl, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

/** Today's date as yyyy-MM-dd in local time (matches <input type="date">). */
export function today(): string {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function addDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export const LibraryValidators = {
  isbn: Validators.pattern(/^[0-9]{10}([0-9]{3})?$/),
  phone: Validators.pattern(/^[0-9]{10}$/),

  /** Date must not be after today. */
  notFuture: ((c: AbstractControl): ValidationErrors | null =>
    c.value && c.value > today() ? { future: true } : null) as ValidatorFn,

  /** Date must not be before today. */
  notPast: ((c: AbstractControl): ValidationErrors | null =>
    c.value && c.value < today() ? { past: true } : null) as ValidatorFn,
};

/** Returns the first error message for a control, or null if valid/untouched. */
export function fieldError(form: FormGroup, name: string, label: string): string | null {
  const c = form.get(name);
  if (!c || !c.errors || !(c.touched || c.dirty)) return null;
  const e = c.errors;
  if (e['required']) return `${label} is required`;
  if (e['email']) return 'Enter a valid email address';
  if (e['minlength']) return `${label} must be at least ${e['minlength'].requiredLength} characters`;
  if (e['maxlength']) return `${label} must be at most ${e['maxlength'].requiredLength} characters`;
  if (e['min']) return `${label} must be at least ${e['min'].min}`;
  if (e['max']) return `${label} must be at most ${e['max'].max}`;
  if (e['pattern']) {
    if (name === 'isbn') return 'ISBN must be 10 or 13 digits';
    if (name === 'phone') return 'Phone must be 10 digits';
    return `${label} has an invalid format`;
  }
  if (e['future']) return `${label} cannot be in the future`;
  if (e['past']) return `${label} cannot be in the past`;
  if (e['server']) return e['server'];
  return `${label} is invalid`;
}

/** Copies backend field errors (400 responses) onto the matching form controls. */
export function applyServerErrors(form: FormGroup, fieldErrors: Record<string, string>) {
  for (const [field, msg] of Object.entries(fieldErrors)) {
    const c = form.get(field);
    if (c) {
      c.setErrors({ server: msg });
      c.markAsTouched();
    }
  }
}
