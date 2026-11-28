import { Component } from '@angular/core';
import { CommonModule, Location } from '@angular/common';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="admin-wrapper">
      
      <!-- Header with Back Button -->
      <div class="header-actions" style="display: flex; align-items: center; gap: 16px; margin-bottom: 32px;">
        <button class="icon-btn" (click)="goBack()" title="Go Back">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
        </button>
        <h1 class="page-title">Admin Panel</h1>
      </div>

      <!-- Admin Content -->
      <div class="admin-card">
        <h2 class="card-title">Welcome, Administrator</h2>
        <p class="card-subtitle">This area is restricted to users with the <strong>Admin</strong> role. Here you can manage users, view system logs, and change global settings.</p>
        
        <!-- Example Admin Feature -->
        <div class="future-feature">
          <p><em>Future feature: User Management Table will go here.</em></p>
        </div>
      </div>
      
    </div>
  `,
  styleUrls: ['./admin.component.scss']
})
export class AdminComponent {
  constructor(private location: Location) {}
  goBack(): void {
    this.location.back();
  }
}