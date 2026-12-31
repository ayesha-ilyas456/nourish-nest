'use client';
import { useEffect, useState } from 'react';
import { useCatalog } from './catalog';

/**
 * True once the browser copy of the catalogue has been loaded.
 * (During server rendering there is no localStorage, so `persist` does not exist yet. Start false everywhere.)
 */
export function useCatalogReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const p = useCatalog.persist;
    if (!p) {
      setReady(true);
      return;
    }

    let active = true;
    const finish = () => {
      if (active) setReady(true);
    };
    const unsubscribe = p.onFinishHydration(finish);
    if (p.hasHydrated()) finish();
    else {
      void Promise.resolve(p.rehydrate())
        .catch((error: unknown) => {
          console.error('Unable to hydrate the saved catalogue:', error);
        })
        .finally(finish);
    }

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);
  return ready;
}
