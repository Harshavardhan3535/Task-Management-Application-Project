import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

export interface TaskDialogData {
  id?: string;
  title?: string;
  description?: string;
  status?: 'todo' | 'in-progress' | 'completed';
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string | Date;
  isEdit?: boolean;
}

@Component({
  selector: 'app-task-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule],
  templateUrl: './task-dialog.component.html',
  styleUrls: ['./task-dialog.component.scss']
})
export class TaskDialogComponent {
  taskForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<TaskDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: TaskDialogData
  ) {
    this.dialogRef.disableClose = true;

    // Format the date to YYYY-MM-DD for the standard HTML date input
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
      dueDate: [formattedDate]
    });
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
      // Trigger validation styling for all fields
      Object.keys(this.taskForm.controls).forEach(key => {
        this.taskForm.get(key)?.markAsTouched();
      });
    }
  }
}