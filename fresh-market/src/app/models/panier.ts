export interface LignePanier {
  id: number;
  idUser: number;
  idProduit: number;
  quantite: number;
}

export type NouvelleLignePanier = Omit<LignePanier, 'id'>;
