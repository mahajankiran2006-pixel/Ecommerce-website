import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { ProductDetails } from './pages/product-details/product-details';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Cart } from './pages/cart/cart';
import { Orders } from './pages/orders/orders';
import { Splash } from './pages/splash/splash';

export const routes: Routes = [
    { path: '', component: Splash },
    { path: 'home', component: Home },
    { path: 'product/:id', component: ProductDetails },
    { path: 'login', component: Login },
    { path: 'register', component: Register },
    { path: 'cart', component: Cart },
    { path: 'orders', component: Orders },
    { path: '**', redirectTo: '' }
];
