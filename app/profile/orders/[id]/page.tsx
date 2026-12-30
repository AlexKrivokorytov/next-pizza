import { prisma } from '@/prisma/prisma-client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect, notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Title, OrderStatusBadge, ReorderButton } from '@/components/shared';
import { format } from 'date-fns';
import { ArrowLeft, MapPin, Phone, Mail, MessageSquare } from 'lucide-react';

export const dynamic = 'force-dynamic';

type OrderItem = {
  id: string;
  name: string;
  imageUrl: string;
  price: number;
  quantity: number;
  ingredients?: Array<{ id: number; name: string; price: number }>;
};

/**
 * Order detail page.
 * Displays full order information including items, delivery details, and status.
 * Includes Reorder functionality.
 */
export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const orderId = Number(id);

  if (isNaN(orderId)) notFound();

  const session = await getServerSession(authOptions);

  if (!session?.user?.email) redirect('/');

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true, role: true },
  });

  if (!user) redirect('/');

  const order = await prisma.order.findUnique({ where: { id: orderId } });

  if (!order) notFound();

  if (user.role !== 'ADMIN' && order.userId !== user.id) {
    redirect('/profile/orders');
  }

  const items =
    typeof order.items === 'string'
      ? (JSON.parse(order.items) as OrderItem[])
      : (order.items as unknown as OrderItem[]);

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/profile/orders"
          className="text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Back to orders"
        >
          <ArrowLeft size={20} />
        </Link>
        <Title text={`Order #${order.id}`} size="lg" className="font-extrabold" />
        <OrderStatusBadge status={order.status as any} className="self-center" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Items list */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-border bg-muted/20">
              <h2 className="font-semibold">Order Items ({items.length})</h2>
            </div>
            <div className="divide-y divide-border">
              {items.map((item, idx) => (
                <div key={idx} className="flex gap-4 p-4 items-start">
                  {item.imageUrl && (
                    <div className="h-16 w-16 rounded-lg bg-muted overflow-hidden shrink-0">
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        width={64}
                        height={64}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold">{item.name}</p>
                    {item.ingredients && item.ingredients.length > 0 && (
                      <p className="text-xs text-muted-foreground mt-1">
                        + {item.ingredients.map((i) => i.name).join(', ')}
                      </p>
                    )}
                    <p className="text-sm text-muted-foreground mt-0.5">Qty: {item.quantity}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold">${(item.price * item.quantity).toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">${item.price.toFixed(2)} each</p>
                  </div>
                </div>
              ))}
            </div>
            {/* Total */}
            <div className="px-5 py-3 border-t border-border bg-muted/10 flex justify-between items-center">
              <span className="font-semibold">Total</span>
              <span className="text-xl font-bold">${order.totalAmount.toFixed(2)}</span>
            </div>
          </div>

          {/* Reorder button */}
          <ReorderButton items={items} />
        </div>

        {/* Order details sidebar */}
        <div className="space-y-4">
          {/* Delivery info */}
          <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-border bg-muted/20">
              <h2 className="font-semibold">Delivery Details</h2>
            </div>
            <div className="p-5 space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <MapPin size={15} className="text-muted-foreground shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">{order.fullName}</p>
                  <p className="text-muted-foreground">{order.address}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={15} className="text-muted-foreground" />
                <p>{order.phone}</p>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={15} className="text-muted-foreground" />
                <p className="truncate">{order.email}</p>
              </div>
              {order.comment && (
                <div className="flex items-start gap-2">
                  <MessageSquare size={15} className="text-muted-foreground shrink-0 mt-0.5" />
                  <p className="italic text-muted-foreground">{order.comment}</p>
                </div>
              )}
            </div>
          </div>

          {/* Order meta */}
          <div className="rounded-xl border border-border bg-card shadow-sm p-5 text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Order placed</span>
              <span>{format(new Date(order.createdAt), 'MMM d, yyyy')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Order ID</span>
              <span className="font-mono">#{order.id}</span>
            </div>
            {order.paymentId && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment ID</span>
                <span className="font-mono text-xs truncate max-w-28" title={order.paymentId}>
                  {order.paymentId.slice(0, 16)}…
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
