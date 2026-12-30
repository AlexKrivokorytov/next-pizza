import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isStripeConfigured, stripe } from '@/lib/stripe';
import { prisma } from '@/prisma/prisma-client';
import { z } from 'zod';

const simulateSchema = z.object({
  orderId: z.number().int().positive(),
});

/**
 * POST /api/admin/simulate-payment
 * Admin only. Creates a real Stripe Checkout Session for a PENDING order
 * so admin can test the payment flow with card 4242 4242 4242 4242.
 */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (session?.user?.role !== 'ADMIN') {
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }

  if (!isStripeConfigured) {
    return NextResponse.json({ message: 'Set STRIPE_SECRET_KEY to test payments' }, { status: 503 });
  }

  const body = await req.json();
  const result = simulateSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json({ message: 'Invalid request' }, { status: 400 });
  }

  const { orderId } = result.data;

  const order = await prisma.order.findUnique({ where: { id: orderId } });

  if (!order) {
    return NextResponse.json({ message: 'Order not found' }, { status: 404 });
  }

  if (order.status !== 'PENDING') {
    return NextResponse.json({ message: `Order is already ${order.status}` }, { status: 400 });
  }

  type OrderItem = { name: string; price: number; quantity: number };
  const items = (
    typeof order.items === 'string' ? JSON.parse(order.items) : order.items
  ) as OrderItem[];

  const stripeSession = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    mode: 'payment',
    success_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/admin/stripe-test?success=${orderId}`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/admin/stripe-test?cancelled=${orderId}`,
    customer_email: order.email,
    client_reference_id: order.id.toString(),
    metadata: { orderId: order.id.toString() },
    line_items: items.map((item) => ({
      price_data: {
        currency: 'usd',
        product_data: { name: item.name || 'Pizza Item' },
        unit_amount: Math.round(item.price * 100),
      },
      quantity: item.quantity,
    })),
  });

  await prisma.order.update({
    where: { id: orderId },
    data: { paymentId: stripeSession.id },
  });

  return NextResponse.json({ checkoutUrl: stripeSession.url });
}
