import { Component, inject, signal } from '@angular/core';
import { ProductService } from '../services/product.service';
import { Product } from '../models';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <h2>Product Management</h2>
      <button class="add-btn" (click)="openAddModal()">
        <i class="fa-solid fa-plus"></i>
        Add Product
      </button>
    </div>

    <!-- Loading State -->
    <div *ngIf="loading()" class="loading-overlay">
      <div class="spinner"></div>
      <p>Updating Firestore...</p>
    </div>

    <div class="product-grid" *ngIf="products().length > 0; else emptyState">
      <div class="product-card glass-card" *ngFor="let product of products()">
        <div class="product-image">
          <!-- Handle base64 images correctly -->
          <img [src]="(product.images && product.images.length > 0) ? product.images[0] : 'logo.png'" 
               alt="Product Image" 
               onerror="this.src='logo.png'">
        </div>
        <div class="product-info">
          <h3>{{ product.name || 'Unnamed Product' }}</h3>

          <p class="price">₹{{ product.price || 0 }}</p>
          
          <div class="details-section">
            <label>Colors:</label>
            <div class="colors">
              <div *ngFor="let color of product.colors" 
                   [style.background-color]="color" 
                   class="color-dot"
                   [title]="color"></div>
              <span *ngIf="!product.colors || product.colors.length === 0" class="none-text">None</span>
            </div>
          </div>

          <div class="details-section">
            <label>Sizes:</label>
            <div class="sizes">
              <span *ngFor="let size of product.size" class="size-badge">{{ size }}</span>
              <span *ngIf="!product.size || product.size.length === 0" class="none-text">None</span>
            </div>
          </div>
        </div>
        <div class="product-actions">
          <button class="edit-btn" (click)="editProduct(product)">
            <i class="fa-solid fa-pen"></i> Edit
          </button>
          <button class="delete-btn" (click)="deleteProduct(product.id!)">
            <i class="fa-solid fa-trash"></i> Delete
          </button>
        </div>
      </div>
    </div>

    <ng-template #emptyState>
      <div class="empty-state glass-card">
        <i class="fa-solid fa-box-open"></i>
        <p>No products found in Firestore.</p>
        <button (click)="openAddModal()" class="add-btn">Create First Product</button>
      </div>
    </ng-template>

    <!-- Add/Edit Modal -->
    <div class="modal" *ngIf="isModalOpen()">
      <div class="modal-content glass-card">
        <header>
          <h3>{{ isEditMode ? 'Update Product' : 'Add New Product' }}</h3>
          <button (click)="isModalOpen.set(false)" class="close-modal-btn"><i class="fa-solid fa-xmark"></i></button>
        </header>

        <form (submit)="saveProduct()">
          <div class="form-grid">
            <div class="form-group">
              <label>Product Name</label>
              <input type="text" [(ngModel)]="currentProduct.name" name="name" required placeholder="e.g. Men Shirt">
            </div>
            <div class="form-group">
              <label>Price (₹)</label>
              <input type="number" [(ngModel)]="currentProduct.price" name="price" required placeholder="884">
            </div>
          </div>



          <div class="form-group">
            <label>Sizes (Comma separated)</label>
            <input type="text" [ngModel]="currentProduct.size.join(', ')" (ngModelChange)="handleSizeChange($event)" name="size" placeholder="s, m, l">
          </div>

          <div class="form-group">
            <label>Colors (Names or Hex, comma separated)</label>
            <input type="text" [ngModel]="currentProduct.colors.join(', ')" (ngModelChange)="handleColorChange($event)" name="colors" placeholder="#FF0000, #00FF00">
            <div class="color-preview">
              <div *ngFor="let c of currentProduct.colors" [style.background-color]="c" class="color-dot"></div>
            </div>
          </div>

          <div class="form-group">
            <label>Images</label>
            <div class="image-upload-area">
              <input type="file" (change)="onFileSelected($event)" multiple accept="image/*" id="fileInput" class="hidden-input">
              <label for="fileInput" class="upload-label">
                <i class="fa-solid fa-cloud-arrow-up"></i>
                <span>Choose Images</span>
              </label>
            </div>
            <div class="image-previews">
              <div *ngFor="let img of currentProduct.images; let i = index" class="img-wrap">
                <img [src]="img">
                <button type="button" (click)="removeImg(i)" class="remove-img"><i class="fa-solid fa-xmark"></i></button>
              </div>
            </div>
          </div>

          <div class="modal-actions">
            <button type="button" class="cancel-btn" (click)="isModalOpen.set(false)">Cancel</button>
            <button type="submit" class="save-btn" [disabled]="loading()">
              {{ loading() ? 'Saving...' : (isEditMode ? 'Update Product' : 'Add Product') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    .add-btn {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: var(--primary-color);
      color: white;
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      box-shadow: 0 4px 12px rgba(64, 36, 90, 0.2);
    }

    .add-btn:hover { background: var(--primary-light); transform: translateY(-1px); }

    .product-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 2rem;
    }

    .product-card {
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
      transition: all 0.3s ease;
    }

    .product-card:hover { transform: translateY(-5px); box-shadow: 0 12px 24px rgba(0,0,0,0.1); }

    .product-image {
      width: 100%;
      height: 220px;
      border-radius: 12px;
      overflow: hidden;
      background: #f8f9fa;
      border: 1px solid var(--border);
    }

    .product-image img { width: 100%; height: 100%; object-fit: contain; }

    .product-info h3 { font-size: 1.25rem; margin-bottom: 0.1rem; color: var(--text-main); }

    .price { font-weight: 800; color: var(--primary-color); font-size: 1.5rem; }

    .details-section { margin-top: 0.5rem; }
    .details-section label { font-size: 0.75rem; color: var(--text-muted); font-weight: 700; text-transform: uppercase; display: block; margin-bottom: 0.25rem; }

    .colors { display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; }
    .color-dot { width: 22px; height: 22px; border-radius: 50%; border: 2px solid #fff; box-shadow: 0 0 0 1px #ddd; }

    .sizes { display: flex; gap: 0.4rem; flex-wrap: wrap; }
    .size-badge { padding: 0.25rem 0.6rem; background: #eee; border-radius: 6px; font-size: 0.8125rem; font-weight: 600; color: #444; }

    .none-text { font-size: 0.8125rem; color: #ccc; font-style: italic; }

    .product-actions {
      display: flex;
      gap: 0.75rem;
      margin-top: auto;
      padding-top: 1rem;
    }

    .product-actions button {
      flex: 1;
      padding: 0.625rem;
      border: none;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      font-size: 0.875rem;
      font-weight: 600;
    }

    .edit-btn { background: #eef2ff; color: #4f46e5; }
    .edit-btn:hover { background: #e0e7ff; }
    .delete-btn { background: #fef2f2; color: #dc2626; }
    .delete-btn:hover { background: #fee2e2; }

    .empty-state { text-align: center; padding: 5rem 2rem; display: flex; flex-direction: column; align-items: center; gap: 1rem; }
    .empty-state i { font-size: 4rem; color: #ddd; }
    .empty-state p { font-size: 1.25rem; color: var(--text-muted); }

    .loading-overlay { position: fixed; inset: 0; background: rgba(255,255,255,0.7); backdrop-filter: blur(4px); z-index: 2000; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1rem; }
    .spinner { width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid var(--primary-color); border-radius: 50%; animation: spin 1s linear infinite; }
    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

    /* Modal Styling Improvements */
    .modal { position: fixed; inset: 0; background: rgba(0,0,0,0.5); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1100; overflow-y: auto; padding: 2rem; }
    .modal-content { width: 100%; max-width: 600px; padding: 2.5rem; position: relative; }
    .modal-content header { display: flex; justify-content: space-between; margin-bottom: 2rem; align-items: center; }
    .close-modal-btn { background: none; border: none; font-size: 1.5rem; color: var(--text-muted); cursor: pointer; }

    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
    .form-group { margin-bottom: 1.5rem; }
    .form-group label { display: block; margin-bottom: 0.5rem; font-weight: 600; color: var(--text-main); }
    .form-group input, .form-group select { width: 100%; padding: 0.875rem; border: 1px solid var(--border); border-radius: 10px; font-size: 1rem; background: white; }
    .form-group input:focus, .form-group select:focus { border-color: var(--primary-color); outline: none; box-shadow: 0 0 0 3px rgba(64,36,90,0.1); }

    .image-upload-area { margin-bottom: 1rem; }
    .hidden-input { display: none; }
    .upload-label { display: flex; flex-direction: column; align-items: center; padding: 2rem; border: 2px dashed var(--border); border-radius: 12px; cursor: pointer; transition: all 0.2s ease; }
    .upload-label:hover { border-color: var(--primary-color); background: rgba(64,36,90,0.02); }
    .upload-label i { font-size: 2rem; color: var(--primary-color); margin-bottom: 0.5rem; }

    .image-previews { display: flex; gap: 1rem; flex-wrap: wrap; margin-top: 1rem; }
    .img-wrap { width: 90px; height: 90px; position: relative; border-radius: 8px; overflow: hidden; border: 1px solid var(--border); }
    .img-wrap img { width: 100%; height: 100%; object-fit: cover; }
    .remove-img { position: absolute; top: 4px; right: 4px; background: rgba(239, 68, 68, 0.9); color: white; border: none; border-radius: 50%; width: 22px; height: 22px; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; }

    .modal-actions { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 1rem; }
    .cancel-btn { padding: 0.875rem 2rem; border: none; background: #f3f4f6; border-radius: 10px; font-weight: 600; }
    .save-btn { padding: 0.875rem 2rem; border: none; background: var(--primary-color); color: white; border-radius: 10px; font-weight: 600; }
  `]
})
export class ProductsManagement {
  productService = inject(ProductService);

  products = signal<Product[]>([]);

  isModalOpen = signal(false);
  isEditMode = false;
  loading = signal(false);
  currentProduct: Product = { name: '', price: 0, size: [], images: [], colors: [] };

  constructor() {
    this.fetchProducts();
  }



  fetchProducts() {
    this.productService.getProducts().subscribe({
      next: (data) => {
        console.log('Fetched products:', data);
        this.products.set(data);
      },
      error: (err) => {
        console.error('Error fetching products:', err);
        alert('Could not fetch products. Check your Internet or Firebase rules.');
      }
    });
  }

  handleSizeChange(val: string) {
    this.currentProduct.size = val.split(',').map(s => s.trim().toLowerCase()).filter(s => s);
  }

  handleColorChange(val: string) {
    this.currentProduct.colors = val.split(',').map(s => s.trim().toLowerCase()).filter(s => s);
  }

  openAddModal() {
    this.isEditMode = false;
    this.currentProduct = { name: '', price: 0, size: [], images: [], colors: [] };
    this.isModalOpen.set(true);
  }

  editProduct(product: Product) {
    this.isEditMode = true;
    this.currentProduct = JSON.parse(JSON.stringify(product)); // Deep clone
    this.isModalOpen.set(true);
  }

  async saveProduct() {
    if (!this.currentProduct.name || this.currentProduct.price <= 0) {
      alert('Please enter valid product details');
      return;
    }

    this.loading.set(true);
    try {
      if (this.isEditMode) {
        const { id, ...data } = this.currentProduct;
        await this.productService.updateProduct(id!, data);
      } else {
        await this.productService.addProduct(this.currentProduct);
      }
      this.isModalOpen.set(false);
    } catch (err) {
      console.error('Save error:', err);
      alert('Error saving product');
    } finally {
      this.loading.set(false);
    }
  }

  async deleteProduct(id: string) {
    if (confirm('Are you sure you want to delete this product permanently?')) {
      this.loading.set(true);
      try {
        await this.productService.deleteProduct(id);
      } catch (err) {
        alert('Delete failed');
      } finally {
        this.loading.set(false);
      }
    }
  }

  async onFileSelected(event: any) {
    const files = event.target.files;
    if (!files) return;

    for (let file of files) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.currentProduct.images.push(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  }

  removeImg(index: number) {
    this.currentProduct.images.splice(index, 1);
  }
}
