import { HttpClient } from '@angular/common/http';
import { Component, computed, OnInit, signal } from '@angular/core';
import { ProductCard } from '../../components/product-card/product-card';
import { SearchBar } from '../../components/search-bar/search-bar';
import { Produit } from '../../models/produit';

@Component({
  selector: 'app-home',
  imports: [ProductCard, SearchBar],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  produits = signal<Produit[]>([]);
  erreurChargement = signal<string | null>(null);
  termeRecherche = signal('');
  triPrix = signal<'asc' | 'desc' | null>(null);
  prixMin = signal<number | null>(null);
  prixMax = signal<number | null>(null);
  pageActuelle = signal(1);
  produitsParPage = signal(6);

  categories = computed(() => [
    'Tous',
    ...new Set(
      this.produits()
        .map((produit) => produit.categorie)
        .filter((categorie): categorie is string => Boolean(categorie)),
    ),
  ]);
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
      (categorie === 'Tous' || produit.categorie === categorie) && 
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

  constructor(private http: HttpClient) {}

  rechercherProduits(terme: string): void {
    this.pageActuelle.set(1);
    this.termeRecherche.set(terme);
  }

  ngOnInit(): void {
    this.http.get<{ produits: Produit[] }>('/db.json').subscribe({
      next: (data) => {
        this.produits.set(data.produits);
      },
      error: (error: unknown) => {
        console.error('Impossible de charger les produits depuis db.json.', error);
        this.erreurChargement.set('Impossible de charger les produits.');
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

    return this.produits().filter((produit) => produit.categorie === categorie).length;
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
