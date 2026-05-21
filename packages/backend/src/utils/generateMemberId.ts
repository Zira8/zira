import { prisma } from '../config/database';

function generateRandomDigits(length = 6): string {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += Math.floor(Math.random() * 10).toString();
  }
  return result;
}

export async function generateMemberId(): Promise<string> {
  let digits = generateRandomDigits();
  let memberId = `ZM-${digits}`;
  let exists = true;
  let attempts = 0;
  while (exists && attempts < 50) {
    const user = await prisma.user.findUnique({ where: { memberId }, select: { id: true } });
    if (!user) {
      exists = false;
    } else {
      digits = generateRandomDigits();
      memberId = `ZM-${digits}`;
      attempts++;
    }
  }
  if (exists) {
    digits = generateRandomDigits(8);
    memberId = `ZM-${digits}`;
    const user = await prisma.user.findUnique({ where: { memberId }, select: { id: true } });
    if (user) {
      throw new Error('Failed to generate unique member ID');
    }
  }
  return memberId;
}
