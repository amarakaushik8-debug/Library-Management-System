import { Component, output } from '@angular/core';

/** Top bar with the application name and the mobile menu button. */
@Component({
  selector: 'app-navbar',
  template: `
    <header class="app-navbar">
      <button class="btn btn-sm btn-outline-light d-lg-none me-2" (click)="menuToggle.emit()" aria-label="Toggle menu">☰</button>
      <span class="brand">📚 Library Management System</span>
      <span class="ms-auto small text-white-50 d-none d-sm-inline">Librarian Console</span>
    </header>
  `,
})
export class NavbarComponent {
  menuToggle = output<void>();
}
