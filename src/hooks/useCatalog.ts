import { useCallback, useEffect, useState } from 'react';

import { loadCatalog } from '@/lib/catalog';
import type { Catalog } from '@/types';

export interface UseCatalogResult {
  catalog: Catalog | null;
  loading: boolean;
  error: Error | null;
  reload: (force?: boolean) => void;
}

/**
 * Loads the catalog (WooCommerce or fallback per config) with TTL caching and
 * automatic fallback. Components read `catalog` once `loading` is false.
 */
export function useCatalog(): UseCatalogResult {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const reload = useCallback((force?: boolean) => {
    let active = true;
    setLoading(true);
    loadCatalog({ force })
      .then((c) => {
        if (!active) return;
        setCatalog(c);
        setError(null);
      })
      .catch((e: unknown) => {
        if (active) setError(e instanceof Error ? e : new Error('Catalog error'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const cleanup = reload();
    return cleanup;
  }, [reload]);

  return { catalog, loading, error, reload };
}
