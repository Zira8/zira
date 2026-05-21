import { Prisma } from '@prisma/client';
import { prisma as defaultPrisma } from '../config/database';

type DbClient = typeof defaultPrisma | Prisma.TransactionClient;
const randomMemberId = (): string => `ZM-${Math.floor(100000 + Math.random() * 900000)}`;

export const generateMemberId = async (client: DbClient = defaultPrisma): Promise<string> => {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const memberId = randomMemberId();
    const exists = await client.user.findUnique({ where: { memberId }, select: { id: true } });
    if (!exists) return memberId;
  }
  throw new Error('Unable to generate unique member ID');
};
