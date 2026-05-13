import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { Search } from './components/search/search';
import { authGuard } from './guards/auth-guard';
import { Cart } from './components/cart/cart';
import { Details } from './components/details/details';

export const routes: Routes = [
    { path: 'auth/login', component: Login, title: 'Login' },
    { path: 'search', component: Search, title: 'Search', canActivate: [authGuard] },
    { path: 'cart', component: Cart, title: 'Cart', canActivate: [authGuard] },
    { path: 'details/:id', component: Details, title: 'Product Details', canActivate: [authGuard] },
    { path: '', redirectTo: '/auth/login', pathMatch: 'full' },
    { path: '**', redirectTo: '/auth/login' }
];
