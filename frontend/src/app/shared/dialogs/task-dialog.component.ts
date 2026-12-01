import { Component, Inject, OnInit } from '@angular/core'; // 👈 Add OnInit
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AdminService } from '../../core/services/admin.service';
import { AuthService } from '../../core/services/auth.service';

export interface TaskDialogData {
  id?: string;
  title?: string;
  description?: string;
  status?: 'todo' | 'in-progress' | 'completed';
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string | Date;
  assignedTo?: string; 
  isEdit?: boolean;
}

@Component({
  selector: 'app-task-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule],
  templateUrl: './task-dialog.component.html',
  styleUrls: ['./task-dialog.component.scss']
})
export class TaskDialogComponent implements OnInit { 
  taskForm: FormGroup;
  users: any[] = []; 

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<TaskDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: TaskDialogData,
    private adminService: AdminService,
    public authService: AuthService 
  ) {
    this.dialogRef.disableClose = true;

    let formattedDate = '';
    if (data.dueDate) {
      const d = new Date(data.dueDate);
      formattedDate = d.toISOString().split('T')[0];
    }

    this.taskForm = this.fb.group({
      title: [data.title || '', [Validators.required, Validators.minLength(3)]],
      description: [data.description || ''],
      priority: [data.priority || 'medium', Validators.required],
      status: [data.status || 'todo', Validators.required],
      dueDate: [formattedDate],
      assignedTo: [data.assignedTo || '']
    });
  }

  // 👇 Add this lifecycle hook to fetch users
  ngOnInit(): void {
    if (this.authService.isAdmin()) {
      this.adminService.getAllUsers().subscribe({
        next: (users) => {
          this.users = [
            { _id: 'all', name: 'All Users (Team)', email: 'Assign to everyone' },
            ...users
          ];
        },
        error: (err) => console.error('Failed to load users', err)
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    if (this.taskForm.valid) {
      this.dialogRef.close({
        ...this.data,
        ...this.taskForm.value
      });
    } else {
      Object.keys(this.taskForm.controls).forEach(key => {
        this.taskForm.get(key)?.markAsTouched();
      });
    }
  }
}