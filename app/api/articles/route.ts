// app/api/articles/route.ts

import { type NextRequest } from 'next/server'
import { listArticles, createArticle } from '@/lib/articles'
import { createArticleSchema, listQuerySchema } from '@/lib/validations'
import { requireAdmin } from '@/lib/auth'
import { apiSuccess, apiError } from '@/lib/utils'

// ─── GET /api/articles — public ───────────────────────────────────────────────

export async function GET(req: NextRequest) {
  const raw = Object.fromEntries(req.nextUrl.searchParams)
  const parsed = listQuerySchema.safeParse(raw)

  if (!parsed.success) {
    return apiError('Invalid query parameters', 400)
  }

  const { q, category, page, limit } = parsed.data

  const result = await listArticles({
    q,
    category,
    page:  String(page),
    limit: String(limit),
  })

  return apiSuccess(result)
}

// ─── POST /api/articles — admin only ─────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    await requireAdmin()
  } catch {
    return apiError('Unauthorized', 401)
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return apiError('Invalid JSON body', 400)
  }

  const parsed = createArticleSchema.safeParse(body)
  if (!parsed.success) {
    return apiError('Validation failed', 400)
  }

  const article = await createArticle(parsed.data)
  return apiSuccess(article, 201)
}
