import { Component, inject, signal } from '@angular/core';
import { OrderService } from '../services/order.service';
import { Order } from '../models';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div class="header-content">
        <h2>Order Management</h2>
        <p class="subtitle">Track and manage your customer orders</p>
      </div>
      <div class="header-stats">
        <div class="stat-card glass-card">
          <span class="label">Total Orders</span>
          <span class="value">{{ orders().length }}</span>
        </div>
      </div>
    </div>

    <!-- Toast Notification -->
    <div class="toast-container" *ngIf="toast()">
      <div class="toast glass-card" [class]="toast()?.type">
        <i class="fa-solid" [class.fa-circle-check]="toast()?.type === 'success'" [class.fa-circle-exclamation]="toast()?.type === 'error'"></i>
        {{ toast()?.message }}
      </div>
    </div>

    <div class="orders-list">
      <div class="order-card glass-card" *ngFor="let order of orders()">
        <div class="order-header">
          <div class="order-id-group">
            <span class="order-id">#{{ order.id?.substring(0, 8)?.toUpperCase() }}</span>
            <span class="status-badge" [class]="(order.status || 'pending').toLowerCase()">
              {{ order.status || 'Pending' }}
            </span>
          </div>
          <div class="user-info" *ngIf="order">
            <span class="email"><i class="fa-solid fa-envelope"></i> {{ order.userEmail }}</span>
            <span class="date" *ngIf="order.orderDate">
              <i class="fa-solid fa-calendar-days"></i> 
              {{ formatDate(order.orderDate) | date:'medium' }}
            </span>
          </div>
        </div>

        <div class="order-items">
          <div class="item" *ngFor="let item of order.items">
            <div class="item-img-wrapper">
              <img [src]="formatImage(item.image)" [alt]="item.name">
            </div>
            <div class="item-details">
              <p class="name">{{ item.name }}</p>
              <p class="price-qty">
                <span class="price">₹{{ item.price | number }}</span>
                <span class="divider">×</span>
                <span class="qty">{{ item.quantity }}</span>
              </p>
            </div>
            <div class="item-total">
              ₹{{ (item.price * item.quantity) | number }}
            </div>
          </div>
        </div>

        <div class="order-footer">
          <div class="action-section">
            <button 
              *ngIf="(order.status || 'pending').toLowerCase() === 'pending'"
              class="btn-confirm" 
              (click)="confirmOrder(order.id!)"
              [disabled]="loadingId() === order.id"
            >
              <i class="fa-solid" [class.fa-check]="loadingId() !== order.id" [class.fa-spinner]="loadingId() === order.id" [class.fa-spin]="loadingId() === order.id"></i>
              {{ loadingId() === order.id ? 'Confirming...' : 'Confirm Order' }}
            </button>
            <span class="user-id">User ID: {{ order.userId }}</span>
          </div>
          <div class="total-section">
            <span class="total-label">Amount Paid</span>
            <span class="total-amount">₹{{ order.totalAmount | number }}</span>
          </div>
        </div>
      </div>

      <div *ngIf="orders().length === 0" class="empty-state glass-card">
        <div class="empty-icon">
          <i class="fa-solid fa-receipt"></i>
        </div>
        <h3>No orders found</h3>
        <p>New orders will appear here once customers start purchasing.</p>
      </div>
    </div>
  `,
  styles: [`
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2.5rem;
    }

    .subtitle {
      color: var(--text-muted);
      font-size: 0.875rem;
      margin-top: 0.25rem;
    }

    .stat-card {
      padding: 1rem 2rem;
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .stat-card .label {
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
    }

    .stat-card .value {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--primary-color);
    }

    .orders-list {
      display: grid;
      gap: 1.5rem;
    }

    .order-card {
      padding: 1.5rem;
      transition: transform 0.2s ease;
    }

    .order-card:hover {
      transform: translateY(-2px);
    }

    .order-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }

    .order-id-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .order-id {
      font-family: 'JetBrains Mono', monospace;
      font-weight: 700;
      color: var(--primary-color);
      letter-spacing: 0.05em;
    }

    .status-badge {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      border-radius: 99px;
      font-size: 0.7rem;
      font-weight: 700;
      text-transform: uppercase;
      text-align: center;
      width: fit-content;
      background: rgba(255, 255, 255, 0.1);
    }

    .status-badge.pending { background: #fef9c3; color: #854d0e; }
    .status-badge.success { background: #dcfce7; color: #166534; }
    .status-badge.completed { background: #dcfce7; color: #166534; }
    .status-badge.cancelled { background: #fee2e2; color: #991b1b; }

    .user-info {
      text-align: right;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }

    .email {
      font-weight: 600;
      color: var(--text-main);
      font-size: 0.9375rem;
    }

    .date {
      font-size: 0.8125rem;
      color: var(--text-muted);
    }

    .order-items {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .item {
      display: flex;
      align-items: center;
      gap: 1.25rem;
      padding: 0.75rem;
      background: rgba(255, 255, 255, 0.03);
      border-radius: 12px;
    }

    .item-img-wrapper {
      width: 64px;
      height: 64px;
      border-radius: 8px;
      overflow: hidden;
      background: #f8fafc;
      border: 1px solid rgba(0, 0, 0, 0.05);
    }

    .item-img-wrapper img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }

    .item-details { flex: 1; }
    .item-details .name { font-weight: 600; margin-bottom: 0.25rem; }
    .price-qty { font-size: 0.875rem; color: var(--text-muted); display: flex; align-items: center; gap: 0.5rem; }
    .price { font-weight: 600; color: var(--text-main); }
    .item-total { font-weight: 700; color: var(--text-main); }

    .order-footer {
      margin-top: 1.5rem;
      padding-top: 1.25rem;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }

    .action-section {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .btn-confirm {
      background: var(--primary-color);
      color: white;
      border: none;
      padding: 0.625rem 1.25rem;
      border-radius: 8px;
      font-weight: 600;
      font-size: 0.8125rem;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      transition: all 0.2s ease;
    }

    .btn-confirm:hover:not(:disabled) {
      background: var(--primary-hover);
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(var(--primary-rgb), 0.3);
    }

    .btn-confirm:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }

    .user-id { font-size: 0.75rem; color: var(--text-muted); }

    /* Toast Notification Styles */
    .toast-container {
      position: fixed;
      top: 2rem;
      right: 2rem;
      z-index: 1000;
      pointer-events: none;
    }

    .toast {
      padding: 1rem 1.5rem;
      border-radius: 12px;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-weight: 600;
      box-shadow: 0 10px 25px rgba(0,0,0,0.2);
      animation: slideIn 0.3s ease-out;
    }

    .toast.success { border-left: 4px solid #10b981; color: #10b981; }
    .toast.error { border-left: 4px solid #ef4444; color: #ef4444; }

    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }

    .empty-state {
      text-align: center;
      padding: 5rem 2rem;
    }

    .empty-icon {
      font-size: 4rem;
      color: rgba(255, 255, 255, 0.1);
      margin-bottom: 1.5rem;
    }

    .empty-state h3 { margin-bottom: 0.5rem; }
    .empty-state p { color: var(--text-muted); }
  `]
})
export class OrdersManagement {
  private orderService = inject(OrderService);

  orders = signal<Order[]>([]);
  loadingId = signal<string | null>(null);
  toast = signal<{ message: string, type: 'success' | 'error' } | null>(null);

  constructor() {
    this.orderService.getOrders().subscribe(data => {
      this.orders.set(data);
    });
  }

  async confirmOrder(orderId: string) {
    this.loadingId.set(orderId);
    try {
      await this.orderService.updateOrderStatus(orderId, 'confirmed');
      this.showToast('Order confirmed successfully!', 'success');
    } catch (error) {
      this.showToast('Failed to confirm order. Please try again.', 'error');
      console.error('Error confirming order:', error);
    } finally {
      this.loadingId.set(null);
    }
  }

  private showToast(message: string, type: 'success' | 'error') {
    this.toast.set({ message, type });
    setTimeout(() => this.toast.set(null), 3000);
  }

  formatImage(image: string): string {
    if (!image) return 'tablogo.png';
    if (image.startsWith('data:image') || image.startsWith('http')) {
      return image;
    }
    return `data:image/png;base64,${image}`;
  }

  formatDate(date: any): Date | null {
    if (!date) return null;
    if (date.toDate) return date.toDate();
    if (date instanceof Date) return date;
    return new Date(date);
  }
}
