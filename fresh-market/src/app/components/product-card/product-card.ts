import { CurrencyPipe } from '@angular/common';
import { Component, Input, signal } from '@angular/core';
import { Produit } from '../../models/produit';
import { ProductDetails } from '../product-details/product-details';

@Component({
  selector: 'app-product-card',
  imports: [CurrencyPipe, ProductDetails],
  templateUrl: './product-card.html',
  styleUrl: './product-card.css',
})
export class ProductCard {
  @Input() produit!: Produit;
  selectedProduct = signal<Produit | null>(null);

  showDetails(produit: Produit) {
    this.selectedProduct.set(produit);
  }

  closeDetails() {
    this.selectedProduct.set(null);
  }
}
