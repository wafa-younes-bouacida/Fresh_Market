import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { of, Subject } from 'rxjs';
import { vi } from 'vitest';
import { ProductForm } from '../../components/product-form/product-form';
import { Categorie } from '../../models/categorie';
import { CategoryRenameEvent, Productservice } from '../../services/productservice';
import { CategorieService } from '../../services/categorie';
import { ProductFormPage } from './product-form-page';

describe('ProductFormPage', () => {
  let fixture: ComponentFixture<ProductFormPage>;
  let categoryRenameSubject: Subject<CategoryRenameEvent>;
  let categorieService: {
    categoriesChanged$: Subject<Categorie[]>;
    getCategories: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    categoryRenameSubject = new Subject<CategoryRenameEvent>();
    categorieService = {
      categoriesChanged$: new Subject<Categorie[]>(),
      getCategories: vi.fn(() => of([{ id: 1, nom: 'Fruits' }])),
    };

    await TestBed.configureTestingModule({
      imports: [ProductFormPage],
      providers: [
        { provide: CategorieService, useValue: categorieService },
        {
          provide: Productservice,
          useValue: {
            categoryRenamed$: categoryRenameSubject.asObservable(),
            getProductById: vi.fn(),
            addProduct: vi.fn(),
            updateProduct: vi.fn(),
          },
        },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({}) } },
        },
        { provide: Router, useValue: { navigateByUrl: vi.fn() } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductFormPage);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('updates category options and the selected draft after a rename', () => {
    const form = fixture.debugElement.query(By.directive(ProductForm))
      .componentInstance as ProductForm;
    form.formProduct = {
      ...form.formProduct,
      nom: 'Produit en cours',
      categorie: 'Fruits',
    };

    categoryRenameSubject.next({
      products: [],
      previousName: 'Fruits',
      newName: 'Fruits frais',
    });
    fixture.detectChanges();

    expect(fixture.componentInstance.categories()).toEqual(['Fruits frais']);
    expect(form.formProduct.nom).toBe('Produit en cours');
    expect(form.formProduct.categorie).toBe('Fruits frais');
  });
});
