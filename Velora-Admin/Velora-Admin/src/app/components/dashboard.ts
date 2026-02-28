import { Component, inject, signal } from '@angular/core';
import { UserService } from '../services/user.service';
import { ProductService } from '../services/product.service';
import { OrderService } from '../services/order.service';
import { CommonModule } from '@angular/common';
import { Order } from '../models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard-grid">
      <div class="stat-card glass-card">
        <div class="stat-icon users">
          <i class="fa-solid fa-users"></i>
        </div>
        <div class="stat-info">
          <h3>Total Users</h3>
          <p class="stat-value">{{ totalUsers() }}</p>
        </div>
      </div>

      <div class="stat-card glass-card">
        <div class="stat-icon products">
          <i class="fa-solid fa-shirt"></i>
        </div>
        <div class="stat-info">
          <h3>Total Products</h3>
          <p class="stat-value">{{ totalProducts() }}</p>
        </div>
      </div>

      <div class="stat-card glass-card">
        <div class="stat-icon orders">
          <i class="fa-solid fa-cart-shopping"></i>
        </div>
        <div class="stat-info">
          <h3>Total Orders</h3>
          <p class="stat-value">{{ totalOrders() }}</p>
        </div>
      </div>

      <div class="stat-card glass-card">
        <div class="stat-icon revenue">
          <i class="fa-solid fa-indian-rupee-sign"></i>
        </div>
        <div class="stat-info">
          <h3>Estimated Revenue</h3>
          <p class="stat-value">₹{{ totalRevenue() }}</p>
        </div>
      </div>
    </div>

    <div class="welcome-section glass-card">
      <img src="logo.png" alt="Logo" class="welcome-logo">
      <h2>Welcome to Velora Admin Panel</h2>
      <p>Manage your clothing studio's digital storefront with ease.</p>
    </div>
  `,
  styles: [`
    .dashboard-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .stat-card {
      padding: 1.5rem;
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }

    .stat-icon {
      width: 60px;
      height: 60px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 1.5rem;
    }

    .stat-icon.users { background: linear-gradient(135deg, #6366f1, #818cf8); }
    .stat-icon.products { background: linear-gradient(135deg, #f59e0b, #fbbf24); }
    .stat-icon.orders { background: linear-gradient(135deg, #10b981, #34d399); }
    .stat-icon.revenue { background: linear-gradient(135deg, #ec4899, #f472b6); }

    .stat-info h3 {
      font-size: 0.875rem;
      color: var(--text-muted);
      margin-bottom: 0.25rem;
    }

    .stat-value {
      font-size: 1.75rem;
      font-weight: 700;
      color: var(--text-main);
    }

    .welcome-section {
      padding: 3rem;
      text-align: center;
    }

    .welcome-logo {
      width: 150px;
      margin-bottom: 1.5rem;
    }

    .welcome-section h2 {
      font-size: 2rem;
      margin-bottom: 1rem;
    }

    .welcome-section p {
      color: var(--text-muted);
      font-size: 1.125rem;
    }
  `]
})
export class Dashboard {
  private userService = inject(UserService);
  private productService = inject(ProductService);
  private orderService = inject(OrderService);

  totalUsers = signal(0);
  totalProducts = signal(0);
  totalOrders = signal(0);
  totalRevenue = signal(0);

  constructor() {
    this.userService.getUsers().subscribe(users => this.totalUsers.set(users.length));
    this.productService.getProducts().subscribe(products => this.totalProducts.set(products.length));
    this.orderService.getOrders().subscribe((orders: Order[]) => {
      this.totalOrders.set(orders.length);
      const rev = orders.reduce((sum, order) => {
        return sum + (order.totalAmount || 0);
      }, 0);
      this.totalRevenue.set(rev);
    });
  }
}
