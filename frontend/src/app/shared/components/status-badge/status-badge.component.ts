import { Component, computed, input } from '@angular/core';

const COLORS: Record<string, string> = {
  ACTIVE: 'success', AVAILABLE: 'success', FULFILLED: 'success',
  ISSUED: 'primary',
  OVERDUE: 'danger', SUSPENDED: 'danger', LOST: 'danger',
  MAINTENANCE: 'warning', EXPIRED: 'warning',
  INACTIVE: 'secondary', CANCELLED: 'secondary', RETURNED: 'secondary',
};

/** Coloured pill for any status value (member, copy, loan, reservation). */
@Component({
  selector: 'app-status-badge',
  template: `<span class="badge rounded-pill text-bg-{{ color() }}">{{ status() }}</span>`,
})
export class StatusBadgeComponent {
  status = input.required<string>();
  color = computed(() => COLORS[this.status()] ?? 'light');
}
