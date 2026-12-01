import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { TaskService, Task } from '../../../services/task.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent implements OnInit {
  isDropdownOpen = false;
  isNotificationOpen = false;
  userInitial = '';
  notifications: Task[] = [];

  constructor(
    public authService: AuthService,
    private router: Router,
    private taskService: TaskService
  ) {
    const user = this.authService.getUser();
    this.userInitial = user?.name?.charAt(0).toUpperCase() || 'U';
  }

  ngOnInit(): void {
    // Fetch latest tasks from the backend
    this.taskService.loadTasks().subscribe();

    // Then subscribe to the updated tasks
    this.taskService.tasks$.subscribe((tasks) => {
      const user = this.authService.getUser();
      if (user) {
        this.notifications = tasks.filter(t => 
          t.assignedTo && (t.assignedTo._id === user.id || t.assignedTo._id === user._id) && 
          t.status !== 'completed'
        );
      }
    });
  }

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
    this.isNotificationOpen = false; // Close notification if open
  }

  toggleNotifications() {
    this.isNotificationOpen = !this.isNotificationOpen;
    this.isDropdownOpen = false; // Close user menu if open
  }

  closeDropdown() {
    this.isDropdownOpen = false;
    this.isNotificationOpen = false;
  }

  toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
  }

  goToProfile() {
    this.closeDropdown();
    this.router.navigate(['/profile']);
  }

  logout() {
    this.closeDropdown();
    this.authService.logout();
  }
}