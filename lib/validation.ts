import { z } from 'zod';

export const checkoutSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.email('Invalid email address'),
  phone: z.string().min(10, 'Phone must be at least 10 characters'),
  address: z.string().min(5, 'Address must be at least 5 characters'),
  comment: z.string().max(500).optional(),
  items: z
    .array(
      z.object({
        productItemId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(50),
        ingredients: z.array(z.object({ id: z.number().int().positive() })).optional(),
      }),
    )
    .min(1, 'Cart cannot be empty')
    .max(50),
});
