import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ProductForm, ProductFormSubmission } from '../../components/product-form/product-form';
import { Productservice } from '../../services/productservice';

@Component({
  selector: 'app-product-form-page',
  imports: [ProductForm],
  templateUrl: './product-form-page.html',
})
export class ProductFormPage {
  private readonly productService = inject(Productservice);
  private readonly router = inject(Router);

  errorMessage = '';

  saveProduct(product: ProductFormSubmission): void {
    const { id, ...newProduct } = product;
    if (id !== undefined) {
      this.errorMessage = 'Impossible d’ajouter un produit avec un identifiant existant.';
      return;
    }

    this.errorMessage = '';
    this.productService.addProduct(newProduct).subscribe({
      next: () => {
        void this.router.navigateByUrl('/');
      },
      error: () => {
        this.errorMessage = 'L’ajout du produit a échoué. Vérifie que le serveur API est lancé.';
      },
    });
  }

  cancel(): void {
    void this.router.navigateByUrl('/');
  }
}
