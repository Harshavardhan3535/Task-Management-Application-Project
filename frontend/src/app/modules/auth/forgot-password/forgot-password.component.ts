import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { interval, Subscription } from 'rxjs';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="auth-wrapper">
      <div class="auth-card">
        
        <a routerLink="/login" class="back-link">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
          Back to Login
        </a>

        <h2>Reset Password</h2>
        <p class="subtitle" *ngIf="step === 1">Enter your email to receive a 6-digit OTP.</p>
        
        <!-- 👇 STEP 2: Show Timer -->
        <p class="subtitle" *ngIf="step === 2">
          Enter the OTP sent to <strong>{{ email }}</strong><br>
          <span *ngIf="timeLeft > 0" class="timer-text">Expires in {{ timeLeft }}s</span>
          <span *ngIf="timeLeft === 0" class="timer-text error-text">OTP Expired. Please request a new one.</span>
        </p>
        
        <p class="subtitle" *ngIf="step === 3">Create a new secure password.</p>

        <!-- STEP 1: EMAIL -->
        <form *ngIf="step === 1" [formGroup]="emailForm" (ngSubmit)="sendOtp()">
          <div class="form-group">
            <label>Email Address</label>
            <input class="auth-input" type="email" placeholder="name@company.com" formControlName="email" />
          </div>
          <button class="auth-button" type="submit" [disabled]="emailForm.invalid || isLoading">
            {{ isLoading ? 'Sending...' : 'Send OTP' }}
          </button>
        </form>

        <!-- STEP 2: OTP -->
        <form *ngIf="step === 2" [formGroup]="otpForm" (ngSubmit)="verifyOtp()">
          <div class="form-group">
            <label>6-Digit OTP</label>
            <input class="auth-input otp-input" type="text" placeholder="000000" maxlength="6" formControlName="otp" [disabled]="timeLeft === 0" />
          </div>
          <button class="auth-button" type="submit" [disabled]="otpForm.invalid || isLoading || timeLeft === 0">
            {{ isLoading ? 'Verifying...' : 'Verify OTP' }}
          </button>
          <button class="resend-btn" type="button" *ngIf="timeLeft === 0" (click)="sendOtp()">
            Resend OTP
          </button>
        </form>

        <!-- STEP 3: NEW PASSWORD -->
        <form *ngIf="step === 3" [formGroup]="passwordForm" (ngSubmit)="resetPassword()">
          <div class="form-group">
            <label>New Password</label>
            <input class="auth-input" type="password" placeholder="••••••••" formControlName="password" />
          </div>
          <div class="form-group">
            <label>Confirm Password</label>
            <input class="auth-input" type="password" placeholder="••••••••" formControlName="confirmPassword" />
          </div>
          <div *ngIf="passwordForm.errors?.['mismatch'] && passwordForm.get('confirmPassword')?.touched" class="error-msg" style="margin-top: 0; margin-bottom: 15px; text-align: left; padding: 8px;">
            Passwords do not match.
          </div>
          <button class="auth-button" type="submit" [disabled]="passwordForm.invalid || isLoading">
            {{ isLoading ? 'Resetting...' : 'Reset Password' }}
          </button>
        </form>

        <p *ngIf="message" class="success-msg">{{ message }}</p>
        <p *ngIf="error" class="error-msg">{{ error }}</p>

      </div>
    </div>
  `,
  styles: [`
    .auth-wrapper { display: flex; justify-content: center; align-items: center; min-height: 100vh; background-color: #f8fafc; padding: 20px; }
    .auth-card { background: white; padding: 40px; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.05); width: 100%; max-width: 420px; border: 1px solid #e2e8f0; position: relative; }
    .back-link { display: inline-flex; align-items: center; gap: 6px; color: #64748b; text-decoration: none; font-size: 13px; font-weight: 500; margin-bottom: 24px; transition: color 0.2s; }
    .back-link:hover { color: #0f172a; }
    h2 { margin: 0 0 8px 0; color: #0f172a; font-size: 24px; font-weight: 700; letter-spacing: -0.5px; }
    .subtitle { color: #64748b; font-size: 14px; margin-bottom: 24px; line-height: 1.5; }
    .timer-text { display: inline-block; margin-top: 5px; font-weight: 600; color: #6366f1; }
    .timer-text.error-text { color: #b91c1c; }
    .form-group { margin-bottom: 20px; }
    label { display: block; font-size: 13px; font-weight: 600; color: #334155; margin-bottom: 8px; }
    .auth-input { width: 100%; padding: 12px 16px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14px; color: #0f172a; outline: none; transition: all 0.2s; box-sizing: border-box; }
    .auth-input:focus { border-color: #6366f1; box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15); }
    .otp-input { font-size: 20px; letter-spacing: 6px; text-align: center; font-weight: 600; }
    .auth-button { width: 100%; padding: 12px; background-color: #6366f1; color: white; border: none; border-radius: 8px; font-size: 15px; font-weight: 600; cursor: pointer; transition: background-color 0.2s; margin-top: 8px; }
    .auth-button:hover:not(:disabled) { background-color: #4f46e5; }
    .auth-button:disabled { background-color: #a5b4fc; cursor: not-allowed; }
    .resend-btn { width: 100%; padding: 12px; background-color: transparent; color: #6366f1; border: 1px solid #6366f1; border-radius: 8px; font-size: 15px; font-weight: 600; cursor: pointer; margin-top: 10px; transition: all 0.2s; }
    .resend-btn:hover { background-color: #f1f5f9; }
    .success-msg { color: #15803d; background: #dcfce7; padding: 12px; border-radius: 8px; font-size: 13px; margin-top: 20px; text-align: center; font-weight: 500; }
    .error-msg { color: #b91c1c; background: #fee2e2; padding: 12px; border-radius: 8px; font-size: 13px; margin-top: 20px; text-align: center; font-weight: 500; }
  `]
})
export class ForgotPasswordComponent implements OnDestroy {
  step: number = 1;
  email: string = '';
  otpValue: string = '';
  isLoading = false;
  message = '';
  error = '';

  // 👇 Timer Variables
  timeLeft: number = 0;
  timerSubscription?: Subscription;

  emailForm: FormGroup;
  otpForm: FormGroup;
  passwordForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    this.emailForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });

    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]]
    });

    this.passwordForm = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  ngOnDestroy() {
    this.stopTimer();
  }

  passwordMatchValidator(g: FormGroup) {
    return g.get('password')?.value === g.get('confirmPassword')?.value
      ? null : { mismatch: true };
  }

  startTimer() {
    this.stopTimer();
    this.timeLeft = 600; // 10 minutes (600 seconds)
    
    this.timerSubscription = interval(1000)
      .pipe(takeWhile(() => this.timeLeft > 0))
      .subscribe(() => {
        this.timeLeft--;
      });
  }

  stopTimer() {
    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe();
    }
  }

  sendOtp() {
    if (this.emailForm.invalid) return;
    this.isLoading = true;
    this.error = '';
    this.message = '';
    this.email = this.emailForm.value.email;

    this.auth.forgotPassword(this.email).subscribe({
      next: () => {
        this.isLoading = false;
        this.step = 2;
        this.message = 'OTP sent to your email!';
        this.startTimer(); // 👈 Start Timer on Success
      },
      error: (err) => {
        this.isLoading = false;
        if (err.status === 0) {
          this.error = 'Unable to connect. Please check your internet connection and try again.';
        } else if (err.status === 404) {
          this.error = 'No account found with this email address.';
        } else {
          this.error = err.error?.message || 'Failed to send OTP. Please try again later.';
        }
      }
    });
  }

  verifyOtp() {
    if (this.otpForm.invalid || this.timeLeft === 0) return;
    this.otpValue = this.otpForm.value.otp;
    this.step = 3;
    this.message = '';
    this.error = '';
    this.stopTimer(); // Stop timer when moving to next step
  }

  resetPassword() {
    if (this.passwordForm.invalid) return;
    this.isLoading = true;
    this.error = '';
    this.message = '';

    const payload = {
      email: this.email,
      otp: this.otpValue,
      password: this.passwordForm.value.password
    };

    this.auth.resetPassword(payload).subscribe({
      next: () => {
        this.isLoading = false;
        this.message = 'Password reset successfully! Redirecting...';
        setTimeout(() => this.router.navigate(['/login']), 2000);
      },
      error: (err) => {
        this.isLoading = false;
        if (err.status === 0) {
          this.error = 'Unable to connect. Check your internet connection.';
        } else {
          this.error = err.error?.message || 'Invalid or expired OTP.';
          if (this.error.includes('OTP')) {
            this.step = 2; // Send user back if OTP was rejected
          }
        }
      }
    });
  }
}