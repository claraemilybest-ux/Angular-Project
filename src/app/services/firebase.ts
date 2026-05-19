import { inject, Injectable } from '@angular/core';
import { AuthService } from './auth';
import { Firestore, addDoc, collectionData } from '@angular/fire/firestore';
import { collection, deleteDoc, doc } from 'firebase/firestore';
import { Observable } from 'rxjs';

import { Product } from '../models/product';

@Injectable({
  providedIn: 'root',
})
export class FirebaseService {
  private authService = inject(AuthService);
  private firestore = inject(Firestore);

  userID = this.authService.userID();

  async addProductToCart(product: Product): Promise<string> {
    const uid = this.authService.userID();
    if (!uid) throw new Error('User not authenticated');
    const cartRef = collection(this.firestore, `users/${uid}/cart`);
    const docRef = await addDoc(cartRef, { ...product, addedAt: new Date().toISOString() });
    return docRef.id;
  }

  getCartItems(): Observable<Product[]> {
    const uid = this.authService.userID();
    if (!uid) throw new Error('User not authenticated');
    const cartRef = collection(this.firestore, `users/${uid}/cart`);
    return collectionData(cartRef, { idField: 'id' }) as Observable<Product[]>;
  }

  async removeProductFromCart(productId: string): Promise<void> {
    const uid = this.authService.userID();
    if (!uid) throw new Error('User not authenticated');
    const productDocRef = doc(this.firestore, `users/${uid}/cart/${productId}`);
    await deleteDoc(productDocRef);
  }
}
