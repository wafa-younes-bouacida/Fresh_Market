export interface Produit {
  id: number;
  nom: string;
  description: string;
  prix: number;
  quantite: number;
  imageUrl: string;
  categorie?: string;
}