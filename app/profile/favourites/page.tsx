import { prisma } from '@/prisma/prisma-client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Title } from '@/components/shared';
import { Heart } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Favourites — Next Pizza',
  description: 'Your saved favourite pizzas.',
};

/**
 * Favourites page listing all products the user has hearted.
 */
export default async function FavouritesPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) redirect('/');

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true },
  });

  if (!user) redirect('/');

  const favourites = await prisma.favourite.findMany({
    where: { userId: user.id },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          imageUrl: true,
          description: true,
          items: { select: { price: true }, orderBy: { price: 'asc' }, take: 1 },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  if (favourites.length === 0) {
    return (
      <div>
        <Title text="Favourites" size="lg" className="font-extrabold mb-6" />
        <div className="rounded-xl border border-border bg-card p-16 text-center">
          <Heart size={48} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No favourites yet</h3>
          <p className="text-muted-foreground mb-6">
            Click the heart icon on any pizza to save it here.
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
      <Title text={`Favourites (${favourites.length})`} size="lg" className="font-extrabold mb-6" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {favourites.map(({ product }) => {
          const minPrice = product.items[0]?.price ?? 0;
          return (
            <Link
              key={product.id}
              href={`/?activeItem=${product.id}`}
              className="group rounded-xl border border-border bg-card overflow-hidden hover:shadow-lg transition-shadow duration-200 cursor-pointer"
            >
              <div className="h-40 bg-muted overflow-hidden relative">
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  width={300}
                  height={160}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-4">
                <h3 className="font-semibold truncate">{product.name}</h3>
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                  {product.description}
                </p>
                <div className="flex items-center justify-between mt-3">
                  <span className="font-bold text-primary">from ${minPrice.toFixed(2)}</span>
                  <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                    Saved
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
