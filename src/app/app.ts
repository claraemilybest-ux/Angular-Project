import { Component, signal, inject, effect } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('Angular-Project');
  public readonly authService = inject(AuthService);
  private router = inject(Router);

  constructor() {
    // Handle navigation based on authentication state changes
    effect(() => {
      const user = this.authService.currentUser();
      const currentUrl = this.router.url;
      
      console.log('Auth state changed:', { user: !!user, currentUrl });
      
      if (user && (currentUrl === '/auth/login' || currentUrl === '/')) {
        // User is authenticated but on sign-in page or root, redirect to main app
        console.log('Redirecting authenticated user to /company/all');
        this.router.navigate(['/search']);
      } else if (!user && !currentUrl.startsWith('/auth/')) {
        // User is not authenticated and not on auth page, redirect to sign-in
        console.log('Redirecting unauthenticated user to /auth/login');
        this.router.navigate(['/auth/login']);
      }
    });
  }
}
