import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private authService = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  erreurConnexion = signal('');

  onSubmit(): void {
    this.erreurConnexion.set('');

    this.authService.login(this.email, this.password).subscribe({
      next: (isValid) => {
        if (!isValid) {
          this.erreurConnexion.set('Adresse e-mail ou mot de passe incorrect.');
          return;
        }

        void this.router.navigate(['/']);
      },
      error: (error: unknown) => {
        console.error('Erreur lors de la vérification des identifiants.', error);
        this.erreurConnexion.set('Impossible de vérifier les identifiants pour le moment.');
      },
    });
  }
}
