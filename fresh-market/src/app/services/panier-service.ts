import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { forkJoin, map, Observable, of, switchMap, throwError } from 'rxjs';
import { Produit } from '../models/produit';
import { LignePanier, NouvelleLignePanier } from '../models/panier';

@Injectable({
  providedIn: 'root',
})
export class PanierService {
  private readonly http = inject(HttpClient);
  private readonly url = 'http://localhost:3000/panier';

  getPanierByUserId(idUser: number): Observable<LignePanier[]> {
    return this.http.get<LignePanier[]>(this.url, {
      params: { idUser },
    });
  }

  addToPanier(idUser: number, produit: Produit): Observable<LignePanier> {
    if (!Number.isSafeInteger(idUser) || idUser <= 0) {
      return throwError(() => new Error('Connecte-toi pour ajouter un produit au panier.'));
    }

    if (produit.quantite <= 0) {
      return throwError(() => new Error('Ce produit est indisponible.'));
    }

    return this.http
      .get<LignePanier[]>(this.url, {
        params: { idUser, idProduit: produit.id },
      })
      .pipe(
        switchMap((lignes) => {
          const ligneExistante = lignes[0];

          if (ligneExistante) {
            if (ligneExistante.quantite >= produit.quantite) {
              return throwError(
                () => new Error('La quantité demandée atteint le stock disponible.'),
              );
            }

            return this.updateQuantity(
              ligneExistante,
              ligneExistante.quantite + 1,
              produit.quantite,
            );
          }

          const nouvelleLigne: NouvelleLignePanier = {
            idUser,
            idProduit: produit.id,
            quantite: 1,
          };

          return this.http.post<LignePanier>(this.url, nouvelleLigne);
        }),
      );
  }

  updateQuantity(
    ligne: LignePanier,
    quantite: number,
    stockDisponible: number,
  ): Observable<LignePanier> {
    if (!Number.isSafeInteger(quantite) || quantite < 1) {
      return throwError(() => new Error('La quantité doit être au moins égale à 1.'));
    }

    if (quantite > stockDisponible) {
      return throwError(
        () => new Error('La quantité demandée dépasse le stock disponible.'),
      );
    }

    return this.http.patch<LignePanier>(`${this.url}/${ligne.id}`, { quantite });
  }

  deleteFromPanier(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  emptyCart(idUser: number): Observable<void> {
    return this.getPanierByUserId(idUser).pipe(
      switchMap((lignes) => {
        if (lignes.length === 0) {
          return of(undefined);
        }

        return forkJoin(lignes.map((ligne) => this.deleteFromPanier(ligne.id))).pipe(
          map(() => undefined),
        );
      }),
    );
  }
}
