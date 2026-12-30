import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/prisma/prisma-client';
import { stripe } from '@/lib/stripe';
import { emailQueue } from '@/lib/queues';

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json({ message: 'Missing stripe signature' }, { status: 400 });
  }

  let event: ReturnType<typeof stripe.webhooks.constructEvent>;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET as string,
    );
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    console.error('[Stripe Webhook] Signature verification failed:', { error: msg });
    return NextResponse.json({ message: 'Webhook signature invalid' }, { status: 400 });
  }

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const orderId = session.metadata?.orderId;

      if (orderId) {
        await prisma.order.update({
          where: { id: Number(orderId) },
          data: { status: 'SUCCEEDED' },
        });

        console.info('[Stripe Webhook] Order marked SUCCEEDED:', { orderId });

        // Queue email receipt via BullMQ
        await emailQueue.add('order-receipt', {
          type: 'ORDER_RECEIPT',
          orderId: Number(orderId),
        });
      }
    }

    if (event.type === 'checkout.session.expired') {
      const session = event.data.object;
      const orderId = session.metadata?.orderId;

      if (orderId) {
        await prisma.order.update({
          where: { id: Number(orderId) },
          data: { status: 'CANCELED' },
        });

        console.info('[Stripe Webhook] Order marked CANCELED (session expired):', { orderId });
      }
    }

    return NextResponse.json({ received: true });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    console.error('[Stripe Webhook] Handler error:', { error: msg });
    return NextResponse.json({ message: 'Handler error' }, { status: 500 });
  }
}
