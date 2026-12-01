import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationDialogComponent } from '../../shared/dialogs/confirmation-dialog/confirmation-dialog.component';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AdminService } from '../../core/services/admin.service';
import { AuthService } from '../../core/services/auth.service';
import { TaskService } from '../../services/task.service';
import { Location } from '@angular/common';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, MatSnackBarModule],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.scss']
})
export class AdminComponent implements OnInit {
  users: any[] = [];
  filteredUsers: any[] = [];
  searchTerm = '';
  loading = true;
  stats = { totalUsers: 0, admins: 0, totalTasks: 0, overdueTasks: 0 };

  constructor(
    private adminService: AdminService,
    private authService: AuthService,
    private taskService: TaskService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private location: Location
  ) {}

  ngOnInit(): void {
    this.loadUsers();
    this.loadStats();
  }

  loadUsers(): void {
    this.loading = true;
    this.adminService.getAllUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.filteredUsers = users;
        this.stats.totalUsers = users.length;
        this.stats.admins = users.filter(u => u.role === 'admin').length;
        this.loading = false;
      },
      error: (err) => {
        this.showToast('Failed to load users', 'error');
        this.loading = false;
      }
    });
  }

  loadStats(): void {
    this.taskService.tasks$.subscribe((tasks) => {
      this.stats.totalTasks = tasks.length;
      this.stats.overdueTasks = tasks.filter(t => this.taskService.isOverdue(t)).length;
    });
  }

  filterUsers(): void {
    if (!this.searchTerm.trim()) {
      this.filteredUsers = this.users;
      return;
    }
    const term = this.searchTerm.toLowerCase();
    this.filteredUsers = this.users.filter(u =>
      u.name.toLowerCase().includes(term) ||
      u.email.toLowerCase().includes(term)
    );
  }

  changeRole(user: any, newRole: string): void {
    this.adminService.updateUserRole(user._id, newRole).subscribe({
      next: (updated) => {
        user.role = updated.role;
        this.showToast(`Role updated to ${newRole} for ${user.name}`, 'success');
        this.loadStats();
      },
      error: () => this.showToast('Failed to update role', 'error')
    });
  }

  deleteUser(user: any): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      data: {
        title: 'Delete User',
        message: `Are you sure you want to delete ${user.name}? This will also delete all their tasks.`,
        confirmText: 'Delete'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.adminService.deleteUser(user._id).subscribe({
          next: () => {
            this.users = this.users.filter(u => u._id !== user._id);
            this.filterUsers();
            this.loadStats();
            this.showToast(`User ${user.name} deleted`, 'success');
          },
          error: () => this.showToast('Failed to delete user', 'error')
        });
      }
    });
  }

  private showToast(message: string, type: 'success' | 'error'): void {
    const panelClass = type === 'success' ? 'success-snackbar' : 'error-snackbar';
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      horizontalPosition: 'right',
      verticalPosition: 'bottom',
      panelClass: [panelClass]
    });
  }

  goBack(): void {
    this.location.back();
  }
}