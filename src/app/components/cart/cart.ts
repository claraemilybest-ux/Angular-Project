import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Header } from '../header/header';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatListModule } from '@angular/material/list';

import { FirebaseService } from '../../services/firebase';
import { Product } from '../../models/product';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-cart',
  imports: [
    CommonModule,
    Header,
    MatCardModule,
    MatGridListModule,
    MatListModule,
  ],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart {
  cartItems$: Observable<Product[]>;

  constructor(private firebaseService: FirebaseService) {
    this.cartItems$ = this.firebaseService.getCartItems();
  }
}
