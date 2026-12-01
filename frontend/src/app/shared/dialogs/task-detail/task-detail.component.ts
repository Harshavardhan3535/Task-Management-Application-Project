import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Task } from '../../../services/task.service';

@Component({
  selector: 'app-task-detail',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="task-detail-wrapper">
      <div class="dialog-header">
        <h2>Task Details</h2>
        <button class="close-btn" (click)="onClose()">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      <div class="detail-content">
        <div class="detail-row">
          <span class="label">Title</span>
          <span class="value">{{ data.title }}</span>
        </div>

        <div class="detail-row" *ngIf="data.description">
          <span class="label">Description</span>
          <span class="value description">{{ data.description }}</span>
        </div>

        <div class="detail-row">
          <span class="label">Status</span>
          <span class="value status-badge" [ngClass]="data.status">{{ data.status | titlecase }}</span>
        </div>

        <div class="detail-row">
          <span class="label">Priority</span>
          <span class="value priority-badge" [ngClass]="data.priority">{{ data.priority | titlecase }}</span>
        </div>

        <div class="detail-row" *ngIf="data.dueDate">
          <span class="label">Due Date</span>
          <span class="value">{{ data.dueDate | date:'fullDate' }}</span>
        </div>

        <div class="detail-row" *ngIf="data.assignedTo">
          <span class="label">Assigned To</span>
          <span class="value user-info">
            <span class="avatar">{{ data.assignedTo.name.charAt(0) }}</span>
            {{ data.assignedTo.name }}
          </span>
        </div>
      </div>

      <div class="dialog-actions">
        <button class="btn-secondary" (click)="onClose()">Close</button>
      </div>
    </div>
  `,
  styles: [`
    .task-detail-wrapper {
      padding: 24px;
      font-family: 'Inter', sans-serif;
    }
    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
      padding-bottom: 16px;
      border-bottom: 1px solid #E2E8F0;
    }
    .dialog-header h2 {
      margin: 0;
      font-size: 20px;
      font-weight: 700;
      color: #1E3A8A;
    }
    .close-btn {
      background: none;
      border: none;
      cursor: pointer;
      color: #64748B;
    }
    .detail-content {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .detail-row {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .label {
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      color: #64748B;
      letter-spacing: 0.5px;
    }
    .value {
      font-size: 15px;
      font-weight: 500;
      color: #0F172A;
    }
    .description {
      background: #F8FAFC;
      padding: 12px;
      border-radius: 8px;
      border: 1px solid #E2E8F0;
      white-space: pre-wrap;
    }
    .status-badge, .priority-badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      width: fit-content;
    }
    .status-badge.todo { background: #E0E7FF; color: #1E3A8A; }
    .status-badge.in-progress { background: #FEF3C7; color: #92400E; }
    .status-badge.completed { background: #DCFCE7; color: #166534; }
    
    .priority-badge.low { background: #DCFCE7; color: #166534; }
    .priority-badge.medium { background: #FEF3C7; color: #92400E; }
    .priority-badge.high { background: #FEE2E2; color: #991B1B; }

    .user-info {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .avatar {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: #1E3A8A;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 700;
    }
    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      margin-top: 24px;
      padding-top: 16px;
      border-top: 1px solid #E2E8F0;
    }
    .btn-secondary {
      padding: 8px 16px;
      background: white;
      border: 1px solid #CBD5E1;
      border-radius: 8px;
      font-weight: 600;
      color: #334155;
      cursor: pointer;
    }

    /* Dark Mode Overrides */
    :host-context(.dark-mode) .dialog-header h2 { color: #F4F7F6; }
    :host-context(.dark-mode) .dialog-header { border-bottom-color: #27272A; }
    :host-context(.dark-mode) .value { color: #F4F7F6; }
    :host-context(.dark-mode) .description { background: #18181B; border-color: #27272A; color: #A1A1AA; }
    :host-context(.dark-mode) .btn-secondary { background: #18181B; border-color: #3F3F46; color: #A1A1AA; }
    :host-context(.dark-mode) .avatar { background: #A3E635; color: #09090B; }
  `]
})
export class TaskDetailComponent {
  constructor(
    public dialogRef: MatDialogRef<TaskDetailComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Task
  ) {}

  onClose(): void {
    this.dialogRef.close();
  }
}