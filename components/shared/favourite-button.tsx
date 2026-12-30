'use client';

import React from 'react';
import { Heart } from 'lucide-react';
import { useFavourite } from '@/hooks/use-favourite';
import { useSession } from 'next-auth/react';
import { cn } from '@/lib/utils';

interface FavouriteButtonProps {
  productId: number;
  initialIsFavourite?: boolean;
  className?: string;
}

/**
 * Heart button to toggle a product in favourites.
 * Requires authentication — shows nothing if not logged in.
 */
export const FavouriteButton: React.FC<FavouriteButtonProps> = ({
  productId,
  initialIsFavourite = false,
  className,
}) => {
  const { data: session } = useSession();
  const { isFavourite, isLoading, toggle } = useFavourite(productId, initialIsFavourite);

  if (!session) return null;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle();
      }}
      disabled={isLoading}
      aria-label={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
      className={cn(
        'p-1.5 rounded-full transition-colors duration-150 cursor-pointer',
        'hover:bg-white/80 dark:hover:bg-black/30',
        isLoading && 'opacity-60',
        className,
      )}
    >
      <Heart
        size={18}
        className={cn(
          'transition-colors duration-150',
          isFavourite ? 'fill-red-500 text-red-500' : 'text-muted-foreground',
        )}
      />
    </button>
  );
};
