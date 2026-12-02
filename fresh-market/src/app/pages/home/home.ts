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
  categories = computed(() => [
    'Tous',
    ...new Set(
      this.produits()
        .map((produit) => produit.categorie)
        .filter((categorie): categorie is string => Boolean(categorie)),
    ),
  ]);
  categorieSelectionnee = signal('Tous');
  produitsFiltres = computed(() => {
    const terme = this.termeRecherche().trim().toLocaleLowerCase();
    const categorie = this.categorieSelectionnee();

    return this.produits().filter((produit) =>
      (categorie === 'Tous' || produit.categorie === categorie) &&
      produit.nom.toLocaleLowerCase().includes(terme),
    );
  });

  constructor(private http: HttpClient) {}

  rechercherProduits(terme: string): void {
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
    this.categorieSelectionnee.set(categorie);
  }

  nombreProduitsParCategorie(categorie: string): number {
    if (categorie === 'Tous') {
      return this.produits().length;
    }

    return this.produits().filter((produit) => produit.categorie === categorie).length;
  }
}
