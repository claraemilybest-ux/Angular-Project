import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { Product } from '../../models/product';
import { API } from '../../services/api';
import { M, R } from '@angular/cdk/keycodes';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatButtonModule } from '@angular/material/button';
import { FirebaseService } from '../../services/firebase';
import { Header } from '../header/header';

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
export class Details implements OnInit, OnDestroy {
  product: Product | null = null;
  relatedProducts: Product[] = [];
  // track added product ids for optimistic UI
  addedProductIds = new Set<string>();

  private routeSub?: Subscription;

  constructor(private router: Router, private route: ActivatedRoute, private api: API, private cdr: ChangeDetectorRef, private firebaseService: FirebaseService) {}

  ngOnInit(): void {
    // subscribe to route paramMap so navigation to the same component with a different id updates the view
    this.routeSub = this.route.paramMap.subscribe(paramMap => {
      const id = paramMap.get('id');
      console.log('Details: route id (paramMap)', id);

      // prefer navigation state when available and its id matches the param
      const stateProduct = (history.state && (history.state as any).product) as Product | undefined;
      if (stateProduct && String(stateProduct.id) === String(id)) {
        this.product = stateProduct;
        console.log('Details: loaded product from state', this.product);
        this.loadRelatedProducts();
        return;
      }

      // fallback: load product by id from API
      if (!id) {
        this.product = null;
        return;
      }

      this.loadProductById(String(id));
    });
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
  }

  private loadProductById(id: string) {
    // fetch all products and find the one matching id (keeps current behavior)
    this.api.getAllProducts().subscribe(products => {
      this.product = products.find(p => String(p.id) === String(id)) || null;
      console.log('Details: loaded product from API', this.product);
      if (this.product) this.loadRelatedProducts();
      this.cdr.detectChanges();
    }, err => {
      console.error('Details: failed to load product by id', err);
      this.product = null;
      this.cdr.detectChanges();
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
