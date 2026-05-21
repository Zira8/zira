import bcrypt from 'bcrypt';
import { PrismaClient, RankName, UserRole, UserStatus, Prisma } from '@prisma/client';

const prisma = new PrismaClient();

const ranks = [
  { name: RankName.MEMBER, minDirect: 0, minTeamSize: 0, minEarnings: '0', description: 'Default member rank' },
  { name: RankName.BRONZE, minDirect: 3, minTeamSize: 10, minEarnings: '100', description: 'Bronze rank' },
  { name: RankName.SILVER, minDirect: 5, minTeamSize: 25, minEarnings: '500', description: 'Silver rank' },
  { name: RankName.GOLD, minDirect: 10, minTeamSize: 75, minEarnings: '1500', description: 'Gold rank' },
  { name: RankName.PLATINUM, minDirect: 20, minTeamSize: 200, minEarnings: '5000', description: 'Platinum rank' },
  { name: RankName.DIAMOND, minDirect: 40, minTeamSize: 500, minEarnings: '15000', description: 'Diamond rank' },
  { name: RankName.CROWN, minDirect: 75, minTeamSize: 1000, minEarnings: '50000', description: 'Crown rank' },
];

const main = async (): Promise<void> => {
  const admin = await prisma.user.upsert({
    where: { email: 'admin@zira.com' },
    update: {
      role: UserRole.SUPER_ADMIN,
      status: UserStatus.ACTIVE,
      isEmailVerified: true,
      isPhoneVerified: true,
    },
    create: {
      memberId: 'ZM-000001',
      username: 'superadmin',
      email: 'admin@zira.com',
      phone: '+60000000001',
      password: await bcrypt.hash('Admin123!', 12),
      fullName: 'Zira Super Admin',
      referralCode: 'ADMIN1',
      role: UserRole.SUPER_ADMIN,
      status: UserStatus.ACTIVE,
      isEmailVerified: true,
      isPhoneVerified: true,
      wallet: { create: {} },
      bankDetails: { create: { bankName: 'Zira Bank', accountNumber: '0000000001', accountHolder: 'Zira Super Admin' } },
      qrProfile: { create: { qrTargetUrl: 'http://localhost:3000/register?ref=ADMIN1' } },
    },
  });

  await prisma.matrixPosition.upsert({
    where: { userId_level: { userId: admin.id, level: 1 } },
    update: {},
    create: { userId: admin.id, level: 1, position: 1 },
  });

  const config = await prisma.commissionConfig.findFirst({ select: { id: true } });
  if (config) {
    await prisma.commissionConfig.update({
      where: { id: config.id },
      data: {
        directPercent: new Prisma.Decimal('13.00'),
        tier1Percent: new Prisma.Decimal('3.00'),
        tier2Percent: new Prisma.Decimal('8.00'),
        membershipPrice: new Prisma.Decimal('50.00'),
        minWithdrawal: new Prisma.Decimal('50.00'),
      },
    });
  } else {
    await prisma.commissionConfig.create({ data: {} });
  }

  for (const rank of ranks) {
    await prisma.rank.upsert({
      where: { name: rank.name },
      update: {
        minDirect: rank.minDirect,
        minTeamSize: rank.minTeamSize,
        minEarnings: new Prisma.Decimal(rank.minEarnings),
        description: rank.description,
      },
      create: {
        name: rank.name,
        minDirect: rank.minDirect,
        minTeamSize: rank.minTeamSize,
        minEarnings: new Prisma.Decimal(rank.minEarnings),
        description: rank.description,
      },
    });
  }
};

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
