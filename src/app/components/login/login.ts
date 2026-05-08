import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatDividerModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  
  errorMessage = signal('');
  isLoading = signal(false);
  isGoogleLoading = signal(false);
  
  signInForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  async onSignIn() {
    if (this.signInForm.valid) {
      this.isLoading.set(true);
      this.errorMessage.set('');
      
      try {
        const { email, password } = this.signInForm.value;
        await this.authService.signInWithEmail(email!, password!);
      } catch (error: any) {
        this.errorMessage.set(error.message || 'Sign in failed');
      } finally {
        this.isLoading.set(false);
      }
    }
  }

  async onSignUp() {
    if (this.signInForm.valid) {
      this.isLoading.set(true);
      this.errorMessage.set('');
      
      try {
        const { email, password } = this.signInForm.value;
        await this.authService.signUpWithEmail(email!, password!);
      } catch (error: any) {
        this.errorMessage.set(error.message || 'Sign up failed');
      } finally {
        this.isLoading.set(false);
      }
    }
  }

  async onGoogleSignIn() {
    this.isLoading.set(true);
    this.isGoogleLoading.set(true);
    this.errorMessage.set('');
    
    try {
      await this.authService.signInWithGoogle();
      // No need to set loading to false here as the page will redirect
    } catch (error: any) {
      this.errorMessage.set('Google sign-in failed: ' + (error.message || error));
      this.isLoading.set(false);
      this.isGoogleLoading.set(false);
    }
  }
}
