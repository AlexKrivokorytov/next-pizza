import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/prisma/prisma-client';
import { z } from 'zod';

const toggleSchema = z.object({
  productId: z.number().int().positive(),
});

/**
 * GET /api/favourites
 * Returns all favourited products for the current user.
 */
export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true },
  });

  if (!user) {
    return NextResponse.json({ message: 'User not found' }, { status: 404 });
  }

  const favourites = await prisma.favourite.findMany({
    where: { userId: user.id },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          imageUrl: true,
          description: true,
          items: { select: { price: true }, take: 1 },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(favourites.map((f) => f.product));
}

/**
 * POST /api/favourites
 * Toggles a product in/out of the user's favourites.
 * Returns { isFavourite: boolean }.
 */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const result = toggleSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { message: 'Invalid request', errors: result.error.format() },
      { status: 400 },
    );
  }

  const { productId } = result.data;

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true },
  });

  if (!user) {
    return NextResponse.json({ message: 'User not found' }, { status: 404 });
  }

  const existing = await prisma.favourite.findUnique({
    where: { userId_productId: { userId: user.id, productId } },
  });

  if (existing) {
    await prisma.favourite.delete({
      where: { userId_productId: { userId: user.id, productId } },
    });
    return NextResponse.json({ isFavourite: false });
  }

  await prisma.favourite.create({
    data: { userId: user.id, productId },
  });

  return NextResponse.json({ isFavourite: true });
}
