import { Component, inject, signal } from '@angular/core';
import { CategoryService, Category } from '../services/category.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-categories',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="page-header">
      <h2>Category Management</h2>
      <div class="header-actions">
        <div class="search-box">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input type="text" placeholder="Search categories..." [(ngModel)]="searchQuery" (input)="handleSearch()">
        </div>
        <button class="add-btn primary-btn" (click)="openAddModal()">
          <i class="fa-solid fa-plus"></i> Add Category
        </button>
      </div>
    </div>

    <div class="table-container glass-card">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Slug</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let cat of filteredCategories()">
            <td>{{ cat.name }}</td>
            <td>{{ cat.slug }}</td>
            <td>
              <span class="status-badge" [class.active]="cat.isActive">
                {{ cat.isActive ? 'Active' : 'Inactive' }}
              </span>
            </td>
            <td>
              <div class="actions">
                <button class="edit-btn" (click)="editCategory(cat)"><i class="fa-solid fa-pen-to-square"></i></button>
                <button class="delete-btn" (click)="deleteCategory(cat)"><i class="fa-solid fa-trash"></i></button>
              </div>
            </td>
          </tr>
          <tr *ngIf="filteredCategories().length === 0">
            <td colspan="4" class="no-data">No categories found</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Add/Edit Category Modal -->
    <div class="modal" *ngIf="isModalOpen()">
      <div class="modal-content glass-card">
        <h3>{{ isEditMode ? 'Edit' : 'Add' }} Category</h3>
        <form (submit)="saveCategory()">
          <div class="form-group">
            <label>Category Name</label>
            <input type="text" [(ngModel)]="selectedCategory.name" name="name" (input)="generateSlug()" required placeholder="e.g. Men's Wear">
          </div>
          <div class="form-group">
            <label>Slug (URL identifier)</label>
            <input type="text" [(ngModel)]="selectedCategory.slug" name="slug" required placeholder="e.g. mens-wear">
          </div>
          <div class="form-group checkbox">
            <label>
              <input type="checkbox" [(ngModel)]="selectedCategory.isActive" name="isActive"> Active
            </label>
          </div>
          <div class="modal-actions">
            <button type="button" class="cancel-btn" (click)="isModalOpen.set(false)">Cancel</button>
            <button type="submit" class="save-btn primary-btn">Save Category</button>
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
    .header-actions { display: flex; gap: 1rem; }
    .search-box { position: relative; display: flex; align-items: center; }
    .search-box i { position: absolute; left: 1rem; color: var(--text-muted); }
    .search-box input {
      padding: 0.75rem 1rem 0.75rem 2.5rem;
      border: 1px solid var(--border);
      border-radius: 12px;
      width: 250px;
      background: white;
    }
    .add-btn { display: flex; align-items: center; gap: 0.5rem; border-radius: 12px; }
    
    .table-container { overflow-x: auto; background: white; border-radius: 20px; box-shadow: var(--shadow-sm); }
    table { width: 100%; border-collapse: collapse; }
    th { padding: 1.25rem 1.5rem; text-align: left; background: #f8f9fa; font-weight: 600; color: var(--primary-color); }
    td { padding: 1.25rem 1.5rem; border-bottom: 1px solid #eee; }
    
    .status-badge {
      padding: 0.3rem 0.8rem;
      border-radius: 99px;
      font-size: 0.75rem;
      font-weight: 600;
      background: #eee;
      color: #666;
    }
    .status-badge.active { background: #e6fffa; color: #0694a2; }
    
    .actions { display: flex; gap: 0.5rem; }
    .actions button {
      width: 35px;
      height: 35px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.9rem;
    }
    .edit-btn { background: #ebf8ff; color: #3182ce; }
    .delete-btn { background: #fff5f5; color: #e53e3e; }

    .modal {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2000;
      backdrop-filter: blur(4px);
    }
    .modal-content { width: 450px; padding: 2.5rem; background: white; border-radius: 25px; }
    .form-group { margin-bottom: 1.5rem; }
    .form-group label { display: block; margin-bottom: 0.5rem; font-weight: 600; }
    .form-group input {
      width: 100%;
      padding: 0.8rem;
      border: 1px solid #ddd;
      border-radius: 10px;
    }
    .form-group.checkbox label { display: flex; align-items: center; gap: 0.5rem; cursor: pointer; }
    .form-group.checkbox input { width: auto; }
    
    .modal-actions { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 2rem; }
    .cancel-btn { padding: 0.8rem 1.5rem; background: #f4f4f4; border-radius: 10px; }
  `]
})
export class CategoriesManagement {
    private categoryService = inject(CategoryService);

    categories = signal<Category[]>([]);
    filteredCategories = signal<Category[]>([]);
    searchQuery = '';
    isModalOpen = signal(false);
    isEditMode = false;
    selectedCategory: Category = this.resetCategory();

    constructor() {
        this.categoryService.getCategories().subscribe(cats => {
            this.categories.set(cats);
            this.handleSearch();
        });
    }

    resetCategory(): Category {
        return { name: '', slug: '', isActive: true };
    }

    handleSearch() {
        const q = this.searchQuery.toLowerCase();
        this.filteredCategories.set(
            this.categories().filter(c => c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q))
        );
    }

    generateSlug() {
        if (!this.isEditMode) {
            this.selectedCategory.slug = this.selectedCategory.name
                .toLowerCase()
                .replace(/ /g, '-')
                .replace(/[^\w-]+/g, '');
        }
    }

    openAddModal() {
        this.isEditMode = false;
        this.selectedCategory = this.resetCategory();
        this.isModalOpen.set(true);
    }

    editCategory(cat: Category) {
        this.isEditMode = true;
        this.selectedCategory = { ...cat };
        this.isModalOpen.set(true);
    }

    async saveCategory() {
        try {
            if (this.isEditMode && this.selectedCategory.id) {
                await this.categoryService.updateCategory(this.selectedCategory.id, {
                    name: this.selectedCategory.name,
                    slug: this.selectedCategory.slug,
                    isActive: this.selectedCategory.isActive
                });
            } else {
                await this.categoryService.addCategory(this.selectedCategory);
            }
            this.isModalOpen.set(false);
        } catch (err) {
            alert('Error saving category');
        }
    }

    async deleteCategory(cat: Category) {
        if (confirm(`Delete category "${cat.name}"?`)) {
            try {
                await this.categoryService.deleteCategory(cat.id!);
            } catch (err) {
                alert('Error deleting category');
            }
        }
    }
}
