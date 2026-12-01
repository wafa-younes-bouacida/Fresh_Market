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
  produitsFiltres = computed(() => {
    const terme = this.termeRecherche().trim().toLocaleLowerCase();

    if (!terme) {
      return this.produits();
    }

    return this.produits().filter((produit) =>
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
}
