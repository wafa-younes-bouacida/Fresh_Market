import { ComponentFixture, TestBed } from '@angular/core/testing';
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';

import { ProductCard } from './product-card';

registerLocaleData(localeFr, 'fr-FR');

describe('ProductCard', () => {
  let component: ProductCard;
  let fixture: ComponentFixture<ProductCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductCard],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductCard);
    component = fixture.componentInstance;
    component.produit = {
      id: 1,
      nom: 'Pommes',
      description: 'Pommes fraîches.',
      prix: 2.5,
      quantite: 20,
      imageUrl: 'pommes.jpg',
    };
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display and close product details', () => {
    const buttons = fixture.nativeElement.querySelectorAll('button');
    buttons[1].click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Pommes fraîches.');

    fixture.nativeElement.querySelector('app-product-details .product-details__close').click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-product-details')).toBeNull();
  });
});
