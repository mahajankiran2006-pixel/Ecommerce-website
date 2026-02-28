import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { NgClass, NgIf } from '@angular/common';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NgClass, NgIf],
  template: `
    <div class="admin-container">
      <!-- Sidebar -->
      <aside [ngClass]="{'open': isSidebarOpen}">
        <div class="sidebar-header">
          <img src="tablogo.png" alt="Logo" class="logo-icon">
          <span class="brand-name">Velora Admin</span>
          <button class="close-btn" (click)="toggleSidebar()">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        
        <nav>
          <a routerLink="/dashboard" routerLinkActive="active" (click)="closeSidebarOnMobile()">
            <i class="fa-solid fa-chart-line"></i>
            <span>Dashboard</span>
          </a>
          <a routerLink="/users" routerLinkActive="active" (click)="closeSidebarOnMobile()">
            <i class="fa-solid fa-users"></i>
            <span>Users</span>
          </a>
          <a routerLink="/products" routerLinkActive="active" (click)="closeSidebarOnMobile()">
            <i class="fa-solid fa-shirt"></i>
            <span>Products</span>
          </a>

          <a routerLink="/orders" routerLinkActive="active" (click)="closeSidebarOnMobile()">
            <i class="fa-solid fa-cart-shopping"></i>
            <span>Orders</span>
          </a>
        </nav>

        <div class="sidebar-footer">
          <button (click)="auth.logout()" class="logout-btn">
            <i class="fa-solid fa-right-from-bracket"></i>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <!-- Main Content -->
      <main>
        <header>
          <div class="header-left">
            <button class="menu-btn" (click)="toggleSidebar()">
              <i class="fa-solid fa-bars"></i>
            </button>
            <h1 class="page-title">Velora Clothing Studio</h1>
          </div>
          <div class="header-right">
            <span class="admin-email">{{ auth.adminName() }}</span>
            <div class="avatar">{{ auth.adminName().charAt(0) || 'A' }}</div>
          </div>
        </header>
        
        <section class="content">
          <router-outlet></router-outlet>
        </section>
      </main>

      <!-- Overlay for mobile -->
      <div class="overlay" *ngIf="isSidebarOpen" (click)="toggleSidebar()"></div>
    </div>
  `,
  styles: [`
    .admin-container {
      display: flex;
      min-height: 100vh;
      background-color: var(--bg-main);
    }

    aside {
      width: 260px;
      background-color: var(--primary-color);
      color: white;
      display: flex;
      flex-direction: column;
      height: 100vh;
      position: sticky;
      top: 0;
      transition: transform 0.3s ease;
      z-index: 1000;
    }

    .sidebar-header {
      padding: 2rem 1.5rem;
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .logo-icon {
      width: 32px;
      height: 32px;
      border-radius: 6px;
    }

    .brand-name {
      font-size: 1.25rem;
      font-weight: 700;
      letter-spacing: 0.5px;
    }

    .close-btn {
      display: none;
      background: none;
      border: none;
      color: white;
      font-size: 1.25rem;
    }

    nav {
      flex: 1;
      padding: 1rem 0.75rem;
    }

    nav a {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 0.875rem 1rem;
      color: rgba(255, 255, 255, 0.7);
      text-decoration: none;
      border-radius: 8px;
      margin-bottom: 0.5rem;
      transition: all 0.2s ease;
    }

    nav a i {
      width: 20px;
      text-align: center;
    }

    nav a:hover, nav a.active {
      background-color: rgba(255, 255, 255, 0.1);
      color: white;
    }

    nav a.active {
      background-color: var(--primary-light);
    }

    .sidebar-footer {
      padding: 1.5rem;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
    }

    .logout-btn {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 0.75rem;
      background: none;
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: white;
      border-radius: 8px;
    }

    .logout-btn:hover {
      background: rgba(239, 68, 68, 0.2);
      border-color: rgba(239, 68, 68, 0.4);
    }

    main {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow-x: hidden;
    }

    header {
      height: 70px;
      background-color: white;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 2rem;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .menu-btn {
      display: none;
      background: none;
      border: none;
      color: var(--primary-color);
      font-size: 1.25rem;
    }

    .page-title {
      font-size: 1.5rem;
      font-weight: 600;
      color: var(--primary-color);
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .admin-email {
      font-weight: 500;
      color: var(--text-muted);
    }

    .avatar {
      width: 40px;
      height: 40px;
      background-color: var(--primary-light);
      color: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
    }

    .content {
      padding: 2rem;
      flex: 1;
    }

    @media (max-width: 1024px) {
      aside {
        position: fixed;
        left: 0;
        transform: translateX(-100%);
      }

      aside.open {
        transform: translateX(0);
      }

      .close-btn, .menu-btn {
        display: block;
      }

      header {
        padding: 0 1rem;
      }

      .page-title {
        font-size: 1.125rem;
      }

      .overlay {
        position: fixed;
        inset: 0;
        background: rgba(0,0,0,0.5);
        z-index: 999;
      }
    }
  `]
})
export class Layout {
  auth = inject(AuthService);
  isSidebarOpen = false;

  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  closeSidebarOnMobile() {
    if (window.innerWidth <= 1024) {
      this.isSidebarOpen = false;
    }
  }
}
