import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { Search } from './components/search/search';

export const routes: Routes = [
    { path: 'auth/login', component: Login, title: 'Login' },
    { path: 'search', component: Search, title: 'Search' },
    { path: '', redirectTo: '/auth/login', pathMatch: 'full' },
    { path: '**', redirectTo: '/auth/login' }
];
