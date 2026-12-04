import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { categoryNamesMatch } from '../../models/categorie';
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
  @Input() categories: string[] = [];
  @Input() categoryRename: { previousName: string; newName: string } | null = null;
  @Output() save = new EventEmitter<ProductFormSubmission>();
  @Output() cancel = new EventEmitter<void>();

  formProduct: ProductFormDraft = this.createEmptyProduct();

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['produit']) {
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

    if (
      changes['categoryRename'] &&
      this.categoryRename &&
      categoryNamesMatch(
        this.formProduct.categorie,
        this.categoryRename.previousName,
      )
    ) {
      this.formProduct = {
        ...this.formProduct,
        categorie: this.categoryRename.newName,
      };
    }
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

