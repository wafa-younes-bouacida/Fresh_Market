import { CurrencyPipe } from '@angular/common';
import { Component, inject, Input, output } from '@angular/core';
import { Produit } from '../../models/produit';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-product-details',
  imports: [CurrencyPipe],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css',
})
export class ProductDetails {
  @Input() produit!: Produit;
  readonly authService = inject(AuthService);
  close = output<void>();
  addToCart = output<Produit>();

  closeDetails() {
    this.close.emit();
  }
}
