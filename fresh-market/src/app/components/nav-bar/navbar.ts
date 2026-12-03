import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GestionCategorie } from '../gestion-categorie/gestion-categorie';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-nav-bar',
  imports: [RouterLink, GestionCategorie],
  templateUrl: './navbar.html',
  styleUrl: './nav-bar.css',
})
export class NavBar {
  readonly authService = inject(AuthService);
  readonly categoryModalOpen = signal(false);

  logout() {
    this.authService.logout();
  }
}