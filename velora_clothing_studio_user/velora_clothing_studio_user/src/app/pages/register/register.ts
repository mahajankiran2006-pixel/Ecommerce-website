import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Navbar } from '../../components/navbar/navbar';
import { Footer } from '../../components/footer/footer';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, Navbar, Footer],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  name = '';
  email = '';
  mobile = '';
  password = '';
  error = '';

  onSubmit() {
    this.authService.register(this.email, this.password, this.name, this.mobile).subscribe({
      next: () => {
        // Firebase automatically logs in the user after registration. 
        // We log them out to follow the "Register -> Login" flow as requested.
        this.authService.logout().subscribe(() => {
          this.toastService.show('Registration successful! Please login to continue.');
          this.router.navigate(['/login']);
        });
      },
      error: (err) => {
        this.error = err.message || 'Registration failed. Please try again.';
        this.toastService.show(this.error, 'error');
        console.error(err);
      }
    });
  }
}
