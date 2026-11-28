import { Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common'; 
import { FormsModule } from '@angular/forms'; // 👈 For editing
import { AuthService } from '../../core/services/auth.service';
import { TaskService, Task } from '../../services/task.service';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button'; 

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, MatButtonModule], 
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {

  user: any;
  isEditing = false;
  editForm = { name: '', email: '' };
  
  // Task Stats
  taskStats = { total: 0, completed: 0, pending: 0 };

  constructor(
    private authService: AuthService,
    private taskService: TaskService,
    private location: Location
  ) {}

  goBack(): void {
    this.location.back();
  }

  ngOnInit(): void {
    this.user = this.authService.getUser();
    this.editForm = { name: this.user.name, email: this.user.email };

    this.taskService.loadTasks().subscribe();
    
    this.taskService.tasks$.subscribe((tasks: Task[]) => {
      this.taskStats = {
        total: tasks.length,
        completed: tasks.filter(t => t.status === 'completed').length,
        pending: tasks.filter(t => t.status !== 'completed').length
      };
    });
  }

  toggleEdit(): void {
    this.isEditing = !this.isEditing;
    if (!this.isEditing) {
      // Reset form if cancelled
      this.editForm = { name: this.user.name, email: this.user.email };
    }
  }

  saveProfile(): void {
    if (!this.editForm.name || !this.editForm.email) return;

    this.authService.updateProfile(this.editForm).subscribe({
      next: (res) => {
        this.user = res.user;
        this.authService.updateLocalUser(res.user);
        this.isEditing = false;
      },
      error: (err) => {
        alert(err.error?.message || 'Failed to update profile.');
      }
    });
  }

  logout() {
    this.authService.logout();
  }
}