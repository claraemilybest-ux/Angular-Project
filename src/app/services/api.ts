import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Product } from '../models/product';

@Injectable({
  providedIn: 'root',
})
export class API {
  private baseUrl = 'http://makeup-api.herokuapp.com/api/v1/products.json'; // API base URL

  constructor(private http: HttpClient) {}

  public getAllProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.baseUrl);
  }

  public getProductsSearch(brand?: string, productType?: string): Observable<Product[]> {
    // build query only for provided params
    const params: string[] = [];
    if (brand) params.push(`brand=${encodeURIComponent(brand)}`);
    if (productType) params.push(`product_type=${encodeURIComponent(productType)}`);
    const url = params.length ? `${this.baseUrl}?${params.join('&')}` : this.baseUrl;
    return this.http.get<Product[]>(url);
  }

  //id in model says it is a number watch that for errors
  public getProductsByID(id: string): Observable<Product> {
    const url = `http://makeup-api.herokuapp.com/api/v1/products/${id}.json`;
    return this.http.get<Product>(url);
  }

  public getProductsByType(type: string): Observable<Product[]> {
    const url = `${this.baseUrl}?product_type=${encodeURIComponent(type)}`;
    return this.http.get<Product[]>(url);
  }


}
