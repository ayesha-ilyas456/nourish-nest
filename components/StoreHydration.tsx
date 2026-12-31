'use client';

import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { useStore } from '@/lib/store';
import { subscribeProducts, useCatalog } from '@/lib/catalog';

/** Loads the saved cart, wishlist, catalogue and orders from localStorage after first paint. */
export default function StoreHydration() {
  useEffect(() => {
    void Promise.all([
      Promise.resolve(useStore.persist.rehydrate()),
      Promise.resolve(useCatalog.persist.rehydrate()),
    ]).catch((error: unknown) => {
      console.error('Unable to restore saved storefront data:', error);
      toast.error('Could not restore saved storefront data');
    });
    const unsubscribeProducts = subscribeProducts((error) => {
      console.error('Unable to load the shared product catalogue:', error);
      toast.error('Could not load products from the database');
    });
    // keep several open tabs in sync
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'nourish-nest-storage') useStore.persist.rehydrate();
      if (e.key === 'nourish-nest-catalog') useCatalog.persist.rehydrate();
    };
    window.addEventListener('storage', onStorage);
    return () => {
      unsubscribeProducts();
      window.removeEventListener('storage', onStorage);
    };
  }, []);
  return null;
}
