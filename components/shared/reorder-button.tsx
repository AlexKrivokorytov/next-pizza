'use client';

import React, { useTransition } from 'react';
import { useCartStore } from '@/store/cart';
import { useRouter } from 'next/navigation';
import { RotateCcw } from 'lucide-react';

type OrderItem = {
  id: string;
  name: string;
  imageUrl: string;
  price: number;
  quantity: number;
  productItemId?: number;
  ingredients?: { id: number; name: string; price: number }[];
};

interface ReorderButtonProps {
  /** Items from the order.items JSON field. */
  items: OrderItem[];
}

/**
 * Reorder button: clears the cart, adds all items from a past order,
 * then navigates to /checkout.
 */
export const ReorderButton: React.FC<ReorderButtonProps> = ({ items }) => {
  const { clearCart, addItem } = useCartStore();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleReorder = () => {
    startTransition(() => {
      clearCart();
      items.forEach((item) => {
        addItem({
          id: item.id,
          name: item.name,
          imageUrl: item.imageUrl,
          price: item.price,
          quantity: item.quantity,
          productItemId: item.productItemId || 0,
          ingredients: item.ingredients,
        });
      });
      router.push('/checkout');
    });
  };

  return (
    <button
      type="button"
      onClick={handleReorder}
      disabled={isPending}
      className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 active:scale-[0.98] transition-all duration-150 disabled:opacity-60 cursor-pointer"
    >
      <RotateCcw size={16} className={isPending ? 'animate-spin' : ''} />
      {isPending ? 'Adding to cart…' : 'Reorder'}
    </button>
  );
};
