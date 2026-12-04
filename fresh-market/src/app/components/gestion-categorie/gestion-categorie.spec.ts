import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { vi } from 'vitest';
import { Categorie } from '../../models/categorie';
import { Produit } from '../../models/produit';
import { Productservice } from '../../services/productservice';
import { CategorieService } from '../../services/categorie';
import { GestionCategorie } from './gestion-categorie';

describe('GestionCategorie', () => {
  let component: GestionCategorie;
  let fixture: ComponentFixture<GestionCategorie>;
  let categorieService: {
    getCategories: ReturnType<typeof vi.fn>;
    addCategorie: ReturnType<typeof vi.fn>;
    updateCategorie: ReturnType<typeof vi.fn>;
    deleteCategorie: ReturnType<typeof vi.fn>;
    notifyCategoriesChanged: ReturnType<typeof vi.fn>;
  };
  let productService: {
    getProducts: ReturnType<typeof vi.fn>;
    updateProduct: ReturnType<typeof vi.fn>;
    notifyCategoryRenamed: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    categorieService = {
      getCategories: vi.fn(() => of<Categorie[]>([])),
      addCategorie: vi.fn((categorie: Omit<Categorie, 'id'>) =>
        of({ ...categorie, id: 1 }),
      ),
      updateCategorie: vi.fn((categorie: Categorie) => of(categorie)),
      deleteCategorie: vi.fn((_id: number) => of(void 0)),
      notifyCategoriesChanged: vi.fn(),
    };
    productService = {
      getProducts: vi.fn(() => of<Produit[]>([])),
      updateProduct: vi.fn((product: Produit) => of(product)),
      notifyCategoryRenamed: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [GestionCategorie],
      providers: [
        { provide: CategorieService, useValue: categorieService },
        { provide: Productservice, useValue: productService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GestionCategorie);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('keeps the modal open after adding a category', () => {
    const close = vi.fn();
    component.close.subscribe(close);
    component.nomCategorie = 'Herbes';

    component.onSubmit();

    expect(close).not.toHaveBeenCalled();
    expect(component.successMessage()).toBe('La catégorie a été ajoutée.');
    expect(categorieService.notifyCategoriesChanged).toHaveBeenCalledWith([
      { id: 1, nom: 'Herbes' },
    ]);
  });

  it('blocks deletion while products still use the category', () => {
    const categorie: Categorie = { id: 1, nom: 'Fruits' };
    const produit: Produit = {
      id: 10,
      nom: 'Pommes',
      description: 'Pommes fraîches',
      prix: 2,
      quantite: 5,
      imageUrl: 'pommes.jpg',
      categorie: 'Fruits',
    };
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    productService.getProducts.mockReturnValue(of([produit]));
    const close = vi.fn();
    component.close.subscribe(close);

    component.deleteCategorie(categorie);

    expect(categorieService.deleteCategorie).not.toHaveBeenCalled();
    expect(component.errorMessage()).toContain('encore utilisée');
    expect(close).not.toHaveBeenCalled();
  });

  it('keeps the modal open after deleting an unused category', () => {
    const categorie: Categorie = { id: 1, nom: 'Fruits' };
    component.categories.set([categorie]);
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const close = vi.fn();
    component.close.subscribe(close);

    component.deleteCategorie(categorie);

    expect(categorieService.deleteCategorie).toHaveBeenCalledWith(categorie.id);
    expect(close).not.toHaveBeenCalled();
    expect(component.successMessage()).toBe('La catégorie a été supprimée.');
    expect(categorieService.notifyCategoriesChanged).toHaveBeenCalledWith([]);
  });

  it('updates products when renaming their category', () => {
    const categorie: Categorie = { id: 1, nom: 'Fruits' };
    const produit: Produit = {
      id: 10,
      nom: 'Pommes',
      description: 'Pommes fraîches',
      prix: 2,
      quantite: 5,
      imageUrl: 'pommes.jpg',
      categorie: 'Fruits',
    };
    const deuxiemeProduit: Produit = {
      ...produit,
      id: 11,
      nom: 'Bananes',
      categorie: ' fruit ',
    };
    const produitModifie: Produit = { ...produit, categorie: 'Fruits frais' };
    const deuxiemeProduitModifie: Produit = {
      ...deuxiemeProduit,
      categorie: 'Fruits frais',
    };
    const categorieModifiee: Categorie = { ...categorie, nom: 'Fruits frais' };
    const premiereReponse = new Subject<Produit>();
    const deuxiemeReponse = new Subject<Produit>();
    component.categories.set([categorie]);
    productService.getProducts.mockReturnValue(of([produit, deuxiemeProduit]));
    productService.updateProduct.mockImplementationOnce(() => premiereReponse);
    productService.updateProduct.mockImplementationOnce(() => deuxiemeReponse);
    categorieService.updateCategorie.mockReturnValue(of(categorieModifiee));

    component.selectCategorie(categorie);
    component.nomCategorie = 'Fruits frais';
    const close = vi.fn();
    component.close.subscribe(close);
    component.onSubmit();

    expect(productService.updateProduct).toHaveBeenCalledTimes(1);
    expect(productService.updateProduct).toHaveBeenNthCalledWith(
      1,
      produitModifie,
    );
    premiereReponse.next(produitModifie);
    premiereReponse.complete();

    expect(productService.updateProduct).toHaveBeenCalledTimes(2);
    expect(productService.updateProduct).toHaveBeenNthCalledWith(
      2,
      deuxiemeProduitModifie,
    );
    expect(categorieService.updateCategorie).not.toHaveBeenCalled();
    deuxiemeReponse.next(deuxiemeProduitModifie);
    deuxiemeReponse.complete();

    expect(categorieService.updateCategorie).toHaveBeenCalledWith(categorieModifiee);
    expect(component.categories()).toEqual([categorieModifiee]);
    expect(close).not.toHaveBeenCalled();
    expect(component.successMessage()).toBe('La catégorie a été modifiée.');
    expect(categorieService.notifyCategoriesChanged).toHaveBeenCalledWith([
      categorieModifiee,
    ]);
    expect(productService.notifyCategoryRenamed).toHaveBeenCalledWith({
      products: [produitModifie, deuxiemeProduitModifie],
      previousName: 'Fruits',
      newName: 'Fruits frais',
    });
  });

  it('updates seeded products with repeated plural suffixes', () => {
    const categorie: Categorie = { id: 1, nom: 'Fruits' };
    const produitAvecDeuxS: Produit = {
      id: 10,
      nom: 'Pommes',
      description: 'Pommes fraîches',
      prix: 2,
      quantite: 5,
      imageUrl: 'pommes.jpg',
      categorie: 'Fruitss',
    };
    const produitAvecPlusieursS: Produit = {
      ...produitAvecDeuxS,
      id: 11,
      nom: 'Bananes',
      categorie: 'Fruitssss',
    };
    component.categories.set([categorie]);
    productService.getProducts.mockReturnValue(
      of([produitAvecDeuxS, produitAvecPlusieursS]),
    );

    component.selectCategorie(categorie);
    component.nomCategorie = 'Fruits frais';
    component.onSubmit();

    expect(productService.updateProduct).toHaveBeenNthCalledWith(1, {
      ...produitAvecDeuxS,
      categorie: 'Fruits frais',
    });
    expect(productService.updateProduct).toHaveBeenNthCalledWith(2, {
      ...produitAvecPlusieursS,
      categorie: 'Fruits frais',
    });
    expect(productService.updateProduct).toHaveBeenCalledTimes(2);
  });

  it('restores already updated products if a later product update fails', () => {
    const categorie: Categorie = { id: 1, nom: 'Fruits' };
    const produit: Produit = {
      id: 10,
      nom: 'Pommes',
      description: 'Pommes fraîches',
      prix: 2,
      quantite: 5,
      imageUrl: 'pommes.jpg',
      categorie: 'Fruits',
    };
    const deuxiemeProduit: Produit = { ...produit, id: 11, nom: 'Bananes' };
    component.categories.set([categorie]);
    productService.getProducts.mockReturnValue(of([produit, deuxiemeProduit]));
    productService.updateProduct
      .mockImplementationOnce((updatedProduct: Produit) =>
        of({ ...updatedProduct, categorie: 'Fruits frais' }),
      )
      .mockImplementationOnce(() => throwError(() => new Error('PUT failed')))
      .mockImplementationOnce((originalProduct: Produit) => of(originalProduct));

    component.selectCategorie(categorie);
    component.nomCategorie = 'Fruits frais';
    component.onSubmit();

    expect(productService.updateProduct).toHaveBeenCalledTimes(3);
    expect(productService.updateProduct).toHaveBeenNthCalledWith(
      3,
      produit,
    );
    expect(categorieService.updateCategorie).not.toHaveBeenCalled();
    expect(productService.notifyCategoryRenamed).not.toHaveBeenCalled();
    expect(component.errorMessage()).toContain('modification a échoué');
  });
});
