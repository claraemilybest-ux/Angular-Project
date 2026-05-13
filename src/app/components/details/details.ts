import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { Header } from '../header/header';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { Product } from '../../models/product';
import { API } from '../../services/api';
import { M, R } from '@angular/cdk/keycodes';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatButtonModule } from '@angular/material/button';
import { FirebaseService } from '../../services/firebase';

@Component({
  selector: 'app-details',
  imports: [
    CommonModule,
    Header,
    MatCardModule,
    MatGridListModule,
    MatButtonModule,
    RouterModule,
  ],
  templateUrl: './details.html',
  styleUrl: './details.css',
})
export class Details {
  product: Product | null = null;
  relatedProducts: Product[] = [];

  // track added product ids for optimistic UI
  addedProductIds = new Set<string>();

  constructor(private router: Router, private route: ActivatedRoute, private api: API, private cdr: ChangeDetectorRef, private firebaseService: FirebaseService) {}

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
      this.product = products.find(p => String(p.id) === String(id)) || null;
      console.log('Details: loaded product from API', this.product);
      if (this.product) this.loadRelatedProducts();
    });
  }

  private loadRelatedProducts() {
    const rawType = this.product?.product_type;
    const type = rawType ? String(rawType).trim() : '';
    if (!type) {
      this.relatedProducts = [];
      console.log('Details: no product_type to match on');
      this.cdr.detectChanges();
      return;
    }

    // use the API endpoint that fetches by product type
    this.api.getProductsByType(type).subscribe(products => {
      // filter out the current product and take up to 5 results
      this.relatedProducts = products
        .filter(p => String(p.id) !== String(this.product?.id))
        .slice(0, 5);
      console.log('Details: relatedProducts (from getProductsByType)', this.relatedProducts);
      this.cdr.detectChanges();
    }, err => {
      console.error('Details: failed to load related products', err);
      this.relatedProducts = [];
      this.cdr.detectChanges();
    });
  }

  addToCart(p: Product | null, event?: Event) {
    if (event) event.stopPropagation();
    if (!p || !p.id) return;
    const id = String(p.id);
    // optimistic UI
    this.addedProductIds.add(id);
    this.cdr.detectChanges();

    this.firebaseService.addProductToCart(p)
      .then(() => {
        console.log('Added to cart', id);
        this.cdr.detectChanges();
      })
      .catch(err => {
        console.error('Failed to add to cart', err);
        this.addedProductIds.delete(id);
        this.cdr.detectChanges();
      });
  }

  isAdded(productId?: string): boolean {
    if (!productId) return false;
    return this.addedProductIds.has(String(productId));
  }

  openDetails(p: Product) {
    if (!p || !p.id) return;
    this.router.navigate(['/details', p.id], { state: { product: p } });
  }
}
