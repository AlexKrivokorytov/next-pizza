import Stripe from 'stripe';

/** Online payment is optional: without a key, orders are paid on delivery. */
export const isStripeConfigured = Boolean(process.env.STRIPE_SECRET_KEY);

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_123', {
  apiVersion: '2026-05-27.dahlia',
});
