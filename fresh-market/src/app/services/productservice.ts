import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { Produit } from '../models/produit';

type NouveauProduit = Omit<Produit, 'id'>;

export interface CategoryRenameEvent {
  products: Produit[];
  previousName: string;
  newName: string;
}

@Injectable({
  providedIn: 'root',
})
export class Productservice {
  private readonly http = inject(HttpClient);
  private readonly produitsUrl = 'http://localhost:3000/produits';
  private readonly categoryRenameSubject = new Subject<CategoryRenameEvent>();
  readonly categoryRenamed$ = this.categoryRenameSubject.asObservable();

  notifyCategoryRenamed(event: CategoryRenameEvent): void {
    this.categoryRenameSubject.next(event);
  }

  getProducts(): Observable<Produit[]> {
    return this.http.get<Produit[]>(this.produitsUrl);
  }

  getProductById(productId: number): Observable<Produit> {
    return this.http.get<Produit>(`${this.produitsUrl}/${productId}`);
  }

  addProduct(product: NouveauProduit): Observable<Produit> {
    return this.http.post<Produit>(this.produitsUrl, product);
  }

  updateProduct(product: Produit): Observable<Produit> {
    return this.http.put<Produit>(`${this.produitsUrl}/${product.id}`, product);
  }

  deleteProduct(productId: number): Observable<void> {
    return this.http.delete<void>(`${this.produitsUrl}/${productId}`);
  }
}
