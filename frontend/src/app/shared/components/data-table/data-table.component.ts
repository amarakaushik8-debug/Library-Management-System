import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { Component, TemplateRef, contentChild, input } from '@angular/core';
import { StatusBadgeComponent } from '../status-badge/status-badge.component';

export interface Column {
  key: string;              // property path, e.g. 'copy.book.title'
  label: string;
  type?: 'text' | 'date' | 'status';
}

/**
 * Reusable table with loading and empty states.
 * Optional per-row actions:  <ng-template #actions let-row> ...buttons... </ng-template>
 */
@Component({
  selector: 'app-data-table',
  imports: [NgTemplateOutlet, DatePipe, StatusBadgeComponent],
  template: `
    <div class="table-responsive">
      <table class="table table-hover align-middle mb-0">
        <thead>
          <tr>
            @for (col of columns(); track col.key) { <th>{{ col.label }}</th> }
            @if (actions()) { <th class="text-end">Actions</th> }
          </tr>
        </thead>
        <tbody>
          @if (loading()) {
            <tr><td [attr.colspan]="colspan()" class="text-center py-4">
              <div class="spinner-border spinner-border-sm text-primary me-2"></div>Loading...
            </td></tr>
          } @else if (rows().length === 0) {
            <tr><td [attr.colspan]="colspan()" class="text-center text-muted py-4">{{ emptyText() }}</td></tr>
          } @else {
            @for (row of rows(); track $index) {
              <tr>
                @for (col of columns(); track col.key) {
                  <td>
                    @switch (col.type) {
                      @case ('status') { <app-status-badge [status]="value(row, col.key)" /> }
                      @case ('date') { {{ value(row, col.key) ? (value(row, col.key) | date: 'dd MMM yyyy') : '—' }} }
                      @default { {{ value(row, col.key) ?? '—' }} }
                    }
                  </td>
                }
                @if (actions(); as tpl) {
                  <td class="text-end text-nowrap">
                    <ng-container *ngTemplateOutlet="tpl; context: { $implicit: row }" />
                  </td>
                }
              </tr>
            }
          }
        </tbody>
      </table>
    </div>
  `,
})
export class DataTableComponent {
  columns = input.required<Column[]>();
  rows = input<any[]>([]);
  loading = input(false);
  emptyText = input('No records found');
  actions = contentChild<TemplateRef<unknown>>('actions');

  colspan() {
    return this.columns().length + (this.actions() ? 1 : 0);
  }

  value(row: any, path: string): any {
    return path.split('.').reduce((obj, key) => obj?.[key], row);
  }
}
