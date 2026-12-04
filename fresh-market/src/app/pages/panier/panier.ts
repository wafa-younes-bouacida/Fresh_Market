import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { LignePanier } from '../../models/panier';
import { Produit } from '../../models/produit';
import { AuthService } from '../../services/auth';
import { PanierService } from '../../services/panier-service';
import { Productservice } from '../../services/productservice';

interface PanierItemView {
  ligne: LignePanier;
  produit: Produit | null;
}

@Component({
  selector: 'app-panier',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './panier.html',
  styleUrl: './panier.css',
})
export class Panier implements OnInit {
  private readonly panierService = inject(PanierService);
  private readonly productService = inject(Productservice);
  private readonly authService = inject(AuthService);

  readonly items = signal<PanierItemView[]>([]);
  readonly loading = signal(true);
  readonly busyItemId = signal<number | null>(null);
  readonly emptying = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly statusMessage = signal<string | null>(null);
  readonly totalItems = computed(() =>
    this.items().reduce((total, item) => total + item.ligne.quantite, 0),
  );
  readonly totalPrice = computed(() =>
    this.items().reduce(
      (total, item) =>
        total + (item.produit ? item.produit.prix * item.ligne.quantite : 0),
      0,
    ),
  );

  ngOnInit(): void {
    this.loadCart();
  }

  changeQuantity(
    item: PanierItemView,
    difference: number,
    event?: MouseEvent,
  ): void {
    event?.preventDefault();
    if (!item.produit || this.busyItemId() !== null || this.emptying()) {
      return;
    }

    const quantite = item.ligne.quantite + difference;
    if (quantite < 1) {
      return;
    }

    this.errorMessage.set(null);
    this.statusMessage.set(null);
    this.busyItemId.set(item.ligne.id);
    this.items.update((items) =>
      items.map((currentItem) =>
        currentItem.ligne.id === item.ligne.id
          ? { ...currentItem, ligne: { ...currentItem.ligne, quantite } }
          : currentItem,
      ),
    );

    this.panierService
      .updateQuantity(item.ligne, quantite, item.produit.quantite)
      .subscribe({
        next: (ligneMiseAJour) => {
          this.items.update((items) =>
            items.map((currentItem) =>
              currentItem.ligne.id === ligneMiseAJour.id
                ? { ...currentItem, ligne: ligneMiseAJour }
                : currentItem,
            ),
          );
          this.busyItemId.set(null);
        },
        error: (error: unknown) => {
          this.items.update((items) =>
            items.map((currentItem) =>
              currentItem.ligne.id === item.ligne.id
                ? { ...currentItem, ligne: item.ligne }
                : currentItem,
            ),
          );
          this.errorMessage.set(
            this.getErrorMessage(error, 'Impossible de modifier la quantité.'),
          );
          this.busyItemId.set(null);
        },
      });
  }

  removeFromCart(item: PanierItemView): void {
    if (this.busyItemId() !== null || this.emptying()) {
      return;
    }

    this.errorMessage.set(null);
    this.statusMessage.set(null);
    this.busyItemId.set(item.ligne.id);

    this.panierService.deleteFromPanier(item.ligne.id).subscribe({
      next: () => {
        this.items.update((items) =>
          items.filter((currentItem) => currentItem.ligne.id !== item.ligne.id),
        );
        this.statusMessage.set(
          `${item.produit?.nom ?? 'Le produit'} a été supprimé du panier.`,
        );
        this.busyItemId.set(null);
      },
      error: (error: unknown) => {
        this.errorMessage.set(
          this.getErrorMessage(error, 'Impossible de supprimer ce produit.'),
        );
        this.busyItemId.set(null);
      },
    });
  }

  emptyCart(): void {
    const idUser = this.authService.getCurrentUser()?.idUser;
    if (idUser === undefined || this.items().length === 0 || this.busyItemId() !== null) {
      return;
    }

    this.errorMessage.set(null);
    this.statusMessage.set(null);
    this.emptying.set(true);

    this.panierService.emptyCart(idUser).subscribe({
      next: () => {
        this.items.set([]);
        this.statusMessage.set('Ton panier a été vidé.');
        this.emptying.set(false);
      },
      error: (error: unknown) => {
        this.errorMessage.set(
          this.getErrorMessage(error, 'Impossible de vider le panier.'),
        );
        this.emptying.set(false);
      },
    });
  }

  private loadCart(): void {
    const idUser = this.authService.getCurrentUser()?.idUser;
    if (idUser === undefined) {
      this.errorMessage.set('Connecte-toi pour consulter ton panier.');
      this.loading.set(false);
      return;
    }

    forkJoin({
      lignes: this.panierService.getPanierByUserId(idUser),
      produits: this.productService.getProducts(),
    }).subscribe({
      next: ({ lignes, produits }) => {
        this.items.set(
          lignes.map((ligne) => ({
            ligne,
            produit: produits.find((produit) => produit.id === ligne.idProduit) ?? null,
          })),
        );
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.errorMessage.set(
          this.getErrorMessage(error, 'Impossible de charger le panier.'),
        );
        this.loading.set(false);
      },
    });
  }

  private getErrorMessage(error: unknown, fallback: string): string {
    return error instanceof Error ? error.message : fallback;
  }
}
