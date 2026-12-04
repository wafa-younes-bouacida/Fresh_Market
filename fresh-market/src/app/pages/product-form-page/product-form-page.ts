import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductForm, ProductFormSubmission } from '../../components/product-form/product-form';
import { Categorie, categoryNamesMatch } from '../../models/categorie';
import { Produit } from '../../models/produit';
import { CategorieService } from '../../services/categorie';
import { Productservice } from '../../services/productservice';

@Component({
  selector: 'app-product-form-page',
  imports: [ProductForm],
  templateUrl: './product-form-page.html',
})
export class ProductFormPage implements OnInit {
  private readonly categorieService = inject(CategorieService);
  private readonly productService = inject(Productservice);
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly isEditing = this.route.snapshot.paramMap.has('id');
  readonly produit = signal<Produit | null>(null);
  readonly categories = signal<string[]>([]);
  readonly categoryRename =
    signal<{ previousName: string; newName: string } | null>(null);
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');

  ngOnInit(): void {
    this.categorieService.categoriesChanged$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((categories) => this.updateCategories(categories));
    this.productService.categoryRenamed$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ previousName, newName }) => {
        this.categoryRename.set({ previousName, newName });
        this.categories.update((categories) => {
          const updatedCategories = categories.filter(
            (categorie) => !categoryNamesMatch(categorie, previousName),
          );
          if (
            !updatedCategories.some((categorie) =>
              categoryNamesMatch(categorie, newName),
            )
          ) {
            updatedCategories.push(newName);
          }
          return updatedCategories;
        });
      });
    this.loadCategories();

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam === null) {
      return;
    }

    const productId = Number(idParam);
    if (!Number.isSafeInteger(productId) || productId <= 0) {
      this.errorMessage.set('L’identifiant du produit est invalide.');
      return;
    }

    this.isLoading.set(true);
    this.productService.getProductById(productId).subscribe({
      next: (produit) => {
        this.produit.set(produit);
        this.addProductCategoryIfMissing(produit.categorie);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Impossible de charger le produit à modifier.');
        this.isLoading.set(false);
      },
    });
  }

  private loadCategories(): void {
    this.categorieService.getCategories().subscribe({
      next: (categories) => this.updateCategories(categories),
      error: (error: unknown) => {
        console.error('Impossible de charger les catégories.', error);
        this.errorMessage.set('Impossible de charger les catégories.');
      },
    });
  }

  private updateCategories(categories: Categorie[]): void {
    this.categories.set(categories.map((categorie) => categorie.nom));
    this.addProductCategoryIfMissing(this.produit()?.categorie);
  }

  private addProductCategoryIfMissing(productCategory: string | undefined): void {
    if (
      productCategory &&
      !this.categories().some((nom) => categoryNamesMatch(nom, productCategory))
    ) {
      this.categories.update((categories) => [...categories, productCategory]);
    }
  }

  saveProduct(product: ProductFormSubmission): void {
    const { id, ...newProduct } = product;
    this.errorMessage.set('');

    const saveRequest =
      id === undefined
        ? this.productService.addProduct(newProduct)
        : this.productService.updateProduct({ ...newProduct, id });

    saveRequest.subscribe({
      next: () => {
        void this.router.navigateByUrl('/');
      },
      error: () => {
        this.errorMessage.set(
          id === undefined
            ? 'L’ajout du produit a échoué. Vérifie que le serveur API est lancé.'
            : 'La mise à jour du produit a échoué. Vérifie que le serveur API est lancé.',
        );
      },
    });
  }

  cancel(): void {
    void this.router.navigateByUrl('/');
  }
}
