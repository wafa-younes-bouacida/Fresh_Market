import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-nav-bar',
  imports: [AsyncPipe, RouterLink],
  templateUrl: './navbar.html',
  styleUrl: './nav-bar.css',
})
export class NavBar {
  readonly authService = inject(AuthService);
  readonly isAdmin$ = this.authService.isAdmin();

  logout() {
    this.authService.logout();
  }
}