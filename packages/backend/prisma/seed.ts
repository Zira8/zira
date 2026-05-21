import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma = new PrismaClient();

async function main() {
  const hashed = await bcrypt.hash('Admin123!', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@zira.com' },
    update: {},
    create: {
      memberId: 'ZM-000001',
      username: 'superadmin',
      email: 'admin@zira.com',
      phone: '+60123456789',
      password: hashed,
      fullName: 'Super Admin',
      referralCode: 'ADMIN01',
      role: 'SUPER_ADMIN',
      status: 'ACTIVE',
      isEmailVerified: true,
      isPhoneVerified: true,
    },
  });
  await prisma.wallet.upsert({ where: { userId: admin.id }, update: {}, create: { userId: admin.id } });
  await prisma.qRProfile.upsert({ where: { userId: admin.id }, update: {}, create: { userId: admin.id } });
  await prisma.commissionConfig.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      directPercent: 13,
      tier1Percent: 3,
      tier2Percent: 8,
      membershipPrice: 50,
      minWithdrawal: 50,
    },
  });
  const ranks = [
    { name: 'MEMBER', minDirect: 0, minTeamSize: 0, minEarnings: 0, description: 'New member' },
    { name: 'BRONZE', minDirect: 2, minTeamSize: 10, minEarnings: 100, description: 'Bronze rank' },
    { name: 'SILVER', minDirect: 4, minTeamSize: 50, minEarnings: 500, description: 'Silver rank' },
    { name: 'GOLD', minDirect: 6, minTeamSize: 200, minEarnings: 2000, description: 'Gold rank' },
    { name: 'PLATINUM', minDirect: 8, minTeamSize: 500, minEarnings: 5000, description: 'Platinum rank' },
    { name: 'DIAMOND', minDirect: 8, minTeamSize: 1000, minEarnings: 10000, description: 'Diamond rank' },
    { name: 'CROWN', minDirect: 8, minTeamSize: 5000, minEarnings: 50000, description: 'Crown rank' },
  ];
  for (const r of ranks) {
    await prisma.rank.upsert({ where: { name: r.name as any }, update: {}, create: r as any });
  }
  console.log('[SEED] Database seeded successfully');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
