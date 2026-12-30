import { describe, expect, it } from 'vitest';
import { PricingError, priceOrder, type CatalogItem } from '../lib/order-pricing';

const catalog: CatalogItem[] = [
  {
    id: 1,
    price: 8.1,
    product: {
      name: 'Pepperoni',
      imageUrl: '/pizzas/pepperoni.webp',
      ingredients: [
        { id: 10, name: 'Cheese', price: 0.2 },
        { id: 11, name: 'Jalapeno', price: 0.5 },
      ],
    },
  },
];

describe('priceOrder', () => {
  it('adds extras and multiplies by quantity without floating point noise', () => {
    const order = priceOrder(
      [{ productItemId: 1, quantity: 3, ingredients: [{ id: 10 }] }],
      catalog,
    );

    expect(order.items[0].price).toBe(8.3);
    expect(order.totalAmount).toBe(24.9);
  });

  it('ignores prices and names sent by the client', () => {
    const forged = { productItemId: 1, quantity: 1, price: 0.01, name: 'Free pizza' };

    const order = priceOrder([forged], catalog);

    expect(order.totalAmount).toBe(8.1);
    expect(order.items[0].name).toBe('Pepperoni');
  });

  it('charges a repeated extra only once', () => {
    const order = priceOrder(
      [{ productItemId: 1, quantity: 1, ingredients: [{ id: 11 }, { id: 11 }] }],
      catalog,
    );

    expect(order.totalAmount).toBe(8.6);
  });

  it('rejects unknown products and extras', () => {
    expect(() => priceOrder([{ productItemId: 99, quantity: 1 }], catalog)).toThrow(PricingError);
    expect(() =>
      priceOrder([{ productItemId: 1, quantity: 1, ingredients: [{ id: 99 }] }], catalog),
    ).toThrow(PricingError);
  });
});
