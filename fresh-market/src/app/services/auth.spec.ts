import { TestBed } from '@angular/core/testing';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { User } from '../models/user';
import { AuthService, EmailAlreadyRegisteredError } from './auth';

describe('AuthService', () => {
  let service: AuthService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
    sessionStorage.clear();
  });

  it('authenticates users loaded from the users API', () => {
    let authenticated = false;
    service.login(' CLIENT@GMAIL.COM ', 'client123').subscribe((result) => {
      authenticated = result;
    });

    httpTestingController.expectOne('http://localhost:3000/users').flush([
      {
        idUser: 2,
        nom: 'Client',
        prenom: 'Demo',
        email: 'client@gmail.com',
        password: 'client123',
        role: 'user',
      },
    ] satisfies User[]);

    expect(authenticated).toBe(true);
    expect(service.isAuthenticated()).toBe(true);
    expect(service.isAdmin()).toBe(false);
  });

  it('creates a client account and signs the client in', () => {
    const details = {
      nom: '  Martin ',
      prenom: ' Alice ',
      email: ' ALICE@example.com ',
      password: 'motdepasse123',
    };
    let authenticatedUser:
      | Pick<User, 'idUser' | 'nom' | 'prenom' | 'email' | 'role'>
      | undefined;
    service.register(details).subscribe((user) => {
      authenticatedUser = user;
    });

    httpTestingController.expectOne('http://localhost:3000/users').flush([
      {
        idUser: 1,
        nom: 'Admin',
        prenom: 'Fresh Market',
        email: 'admin@gmail.com',
        password: '1234',
        role: 'admin',
      },
      {
        idUser: 2,
        nom: 'Client',
        prenom: 'Demo',
        email: 'client@gmail.com',
        password: 'client123',
        role: 'user',
      },
    ] satisfies User[]);

    const request = httpTestingController.expectOne('http://localhost:3000/users');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      idUser: 3,
      id: 3,
      nom: 'Martin',
      prenom: 'Alice',
      email: 'alice@example.com',
      password: 'motdepasse123',
      role: 'user',
    });
    request.flush(request.request.body);

    expect(authenticatedUser?.role).toBe('user');
    expect(service.isAuthenticated()).toBe(true);
    expect(service.isAdmin()).toBe(false);
    expect(sessionStorage.getItem('fresh-market-user')).not.toContain('password');
  });

  it('rejects duplicate email addresses regardless of letter case', () => {
    let registrationError: unknown;
    service
      .register({
        nom: 'Client',
        prenom: 'Deux',
        email: 'CLIENT@GMAIL.COM',
        password: 'motdepasse123',
      })
      .subscribe({ error: (error: unknown) => (registrationError = error) });

    httpTestingController.expectOne('http://localhost:3000/users').flush([
      {
        idUser: 2,
        nom: 'Client',
        prenom: 'Demo',
        email: 'client@gmail.com',
        password: 'client123',
        role: 'user',
      },
    ] satisfies User[]);

    expect(registrationError).toBeInstanceOf(EmailAlreadyRegisteredError);
    httpTestingController.expectNone({
      method: 'POST',
      url: 'http://localhost:3000/users',
    });
  });
});
