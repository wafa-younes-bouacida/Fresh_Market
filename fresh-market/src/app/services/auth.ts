import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { map, Observable } from 'rxjs';
import { User } from '../models/user';

const AUTH_STATE_KEY = 'fresh-market-authenticated';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  isAuthenticated = signal(sessionStorage.getItem(AUTH_STATE_KEY) === 'true');
  private readonly http = inject(HttpClient);

  login(email: string, password: string): Observable<boolean> {
    const normalizedEmail = email.trim().toLocaleLowerCase();
    this.isAuthenticated.set(false);
    sessionStorage.removeItem(AUTH_STATE_KEY);

    return this.http.get<{ users: User[] }>('/db.json').pipe(
      map(({ users }) => {
        const isValid = users.some(
          (user) =>
            user.email.toLocaleLowerCase() === normalizedEmail &&
            user.password === password,
        );
        this.isAuthenticated.set(isValid);
        if (isValid) {
          sessionStorage.setItem(AUTH_STATE_KEY, 'true');
        }
        return isValid;
      }),
    );
  }

  logout(): void {
    this.isAuthenticated.set(false);
    sessionStorage.removeItem(AUTH_STATE_KEY);
  }
  isAdmin(): Observable<boolean> {
    return this.http.get<{ users: User[] }>('/db.json').pipe(
      map(({ users }) => {
        const user = users.find((user) => user.role === 'admin');
        return !!user;
      }),
    );
  }
}
