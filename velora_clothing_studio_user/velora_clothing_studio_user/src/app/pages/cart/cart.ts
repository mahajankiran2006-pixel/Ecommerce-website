import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { CartService, CartItem } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { firstValueFrom, map } from 'rxjs';
import { Navbar } from '../../components/navbar/navbar';
import { Footer } from '../../components/footer/footer';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule, Navbar, Footer],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart {
  cartService = inject(CartService);
  private orderService = inject(OrderService);
  private authService = inject(AuthService);
  private router = inject(Router);

  total$ = this.cartService.cartItems$.pipe(
    map(items => items.reduce((acc, item) => acc + (item.price * item.quantity), 0))
  );

  async updateQuantity(productId: string, quantity: number) {
    await this.cartService.updateQuantity(productId, quantity);
  }

  async removeItem(productId: string) {
    await this.cartService.removeFromCart(productId);
  }

  async checkout() {
    const user = await firstValueFrom(this.authService.user$);
    const items = await firstValueFrom(this.cartService.cartItems$);
    const total = await firstValueFrom(this.total$);

    if (!user) {
      this.router.navigate(['/login']);
      return;
    }

    if (items.length === 0) return;

    try {
      await this.orderService.placeOrder({
        userId: user.uid,
        userEmail: user.email,
        items,
        totalAmount: total,
        status: 'placed'
      });

      await this.cartService.clearCart();
      alert('Order placed successfully!');
      this.router.navigate(['/orders']);
    } catch (err) {
      console.error(err);
      alert('Failed to place order.');
    }
  }
}
