import { DestroyRef, Component, computed, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ProductCard } from '../../components/product-card/product-card';
import { SearchBar } from '../../components/search-bar/search-bar';
import { Categorie, categoryNamesMatch } from '../../models/categorie';
import { Produit } from '../../models/produit';
import { CategorieService } from '../../services/categorie';
import { Productservice } from '../../services/productservice';

@Component({
  selector: 'app-home',
  imports: [ProductCard, SearchBar],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  private readonly categorieService = inject(CategorieService);
  private readonly productService = inject(Productservice);
  private readonly destroyRef = inject(DestroyRef);
  produits = signal<Produit[]>([]);
  categoriesEnregistrees = signal<Categorie[]>([]);
  erreurChargement = signal<string | null>(null);
  erreurChargementCategories = signal<string | null>(null);
  erreurSuppression = signal<string | null>(null);
  termeRecherche = signal('');
  triPrix = signal<'asc' | 'desc' | null>(null);
  prixMin = signal<number | null>(null);
  prixMax = signal<number | null>(null);
  pageActuelle = signal(1);
  produitsParPage = signal(6);

  categories = computed(() => {
    const categoriesEnregistrees = this.categoriesEnregistrees().map(
      (categorie) => categorie.nom,
    );
    const categoriesProduits: string[] = [];

    for (const produit of this.produits()) {
      const nom = produit.categorie?.trim();
      if (
        nom &&
        !categoriesEnregistrees.some((categorie) =>
          categoryNamesMatch(categorie, nom),
        ) &&
        !categoriesProduits.some((categorie) =>
          categoryNamesMatch(categorie, nom),
        )
      ) {
        categoriesProduits.push(nom);
      }
    }

    return ['Tous', ...categoriesEnregistrees, ...categoriesProduits];
  });
  produitsTries= computed(() => {
    const produitsFiltres = this.produitsFiltres();
    if (this.triPrix() === 'asc') {
      return [...produitsFiltres].sort((a, b) => a.prix - b.prix);
    } else if (this.triPrix() === 'desc') {
      return [...produitsFiltres].sort((a, b) => b.prix - a.prix);
    }
    return produitsFiltres;
  });


  
  categorieSelectionnee = signal('Tous');
  produitsFiltres = computed(() => {
    const terme = this.termeRecherche().trim().toLocaleLowerCase();
    const categorie = this.categorieSelectionnee();
    const prixMin = this.prixMin();
    const prixMax = this.prixMax();
    return this.produits().filter((produit) =>
      (categorie === 'Tous' ||
        categoryNamesMatch(produit.categorie ?? '', categorie)) &&
      produit.nom.toLocaleLowerCase().startsWith(terme)&& (prixMin === null || produit.prix >= prixMin) && (prixMax === null || produit.prix <= prixMax)
    );
  });
  

 totalPages = computed(() =>
  Math.ceil(this.produitsTries().length / this.produitsParPage())
);

pagesVisibles = computed<Array<number | null>>(() => {
  const total = this.totalPages();
  const current = this.pageActuelle();

  if (total <= 5) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  if (current <= 3) {
    return [1, 2, 3, null, total];
  }

  if (current >= total - 2) {
    return [1, null, total - 2, total - 1, total];
  }

  return [1, null, current - 1, current, current + 1, null, total];
});

produitsPagines = computed(() => {
  const debut = (this.pageActuelle() - 1) * this.produitsParPage();
  const fin = debut + this.produitsParPage();
  return this.produitsTries().slice(debut, fin);
});

  rechercherProduits(terme: string): void {
    this.pageActuelle.set(1);
    this.termeRecherche.set(terme);
  }

  ngOnInit(): void {
    this.categorieService.categoriesChanged$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((categories) => {
        this.categoriesEnregistrees.set(categories);
        const selectedCategory = this.categorieSelectionnee();
        if (
          selectedCategory !== 'Tous' &&
          !this.categories().some((categorie) =>
            categoryNamesMatch(categorie, selectedCategory),
          )
        ) {
          this.categorieSelectionnee.set('Tous');
        }
      });

    this.productService.categoryRenamed$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ products, previousName, newName }) => {
        this.produits.set(products);
        if (
          this.categorieSelectionnee() !== 'Tous' &&
          categoryNamesMatch(this.categorieSelectionnee(), previousName)
        ) {
          this.categorieSelectionnee.set(newName);
        }
      });

    this.categorieService.getCategories().subscribe({
      next: (categories) => {
        this.categoriesEnregistrees.set(categories);
      },
      error: (error: unknown) => {
        console.error('Impossible de charger les catégories.', error);
        this.erreurChargementCategories.set(
          'Impossible de charger les catégories.',
        );
      },
    });

    this.productService.getProducts().subscribe({
      next: (produits) => {
        this.produits.set(produits);
      },
      error: (error: unknown) => {
        console.error('Impossible de charger les produits depuis l’API.', error);
        this.erreurChargement.set('Impossible de charger les produits.');
      },
    });
  }

  supprimerProduit(productId: number): void {
    if (!window.confirm('Voulez-vous vraiment supprimer ce produit ?')) {
      return;
    }

    this.erreurSuppression.set(null);
    this.productService.deleteProduct(productId).subscribe({
      next: () => {
        this.produits.update((produits) =>
          produits.filter((produit) => produit.id !== productId),
        );
        if (this.pageActuelle() > this.totalPages()) {
          this.pageActuelle.set(Math.max(1, this.totalPages()));
        }
      },
      error: (error: unknown) => {
        console.error('Impossible de supprimer le produit.', error);
        this.erreurSuppression.set('La suppression du produit a échoué.');
      },
    });
  }

  trierParCategorie(categorie: string): void {
    this.pageActuelle.set(1);
    this.categorieSelectionnee.set(categorie);
  }

  nombreProduitsParCategorie(categorie: string): number {
    if (categorie === 'Tous') {
      return this.produits().length;
    }

    return this.produits().filter((produit) =>
      categoryNamesMatch(produit.categorie ?? '', categorie),
    ).length;
  }

  trierParPrix(ordre: 'asc' | 'desc' | null): void {
    this.pageActuelle.set(1);
    this.triPrix.set(ordre);
  }

  trierParPrixMin(prix: number | null): void {
    this.pageActuelle.set(1);
    this.prixMin.set(prix);
  }

  trierParPrixMax(prix: number | null): void {
    this.pageActuelle.set(1);
    this.prixMax.set(prix);
  }

  mettreAJourPrixMin(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.trierParPrixMin(input.value === '' ? null : input.valueAsNumber);
  }

  mettreAJourPrixMax(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.trierParPrixMax(input.value === '' ? null : input.valueAsNumber);
  }

  reinitialiserIntervallePrix(): void {
    this.trierParPrixMin(null);
    this.trierParPrixMax(null);
  }
  allerPageSuivante(): void {
    if (this.pageActuelle() < this.totalPages()) {
      this.pageActuelle.set(this.pageActuelle() + 1);
    }
  }

  allerPagePrecedente(): void {
    if (this.pageActuelle() > 1) {
      this.pageActuelle.set(this.pageActuelle() - 1);
    }
  }

  allerPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.pageActuelle.set(page);
    }
  }
}
