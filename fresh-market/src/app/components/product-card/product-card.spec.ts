import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { of } from 'rxjs';

import { ProductCard } from './product-card';
import { AuthService } from '../../services/auth';
import { PanierService } from '../../services/panier-service';

registerLocaleData(localeFr, 'fr-FR');

describe('ProductCard', () => {
  let component: ProductCard;
  let fixture: ComponentFixture<ProductCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductCard],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            getCurrentUser: () => null,
            isAuthenticated: () => false,
            isAdmin: () => false,
          },
        },
        {
          provide: PanierService,
          useValue: { addToPanier: () => of({}) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductCard);
    component = fixture.componentInstance;
    component.produit = {
      id: 1,
      nom: 'Pommes',
      description: 'Pommes fraîches.',
      prix: 2.5,
      quantite: 20,
      imageUrl: 'pommes.jpg',
    };
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display and close product details', () => {
    const buttons = fixture.nativeElement.querySelectorAll('button');
    buttons[1].click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Pommes fraîches.');

    fixture.nativeElement.querySelector('app-product-details .product-details__close').click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-product-details')).toBeNull();
  });

  it('updates open product details when the product input changes', () => {
    component.showDetails(component.produit);
    fixture.detectChanges();

    fixture.componentRef.setInput('produit', {
      ...component.produit,
      categorie: 'Fruits frais',
    });
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('app-product-details').textContent,
    ).toContain('Fruits frais');
  });
});
