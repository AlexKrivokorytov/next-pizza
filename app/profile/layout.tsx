import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Container, ProfileSidebar } from '@/components/shared';

/**
 * Layout for all /profile/* pages.
 * Protects routes and renders sidebar navigation.
 */
export default async function ProfileLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    redirect('/');
  }

  return (
    <Container className="my-10 pb-20">
      <div className="flex flex-col lg:flex-row gap-8">
        <ProfileSidebar />
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </Container>
  );
}
