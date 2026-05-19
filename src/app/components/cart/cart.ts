import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { Header } from '../header/header';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';

import { FirebaseService } from '../../services/firebase';
import { Product } from '../../models/product';
import { BehaviorSubject, map, Observable, Subscription } from 'rxjs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router } from '@angular/router';

@Component({
  selector: 'app-cart',
  imports: [
    CommonModule,
    Header,
    MatCardModule,
    MatGridListModule,
    MatListModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart implements OnDestroy {
  private cartItemsSubject = new BehaviorSubject<Product[]>([]);
  cartItems$: Observable<Product[]> = this.cartItemsSubject.asObservable();
  total$: Observable<number>;
  isCheckingOut = false;
  private sub: Subscription;

  constructor(private firebaseService: FirebaseService, private router: Router) {
    this.sub = this.firebaseService.getCartItems().subscribe(items => {
      this.cartItemsSubject.next(items ?? []);
    });

    this.total$ = this.cartItems$.pipe(
      map(items => (items ?? []).reduce((sum, item) => sum + ((Number(item.price) || 0) * (Number(item.quantity) || 1)), 0))
    );
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }

  // accept the cart item and navigate using original product id if present
  openDetails(item: Product) {
    if (!item) return;
    const targetId = (item as any).productId || item.id;
    // pass the cart item as state (details page will prefer navigation state if present)
    this.router.navigate(['/details', targetId], { state: { product: item } });
  }

  async removeFromCart(itemId?: string) {
    if (!itemId) return;
    // update UI immediately
    const current = [...(this.cartItemsSubject.value || [])].filter(i => i.id !== itemId);
    this.cartItemsSubject.next(current);
    try {
      await this.firebaseService.removeProductFromCart(itemId);
    } catch (err) {
      console.error('Failed to remove item from cart', err);
      // revert on error: refresh from server
      const serverItems = await this.firebaseService.getCartItems().toPromise();
      this.cartItemsSubject.next(serverItems ?? []);
    }
  }

  async updateQuantity(itemId?: string, value?: string | number) {
    if (!itemId) return;
    const qty = Math.max(1, Number(value) || 1);
    // update UI immediately
    const items = (this.cartItemsSubject.value || []).map(i => i.id === itemId ? { ...i, quantity: qty } : i);
    this.cartItemsSubject.next(items);
    try {
      await this.firebaseService.updateCartItemQuantity(itemId, qty);
    } catch (err) {
      console.error('Failed to update quantity', err);
      // revert on error: refresh from server
      const serverItems = await this.firebaseService.getCartItems().toPromise();
      this.cartItemsSubject.next(serverItems ?? []);
    }
  }

  async checkout() {
    if (this.isCheckingOut) return;
    try {
      this.isCheckingOut = true;
      await this.firebaseService.clearCart();
      this.cartItemsSubject.next([]);
    } catch (err) {
      console.error('Checkout failed', err);
    } finally {
      this.isCheckingOut = false;
    }
  }
}
