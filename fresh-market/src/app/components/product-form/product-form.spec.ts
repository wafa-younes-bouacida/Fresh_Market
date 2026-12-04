import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Produit } from '../../models/produit';
import { ProductForm } from './product-form';

describe('ProductForm', () => {
  let component: ProductForm;
  let fixture: ComponentFixture<ProductForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductForm],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('preserves the form draft when category options change', () => {
    component.formProduct = {
      ...component.formProduct,
      nom: 'Produit en cours',
      categorie: 'Fruits',
    };

    fixture.componentRef.setInput('categories', ['Fruits', 'Légumes']);
    fixture.detectChanges();

    expect(component.formProduct.nom).toBe('Produit en cours');
    expect(component.formProduct.categorie).toBe('Fruits');
  });

  it('renames the selected category without discarding other draft fields', () => {
    const produit: Produit = {
      id: 1,
      nom: 'Pommes',
      description: 'Pommes fraîches',
      prix: 2,
      quantite: 5,
      imageUrl: 'pommes.jpg',
      categorie: 'Fruits',
    };
    fixture.componentRef.setInput('produit', produit);
    fixture.detectChanges();
    component.formProduct = {
      ...component.formProduct,
      nom: 'Pommes modifiées',
    };

    fixture.componentRef.setInput('categoryRename', {
      previousName: 'Fruits',
      newName: 'Fruits frais',
    });
    fixture.detectChanges();

    expect(component.formProduct.nom).toBe('Pommes modifiées');
    expect(component.formProduct.categorie).toBe('Fruits frais');
  });
});
