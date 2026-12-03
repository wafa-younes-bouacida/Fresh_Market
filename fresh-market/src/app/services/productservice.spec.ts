import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Produit } from '../models/produit';
import { Productservice } from './productservice';

describe('Productservice', () => {
  let service: Productservice;
  let httpTestingController: HttpTestingController;
  const productsUrl = 'http://localhost:3000/produits';
  const product: Produit = {
    id: 54,
    nom: 'Poire',
    description: 'Poire fraîche',
    prix: 2.4,
    quantite: 10,
    imageUrl: 'https://example.com/poire.jpg',
    categorie: 'Fruits',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(Productservice);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('gets the product list', () => {
    service.getProducts().subscribe((products) => {
      expect(products).toEqual([product]);
    });

    const request = httpTestingController.expectOne(productsUrl);
    expect(request.request.method).toBe('GET');
    request.flush([product]);
  });

  it('gets a product by id', () => {
    service.getProductById(product.id).subscribe((foundProduct) => {
      expect(foundProduct).toEqual(product);
    });

    const request = httpTestingController.expectOne(`${productsUrl}/${product.id}`);
    expect(request.request.method).toBe('GET');
    request.flush(product);
  });

  it('adds a product', () => {
    const { id, ...newProduct } = product;

    service.addProduct(newProduct).subscribe((createdProduct) => {
      expect(createdProduct).toEqual(product);
    });

    const request = httpTestingController.expectOne(productsUrl);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(newProduct);
    request.flush(product);
  });

  it('updates a product by id', () => {
    service.updateProduct(product).subscribe((updatedProduct) => {
      expect(updatedProduct).toEqual(product);
    });

    const request = httpTestingController.expectOne(`${productsUrl}/${product.id}`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(product);
    request.flush(product);
  });

  it('deletes a product by id', () => {
    service.deleteProduct(product.id).subscribe();

    const request = httpTestingController.expectOne(`${productsUrl}/${product.id}`);
    expect(request.request.method).toBe('DELETE');
    request.flush(null);
  });
});
