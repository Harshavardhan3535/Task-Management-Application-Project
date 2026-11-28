import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-wrapper">
      <div class="auth-card">
        <h2>Create Account</h2>
        <p class="subtitle">Join Task Manager to organize your work</p>
        
        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
          
          <div style="margin-bottom: 20px;">
            <label>Full Name</label>
            <input class="auth-input" type="text" formControlName="name" placeholder="John Doe" autocomplete="name">
            <div class="error-text" *ngIf="name?.invalid && name?.touched">Name is required.</div>
          </div>

          <div style="margin-bottom: 20px;">
            <label>Email</label>
            <input class="auth-input" type="email" formControlName="email" placeholder="you@example.com" autocomplete="email">
            <div class="error-text" *ngIf="email?.invalid && email?.touched">
              <span *ngIf="email?.errors?.['required']">Email is required.</span>
              <span *ngIf="email?.errors?.['email']">Enter a valid email address.</span>
            </div>
          </div>
          
          <div style="margin-bottom: 20px;">
            <label>Password</label>
            <div class="password-wrapper">
              <input class="auth-input" [type]="showPassword ? 'text' : 'password'" formControlName="password" placeholder="Create a strong password" autocomplete="new-password">
              <button type="button" class="eye-btn" (click)="togglePassword()">
                <svg *ngIf="!showPassword" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                <svg *ngIf="showPassword" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
              </button>
            </div>
            
            <div class="password-req" *ngIf="password?.value">
              <span [class.valid]="hasLength()">✓ At least 8 characters</span>
              <span [class.valid]="hasUpperCase()">✓ One uppercase letter</span>
              <span [class.valid]="hasNumber()">✓ One number</span>
            </div>
          </div>
          
          <button style="width: 100%; padding: 14px; background: var(--primary-color); color: white; border: none; border-radius: 8px; font-size: 15px; font-weight: 600; cursor: pointer;" 
          type="submit"  
          [disabled]="registerForm.invalid || loading">
          {{ loading ? 'Creating Account...' : 'Register' }}
          </button>
        </form>
        
        <div class="switch-text">
          Already have an account? <a routerLink="/login">Sign in</a>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['../../../shared/styles/auth.styles.scss']
})
export class RegisterComponent {
  registerForm: FormGroup;
  loading = false;
  errorMessage = '';
  showPassword = false;

  constructor(private fb: FormBuilder, private router: Router, private authService: AuthService) {
    this.registerForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [
        Validators.required, 
        Validators.minLength(8), 
        Validators.pattern(/^(?=.*[A-Z])(?=.*\d).+$/)
      ]]
    });
  }

  togglePassword() { this.showPassword = !this.showPassword; }

  hasLength() { return this.registerForm.get('password')?.value?.length >= 8; }
  hasUpperCase() { return /[A-Z]/.test(this.registerForm.get('password')?.value); }
  hasNumber() { return /\d/.test(this.registerForm.get('password')?.value); }

  onSubmit(): void {
    if (this.registerForm.invalid) return;
    this.loading = true;
    this.errorMessage = '';

    this.authService.register(this.registerForm.value).subscribe({
      next: (res) => {
        this.router.navigate(['/verify-email'], { queryParams: { email: this.registerForm.value.email } });
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        if (err.status === 0) {
          this.errorMessage = 'Unable to connect. Check your internet connection.';
        } else {
          this.errorMessage = err.error?.message || 'Registration failed. Try a different email.';
        }
      }
    });
  }

  get name() { return this.registerForm.get('name'); }
  get email() { return this.registerForm.get('email'); }
  get password() { return this.registerForm.get('password'); }
}