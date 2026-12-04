import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { ProductFormPage } from './pages/product-form-page/product-form-page';
import { Register } from './pages/register/register';
import { adminGuard, guardGuard } from './guards/guard-guard';
import { Panier } from './pages/panier/panier';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'panier', component: Panier, canActivate: [guardGuard] },
  { path: 'product-form', component: ProductFormPage, canActivate: [adminGuard] },
  { path: 'product-form/:id', component: ProductFormPage, canActivate: [adminGuard] },
];
