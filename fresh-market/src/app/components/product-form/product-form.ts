import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Produit } from '../../models/produit';

type ProductFormDraft = Omit<Produit, 'id' | 'prix' | 'quantite' | 'categorie'> & {
  prix: number | null;
  quantite: number | null;
  categorie: string;
};

export type ProductFormSubmission = Omit<Produit, 'id' | 'categorie'> & {
  id?: number;
  categorie: string;
};

@Component({
  selector: 'app-product-form',
  imports: [FormsModule],
  templateUrl: './product-form.html',
  styleUrl: './product-form.css',
})
export class ProductForm implements OnChanges {
  @Input() produit: Produit | null = null;
  @Input() categories = ['Fruits', 'Légumes', 'Épices'];
  @Output() save = new EventEmitter<ProductFormSubmission>();
  @Output() cancel = new EventEmitter<void>();

  formProduct: ProductFormDraft = this.createEmptyProduct();

  ngOnChanges(): void {
    this.formProduct = this.produit
      ? {
          nom: this.produit.nom,
          description: this.produit.description,
          prix: this.produit.prix,
          quantite: this.produit.quantite,
          imageUrl: this.produit.imageUrl,
          categorie: this.produit.categorie ?? '',
        }
      : this.createEmptyProduct();
  }

  onSubmit(form: NgForm): void {
    const { prix, quantite, categorie } = this.formProduct;
    if (form.invalid || prix === null || quantite === null || !categorie) {
      return;
    }

    this.save.emit({
      ...this.formProduct,
      prix,
      quantite,
      ...(this.produit ? { id: this.produit.id } : {}),
    });
  }

  private createEmptyProduct(): ProductFormDraft {
    return {
      nom: '',
      description: '',
      prix: null,
      quantite: null,
      imageUrl: '',
      categorie: '',
    };
  }
}

