import {
  Component,
  inject,
  ChangeDetectorRef,
  EventEmitter,
  Output
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './auth.html',
  styleUrl: './auth.scss'
})
export class Auth {

  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  @Output() authSuccess = new EventEmitter<void>();
  @Output() guestAccess = new EventEmitter<void>();

  isLogin = true;
  showPassword = false;
  loading = false;

  name = '';
  email = '';
  password = '';
  confirmPassword = '';

  errorMessage = '';
  successMessage = '';

  toggleMode(): void {
    this.isLogin = !this.isLogin;
    this.errorMessage = '';
    this.successMessage = '';
    this.password = '';
    this.confirmPassword = '';
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  async submit(): Promise<void> {

    if (this.loading) return;

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.email.trim() || !this.password) {
      this.errorMessage = 'Please fill in all required fields.';
      return;
    }

    if (!this.isLogin) {

      if (!this.name.trim()) {
        this.errorMessage = 'Please enter your full name.';
        return;
      }

      if (!this.isLogin && this.password.length < 15) {
  this.errorMessage = 'Password must contain at least 15 characters.';
  return;
} 

      if (this.password !== this.confirmPassword) {
        this.errorMessage = 'Passwords do not match.';
        return;
      }
    }

    this.loading = true;

    try {

      if (this.isLogin) {
        await this.authService.login(
          this.email.trim(),
          this.password
        );
      } else {
        await this.authService.register(
          this.name.trim(),
          this.email.trim(),
          this.password
        );
      }

      this.password = '';
      this.confirmPassword = '';
      this.authSuccess.emit();

    } catch (error: any) {
      this.errorMessage = this.getErrorMessage(error.code);
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  async googleLogin(): Promise<void> {

    if (this.loading) return;

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    try {
      await this.authService.loginWithGoogle();
      this.authSuccess.emit();
    } catch (error: any) {
      this.errorMessage = this.getErrorMessage(error.code);
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  async forgotPassword(): Promise<void> {

    if (this.loading) return;

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.email.trim()) {
      this.errorMessage = 'Please enter your email address first.';
      return;
    }

    this.loading = true;

    try {
      await this.authService.resetPassword(this.email.trim());
      this.successMessage =
        'If an account exists, a password reset email will be sent.';
    } catch (error: any) {
      this.errorMessage = this.getErrorMessage(error.code);
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  continueAsGuest(): void {
    if (!this.loading) {
      this.guestAccess.emit();
    }
  }

  private getErrorMessage(code: string): string {

    switch (code) {

      case 'auth/invalid-email':
        return 'Please enter a valid email address.';

      case 'auth/email-already-in-use':
        return 'An account with this email already exists.';

      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Incorrect email or password.';

      case 'auth/weak-password':
        return 'Please choose a stronger password.';

      case 'auth/popup-closed-by-user':
        return 'Google sign-in was cancelled.';

      case 'auth/popup-blocked':
        return 'Please allow pop-ups in your browser.';

      case 'auth/network-request-failed':
        return 'Please check your internet connection.';

      case 'auth/too-many-requests':
        return 'Too many attempts. Please try again later.';

      case 'auth/unauthorized-domain':
        return 'This website is not authorized for Google sign-in.';

      default:
        return 'Something went wrong. Please try again.';
    }
  }
}