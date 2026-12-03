import { CurrencyPipe } from '@angular/common';
import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  Output,
  signal,
  SimpleChanges,
} from '@angular/core';
import { Router } from '@angular/router';
import { Produit } from '../../models/produit';
import { AuthService } from '../../services/auth';
import { PanierService } from '../../services/panier-service';
import { ProductDetails } from '../product-details/product-details';

@Component({
  selector: 'app-product-card',
  imports: [CurrencyPipe, ProductDetails],
  templateUrl: './product-card.html',
  styleUrl: './product-card.css',
})
export class ProductCard implements OnChanges {
  @Input() produit!: Produit;
  @Output() deleteProduct = new EventEmitter<number>();
  readonly authService = inject(AuthService);
  readonly cartFeedback = signal<string | null>(null);
  readonly cartFeedbackError = signal(false);
  readonly cartAdding = signal(false);
  selectedProduct = signal<Produit | null>(null);
  private readonly router = inject(Router);
  private readonly panierService = inject(PanierService);

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['produit']) {
      return;
    }

    const selectedProduct = this.selectedProduct();
    if (selectedProduct?.id === this.produit.id) {
      this.selectedProduct.set(this.produit);
    }
  }

  showDetails(produit: Produit) {
    this.selectedProduct.set(produit);
  }

  closeDetails() {
    this.selectedProduct.set(null);
  }

  addProductToCart(produit: Produit): void {
    const user = this.authService.getCurrentUser();
    if (!user || user.role !== 'user') {
      void this.router.navigate(['/login']);
      return;
    }

    this.cartFeedback.set(null);
    this.cartAdding.set(true);
    this.panierService.addToPanier(user.idUser, produit).subscribe({
      next: () => {
        this.cartFeedbackError.set(false);
        this.cartFeedback.set(`${produit.nom} a été ajouté au panier.`);
        this.cartAdding.set(false);
      },
      error: (error: unknown) => {
        this.cartFeedbackError.set(true);
        this.cartFeedback.set(
          error instanceof Error
            ? error.message
            : 'Impossible d’ajouter ce produit au panier.',
        );
        this.cartAdding.set(false);
      },
    });
  }

  addProductFromDetails(produit: Produit): void {
    this.addProductToCart(produit);
    this.closeDetails();
  }

  editProduct(productId: number): void {
    void this.router.navigate(['/product-form', productId]);
  }
}
