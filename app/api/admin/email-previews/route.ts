import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redis } from '@/lib/redis';

/**
 * GET /api/admin/email-previews
 * Admin only. Returns last 10 Ethereal preview URLs stored by email worker.
 */
export async function GET() {
  const session = await getServerSession(authOptions);

  if (session?.user?.role !== 'ADMIN') {
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }

  const previews = await redis.lrange('email_previews', 0, 9);

  return NextResponse.json({ previews });
}
