import { prisma } from '@/prisma/prisma-client';
import { User } from '@prisma/client';

export class UsersService {
  /**
   * Fetches all users without sensitive fields such as the password hash.
   */
  static async getAll() {
    return prisma.user.findMany({
      select: { id: true, fullName: true, email: true, role: true, createdAt: true },
    });
  }

  /**
   * Finds a user by email.
   *
   * @param email User email
   * @returns User or null
   */
  static async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findFirst({
      where: { email },
    });
  }

  /**
   * Finds a user by ID.
   *
   * @param id User ID
   * @returns User or null
   */
  static async findById(id: number): Promise<User | null> {
    return prisma.user.findFirst({
      where: { id },
    });
  }
}
