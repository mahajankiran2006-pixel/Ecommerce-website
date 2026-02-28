import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../services/toast.service';

@Component({
    selector: 'app-toast',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="toast-container" *ngIf="toastService.toast() as t">
      <div class="toast" [ngClass]="t.type">
        <i class="fas" 
           [class.fa-check-circle]="t.type === 'success'" 
           [class.fa-exclamation-circle]="t.type === 'error'"
           [class.fa-info-circle]="t.type === 'info'"></i>
        <span>{{ t.message }}</span>
      </div>
    </div>
  `,
    styles: [`
    .toast-container {
      position: fixed;
      top: 2rem;
      right: 2rem;
      z-index: 9999;
      pointer-events: none;
    }
    .toast {
      background: white;
      padding: 1rem 1.5rem;
      border-radius: 12px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.15);
      display: flex;
      align-items: center;
      gap: 0.8rem;
      font-weight: 600;
      min-width: 250px;
      animation: slideIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      border-left: 5px solid var(--primary-color);
    }
    .toast.success { border-left-color: #2ed573; color: #2ed573; }
    .toast.error { border-left-color: #ff4757; color: #ff4757; }
    .toast.info { border-left-color: #3498db; color: #3498db; }
    
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
  `]
})
export class ToastComponent {
    toastService = inject(ToastService);
}
