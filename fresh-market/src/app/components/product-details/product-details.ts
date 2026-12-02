import { CurrencyPipe } from '@angular/common';
import { Component, Input, output } from '@angular/core';
import { Produit } from '../../models/produit';

@Component({
  selector: 'app-product-details',
  imports: [CurrencyPipe],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css',
})
export class ProductDetails {
  @Input() produit!: Produit;
  close = output<void>();

  closeDetails() {
    this.close.emit();
  }
}
