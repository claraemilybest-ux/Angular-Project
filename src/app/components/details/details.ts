import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { Header } from '../header/header';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { Product } from '../../models/product';
import { API } from '../../services/api';
import { M, R } from '@angular/cdk/keycodes';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';

@Component({
  selector: 'app-details',
  imports: [
    CommonModule,
    Header,
    MatCardModule,
    MatGridListModule,
    RouterModule,
  ],
  templateUrl: './details.html',
  styleUrl: './details.css',
})
export class Details {
  product: Product | null = null;
  relatedProducts: Product[] = [];

  constructor(private router: Router, private route: ActivatedRoute, private api: API, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    // try to get product from navigation state
    const stateProduct = (history.state && (history.state as any).product) as Product | undefined;
    if (stateProduct) {
      this.product = stateProduct;
      console.log('Details: loaded product from state', this.product);
      this.loadRelatedProducts();
      return;
    }
    // fallback: load product by id from API (uses getAllProducts then find)
    const id = this.route.snapshot.paramMap.get('id');
    console.log('Details: route id', id);
    if (!id) return;
    this.api.getAllProducts().subscribe(products => {
      this.product = products.find(p => p.id === id) || null;
      console.log('Details: loaded product from API', this.product);
      if (this.product) this.loadRelatedProducts(products);
    });
  }

    private loadRelatedProducts(allProducts?: Product[]) {
    // normalize product_type for robust matching
    const rawType = this.product?.product_type;
    const type = rawType ? String(rawType).trim().toLowerCase() : '';
    if (!type) {
      this.relatedProducts = [];
      console.log('Details: no product_type to match on');
      this.cdr.detectChanges();
      return;
    }

    const matchesType = (p: Product) => {
      const pType = p?.product_type ? String(p.product_type).trim().toLowerCase() : '';
      return pType === type && p.id !== this.product?.id;
    };

    if (allProducts) {
      this.relatedProducts = allProducts.filter(matchesType).slice(0, 5);
      console.log('Details: relatedProducts (from allProducts)', this.relatedProducts);
      this.cdr.detectChanges();
      return;
    }

    this.api.getAllProducts().subscribe(products => {
      this.relatedProducts = products.filter(matchesType).slice(0, 5);
      console.log('Details: relatedProducts (from API)', this.relatedProducts);
      this.cdr.detectChanges();
    });
  }

  openDetails(p: Product) {
    if (!p || !p.id) return;
    this.router.navigate(['/details', p.id], { state: { product: p } });
  }
}
