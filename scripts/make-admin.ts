import { prisma } from '../prisma/prisma-client';

async function main() {
  const email = process.argv[2];

  if (!email) {
    console.error('❌ Please provide an email address.');
    console.error('Usage: npm run make-admin <email>');
    process.exit(1);
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      console.error(`❌ User with email "${email}" not found.`);
      process.exit(1);
    }

    if (user.role === 'ADMIN') {
      console.log(`⚠️ User "${email}" is already an ADMIN.`);
      process.exit(0);
    }

    await prisma.user.update({
      where: { email },
      data: { role: 'ADMIN' },
    });

    console.log(`✅ Success! User "${email}" has been promoted to ADMIN.`);
  } catch (error) {
    console.error('❌ Failed to update user role:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
