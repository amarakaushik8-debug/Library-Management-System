import { Injectable, signal } from '@angular/core';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  danger?: boolean;
}

/** Opens the shared confirmation dialog and resolves true (confirmed) or false (cancelled). */
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly current = signal<ConfirmOptions | null>(null);
  private resolver?: (ok: boolean) => void;

  confirm(options: ConfirmOptions): Promise<boolean> {
    this.current.set(options);
    return new Promise(resolve => (this.resolver = resolve));
  }

  close(result: boolean) {
    this.current.set(null);
    this.resolver?.(result);
    this.resolver = undefined;
  }
}
