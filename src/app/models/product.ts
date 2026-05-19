export interface Product {
  id: string;
  brand: string;
  name: string;
  price: number;
  image_link: string;
  product_link: string;
  description: string;
  category: string;
  product_type: string;
  quantity?: number;
}
