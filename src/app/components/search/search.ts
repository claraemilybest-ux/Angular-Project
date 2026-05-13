import { Component, OnInit } from '@angular/core';
import { API } from '../../services/api';
import { Product } from '../../models/product';
import { CommonModule } from '@angular/common';
import { Header } from '../header/header';
import {MatChipsModule} from '@angular/material/chips';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';

import { FirebaseService } from '../../services/firebase';
import { Router } from '@angular/router';

@Component({
  selector: 'app-search',
  imports: [
    CommonModule,
    Header,
    MatChipsModule,
    FormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatCardModule,
    MatGridListModule,
  ],
  templateUrl: './search.html',
  styleUrl: './search.css',
})
export class Search implements OnInit {
  product: Product[] = [];
  brands: string[] = [];
  productTypes: string[] = [];

  selectedBrand: string = '';
  selectedType: string = '';

  addedProductIds = new Set<string>();

  constructor(private api: API, private firebaseService: FirebaseService, private router: Router) {}

  ngOnInit(): void {
    // Perform any initialization logic here
    this.loadProducts();
  }

  loadProducts(){
    this.api.getAllProducts().subscribe(products => {
      console.log('All products:', products);
      this.product = products;
      this.extractFilters(products);
    });
  }

  private extractFilters(products: Product[]) {
    const brandSet = new Set<string>();
    const typeSet = new Set<string>();

    products.forEach(p => {
      if (p.brand) brandSet.add(p.brand);
      if (p.product_type) typeSet.add(p.product_type);
    });

    this.brands = Array.from(brandSet).sort();
    this.productTypes = Array.from(typeSet).sort();
  }

  

  searchProducts() {
    // call the API with whichever filters are present
    const brand = this.selectedBrand || undefined;
    const productType = this.selectedType || undefined;

    this.api.getProductsSearch(brand, productType).subscribe(products => {
      console.log('Search results:', products);
      this.product = products;
    });
  }

  clearFilters() {
    this.selectedBrand = '';
    this.selectedType = '';
    this.loadProducts();
  }

  addToCart(product?: Product, event?: Event) {
    if (event) event.stopPropagation();
    if (!product || !product.id) return;
    // optimistic UI: disable immediately
    this.addedProductIds.add(product.id);

    this.firebaseService.addProductToCart(product)
      .then(() => {
        // already marked as added
        console.log(`Product ${product.id} added to cart`);
      })
      .catch((err) => {
        // rollback on error
        this.addedProductIds.delete(product.id);
        console.error('Failed to add to cart', err);
      });
  }

  isAdded(productId?: string): boolean {
    if (!productId) return false;
    return this.addedProductIds.has(productId);
  }

  openDetails(product: Product) {
    if (!product || !product.id) return;
    this.router.navigate(['/details', product.id], { state: { product } });
  }
}
