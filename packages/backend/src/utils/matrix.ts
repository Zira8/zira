import { prisma } from '../config/database';
import type { MatrixTreeNode } from '../types';

export async function findFirstAvailableSlot(sponsorId: string): Promise<{ parentId: string | null; level: number; position: number }> {
  const directCount = await prisma.matrixPosition.count({
    where: { parentId: null, user: { sponsorId } },
  });
  if (directCount < 8) {
    return { parentId: null, level: 1, position: directCount + 1 };
  }
  const allPositions = await prisma.matrixPosition.findMany({
    where: { user: { sponsorId } },
    orderBy: [{ level: 'asc' }, { position: 'asc' }],
    select: { id: true, level: true, position: true, children: { select: { id: true } } },
  });
  for (const pos of allPositions) {
    const childCount = pos.children?.length ?? await prisma.matrixPosition.count({ where: { parentId: pos.id } });
    if (childCount < 8) {
      const nextPosition = childCount + 1;
      return { parentId: pos.id, level: pos.level + 1, position: nextPosition };
    }
  }
  return { parentId: allPositions[allPositions.length - 1]?.id ?? null, level: (allPositions[allPositions.length - 1]?.level ?? 0) + 1, position: 1 };
}

export async function placeUserInMatrix(userId: string, sponsorId: string): Promise<void> {
  const slot = await findFirstAvailableSlot(sponsorId);
  await prisma.matrixPosition.create({
    data: { userId, level: slot.level, position: slot.position, parentId: slot.parentId, isFilled: true },
  });
}

export async function getMatrixTree(userId: string, depth = 3): Promise<MatrixTreeNode | null> {
  const root = await prisma.matrixPosition.findFirst({
    where: { userId, level: 1 },
    include: { user: { select: { id: true, memberId: true, username: true, fullName: true, profilePicture: true, rank: true, status: true } } },
  });
  if (!root) return null;
  const buildNode = async (posId: string, currentDepth: number): Promise<MatrixTreeNode> => {
    const pos = await prisma.matrixPosition.findUnique({
      where: { id: posId },
      include: { user: { select: { id: true, memberId: true, username: true, fullName: true, profilePicture: true, rank: true, status: true } }, children: true },
    });
    if (!pos) throw new Error('Matrix position not found');
    const node: MatrixTreeNode = {
      id: pos.id,
      userId: pos.userId,
      level: pos.level,
      position: pos.position,
      parentId: pos.parentId,
      isFilled: pos.isFilled,
      user: pos.user,
      children: [],
    };
    if (currentDepth < depth) {
      const children = await prisma.matrixPosition.findMany({ where: { parentId: pos.id }, orderBy: { position: 'asc' } });
      for (const child of children) {
        node.children.push(await buildNode(child.id, currentDepth + 1));
      }
    }
    return node;
  };
  return buildNode(root.id, 1);
}

export async function getDownlineCount(userId: string): Promise<number> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, referralCode: true } });
  if (!user) return 0;
  const count = await prisma.user.count({
    where: {
      OR: [
        { sponsorId: userId },
        { referralsReceived: { some: { referrerId: userId } } },
      ],
    },
  });
  return count;
}

export async function getDirectReferrals(userId: string): Promise<number> {
  return prisma.user.count({ where: { sponsorId: userId } });
}

export async function getMatrixStats(userId: string): Promise<{ totalTeamSize: number; directReferrals: number; levelBreakdown: Record<number, { filled: number; total: number }> }> {
  const directReferrals = await getDirectReferrals(userId);
  const levelBreakdown: Record<number, { filled: number; total: number }> = {};
  for (let level = 1; level <= 8; level++) {
    const filled = await prisma.matrixPosition.count({
      where: { level, user: { sponsorId: userId } },
    });
    levelBreakdown[level] = { filled, total: Math.pow(8, level) };
  }
  const totalTeamSize = Object.values(levelBreakdown).reduce((sum, l) => sum + l.filled, 0);
  return { totalTeamSize, directReferrals, levelBreakdown };
}
