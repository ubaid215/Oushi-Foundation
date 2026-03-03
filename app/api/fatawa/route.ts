// app/api/fatawa/route.ts
import { type NextRequest } from 'next/server'
import { listFatawa, createFatwa } from '@/lib/fatawa'
import { createFatwaSchema, listQuerySchema } from '@/lib/validations'
import { requireAdmin } from '@/lib/auth'
import { apiSuccess, apiError } from '@/lib/utils'

export async function GET(req: NextRequest) {
  const parsed = listQuerySchema.safeParse(Object.fromEntries(req.nextUrl.searchParams))
  if (!parsed.success) return apiError('Invalid query', 400)
  const { q, category, page, limit } = parsed.data
  return apiSuccess(await listFatawa({ q, category, page: String(page), limit: String(limit) }))
}

export async function POST(req: NextRequest) {
  try { await requireAdmin() } catch { return apiError('Unauthorized', 401) }
  const body = await req.json().catch(() => null)
  const parsed = createFatwaSchema.safeParse(body)
  if (!parsed.success) return apiError('Validation failed', 400)
  return apiSuccess(await createFatwa(parsed.data), 201)
}
