import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { Home } from './home';

describe('Home', () => {
  let component: Home;
  let fixture: ComponentFixture<Home>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
    fixture.detectChanges();
    TestBed.inject(HttpTestingController)
      .expectOne('/db.json')
      .flush({
        produits: [
          {
            id: 1,
            nom: 'Pommes',
            description: 'Pommes rouges fraîches et croquantes.',
            prix: 2.5,
            quantite: 20,
            imageUrl: 'pommes.jpg',
          },
          {
            id: 2,
            nom: 'Bananes',
            description: 'Bananes mûres.',
            prix: 1.8,
            quantite: 35,
            imageUrl: 'bananes.jpg',
          },
        ],
      });
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the product list', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Pommes');
  });

  it('should filter by product name as soon as the first letter is typed', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector('#product-search') as HTMLInputElement;
    input.value = 'p';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(compiled.textContent).toContain('Pommes');
    expect(compiled.textContent).not.toContain('Bananes');
  });

  it('should not search product descriptions', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector('#product-search') as HTMLInputElement;
    input.value = 'mûres';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(compiled.textContent).toContain('Aucun produit ne correspond');
    expect(compiled.textContent).not.toContain('Bananes');
  });
});
