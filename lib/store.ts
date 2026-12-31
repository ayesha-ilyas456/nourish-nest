import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from './types';
import { finalPrice } from './pricing';

export type { Product } from './types';

export interface CartItem extends Product {
  quantity: number;
}

interface StoreState {
  cart: CartItem[];
  wishlist: Product[];
  addToCart: (product: Product, qty?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (product: Product) => void;
  getCartTotal: () => number;
  getCartCount: () => number;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      cart: [],
      wishlist: [],

      addToCart: (product, qty = 1) => {
        const cart = get().cart;
        const existing = cart.find((i) => i.id === product.id);
        set({
          cart: existing
            ? cart.map((i) => (i.id === product.id ? { ...i, quantity: i.quantity + qty } : i))
            : [...cart, { ...product, quantity: qty }],
        });
      },
      removeFromCart: (id) => set({ cart: get().cart.filter((i) => i.id !== id) }),
      updateQuantity: (id, quantity) => {
        if (quantity <= 0) return get().removeFromCart(id);
        set({ cart: get().cart.map((i) => (i.id === id ? { ...i, quantity } : i)) });
      },
      clearCart: () => set({ cart: [] }),
      toggleWishlist: (product) => {
        const wl = get().wishlist;
        set({ wishlist: wl.some((p) => p.id === product.id) ? wl.filter((p) => p.id !== product.id) : [...wl, product] });
      },
      getCartTotal: () => get().cart.reduce((t, i) => t + finalPrice(i) * i.quantity, 0),
      getCartCount: () => get().cart.reduce((c, i) => c + i.quantity, 0),
    }),
    // skipHydration: the browser copy is loaded after first paint (see StoreHydration) so server and client HTML match
    { name: 'nourish-nest-storage', skipHydration: true }
  )
);
