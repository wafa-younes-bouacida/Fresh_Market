import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Produit } from '../models/produit';
import { PanierService } from './panier-service';

describe('PanierService', () => {
  let service: PanierService;
  let http: HttpTestingController;
  const produit: Produit = {
    id: 12,
    nom: 'Pommes',
    description: 'Pommes fraîches',
    prix: 2.5,
    quantite: 4,
    imageUrl: 'pommes.jpg',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(PanierService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('creates a cart line for a product not already in the cart', () => {
    service.addToPanier(3, produit).subscribe((ligne) => {
      expect(ligne).toEqual({ id: 1, idUser: 3, idProduit: 12, quantite: 1 });
    });

    const lookup = http.expectOne(
      (request) =>
        request.url === 'http://localhost:3000/panier' &&
        request.params.get('idUser') === '3' &&
        request.params.get('idProduit') === '12',
    );
    expect(lookup.request.method).toBe('GET');
    lookup.flush([]);

    const create = http.expectOne('http://localhost:3000/panier');
    expect(create.request.method).toBe('POST');
    expect(create.request.body).toEqual({
      idUser: 3,
      idProduit: 12,
      quantite: 1,
    });
    create.flush({ id: 1, idUser: 3, idProduit: 12, quantite: 1 });
  });

  it('increments an existing cart line instead of creating a duplicate', () => {
    service.addToPanier(3, produit).subscribe((ligne) => {
      expect(ligne.quantite).toBe(2);
    });

    const lookup = http.expectOne(
      (request) =>
        request.url === 'http://localhost:3000/panier' &&
        request.params.get('idUser') === '3' &&
        request.params.get('idProduit') === '12',
    );
    lookup.flush([{ id: 7, idUser: 3, idProduit: 12, quantite: 1 }]);

    const update = http.expectOne('http://localhost:3000/panier/7');
    expect(update.request.method).toBe('PATCH');
    expect(update.request.body).toEqual({ quantite: 2 });
    update.flush({ id: 7, idUser: 3, idProduit: 12, quantite: 2 });
  });

  it('does not increase a cart line above the available stock', () => {
    let message = '';
    service.addToPanier(3, produit).subscribe({
      error: (error: Error) => {
        message = error.message;
      },
    });

    const lookup = http.expectOne(
      (request) =>
        request.url === 'http://localhost:3000/panier' &&
        request.params.get('idProduit') === '12',
    );
    lookup.flush([{ id: 7, idUser: 3, idProduit: 12, quantite: 4 }]);

    expect(message).toContain('stock');
    http.expectNone('http://localhost:3000/panier/7');
  });

  it('deletes only the current user’s cart lines when emptying the cart', () => {
    service.emptyCart(3).subscribe();

    const lookup = http.expectOne(
      (request) =>
        request.url === 'http://localhost:3000/panier' &&
        request.params.get('idUser') === '3',
    );
    lookup.flush([
      { id: 7, idUser: 3, idProduit: 12, quantite: 1 },
      { id: 8, idUser: 3, idProduit: 13, quantite: 2 },
    ]);

    const firstDelete = http.expectOne('http://localhost:3000/panier/7');
    const secondDelete = http.expectOne('http://localhost:3000/panier/8');
    expect(firstDelete.request.method).toBe('DELETE');
    expect(secondDelete.request.method).toBe('DELETE');
    firstDelete.flush(null);
    secondDelete.flush(null);
  });
});
