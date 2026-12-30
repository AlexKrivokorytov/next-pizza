import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { prisma } from '@/prisma/prisma-client';
import { authOptions } from '@/lib/auth';
import { isStripeConfigured, stripe } from '@/lib/stripe';
import { emailQueue } from '@/lib/queues';
import { PricingError, priceOrder } from '@/lib/order-pricing';
import { checkoutSchema } from '@/lib/validation';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export async function POST(req: NextRequest) {
  try {
    const result = checkoutSchema.safeParse(await req.json());
    if (!result.success) {
      return NextResponse.json(
        { message: 'Invalid form data', errors: z.treeifyError(result.error).properties },
        { status: 400 },
      );
    }

    const data = result.data;

    const catalog = await prisma.productItem.findMany({
      where: { id: { in: data.items.map((item) => item.productItemId) } },
      include: { product: { include: { ingredients: true } } },
    });
    const { items, totalAmount } = priceOrder(data.items, catalog);

    const session = await getServerSession(authOptions);
    const userId = session?.user?.id ? Number(session.user.id) : null;

    const order = await prisma.order.create({
      data: {
        token: randomUUID(),
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        address: data.address,
        comment: data.comment || '',
        totalAmount,
        // Without Stripe keys the shop works as "pay on delivery".
        status: isStripeConfigured ? 'PENDING' : 'CONFIRMED',
        items: JSON.parse(JSON.stringify(items)),
        ...(userId ? { user: { connect: { id: userId } } } : {}),
      },
    });

    let checkoutUrl: string | null = null;

    if (isStripeConfigured) {
      const stripeSession = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        mode: 'payment',
        success_url: `${APP_URL}/?success=true`,
        cancel_url: `${APP_URL}/?cancelled=true`,
        customer_email: data.email,
        client_reference_id: order.id.toString(),
        metadata: { orderId: order.id.toString() },
        line_items: items.map((item) => ({
          price_data: {
            currency: 'usd',
            product_data: { name: item.name },
            unit_amount: Math.round(item.price * 100),
          },
          quantity: item.quantity,
        })),
      });

      await prisma.order.update({
        where: { id: order.id },
        data: { paymentId: stripeSession.id },
      });
      checkoutUrl = stripeSession.url;
    } else {
      // The receipt is a side effect: the order stays valid if the queue is down.
      await emailQueue
        .add('order-receipt', { type: 'ORDER_RECEIPT', orderId: order.id })
        .catch((error) => console.error('[POST /api/orders] receipt not queued:', error));
    }

    return NextResponse.json(
      {
        orderId: order.id,
        status: order.status,
        checkoutUrl,
        message: 'Order created successfully',
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof PricingError) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    console.error('[POST /api/orders]:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
