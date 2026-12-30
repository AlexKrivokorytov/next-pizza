import { prisma } from '@/prisma/prisma-client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { StripeTestPanel } from './stripe-test-panel';
import { EmailPreviewList } from './email-preview-list';

export const metadata = {
  title: 'Stripe Test — Admin',
};

/**
 * Stripe Test Panel page for admins.
 * Shows PENDING orders and allows triggering real Stripe checkout sessions.
 */
export default async function StripeTestPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; cancelled?: string }>;
}) {
  const session = await getServerSession(authOptions);

  if (session?.user?.role !== 'ADMIN') redirect('/');

  const params = await searchParams;

  const pendingOrders = await prisma.order.findMany({
    where: { status: 'PENDING' },
    orderBy: { id: 'desc' },
    take: 20,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Stripe Test Panel</h1>
        <p className="text-muted-foreground mt-1">
          Trigger real Stripe test payments and preview email receipts.
        </p>
      </div>

      {params.success && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 text-green-800 dark:text-green-400">
          ✓ Order #{params.success} payment completed successfully!
        </div>
      )}

      {params.cancelled && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 text-yellow-800 dark:text-yellow-400">
          ⚠ Order #{params.cancelled} payment was cancelled.
        </div>
      )}

      <StripeTestPanel pendingOrders={pendingOrders} />
      <EmailPreviewList />
    </div>
  );
}
