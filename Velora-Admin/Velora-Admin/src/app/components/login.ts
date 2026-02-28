import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, NgIf],
  template: `
    <div class="login-page">
      <div class="login-card glass-card">
        <div class="login-header">
          <img src="logo.png" alt="Velora Logo" class="login-logo">
          <h2>Admin Login</h2>
          <p>Static access to Velora Clothing Studio</p>
        </div>

        <form (submit)="handleLogin()">
          <div class="form-group">
            <label>Username</label>
            <input type="text" [(ngModel)]="username" name="username" required placeholder="Enter username">
          </div>
          <div class="form-group">
            <label>Password</label>
            <input type="password" [(ngModel)]="password" name="password" required placeholder="••••••••">
          </div>

          <div class="error-msg" *ngIf="error()">{{ error() }}</div>
          <div class="success-msg" *ngIf="success()">Login Successful! Redirecting...</div>

          <button type="submit" [disabled]="loading()" class="login-btn">
            {{ loading() ? 'Verifying...' : 'Sign In' }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #40245a 0%, #2a183d 100%);
    }

    .login-card {
      width: 100%;
      max-width: 400px;
      padding: 3rem 2rem;
      text-align: center;
    }

    .login-logo {
      width: 120px;
      margin-bottom: 2rem;
    }

    h2 {
      color: var(--text-main);
      margin-bottom: 0.5rem;
    }

    p {
      color: var(--text-muted);
      margin-bottom: 2rem;
    }

    .form-group {
      text-align: left;
      margin-bottom: 1.5rem;
    }

    label {
      display: block;
      font-weight: 500;
      margin-bottom: 0.5rem;
    }

    input {
      width: 100%;
      padding: 0.75rem 1rem;
      border: 1px solid var(--border);
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.8);
      font-size: 1rem;
    }

    input:focus {
      outline: none;
      border-color: var(--primary-color);
      box-shadow: 0 0 0 2px rgba(64, 36, 90, 0.1);
    }

    .error-msg {
      color: var(--error);
      background: rgba(239, 68, 68, 0.1);
      padding: 0.75rem;
      border-radius: 8px;
      margin-bottom: 1.5rem;
      font-size: 0.875rem;
    }

    .success-msg {
      color: var(--success);
      background: rgba(16, 185, 129, 0.1);
      padding: 0.75rem;
      border-radius: 8px;
      margin-bottom: 1.5rem;
      font-size: 0.875rem;
    }

    .login-btn {
      width: 100%;
      padding: 1rem;
      background-color: var(--primary-color);
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 600;
    }

    .login-btn:hover {
      background-color: var(--primary-light);
    }

    .login-btn:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }
  `]
})
export class Login {
  private auth = inject(AuthService);

  username = '';
  password = '';
  loading = signal(false);
  error = signal('');
  success = signal(false);

  handleLogin() {
    if (!this.username || !this.password) return;

    this.loading.set(true);
    this.error.set('');

    // Slight delay for "premium" feel
    setTimeout(() => {
      const isSuccess = this.auth.login(this.username, this.password);

      if (isSuccess) {
        this.success.set(true);
      } else {
        this.error.set('Invalid username or password');
        this.loading.set(false);
      }
    }, 800);
  }
}
