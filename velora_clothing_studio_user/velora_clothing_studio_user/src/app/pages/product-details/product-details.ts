import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { ProductService, Product } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { FeedbackService, Feedback } from '../../services/feedback.service';
import { Observable, BehaviorSubject, firstValueFrom } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { Navbar } from '../../components/navbar/navbar';
import { Footer } from '../../components/footer/footer';

import { ArrayPipe } from '../../pipes/array-pipe';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, Navbar, Footer, ArrayPipe],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css',
})
export class ProductDetails implements OnInit {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  private cartService = inject(CartService);
  public authService = inject(AuthService);
  private feedbackService = inject(FeedbackService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  product$!: Observable<Product>;
  feedback$!: Observable<Feedback[]>;

  selectedImage: string = '';
  selectedSize: string = '';
  selectedColor: string = '';
  quantity: number = 1;

  newFeedback = {
    rating: 5,
    comment: ''
  };

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.product$ = this.productService.getProductById(id);
      this.feedback$ = this.feedbackService.getProductFeedback(id);

      this.product$.subscribe(p => {
        if (p) {
          this.selectedImage = p.images[0];
          if (Array.isArray(p.size)) this.selectedSize = p.size[0];
          else this.selectedSize = p.size;
          this.selectedColor = p.colors[0];
        }
      });
    }
  }

  selectImage(img: string) {
    this.selectedImage = img;
  }

  updateQuantity(delta: number) {
    this.quantity = Math.max(1, this.quantity + delta);
  }

  async addToCart(p: Product) {
    const user = await firstValueFrom(this.authService.user$);
    if (!user) {
      this.router.navigate(['/login']);
      return;
    }

    await this.cartService.addToCart({
      productId: p.id!,
      name: p.name,
      price: p.price,
      quantity: this.quantity,
      image: p.images[0],
      size: this.selectedSize,
      color: this.selectedColor
    });

    this.toastService.show('Successfully added to cart!');
  }

  async submitFeedback(productId: string) {
    const user = await firstValueFrom(this.authService.user$);
    const userData = await firstValueFrom(this.authService.userData$);

    if (!user) {
      alert('Please login to leave feedback');
      return;
    }

    if (!this.newFeedback.comment) return;

    await this.feedbackService.addFeedback({
      productId,
      userName: user.displayName || 'Anonymous',
      userEmail: user.email!,
      rating: this.newFeedback.rating,
      comment: this.newFeedback.comment,
      date: new Date()
    });

    this.newFeedback.comment = '';
    this.toastService.show('Thank you for your review!');
  }
}
