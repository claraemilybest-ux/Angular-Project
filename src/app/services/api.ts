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

  public getBrands(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.baseUrl}?brand`);
  }

  public getAllProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.baseUrl);
  }

  public getProductsSearch(brand: string, productType: string): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.baseUrl}?brand=${brand}&product_type=${productType}`);
  }

      
  
}
