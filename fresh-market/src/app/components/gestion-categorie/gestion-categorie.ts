import { Component, EventEmitter, inject, OnInit, Output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  catchError,
  concatMap,
  from,
  switchMap,
  tap,
  throwError,
  toArray,
} from 'rxjs';
import { Categorie, categoryNamesMatch } from '../../models/categorie';
import { Produit } from '../../models/produit';
import { CategorieService } from '../../services/categorie';
import { Productservice } from '../../services/productservice';

@Component({
  selector: 'app-gestion-categorie',
  imports: [FormsModule],
  templateUrl: './gestion-categorie.html',
  styleUrl: './gestion-categorie.css',
})
export class GestionCategorie implements OnInit {
  private readonly categorieService = inject(CategorieService);
  private readonly productService = inject(Productservice);
  @Output() close = new EventEmitter<void>();

  readonly categories = signal<Categorie[]>([]);
  readonly categorieSelectionnee = signal<Categorie | null>(null);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');
  readonly isLoading = signal(true);
  nomCategorie = '';

  ngOnInit(): void {
    this.loadCategories();
  }

  onSubmit(): void {
    const nom = this.nomCategorie.trim();
    const selected = this.categorieSelectionnee();
    this.errorMessage.set('');
    this.successMessage.set('');

    if (!nom) {
      this.errorMessage.set('Le nom de la catégorie est obligatoire.');
      return;
    }

    const duplicate = this.categories().some(
      (categorie) =>
        categoryNamesMatch(categorie.nom, nom) &&
        categorie.id !== selected?.id,
    );
    if (duplicate) {
      this.errorMessage.set('Cette catégorie existe déjà.');
      return;
    }

    if (selected) {
      this.updateCategorie(selected, nom);
    } else {
      this.addCategorie(nom);
    }
  }

  selectCategorie(categorie: Categorie): void {
    this.categorieSelectionnee.set(categorie);
    this.nomCategorie = categorie.nom;
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  cancelUpdate(): void {
    this.categorieSelectionnee.set(null);
    this.nomCategorie = '';
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  deleteCategorie(categorie: Categorie): void {
    if (!window.confirm(`Supprimer la catégorie « ${categorie.nom} » ?`)) {
      return;
    }

    this.errorMessage.set('');
    this.successMessage.set('');
    this.productService.getProducts().subscribe({
      next: (products) => {
        if (
          products.some((product) =>
            categoryNamesMatch(product.categorie ?? '', categorie.nom),
          )
        ) {
          this.errorMessage.set(
            `La catégorie « ${categorie.nom} » est encore utilisée par des produits. Modifie ou supprime ces produits avant de supprimer la catégorie.`,
          );
          return;
        }

        this.categorieService.deleteCategorie(categorie.id).subscribe({
          next: () => {
            const remainingCategories = this.categories().filter(
              (item) => item.id !== categorie.id,
            );
            this.categories.set(remainingCategories);
            this.categorieService.notifyCategoriesChanged(remainingCategories);
            if (this.categorieSelectionnee()?.id === categorie.id) {
              this.cancelUpdate();
            }
            this.successMessage.set('La catégorie a été supprimée.');
          },
          error: (error: unknown) => {
            console.error('Impossible de supprimer la catégorie.', error);
            this.errorMessage.set('La suppression de la catégorie a échoué.');
          },
        });
      },
      error: (error: unknown) => {
        console.error('Impossible de vérifier les produits liés à la catégorie.', error);
        this.errorMessage.set(
          'Impossible de vérifier si cette catégorie est utilisée. Réessaie plus tard.',
        );
      },
    });
  }

  private loadCategories(): void {
    this.categorieService.getCategories().subscribe({
      next: (categories) => {
        this.categories.set(categories);
        this.isLoading.set(false);
      },
      error: (error: unknown) => {
        console.error('Impossible de charger les catégories.', error);
        this.errorMessage.set('Impossible de charger les catégories.');
        this.isLoading.set(false);
      },
    });
  }

  private addCategorie(nom: string): void {
    this.categorieService.addCategorie({ nom }).subscribe({
      next: (categorie) => {
        const updatedCategories = [...this.categories(), categorie];
        this.categories.set(updatedCategories);
        this.categorieService.notifyCategoriesChanged(updatedCategories);
        this.cancelUpdate();
        this.successMessage.set('La catégorie a été ajoutée.');
      },
      error: (error: unknown) => {
        console.error('Impossible d’ajouter la catégorie.', error);
        this.errorMessage.set('L’ajout de la catégorie a échoué.');
      },
    });
  }

  private updateCategorie(categorie: Categorie, nom: string): void {
    const updatedCategory = { ...categorie, nom };
    const updatedProducts: Produit[] = [];
    let productsAfterRename: Produit[] = [];
    const productUpdates = this.productService.getProducts().pipe(
      switchMap((products) => {
        const linkedProducts = products.filter(
          (product) =>
            categoryNamesMatch(product.categorie ?? '', categorie.nom),
        );
        productsAfterRename = products.map((product) => ({ ...product }));

        return from(linkedProducts).pipe(
          concatMap((product) =>
            this.productService
              .updateProduct({ ...product, categorie: nom })
              .pipe(
                tap((savedProduct) => {
                  updatedProducts.push(product);
                  const index = productsAfterRename.findIndex(
                    (item) => item.id === savedProduct.id,
                  );
                  if (index !== -1) {
                    productsAfterRename[index] = savedProduct;
                  }
                }),
              ),
          ),
          toArray(),
          switchMap(() => this.categorieService.updateCategorie(updatedCategory)),
        );
      }),
      catchError((operationError: unknown) =>
        from(updatedProducts).pipe(
          concatMap((product) => this.productService.updateProduct(product)),
          toArray(),
          catchError((rollbackError: unknown) => {
            console.error('Impossible de restaurer les produits après échec du renommage.', {
              operationError,
              rollbackError,
            });
            return throwError(
              () =>
                new Error(
                  'Le renommage a échoué et certains produits n’ont pas pu être restaurés.',
                ),
            );
          }),
          switchMap(() => throwError(() => operationError)),
        ),
      ),
    );

    productUpdates.subscribe({
      next: (savedCategory) => {
        const updatedCategories = this.categories().map((item) =>
            item.id === savedCategory.id ? savedCategory : item,
        );
        this.categories.set(updatedCategories);
        this.categorieService.notifyCategoriesChanged(updatedCategories);
        this.productService.notifyCategoryRenamed({
          products: productsAfterRename,
          previousName: categorie.nom,
          newName: nom,
        });
        this.cancelUpdate();
        this.successMessage.set('La catégorie a été modifiée.');
      },
      error: (error: unknown) => {
        console.error('Impossible de modifier la catégorie et ses produits.', error);
        this.errorMessage.set(
          'La modification a échoué. Vérifie la catégorie des produits associés : certains ont peut-être déjà été mis à jour. Vérifie aussi que le serveur API est lancé.',
        );
      },
    });
  }

}
