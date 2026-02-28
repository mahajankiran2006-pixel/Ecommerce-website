import { Component, inject, signal } from '@angular/core';
import { UserService } from '../services/user.service';
import { User } from '../models';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <h2>User Management</h2>
      <div class="header-actions">
        <div class="search-box">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input type="text" placeholder="Search by name..." [(ngModel)]="searchQuery" (input)="handleSearch()">
        </div>
      </div>
    </div>

    <div class="table-container glass-card">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Mobile</th>
            <th>Role</th>
            <th>Created Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let user of filteredUsers()">
            <td>{{ user.name }}</td>
            <td>{{ user.email }}</td>
            <td>{{ user.mobile }}</td>
            <td><span class="role-badge" [ngClass]="user.role">{{ user.role }}</span></td>
            <td>{{ user.createdAt?.toDate() | date:'mediumDate' }}</td>
            <td>
              <div class="actions">
                <button class="edit-btn" (click)="editUser(user)"><i class="fa-solid fa-pen-to-square"></i></button>
                <button class="delete-btn" (click)="deleteUser(user)"><i class="fa-solid fa-trash"></i></button>
              </div>
            </td>
          </tr>
          <tr *ngIf="filteredUsers().length === 0">
            <td colspan="6" class="no-data">No users found</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Edit User Modal -->
    <div class="modal" *ngIf="isEditModalOpen()">
      <div class="modal-content glass-card">
        <h3>Edit User</h3>
        <form (submit)="updateUser()">
          <div class="form-group">
            <label>Name</label>
            <input type="text" [(ngModel)]="selectedUser.name" name="name">
          </div>
          <div class="form-group">
            <label>Role</label>
            <select [(ngModel)]="selectedUser.role" name="role">
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div class="modal-actions">
            <button type="button" class="cancel-btn" (click)="isEditModalOpen.set(false)">Cancel</button>
            <button type="submit" class="save-btn">Save Changes</button>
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

    .header-actions {
      display: flex;
      gap: 1rem;
    }

    .search-box {
      position: relative;
      display: flex;
      align-items: center;
    }

    .search-box i {
      position: absolute;
      left: 1rem;
      color: var(--text-muted);
    }

    .search-box input {
      padding: 0.75rem 1rem 0.75rem 2.5rem;
      border: 1px solid var(--border);
      border-radius: 8px;
      width: 300px;
    }

    .table-container {
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }

    th {
      padding: 1.25rem 1.5rem;
      background: rgba(0,0,0,0.02);
      color: var(--text-muted);
      font-weight: 600;
      font-size: 0.875rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    td {
      padding: 1.25rem 1.5rem;
      border-bottom: 1px solid var(--border);
      color: var(--text-main);
    }

    .role-badge {
      padding: 0.25rem 0.75rem;
      border-radius: 99px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: capitalize;
    }

    .role-badge.admin { background: #fee2e2; color: #ef4444; }
    .role-badge.user { background: #dcfce7; color: #10b981; }

    .actions {
      display: flex;
      gap: 0.5rem;
    }

    .actions button {
      width: 36px;
      height: 36px;
      border-radius: 8px;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.875rem;
    }

    .edit-btn { background: #e0e7ff; color: #6366f1; }
    .delete-btn { background: #fee2e2; color: #ef4444; }

    .no-data {
      text-align: center;
      padding: 3rem;
      color: var(--text-muted);
    }

    /* Modal */
    .modal {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1100;
    }

    .modal-content {
      width: 400px;
      padding: 2rem;
    }

    .modal-content h3 { margin-bottom: 1.5rem; }

    .form-group { margin-bottom: 1.5rem; }
    .form-group label { display: block; margin-bottom: 0.5rem; }
    .form-group input, .form-group select {
      width: 100%;
      padding: 0.75rem;
      border: 1px solid var(--border);
      border-radius: 8px;
    }

    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      margin-top: 2rem;
    }

    .cancel-btn { padding: 0.75rem 1.5rem; border: none; background: #f3f4f6; border-radius: 8px; }
    .save-btn { padding: 0.75rem 1.5rem; border: none; background: var(--primary-color); color: white; border-radius: 8px; }
  `]
})
export class UsersManagement {
  private userService = inject(UserService);

  users = signal<User[]>([]);
  filteredUsers = signal<User[]>([]);
  searchQuery = '';
  isEditModalOpen = signal(false);
  selectedUser: any = {};

  constructor() {
    this.userService.getUsers().subscribe(users => {
      this.users.set(users);
      this.handleSearch();
    });
  }

  handleSearch() {
    if (!this.searchQuery) {
      this.filteredUsers.set(this.users());
    } else {
      const q = this.searchQuery.toLowerCase();
      this.filteredUsers.set(
        this.users().filter(u => u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q))
      );
    }
  }

  editUser(user: User) {
    this.selectedUser = { ...user };
    this.isEditModalOpen.set(true);
  }

  async updateUser() {
    try {
      await this.userService.updateUser(this.selectedUser.uid, {
        name: this.selectedUser.name,
        role: this.selectedUser.role
      });
      this.isEditModalOpen.set(false);
    } catch (err) {
      alert('Failed to update user');
    }
  }

  async deleteUser(user: User) {
    if (confirm(`Are you sure you want to delete ${user.name}?`)) {
      try {
        await this.userService.deleteUser(user.uid);
      } catch (err) {
        alert('Failed to delete user');
      }
    }
  }
}
