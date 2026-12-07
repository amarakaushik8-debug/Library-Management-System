import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

/** Shows success / error notifications from ToastService. */
@Component({
  selector: 'app-toast',
  template: `
    <div class="toast-stack">
      @for (t of toast.toasts(); track t.id) {
        <div class="alert alert-{{ t.type }} alert-dismissible shadow-sm mb-2" role="alert">
          {{ t.text }}
          <button type="button" class="btn-close" aria-label="Close" (click)="toast.dismiss(t.id)"></button>
        </div>
      }
    </div>
  `,
})
export class ToastComponent {
  toast = inject(ToastService);
}
