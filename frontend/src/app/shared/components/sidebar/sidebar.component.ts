import { Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

interface NavItem { path: string; label: string; exact?: boolean; }

/** Left navigation menu. Collapses into an overlay on small screens. */
@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="app-sidebar" [class.open]="open()">
      @for (group of groups; track group.title) {
        <div class="nav-group">{{ group.title }}</div>
        @for (item of group.items; track item.path) {
          <a [routerLink]="item.path" routerLinkActive="active"
             [routerLinkActiveOptions]="{ exact: !!item.exact }" (click)="navigate.emit()">{{ item.label }}</a>
        }
      }
    </nav>
  `,
})
export class SidebarComponent {
  open = input(false);
  navigate = output<void>();

  groups: { title: string; items: NavItem[] }[] = [
    { title: 'Overview', items: [{ path: '/', label: 'Dashboard', exact: true }] },
    { title: 'Catalogue', items: [
      { path: '/books', label: 'Book Catalogue' },
      { path: '/copies', label: 'Book Copies' },
      { path: '/members', label: 'Members' },
    ] },
    { title: 'Circulation', items: [
      { path: '/issue', label: 'Issue Book' },
      { path: '/return', label: 'Return Book' },
      { path: '/loans', label: 'All Loans' },
      { path: '/overdue', label: 'Overdue Loans' },
      { path: '/reservations', label: 'Reservations' },
    ] },
  ];
}
