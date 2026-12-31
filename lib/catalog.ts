import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import type { Order, OrderStatus, Product } from './types';
import { PRODUCTS, seedOrders } from './data';
import { db, firebaseConfigured } from './firebase';

interface CatalogState {
  products: Product[];
  orders: Order[];
  addProduct: (p: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: string, p: Omit<Product, 'id'>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  addOrder: (o: Order) => Promise<void>;
  setOrderStatus: (id: string, status: OrderStatus) => Promise<void>;
  clearSampleOrders: () => Promise<void>;
  resetCatalog: () => Promise<void>;
  replaceProducts: (products: Product[]) => void;
  replaceOrders: (orders: Order[]) => void;
}

export const useCatalog = create<CatalogState>()(
  persist(
    (set, get) => ({
      products: PRODUCTS,
      orders: firebaseConfigured ? [] : seedOrders(),
      addProduct: async (p) => {
        const id = `p${Date.now()}`;
        if (db) await setDoc(doc(db, 'products', id), p);
        set((s) => ({ products: [{ ...p, id }, ...s.products] }));
      },
      updateProduct: async (id, p) => {
        if (db) await setDoc(doc(db, 'products', id), p);
        set((s) => ({ products: s.products.map((x) => (x.id === id ? { ...p, id } : x)) }));
      },
      deleteProduct: async (id) => {
        if (db) await deleteDoc(doc(db, 'products', id));
        set((s) => ({ products: s.products.filter((x) => x.id !== id) }));
      },
      addOrder: async (o) => {
        if (db) {
          await setDoc(doc(db, 'orders', o.id), o);
          return;
        }
        set((s) => ({
          orders: [o, ...s.orders],
          products: s.products.map((p) => {
            const line = o.items.find((item) => item.productId === p.id);
            return line ? { ...p, stock: Math.max(0, p.stock - line.qty) } : p;
          }),
        }));
      },
      setOrderStatus: async (id, status) => {
        if (db) await updateDoc(doc(db, 'orders', id), { status });
        set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, status } : o)) }));
      },
      clearSampleOrders: async () => {
        const firestore = db;
        if (firestore) {
          const batch = writeBatch(firestore);
          get().orders.filter((order) => order.sample).forEach((order) => {
            batch.delete(doc(firestore, 'orders', order.id));
          });
          await batch.commit();
        }
        set((s) => ({ orders: s.orders.filter((order) => !order.sample) }));
      },
      resetCatalog: async () => {
        const firestore = db;
        if (firestore) {
          const current = await getDocs(collection(firestore, 'products'));
          const batch = writeBatch(firestore);
          current.docs.forEach((product) => batch.delete(product.ref));
          PRODUCTS.forEach(({ id, ...product }) => batch.set(doc(firestore, 'products', id), product));
          await batch.commit();
          set({ products: PRODUCTS });
          return;
        }
        set({ products: PRODUCTS, orders: seedOrders() });
      },
      replaceProducts: (products) => set({ products }),
      replaceOrders: (orders) => set({ orders }),
    }),
    {
      name: 'nourish-nest-catalog',
      skipHydration: true,
      partialize: (state) => ({ ...state, orders: firebaseConfigured ? [] : state.orders }),
      merge: (persisted, current) => {
        const saved = persisted as Partial<CatalogState>;
        return {
          ...current,
          ...saved,
          orders: firebaseConfigured ? [] : saved.orders ?? current.orders,
        };
      },
    }
  )
);

export function subscribeProducts(onError: (error: Error) => void) {
  if (!db) return () => {};
  let initialized = false;
  return onSnapshot(
    collection(db, 'products'),
    (snapshot) => {
      if (snapshot.empty && !initialized) return;
      initialized = true;
      useCatalog.getState().replaceProducts(
        snapshot.docs.map((product) => ({ ...product.data(), id: product.id } as Product))
      );
    },
    onError
  );
}

export function subscribeOrders(onError: (error: Error) => void) {
  if (!db) return () => {};
  return onSnapshot(
    collection(db, 'orders'),
    (snapshot) => {
      const orders = snapshot.docs
        .map((order) => ({ ...order.data(), id: order.id } as Order))
        .sort((a, b) => b.date.localeCompare(a.date));
      useCatalog.getState().replaceOrders(orders);
    },
    onError
  );
}

export async function initializeCloudProducts() {
  const firestore = db;
  if (!firestore) return;
  const existing = await getDocs(collection(firestore, 'products'));
  if (!existing.empty) return;
  const batch = writeBatch(firestore);
  useCatalog.getState().products.forEach(({ id, ...product }) => {
    batch.set(doc(firestore, 'products', id), product);
  });
  await batch.commit();
}
