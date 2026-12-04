import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { LignePanier } from '../../models/panier';
import { Produit } from '../../models/produit';
import { AuthService } from '../../services/auth';
import { PanierService } from '../../services/panier-service';
import { Productservice } from '../../services/productservice';
import { vi } from 'vitest';

import { Panier } from './panier';

registerLocaleData(localeFr, 'fr-FR');

describe('Panier', () => {
  let component: Panier;
  let fixture: ComponentFixture<Panier>;
  let panierApi: Pick<
    PanierService,
    'getPanierByUserId' | 'updateQuantity' | 'deleteFromPanier' | 'emptyCart'
  >;

  beforeEach(async () => {
    panierApi = {
      getPanierByUserId: () => of([]),
      updateQuantity: (ligne, quantite) => of({ ...ligne, quantite }),
      deleteFromPanier: () => of(undefined),
      emptyCart: () => of(undefined),
    };

    await TestBed.configureTestingModule({
      imports: [Panier],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: { getCurrentUser: () => ({ idUser: 2 }) },
        },
        {
          provide: PanierService,
          useValue: panierApi,
        },
        {
          provide: Productservice,
          useValue: { getProducts: () => of([]) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Panier);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the empty-cart state when the client has no cart lines', () => {
    expect(fixture.nativeElement.textContent).toContain('Ton panier est vide');
  });

  it('updates quantity in place without navigating away from the cart', () => {
    const ligne: LignePanier = {
      id: 8,
      idUser: 2,
      idProduit: 3,
      quantite: 1,
    };
    const produit: Produit = {
      id: 3,
      nom: 'Oranges',
      description: 'Oranges fraîches',
      prix: 2.4,
      quantite: 10,
      imageUrl: 'oranges.jpg',
    };
    const updateSpy = vi.spyOn(panierApi, 'updateQuantity');
    const router = TestBed.inject(Router);
    const currentUrl = router.url;
    component.items.set([{ ligne, produit }]);
    fixture.detectChanges();

    fixture.nativeElement
      .querySelector('[aria-label="Augmenter la quantité de Oranges"]')
      .click();
    fixture.detectChanges();

    expect(updateSpy).toHaveBeenCalledWith(ligne, 2, produit.quantite);
    expect(component.items()[0].ligne.quantite).toBe(2);
    expect(router.url).toBe(currentUrl);
    expect(fixture.nativeElement.textContent).toContain('4,80');
  });
});
