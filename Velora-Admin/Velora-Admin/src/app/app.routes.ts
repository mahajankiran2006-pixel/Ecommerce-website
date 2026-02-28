import { Routes } from '@angular/router';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
    { path: 'login', loadComponent: () => import('./components/login').then(m => m.Login) },
    {
        path: '',
        loadComponent: () => import('./layout/layout').then(m => m.Layout),
        canActivate: [adminGuard],
        children: [
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
            { path: 'dashboard', loadComponent: () => import('./components/dashboard').then(m => m.Dashboard) },
            { path: 'users', loadComponent: () => import('./components/users').then(m => m.UsersManagement) },
            { path: 'products', loadComponent: () => import('./components/products').then(m => m.ProductsManagement) },

            { path: 'orders', loadComponent: () => import('./components/orders').then(m => m.OrdersManagement) }
        ]
    },
    { path: '**', redirectTo: 'dashboard' }
];
