import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { Categorie } from '../models/categorie';

@Injectable({
  providedIn: 'root',
})
export class CategorieService {
  private readonly http = inject(HttpClient);
  private readonly categoriesUrl = 'http://localhost:3000/categories';
  private readonly categoriesChangedSubject = new Subject<Categorie[]>();
  readonly categoriesChanged$ = this.categoriesChangedSubject.asObservable();

  notifyCategoriesChanged(categories: Categorie[]): void {
    this.categoriesChangedSubject.next(categories);
  }

  getCategories(): Observable<Categorie[]> {
    return this.http.get<Categorie[]>(this.categoriesUrl);
  }

  addCategorie(categorie: Omit<Categorie, 'id'>): Observable<Categorie> {
    return this.http.post<Categorie>(this.categoriesUrl, categorie);
  }

  updateCategorie(categorie: Categorie): Observable<Categorie> {
    return this.http.put<Categorie>(
      `${this.categoriesUrl}/${categorie.id}`,
      categorie,
    );
  }

  deleteCategorie(categorieId: number): Observable<void> {
    return this.http.delete<void>(`${this.categoriesUrl}/${categorieId}`);
  }
}
