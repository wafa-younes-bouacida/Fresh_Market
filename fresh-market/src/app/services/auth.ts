import { HttpClient } from '@angular/common/http';
import { computed, Injectable, inject, signal } from '@angular/core';
import { map, Observable, switchMap, throwError } from 'rxjs';
import { User } from '../models/user';

const SESSION_USER_KEY = 'fresh-market-user';
const USERS_URL = 'http://localhost:3000/users';

type AuthenticatedUser = Pick<User, 'idUser' | 'nom' | 'prenom' | 'email' | 'role'>;

export class EmailAlreadyRegisteredError extends Error {
  constructor() {
    super('An account with this email already exists.');
    this.name = 'EmailAlreadyRegisteredError';
  }
}

function isAuthenticatedUser(value: unknown): value is AuthenticatedUser {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const user = value as Record<string, unknown>;
  return (
    typeof user['idUser'] === 'number' &&
    typeof user['nom'] === 'string' &&
    typeof user['prenom'] === 'string' &&
    typeof user['email'] === 'string' &&
    (user['role'] === 'admin' || user['role'] === 'user')
  );
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly currentUser = signal<AuthenticatedUser | null>(this.readCurrentUser());
  readonly isAuthenticated = computed(() => this.currentUser() !== null);
  readonly isAdmin = computed(() => this.currentUser()?.role === 'admin');
  private readonly http = inject(HttpClient);

  login(email: string, password: string): Observable<boolean> {
    const normalizedEmail = email.trim().toLocaleLowerCase();
    this.currentUser.set(null);
    sessionStorage.removeItem(SESSION_USER_KEY);

    return this.http.get<User[]>(USERS_URL).pipe(
      map((users) => {
        const user = users.find(
          (user) =>
            user.email.toLocaleLowerCase() === normalizedEmail &&
            user.password === password,
        );

        if (user) {
          this.setAuthenticatedUser(user);
        }

        return user !== undefined;
      }),
    );
  }

  register(
    details: Pick<User, 'nom' | 'prenom' | 'email' | 'password'>,
  ): Observable<AuthenticatedUser> {
    const email = details.email.trim().toLocaleLowerCase();

    return this.http.get<User[]>(USERS_URL).pipe(
      switchMap((users) => {
        if (
          users.some(
            (user) => user.email.trim().toLocaleLowerCase() === email,
          )
        ) {
          return throwError(() => new EmailAlreadyRegisteredError());
        }

        const idUser =
          users.reduce((highestId, user) => {
            const userId = Number.isSafeInteger(user.idUser) ? user.idUser : 0;
            const apiId =
              typeof user.id === 'number' && Number.isSafeInteger(user.id)
                ? user.id
                : 0;
            return Math.max(highestId, userId, apiId);
          }, 0) + 1;
        const newUser: User = {
          ...details,
          nom: details.nom.trim(),
          prenom: details.prenom.trim(),
          email,
          id: idUser,
          idUser,
          role: 'user',
        };

        return this.http.post<User>(USERS_URL, newUser).pipe(
          map((createdUser) =>
            this.setAuthenticatedUser({ ...createdUser, role: 'user' }),
          ),
        );
      }),
    );
  }

  getCurrentUser(): AuthenticatedUser | null {
    return this.currentUser();
  }

  logout(): void {
    this.currentUser.set(null);
    sessionStorage.removeItem(SESSION_USER_KEY);
  }

  private setAuthenticatedUser(user: User): AuthenticatedUser {
    const authenticatedUser: AuthenticatedUser = {
      idUser: user.idUser,
      nom: user.nom,
      prenom: user.prenom,
      email: user.email,
      role: user.role,
    };
    this.currentUser.set(authenticatedUser);
    sessionStorage.setItem(SESSION_USER_KEY, JSON.stringify(authenticatedUser));
    return authenticatedUser;
  }

  private readCurrentUser(): AuthenticatedUser | null {
    const storedUser = sessionStorage.getItem(SESSION_USER_KEY);
    if (!storedUser) {
      return null;
    }

    try {
      const parsedUser: unknown = JSON.parse(storedUser);
      if (isAuthenticatedUser(parsedUser)) {
        return parsedUser;
      }
    } catch {
      sessionStorage.removeItem(SESSION_USER_KEY);
      return null;
    }

    sessionStorage.removeItem(SESSION_USER_KEY);
    return null;
  }
}
