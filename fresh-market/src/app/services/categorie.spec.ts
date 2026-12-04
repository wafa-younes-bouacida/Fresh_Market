import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Categorie } from '../models/categorie';
import { CategorieService } from './categorie';

describe('CategorieService', () => {
  let service: CategorieService;
  let httpTestingController: HttpTestingController;
  const categoriesUrl = 'http://localhost:3000/categories';
  const category: Categorie = { id: 2, nom: 'Légumes' };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CategorieService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('gets categories', () => {
    service.getCategories().subscribe((categories) => {
      expect(categories).toEqual([category]);
    });

    const request = httpTestingController.expectOne(categoriesUrl);
    expect(request.request.method).toBe('GET');
    request.flush([category]);
  });

  it('adds a category', () => {
    const newCategory = { nom: category.nom };

    service.addCategorie(newCategory).subscribe((createdCategory) => {
      expect(createdCategory).toEqual(category);
    });

    const request = httpTestingController.expectOne(categoriesUrl);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(newCategory);
    request.flush(category);
  });

  it('updates a category by id', () => {
    service.updateCategorie(category).subscribe((updatedCategory) => {
      expect(updatedCategory).toEqual(category);
    });

    const request = httpTestingController.expectOne(`${categoriesUrl}/${category.id}`);
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(category);
    request.flush(category);
  });

  it('deletes a category by id', () => {
    service.deleteCategorie(category.id).subscribe();

    const request = httpTestingController.expectOne(`${categoriesUrl}/${category.id}`);
    expect(request.request.method).toBe('DELETE');
    request.flush(null);
  });
});
