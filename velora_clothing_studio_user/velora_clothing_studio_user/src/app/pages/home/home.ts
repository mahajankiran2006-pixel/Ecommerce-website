import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService, Product } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { Observable, BehaviorSubject, combineLatest, map, firstValueFrom } from 'rxjs';
import { Navbar } from '../../components/navbar/navbar';
import { Footer } from '../../components/footer/footer';

import { WishlistService } from '../../services/wishlist.service';
import { SeedService } from '../../services/seed.service';
import { CategoryService, Category } from '../../services/category.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, Navbar, Footer],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  private productService = inject(ProductService);
  private cartService = inject(CartService);
  private authService = inject(AuthService);
  public wishlistService = inject(WishlistService);
  private seedService = inject(SeedService);
  private categoryService = inject(CategoryService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  products$: Observable<Product[]> = this.productService.getProducts();
  categories$: Observable<Category[]> = this.categoryService.getCategories();
  filteredProducts$: Observable<Product[]>;

  searchTerm$ = new BehaviorSubject<string>('');
  selectedSize$ = new BehaviorSubject<string>('All');
  selectedColor$ = new BehaviorSubject<string>('All');
  selectedCategory$ = new BehaviorSubject<string>('All');

  quantities: { [key: string]: number } = {};

  constructor() {
    this.filteredProducts$ = combineLatest([
      this.products$,
      this.searchTerm$,
      this.selectedSize$,
      this.selectedColor$,
      this.selectedCategory$
    ]).pipe(
      map(([products, term, size, color, category]) => {
        return products.filter(p => {
          const matchTerm = p.name.toLowerCase().includes(term.toLowerCase());
          const matchSize = size === 'All' || (Array.isArray(p.size) ? p.size.includes(size) : p.size === size);
          const matchColor = color === 'All' || p.colors.includes(color);
          const matchCategory = category === 'All' || p.category === category;
          return matchTerm && matchSize && matchColor && matchCategory;
        });
      })
    );
  }

  ngOnInit() {
    // Initialize quantities for products
    this.products$.subscribe(products => {
      products.forEach(p => {
        if (p.id) this.quantities[p.id] = 1;
      });
    });
  }

  onSearch(event: any) {
    this.searchTerm$.next(event.target.value);
  }

  filterBySize(size: string) {
    this.selectedSize$.next(size);
  }

  filterByColor(color: string) {
    this.selectedColor$.next(color);
  }

  filterByCategory(category: string) {
    this.selectedCategory$.next(category);
  }

  updateQuantity(productId: string, delta: number) {
    const current = this.quantities[productId] || 1;
    this.quantities[productId] = Math.max(1, current + delta);
  }

  async addToCart(p: Product) {
    const user = await firstValueFrom(this.authService.user$);
    if (!user) {
      this.router.navigate(['/login']);
      return;
    }

    if (!p.id) return;

    await this.cartService.addToCart({
      productId: p.id,
      name: p.name,
      price: p.price,
      quantity: this.quantities[p.id] || 1,
      image: p.images[0]
    });

    this.toastService.show('Successfully added to cart!');
  }

  async toggleWishlist(productId: string) {
    try {
      await this.wishlistService.toggleWishlist(productId);
    } catch (err) {
      this.router.navigate(['/login']);
    }
  }

  async seedData() {
    await this.seedService.seedProducts();
    alert('Products seeded! Please refresh.');
  }
}
