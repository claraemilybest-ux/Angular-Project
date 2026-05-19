import { inject, Injectable } from '@angular/core';
import { AuthService } from './auth';
import { Firestore, addDoc, collectionData } from '@angular/fire/firestore';
import { collection, deleteDoc, doc, getDocs, updateDoc, writeBatch } from 'firebase/firestore';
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
    const docRef = await addDoc(cartRef, { ...product, quantity: product.quantity ?? 1, addedAt: new Date().toISOString() });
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

  async updateCartItemQuantity(productId: string, quantity: number): Promise<void> {
    const uid = this.authService.userID();
    if (!uid) throw new Error('User not authenticated');
    const productDocRef = doc(this.firestore, `users/${uid}/cart/${productId}`);
    await updateDoc(productDocRef, { quantity });
  }

  async clearCart(): Promise<void> {
    const uid = this.authService.userID();
    if (!uid) throw new Error('User not authenticated');
    const cartRef = collection(this.firestore, `users/${uid}/cart`);
    const snapshot = await getDocs(cartRef);
    if (snapshot.empty) return;
    const batch = writeBatch(this.firestore);
    snapshot.forEach(docSnap => batch.delete(docSnap.ref));
    await batch.commit();
  }
}