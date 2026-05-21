import { Prisma } from '@prisma/client';

const calculatePercent = (amount: Prisma.Decimal.Value, percent: number): Prisma.Decimal => {
  return new Prisma.Decimal(amount).mul(percent).div(100).toDecimalPlaces(2);
};

export const calculateDirectBonus = (amount: Prisma.Decimal.Value): Prisma.Decimal => calculatePercent(amount, 13);
export const calculateTier1Bonus = (amount: Prisma.Decimal.Value): Prisma.Decimal => calculatePercent(amount, 3);
export const calculateTier2Bonus = (amount: Prisma.Decimal.Value): Prisma.Decimal => calculatePercent(amount, 8);
