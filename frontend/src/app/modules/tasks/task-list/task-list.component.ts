import { Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common'; 
import { FormsModule } from '@angular/forms';
import { DragDropModule, CdkDragDrop } from '@angular/cdk/drag-drop';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar'; 
import { CalendarComponent } from '../../calendar/calendar.component';
import { combineLatest } from 'rxjs';

import { TaskService, Task, TaskStatus } from '../../../services/task.service';
import { TaskDialogComponent } from '../../../shared/dialogs/task-dialog.component';
import { AuthService } from '../../../core/services/auth.service'; // 👈 ADD THIS

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DragDropModule,
    CalendarComponent,
    MatIconModule,
    MatSnackBarModule 
  ],
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.scss']
})
export class TaskListComponent implements OnInit {

  todoTasks: Task[] = [];
  inProgressTasks: Task[] = [];
  completedTasks: Task[] = [];

  selectedDate: string | null = null;
  searchTerm: string = '';
  sortBy: string = 'createdAt';

  constructor(
    private taskService: TaskService,
    private dialog: MatDialog,
    private location: Location,
    private snackBar: MatSnackBar,
    public authService: AuthService // 👈 INJECT AuthService (make it public!)
  ) {}

  goBack(): void {
    this.location.back(); 
  }

  ngOnInit(): void {
    combineLatest([
      this.taskService.tasks$,
      this.taskService.selectedDate$
    ]).subscribe(([tasks, date]) => {

      this.selectedDate = date;
      let filtered = [...tasks];

      if (date) {
        filtered = filtered.filter(t => t.dueDate?.startsWith(date));
      }

      if (this.searchTerm.trim()) {
        const term = this.searchTerm.toLowerCase();
        filtered = filtered.filter(t =>
          t.title.toLowerCase().includes(term) ||
          (t.description || '').toLowerCase().includes(term)
        );
      }

      filtered = this.sortTasks(filtered);

      this.todoTasks = filtered.filter(t => t.status === 'todo');
      this.inProgressTasks = filtered.filter(t => t.status === 'in-progress');
      this.completedTasks = filtered.filter(t => t.status === 'completed');
    });

    this.taskService.loadTasks().subscribe({
      error: (err) => this.showToast('Failed to load tasks', 'error')
    });
  }

  private sortTasks(tasks: Task[]): Task[] {
    switch (this.sortBy) {
      case 'dueDate':
        return [...tasks].sort((a, b) =>
          new Date(a.dueDate || 0).getTime() - new Date(b.dueDate || 0).getTime()
        );
      case 'priority':
        const priorityOrder: any = { high: 1, medium: 2, low: 3 };
        return [...tasks].sort((a, b) =>
          priorityOrder[a.priority] - priorityOrder[b.priority]
        );
      case 'createdAt':
      default:
        return [...tasks].sort((a, b) =>
          new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
        );
    }
  }

  openCreateDialog(): void {
    const dialogRef = this.dialog.open(TaskDialogComponent, {
      width: '600px',
      maxWidth: '95vw',
      data: { isEdit: false }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (!result) return;

      const newTask: Task = {
        ...result,
        status: result.status || 'todo',
        priority: result.priority || 'medium'
      };

      this.taskService.addTask(newTask).subscribe({
        next: () => this.showToast('Task created successfully', 'success'),
        error: (err) => this.showToast('Failed to create task.', 'error')
      });
    });
  }

  openEditDialog(task: Task): void {
    const dialogRef = this.dialog.open(TaskDialogComponent, {
      width: '600px',
      maxWidth: '95vw',
      data: { ...task, isEdit: true }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.taskService.updateTask(task._id, result).subscribe({
          next: () => this.showToast('Task updated successfully', 'success'),
          error: (err) => this.showToast('Failed to update task.', 'error')
        });
      }
    });
  }

  drop(event: CdkDragDrop<Task[]>, newStatus: TaskStatus): void {
    if (event.previousContainer === event.container) return;

    const task = event.previousContainer.data[event.previousIndex];
    
    this.taskService.updateTaskStatus(task._id, newStatus).subscribe({
      next: () => this.showToast('Task moved successfully', 'success'),
      error: (err) => this.showToast('Failed to move task. Reverted.', 'error')
    });
  }

  deleteTask(id: string): void {
    if (!confirm('Are you sure you want to delete this task?')) return;
    
    this.taskService.deleteTask(id).subscribe({
      next: () => this.showToast('Task deleted successfully', 'success'),
      error: (err) => this.showToast('Failed to delete task.', 'error')
    });
  }

  private showToast(message: string, type: 'success' | 'error' | 'info'): void {
    let panelClass = 'info-snackbar';
    if (type === 'success') panelClass = 'success-snackbar';
    if (type === 'error') panelClass = 'error-snackbar';

    this.snackBar.open(message, 'Close', {
      duration: 3000,
      horizontalPosition: 'right',
      verticalPosition: 'bottom',
      panelClass: [panelClass]
    });
  }
}