import { prisma } from '../config/database';

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateRandomCode(length = 6): string {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += CHARS.charAt(Math.floor(Math.random() * CHARS.length));
  }
  return result;
}

export async function generateReferralCode(): Promise<string> {
  let code = generateRandomCode();
  let exists = true;
  let attempts = 0;
  while (exists && attempts < 50) {
    const user = await prisma.user.findUnique({ where: { referralCode: code }, select: { id: true } });
    if (!user) {
      exists = false;
    } else {
      code = generateRandomCode();
      attempts++;
    }
  }
  if (exists) {
    code = generateRandomCode(8);
    const user = await prisma.user.findUnique({ where: { referralCode: code }, select: { id: true } });
    if (user) {
      throw new Error('Failed to generate unique referral code');
    }
  }
  return code;
}
