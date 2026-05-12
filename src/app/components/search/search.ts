import { Component, OnInit } from '@angular/core';
import { API } from '../../services/api';
import { Product } from '../../models/product';
import { CommonModule } from '@angular/common';
import { Header } from '../header/header';
import {MatChipsModule} from '@angular/material/chips';

@Component({
  selector: 'app-search',
  imports: [CommonModule, Header, MatChipsModule],
  templateUrl: './search.html',
  styleUrl: './search.css',
})
export class Search implements OnInit {
  product: Product[] = [];
  constructor(private api: API) {}

  ngOnInit(): void {
    // Perform any initialization logic here
    this.loadProducts();
  }

  loadProducts(){
    this.api.getAllProducts().subscribe(products => {
      console.log('All products:', products);
      this.product = products;
    });
  }

  searchProducts(brand: string, productType: string) {
    this.api.getProductsSearch(brand, productType).subscribe(products => {
      console.log('Search results:', products);
      this.product = products;
    });
  }
}
