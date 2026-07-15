import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

/**
 * In development, the global PrismaClient cache is preserved across HMR
 * reloads to avoid exhausting DB connections. However, when the schema is
 * updated (e.g. after `prisma db:push` adds new models), the cached client
 * instance will not have the new model accessors. We detect this by probing
 * for a known model (`faq`) and force a fresh client when it is missing.
 */
function createPrismaClient(): PrismaClient {
  const cached = globalForPrisma.prisma
  if (cached && typeof (cached as unknown as { faq?: unknown }).faq !== 'undefined') {
    return cached
  }
  const client = new PrismaClient({
    log: ['query'],
  })
  if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = client
  return client
}

export const db = createPrismaClient()
