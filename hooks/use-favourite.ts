'use client';

import { useState, useCallback } from 'react';

/**
 * Hook for toggling a product favourite status.
 * Calls POST /api/favourites and updates local state optimistically.
 *
 * @param productId - The product ID to toggle.
 * @param initialIsFavourite - Initial favourite state from server.
 */
export function useFavourite(productId: number, initialIsFavourite: boolean = false) {
  const [isFavourite, setIsFavourite] = useState(initialIsFavourite);
  const [isLoading, setIsLoading] = useState(false);

  const toggle = useCallback(async () => {
    setIsLoading(true);
    // Optimistic update
    setIsFavourite((prev) => !prev);

    try {
      const res = await fetch('/api/favourites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId }),
      });

      if (!res.ok) {
        // Revert on failure
        setIsFavourite((prev) => !prev);
        throw new Error(`Failed to toggle favourite: ${res.status}`);
      }

      const data = (await res.json()) as { isFavourite: boolean };
      setIsFavourite(data.isFavourite);
    } catch (error) {
      console.error('[useFavourite] toggle error:', { productId, error });
    } finally {
      setIsLoading(false);
    }
  }, [productId]);

  return { isFavourite, isLoading, toggle };
}
