import { Decimal } from '@prisma/client/runtime/library';

export function calculateDirectBonus(amount: number | Decimal): number {
  const a = typeof amount === 'number' ? amount : Number(amount);
  return Number((a * 0.13).toFixed(2));
}

export function calculateTier1Bonus(amount: number | Decimal): number {
  const a = typeof amount === 'number' ? amount : Number(amount);
  return Number((a * 0.03).toFixed(2));
}

export function calculateTier2Bonus(amount: number | Decimal): number {
  const a = typeof amount === 'number' ? amount : Number(amount);
  return Number((a * 0.08).toFixed(2));
}

export function calculateTotalPotential(): { direct: number; tier1: number; tier2: number; total: number } {
  const price = 50;
  const direct = 8 * price * 0.13;
  const tier1 = 64 * price * 0.03;
  const tier2 = 512 * price * 0.08;
  return {
    direct: Number(direct.toFixed(2)),
    tier1: Number(tier1.toFixed(2)),
    tier2: Number(tier2.toFixed(2)),
    total: Number((direct + tier1 + tier2).toFixed(2)),
  };
}
