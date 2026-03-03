// app/api/qa/route.ts
import { type NextRequest } from 'next/server'
import { listQA, createQA } from '@/lib/qa'
import { createQASchema, listQuerySchema } from '@/lib/validations'
import { requireAdmin } from '@/lib/auth'
import { apiSuccess, apiError } from '@/lib/utils'

export async function GET(req: NextRequest) {
  const parsed = listQuerySchema.safeParse(Object.fromEntries(req.nextUrl.searchParams))
  if (!parsed.success) return apiError('Invalid query', 400)
  const { q, page, limit } = parsed.data
  return apiSuccess(await listQA({ q, page: String(page), limit: String(limit) }))
}

export async function POST(req: NextRequest) {
  try { await requireAdmin() } catch { return apiError('Unauthorized', 401) }
  const body = await req.json().catch(() => null)
  const parsed = createQASchema.safeParse(body)
  if (!parsed.success) return apiError('Validation failed', 400)
  return apiSuccess(await createQA(parsed.data), 201)
}
