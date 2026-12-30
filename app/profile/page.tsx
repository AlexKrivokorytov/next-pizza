import { prisma } from '@/prisma/prisma-client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { ProfileForm } from '@/components/shared/profile-form';
import { Title } from '@/components/shared';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Profile Settings — Next Pizza',
  description: 'Manage your personal information, password, and delivery address.',
};

/**
 * Profile settings page.
 * Displays editable form for user personal data.
 */
export default async function ProfilePage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    redirect('/');
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (!user) {
    redirect('/');
  }

  return (
    <div>
      <Title text="Profile Settings" size="lg" className="font-extrabold mb-6" />
      <ProfileForm user={user} />
    </div>
  );
}
