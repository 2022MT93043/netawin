import { PrismaClient } from '@prisma/client';
import { env } from './env';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: env.NODE_ENV === 'development' ? ['query', 'warn', 'error'] : ['warn', 'error'],
  });

if (env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export async function connectDatabase(): Promise<void> {
  await prisma.$connect();
}

export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
}

/**
 * Sets the PostgreSQL RLS session variable for the current candidate.
 * Must be called inside every authenticated request transaction.
 */
export async function setRlsContext(candidateId: string): Promise<void> {
  await prisma.$executeRawUnsafe(`SET LOCAL app.current_candidate_id = '${candidateId}'`);
}
