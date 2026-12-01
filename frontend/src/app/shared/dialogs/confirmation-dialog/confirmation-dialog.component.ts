import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';

@Component({
  selector: 'app-confirmation-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule],
  template: `
    <div class="confirm-wrapper">
      <h2 class="confirm-title">{{ data.title }}</h2>
      <p class="confirm-message">{{ data.message }}</p>
      <div class="confirm-actions">
        <button class="btn-cancel" (click)="onCancel()">Cancel</button>
        <button class="btn-confirm" (click)="onConfirm()">{{ data.confirmText || 'Delete' }}</button>
      </div>
    </div>
  `,
  styles: [`
    .confirm-wrapper {
      padding: 24px;
      font-family: 'Inter', sans-serif;
    }
    .confirm-title {
      margin: 0 0 12px 0;
      font-size: 20px;
      font-weight: 700;
      color: #1E3A8A;
    }
    .confirm-message {
      margin: 0 0 24px 0;
      font-size: 15px;
      color: #64748B;
      line-height: 1.5;
    }
    .confirm-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
    }
    .btn-cancel {
      padding: 8px 16px;
      background: white;
      border: 1px solid #CBD5E1;
      border-radius: 8px;
      font-weight: 600;
      color: #334155;
      cursor: pointer;
    }
    .btn-confirm {
      padding: 8px 16px;
      background: #EF4444;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      color: white;
      cursor: pointer;
    }
    .btn-confirm:hover { background: #DC2626; }

    /* Dark Mode */
    :host-context(.dark-mode) .confirm-title { color: #F4F7F6; }
    :host-context(.dark-mode) .confirm-message { color: #A1A1AA; }
    :host-context(.dark-mode) .btn-cancel { background: #18181B; border-color: #3F3F46; color: #A1A1AA; }
  `]
})
export class ConfirmationDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ConfirmationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { title: string; message: string; confirmText?: string }
  ) {}

  onCancel(): void {
    this.dialogRef.close(false);
  }

  onConfirm(): void {
    this.dialogRef.close(true);
  }
}