import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Header } from '../header/header';
import { Router, ActivatedRoute } from '@angular/router';
import { Product } from '../../models/product';
import { API } from '../../services/api';
import { M } from '@angular/cdk/keycodes';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-details',
  imports: [
    CommonModule,
    Header,
    MatCardModule
  ],
  templateUrl: './details.html',
  styleUrl: './details.css',
})
export class Details {
  product: Product | null = null;
  constructor(private router: Router, private route: ActivatedRoute, private api: API) {}

  ngOnInit(): void {
    // try to get product from navigation state
    const stateProduct = (history.state && (history.state as any).product) as Product | undefined;
    if (stateProduct) {
      this.product = stateProduct;
      return;
    }
    // fallback: load product by id from API (uses getAllProducts then find)
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.api.getAllProducts().subscribe(products => {
      this.product = products.find(p => p.id === id) || null;
    });
  }
}
