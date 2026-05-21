import { MatrixPosition, Prisma } from '@prisma/client';
import { prisma as defaultPrisma } from '../config/database';
import { AppError } from '../types';

const MATRIX_WIDTH = 2;
type DbClient = typeof defaultPrisma | Prisma.TransactionClient;

export interface MatrixSlot {
  parentId: string | null;
  level: number;
  position: number;
}

const childPosition = (parent: MatrixPosition, childCount: number): number => parent.position * MATRIX_WIDTH + childCount;

export const findFirstAvailableSlot = async (sponsorId: string, client: DbClient = defaultPrisma): Promise<MatrixSlot> => {
  const sponsorPosition = await client.matrixPosition.findFirst({
    where: { userId: sponsorId },
    orderBy: [{ level: 'asc' }, { createdAt: 'asc' }],
  });

  if (!sponsorPosition) {
    throw new AppError('Sponsor does not have a matrix position', 400);
  }

  const queue: MatrixPosition[] = [sponsorPosition];

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) break;

    const children = await client.matrixPosition.findMany({
      where: { parentId: current.id },
      orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
    });

    if (children.length < MATRIX_WIDTH) {
      return {
        parentId: current.id,
        level: current.level + 1,
        position: childPosition(current, children.length + 1),
      };
    }

    queue.push(...children);
  }

  throw new AppError('No available matrix slot found', 500);
};

export const getMatrixPath = async (userId: string, client: DbClient = defaultPrisma): Promise<MatrixPosition[]> => {
  const path: MatrixPosition[] = [];
  let current = await client.matrixPosition.findFirst({ where: { userId }, orderBy: { level: 'asc' } });

  while (current) {
    path.unshift(current);
    if (!current.parentId) break;
    current = await client.matrixPosition.findUnique({ where: { id: current.parentId } });
  }

  return path;
};

export const getDownlineCount = async (userId: string, level: number, client: DbClient = defaultPrisma): Promise<number> => {
  if (level < 1) return 0;

  const root = await client.matrixPosition.findFirst({ where: { userId }, orderBy: { level: 'asc' } });
  if (!root) return 0;

  let frontier: MatrixPosition[] = [root];
  for (let depth = 1; depth <= level; depth += 1) {
    const next: MatrixPosition[] = [];
    for (const node of frontier) {
      const children = await client.matrixPosition.findMany({ where: { parentId: node.id }, orderBy: { position: 'asc' } });
      next.push(...children);
    }
    frontier = next;
    if (frontier.length === 0) return 0;
  }

  return frontier.length;
};
