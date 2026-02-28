import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Navbar } from '../../components/navbar/navbar';
import { Footer } from '../../components/footer/footer';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, Navbar, Footer],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  email = '';
  password = '';
  error = '';

  onSubmit() {
    this.authService.login(this.email, this.password).subscribe({
      next: () => {
        this.toastService.show('Welcome back!');
        this.router.navigate(['/home']);
      },
      error: (err) => {
        this.error = 'Invalid email or password';
        this.toastService.show(this.error, 'error');
        console.error(err);
      }
    });
  }
}
