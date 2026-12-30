import { prisma } from '@/prisma/prisma-client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Title, OrderStatusBadge } from '@/components/shared';
import { formatDistanceToNow } from 'date-fns';
import { ShoppingBag, ChevronRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'My Orders — Next Pizza',
  description: 'View your order history and track deliveries.',
};

type OrderItem = {
  id: string;
  name: string;
  imageUrl: string;
  price: number;
  quantity: number;
};

/**
 * User's order history page.
 * Shows paginated list of all orders with status badges and item previews.
 */
export default async function ProfileOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    redirect('/');
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true },
  });

  if (!user) redirect('/');

  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const take = 8;
  const skip = (page - 1) * take;

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where: { userId: user.id },
      orderBy: { id: 'desc' },
      skip,
      take,
    }),
    prisma.order.count({ where: { userId: user.id } }),
  ]);

  const totalPages = Math.ceil(total / take);

  if (orders.length === 0) {
    return (
      <div>
        <Title text="My Orders" size="lg" className="font-extrabold mb-6" />
        <div className="rounded-xl border border-border bg-card p-16 text-center">
          <ShoppingBag size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No orders yet</h3>
          <p className="text-muted-foreground mb-6">
            Place your first order and it will appear here.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-lg font-semibold hover:bg-primary/90 transition-colors"
          >
            Browse the menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Title text={`My Orders (${total})`} size="lg" className="font-extrabold mb-6" />

      <div className="space-y-4">
        {orders.map((order) => {
          const items =
            typeof order.items === 'string'
              ? (JSON.parse(order.items) as OrderItem[])
              : (order.items as unknown as OrderItem[]);

          const previewItems = items.slice(0, 3);
          const remainingCount = items.length - previewItems.length;

          return (
            <Link
              key={order.id}
              href={`/profile/orders/${order.id}`}
              className="group block rounded-xl border border-border bg-card shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden cursor-pointer"
            >
              {/* Order header */}
              <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-muted/20">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-bold">Order #{order.id}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(order.createdAt), {
                      addSuffix: true,
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <OrderStatusBadge status={order.status as any} />
                  <ChevronRight
                    size={16}
                    className="text-muted-foreground group-hover:translate-x-1 transition-transform duration-150"
                  />
                </div>
              </div>

              {/* Order body */}
              <div className="px-5 py-4 flex items-center gap-4">
                {/* Item thumbnails */}
                <div className="flex items-center -space-x-2">
                  {previewItems.map((item, i) => (
                    <div
                      key={i}
                      className="h-12 w-12 rounded-full border-2 border-card bg-muted overflow-hidden shrink-0"
                      style={{ zIndex: previewItems.length - i }}
                    >
                      {item.imageUrl && (
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          width={48}
                          height={48}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                  ))}
                  {remainingCount > 0 && (
                    <div className="h-12 w-12 rounded-full border-2 border-card bg-muted flex items-center justify-center text-xs font-semibold text-muted-foreground">
                      +{remainingCount}
                    </div>
                  )}
                </div>

                {/* Item names */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {previewItems.map((i) => i.name).join(', ')}
                    {remainingCount > 0 && ` +${remainingCount} more`}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {items.reduce((s, i) => s + i.quantity, 0)} items · {order.address}
                  </p>
                </div>

                {/* Total */}
                <div className="text-right shrink-0">
                  <p className="font-bold text-lg">${order.totalAmount.toFixed(2)}</p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          {page > 1 && (
            <Link
              href={`?page=${page - 1}`}
              className="px-4 py-2 rounded-lg border border-border hover:bg-accent transition-colors text-sm font-medium"
            >
              ← Previous
            </Link>
          )}
          <span className="text-sm text-muted-foreground px-2">
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <Link
              href={`?page=${page + 1}`}
              className="px-4 py-2 rounded-lg border border-border hover:bg-accent transition-colors text-sm font-medium"
            >
              Next →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
