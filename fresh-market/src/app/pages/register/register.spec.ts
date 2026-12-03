import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { Register } from './register';

describe('Register', () => {
  let component: Register;
  let fixture: ComponentFixture<Register>;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    httpTestingController = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    httpTestingController.verify();
    sessionStorage.clear();
  });

  it('creates the registration form', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Créer un compte');
    expect(fixture.nativeElement.querySelector('#register-password-confirmation')).toBeTruthy();
  });

  it('rejects mismatched passwords without sending a registration request', async () => {
    const values: Record<string, string> = {
      'register-nom': 'Martin',
      'register-prenom': 'Alice',
      'register-email': 'alice@example.com',
      'register-password': 'motdepasse123',
      'register-password-confirmation': 'different123',
    };
    for (const [id, value] of Object.entries(values)) {
      const input = fixture.nativeElement.querySelector(`#${id}`);
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    fixture.detectChanges();
    await fixture.whenStable();

    fixture.nativeElement
      .querySelector('form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(component.errorMessage()).toBe('Les mots de passe ne correspondent pas.');
    httpTestingController.expectNone('http://localhost:3000/users');
  });
});
