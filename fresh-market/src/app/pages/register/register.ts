import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService, EmailAlreadyRegisteredError } from '../../services/auth';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: '../login/login.css',
})
export class Register {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  nom = '';
  prenom = '';
  email = '';
  password = '';
  confirmationMotDePasse = '';
  readonly errorMessage = signal('');
  readonly isSubmitting = signal(false);

  onSubmit(form: NgForm): void {
    this.errorMessage.set('');
    if (form.invalid || this.isSubmitting()) {
      form.control.markAllAsTouched();
      return;
    }

    const nom = this.nom.trim();
    const prenom = this.prenom.trim();
    const email = this.email.trim();
    if (!nom || !prenom || !email) {
      this.errorMessage.set('Le nom, le prénom et l’adresse e-mail sont obligatoires.');
      return;
    }
    if (this.password !== this.confirmationMotDePasse) {
      this.errorMessage.set('Les mots de passe ne correspondent pas.');
      return;
    }

    this.isSubmitting.set(true);
    this.authService
      .register({ nom, prenom, email, password: this.password })
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: () => {
          void this.router.navigateByUrl('/');
        },
        error: (error: unknown) => {
          if (error instanceof EmailAlreadyRegisteredError) {
            this.errorMessage.set('Un compte existe déjà avec cette adresse e-mail.');
            return;
          }

          console.error('Impossible de créer le compte client.', error);
          this.errorMessage.set(
            'La création du compte a échoué. Vérifie que le serveur API est lancé.',
          );
        },
      });
  }
}
