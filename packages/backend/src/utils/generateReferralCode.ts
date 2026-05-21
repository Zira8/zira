import { Prisma } from '@prisma/client';
import { prisma as defaultPrisma } from '../config/database';

type DbClient = typeof defaultPrisma | Prisma.TransactionClient;
const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

const randomCode = (): string => Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');

export const generateReferralCode = async (client: DbClient = defaultPrisma): Promise<string> => {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const code = randomCode();
    const exists = await client.user.findUnique({ where: { referralCode: code }, select: { id: true } });
    if (!exists) return code;
  }
  throw new Error('Unable to generate unique referral code');
};
