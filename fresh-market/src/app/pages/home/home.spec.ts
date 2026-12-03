import { ComponentFixture, TestBed } from '@angular/core/testing';
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Categorie } from '../../models/categorie';
import { Produit } from '../../models/produit';
import { CategorieService } from '../../services/categorie';
import { Productservice } from '../../services/productservice';

import { Home } from './home';

registerLocaleData(localeFr, 'fr-FR');

describe('Home', () => {
  let component: Home;
  let fixture: ComponentFixture<Home>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
    fixture.detectChanges();
    const httpTestingController = TestBed.inject(HttpTestingController);
    httpTestingController
      .expectOne('http://localhost:3000/categories')
      .flush([
        { id: 1, nom: 'Fruits' },
        { id: 2, nom: 'Légumes' },
        { id: 3, nom: 'Noix' },
      ] satisfies Categorie[]);
    httpTestingController
      .expectOne('http://localhost:3000/produits')
      .flush([
          {
            id: 1,
            nom: 'Pommes',
            description: 'Pommes rouges fraîches et croquantes.',
            prix: 2.5,
            quantite: 20,
            imageUrl: 'pommes.jpg',
            categorie: 'Fruits',
          },
          {
            id: 2,
            nom: 'Bananes',
            description: 'Bananes mûres.',
            prix: 1.8,
            quantite: 35,
            imageUrl: 'bananes.jpg',
            categorie: 'Fruits',
          },
          {
            id: 3,
            nom: 'Tomates',
            description: 'Tomates fraîches.',
            prix: 3.2,
            quantite: 18,
            imageUrl: 'tomates.jpg',
            categorie: 'Légumes',
          },
        ] satisfies Produit[]);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the product list', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Pommes');
  });

  it('shows registered categories even when they have no products', () => {
    expect(component.categories()).toContain('Noix');
    expect(component.nombreProduitsParCategorie('Noix')).toBe(0);
  });

  it('adds newly registered categories to filters immediately', () => {
    TestBed.inject(CategorieService).notifyCategoriesChanged([
      { id: 1, nom: 'Fruits' },
      { id: 2, nom: 'Légumes' },
      { id: 3, nom: 'Noix' },
      { id: 4, nom: 'Miel' },
    ]);

    expect(component.categories()).toContain('Miel');
    expect(component.nombreProduitsParCategorie('Miel')).toBe(0);
  });

  it('updates the active filter and product list after a category rename', () => {
    const categorieService = TestBed.inject(CategorieService);
    const productService = TestBed.inject(Productservice);
    const renamedProducts: Produit[] = [
      {
        id: 1,
        nom: 'Pommes',
        description: 'Pommes rouges fraîches et croquantes.',
        prix: 2.5,
        quantite: 20,
        imageUrl: 'pommes.jpg',
        categorie: 'Fruits frais',
      },
    ];

    component.trierParCategorie('Fruits');
    categorieService.notifyCategoriesChanged([
      { id: 1, nom: 'Fruits frais' },
      { id: 2, nom: 'Légumes' },
      { id: 3, nom: 'Noix' },
    ]);
    productService.notifyCategoryRenamed({
      products: renamedProducts,
      previousName: 'Fruits',
      newName: 'Fruits frais',
    });

    expect(component.categorieSelectionnee()).toBe('Fruits frais');
    expect(component.produits()).toEqual(renamedProducts);
    expect(component.categories()).toContain('Fruits frais');
    expect(component.categories()).not.toContain('Fruits');
  });

  it('should filter by product name as soon as the first letter is typed', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector('#product-search') as HTMLInputElement;
    input.value = 'p';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(compiled.textContent).toContain('Pommes');
    expect(compiled.textContent).not.toContain('Bananes');
  });

  it('should not search product descriptions', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const input = compiled.querySelector('#product-search') as HTMLInputElement;
    input.value = 'mûres';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(compiled.textContent).toContain('Aucun produit trouvé');
    expect(compiled.textContent).not.toContain('Bananes');
  });

  it('should filter products by the selected category', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const categoryButton = Array.from(
      compiled.querySelectorAll<HTMLButtonElement>('.category-sidebar__button'),
    ).find((button) => button.textContent?.includes('Légumes'));

    categoryButton?.click();
    fixture.detectChanges();

    expect(compiled.textContent).toContain('Tomates');
    expect(compiled.textContent).not.toContain('Pommes');
    expect(compiled.textContent).not.toContain('Bananes');
  });

  it('should filter products within the selected price interval', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const minimumPrice = compiled.querySelector('#minimum-price') as HTMLInputElement;
    const maximumPrice = compiled.querySelector('#maximum-price') as HTMLInputElement;

    minimumPrice.value = '2.5';
    minimumPrice.dispatchEvent(new Event('input'));
    maximumPrice.value = '3.2';
    maximumPrice.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(compiled.textContent).toContain('Pommes');
    expect(compiled.textContent).toContain('Tomates');
    expect(compiled.textContent).not.toContain('Bananes');
  });

  it('should show one page of products and navigate to the next page', () => {
    component.produitsParPage.set(2);
    fixture.detectChanges();

    let cards = fixture.nativeElement.querySelectorAll('app-product-card');
    expect(cards.length).toBe(2);
    expect(
      fixture.nativeElement.querySelector('[aria-current="page"]')?.textContent.trim(),
    ).toBe('1');

    fixture.nativeElement.querySelector('[aria-label="Page suivante"]').click();
    fixture.detectChanges();

    cards = fixture.nativeElement.querySelectorAll('app-product-card');
    expect(cards.length).toBe(1);
    expect(
      fixture.nativeElement.querySelector('[aria-current="page"]')?.textContent.trim(),
    ).toBe('2');
  });
});
