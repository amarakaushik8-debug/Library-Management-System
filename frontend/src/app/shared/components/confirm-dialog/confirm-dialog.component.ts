import { Component, inject } from '@angular/core';
import { ConfirmService } from '../../../core/services/confirm.service';

/** Global confirmation modal. Opened through ConfirmService.confirm(...). */
@Component({
  selector: 'app-confirm-dialog',
  template: `
    @if (confirm.current(); as dlg) {
      <div class="modal-backdrop fade show"></div>
      <div class="modal d-block" tabindex="-1" role="dialog" (click)="confirm.close(false)">
        <div class="modal-dialog modal-dialog-centered" (click)="$event.stopPropagation()">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">{{ dlg.title }}</h5>
              <button type="button" class="btn-close" aria-label="Close" (click)="confirm.close(false)"></button>
            </div>
            <div class="modal-body">{{ dlg.message }}</div>
            <div class="modal-footer">
              <button type="button" class="btn btn-outline-secondary" (click)="confirm.close(false)">Cancel</button>
              <button type="button" class="btn" [class.btn-danger]="dlg.danger" [class.btn-primary]="!dlg.danger"
                      (click)="confirm.close(true)">{{ dlg.confirmText ?? 'Confirm' }}</button>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmDialogComponent {
  confirm = inject(ConfirmService);
}
