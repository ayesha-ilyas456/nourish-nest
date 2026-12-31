export interface Product {
  id: string;
  name: string;
  price: number;
  discount?: number;
  category: string;
  images: string[];
  description: string;
  details?: string[];
  weight: string;
  tags: string[];
  isNew?: boolean;
  isBestSelling?: boolean;
  isSale?: boolean;
  stock: number;
}

export type OrderStatus = 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface OrderLine {
  productId: string;
  name: string;
  qty: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  customer: string;
  phone: string;
  email?: string;
  notes?: string;
  city: string;
  address?: string;
  items: OrderLine[];
  total: number;
  status: OrderStatus;
  date: string; // ISO string
  payment: string;
  sample?: boolean;
}
