import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private router = inject(Router);

    // Signal to track auth state
    isAuthenticated = signal<boolean>(false);
    adminName = signal<string>('');

    private readonly ADMIN_USER = 'Admin';
    private readonly ADMIN_PASS = 'admin@123';
    private readonly SESSION_KEY = 'velora_admin_session';

    constructor() {
        this.checkSession();
    }

    private checkSession() {
        const session = localStorage.getItem(this.SESSION_KEY);
        if (session) {
            this.isAuthenticated.set(true);
            this.adminName.set('Administrator');
        }
    }

    login(username: string, pass: string): boolean {
        if (username === this.ADMIN_USER && pass === this.ADMIN_PASS) {
            localStorage.setItem(this.SESSION_KEY, 'active');
            this.isAuthenticated.set(true);
            this.adminName.set('Administrator');
            this.router.navigate(['/dashboard']);
            return true;
        }
        return false;
    }

    logout() {
        localStorage.removeItem(this.SESSION_KEY);
        this.isAuthenticated.set(false);
        this.adminName.set('');
        this.router.navigate(['/login']);
    }

    // Helper for guard
    isLoggedIn(): boolean {
        return this.isAuthenticated();
    }
}
