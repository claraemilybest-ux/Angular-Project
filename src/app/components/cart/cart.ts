import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Header } from '../header/header';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';

import { FirebaseService } from '../../services/firebase';
import { Product } from '../../models/product';
import { map, Observable } from 'rxjs';

@Component({
  selector: 'app-cart',
  imports: [
    CommonModule,
    Header,
    MatCardModule,
    MatGridListModule,
    MatListModule,
    MatIconModule,
  ],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart {
  cartItems$: Observable<Product[]>;
  total$: Observable<number>;

  constructor(private firebaseService: FirebaseService) {
    this.cartItems$ = this.firebaseService.getCartItems();
    this.total$ = this.cartItems$.pipe(
      map(items => (items ?? []).reduce((sum, item) => sum + (Number(item.price) || 0), 0))
    );
  }

  async removeFromCart(itemId?: string) {
    if (!itemId) return;
    try {
      await this.firebaseService.removeProductFromCart(itemId);
    } catch (err) {
      console.error('Failed to remove item from cart', err);
    }
  }
}
