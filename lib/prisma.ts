// lib/prisma.ts — Singleton Prisma client (prevents connection pool exhaustion in dev)

import { PrismaClient, Prisma } from '@prisma/client'

import { logger } from './logger'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: [
      { emit: 'event', level: 'query' },
      { emit: 'event', level: 'error' },
      { emit: 'event', level: 'info' },
      { emit: 'event', level: 'warn' },
    ],
  })

// Explicit type assertions for event listener binding
type PrismaEventClient = PrismaClient<Prisma.PrismaClientOptions, 'query' | 'error' | 'info' | 'warn'>

const prismaEventClient = prisma as PrismaEventClient

// Thresholds for warning logs
const SLOW_QUERY_THRESHOLD_MS = process.env.NODE_ENV === 'development' ? 50 : 100

// Internal regex to try parsing Prisma's auto-generated SQL strings
// Prisma queries generally start with: SELECT "public"."ModelName" OR UPDATE "public"."ModelName"
const sqlActionRegex = /^(SELECT|INSERT|UPDATE|DELETE)\s/i
const sqlModelRegex = /"public"\."([^"]+)"/i

prismaEventClient.$on('query', (e) => {
  const queryStr = e.query

  // 1. Filter out spammy internal transactions
  if (queryStr === 'SELECT 1' || queryStr === 'BEGIN' || queryStr === 'COMMIT') return

  // 2. Parse action and model from the raw SQL
  const actionMatch = queryStr.match(sqlActionRegex)
  const modelMatch = queryStr.match(sqlModelRegex)

  const action = actionMatch ? actionMatch[1].toUpperCase() : 'QUERY'
  const model = modelMatch ? modelMatch[1] : 'UnknownModel'

  const formattedMsg = `[DB] ${model}.${action} (${e.duration}ms)`

  // 3. Process Slow Queries natively
  if (e.duration >= SLOW_QUERY_THRESHOLD_MS) {
    logger.warn({ model, duration: e.duration }, `⚠ Slow Query Detected: ${formattedMsg}`)
    return
  }

  // 4. Default query logging (only in dev natively, prod will ignore via level config 'info')
  logger.debug(formattedMsg)
})

prismaEventClient.$on('error', (e) => {
  logger.error({ err: e.message }, 'Prisma Error')
})

prismaEventClient.$on('info', (e) => {
  logger.info({ info: e.message }, 'Prisma Info')
})

prismaEventClient.$on('warn', (e) => {
  logger.warn({ warning: e.message }, 'Prisma Warning')
})

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
