import { describe, expect, it } from 'vitest';
import { checkoutSchema } from '../lib/validation';

const valid = {
  fullName: 'Jane Doe',
  email: 'jane@example.com',
  phone: '+37060000000',
  address: '1 Main Street',
  items: [{ productItemId: 1, quantity: 1 }],
};

describe('checkoutSchema', () => {
  it('accepts a complete order', () => {
    expect(checkoutSchema.safeParse(valid).success).toBe(true);
  });

  it.each([0, -1, 1.5, 51])('rejects quantity %s', (quantity) => {
    const result = checkoutSchema.safeParse({ ...valid, items: [{ productItemId: 1, quantity }] });

    expect(result.success).toBe(false);
  });

  it('rejects an empty cart', () => {
    expect(checkoutSchema.safeParse({ ...valid, items: [] }).success).toBe(false);
  });
});
