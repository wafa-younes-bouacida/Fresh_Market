import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { LignePanier } from '../../models/panier';
import { Produit } from '../../models/produit';
import { AuthService } from '../../services/auth';
import { PanierService } from '../../services/panier-service';
import { Productservice } from '../../services/productservice';

import { Panier } from './panier';

describe('Panier', () => {
  let component: Panier;
  let fixture: ComponentFixture<Panier>;
  let getCartCalls: number;
  let updateQuantityCalls: number;
  let panierServiceMock: Pick<
    PanierService,
    'getPanierByUserId' | 'updateQuantity'
  >;

  beforeEach(async () => {
    getCartCalls = 0;
    updateQuantityCalls = 0;
    panierServiceMock = {
      getPanierByUserId: () => {
        getCartCalls += 1;
        return of([]);
      },
      updateQuantity: (ligne, quantite) => {
        updateQuantityCalls += 1;
        return of({ ...ligne, quantite });
      },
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
          useValue: panierServiceMock,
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

  it('updates the displayed quantity without reloading the cart', () => {
    const ligne: LignePanier = {
      id: 8,
      idUser: 2,
      idProduit: 1,
      quantite: 1,
    };
    const produit: Produit = {
      id: 1,
      nom: 'Pommes',
      description: 'Pommes fraîches.',
      prix: 2.5,
      quantite: 5,
      imageUrl: 'pommes.jpg',
    };
    const cartLoadCount = getCartCalls;

    component.items.set([{ ligne, produit }]);
    component.changeQuantity({ ligne, produit }, 1);

    expect(updateQuantityCalls).toBe(1);
    expect(component.items()[0].ligne.quantite).toBe(2);
    expect(getCartCalls).toBe(cartLoadCount);
  });
});
