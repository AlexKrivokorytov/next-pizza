import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { ApiError, withApiHandler } from '@/lib/api-handler';
import { authOptions } from '@/lib/auth';
import { UsersService } from '@/lib/db/users';

/**
 * Lists users (admin only). Registration lives in /api/auth/register.
 */
export const GET = withApiHandler(async () => {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== 'ADMIN') {
    throw new ApiError('Unauthorized: Admin access required', 403);
  }

  return NextResponse.json(await UsersService.getAll());
});
