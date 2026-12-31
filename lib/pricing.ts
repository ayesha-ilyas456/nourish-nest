import type { Product } from './types';

export const finalPrice = (p: Pick<Product, 'price' | 'discount'>) =>
  p.discount ? Math.round(p.price - (p.price * p.discount) / 100) : p.price;

// Fixed locale so server and browser render the same text
export const money = (n: number) => `PKR ${Math.round(n).toLocaleString('en-US')}`;

export const inStock = (p: Pick<Product, 'stock'>) => p.stock > 0;
