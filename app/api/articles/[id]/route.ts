// app/api/articles/[id]/route.ts

import { type NextRequest } from 'next/server'
import { getArticleById, updateArticle, deleteArticle } from '@/lib/articles'
import { updateArticleSchema } from '@/lib/validations'
import { requireAdmin } from '@/lib/auth'
import { apiSuccess, apiError } from '@/lib/utils'

interface RouteContext {
  params: Promise<{ id: string }>
}

// ─── GET /api/articles/[id] — admin ──────────────────────────────────────────

export async function GET(_req: NextRequest, { params }: RouteContext) {
  try {
    await requireAdmin()
  } catch {
    return apiError('Unauthorized', 401)
  }

  const { id } = await params
  const article = await getArticleById(id)
  if (!article) return apiError('Article not found', 404)

  return apiSuccess(article)
}

// ─── PATCH /api/articles/[id] — admin ────────────────────────────────────────

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  try {
    await requireAdmin()
  } catch {
    return apiError('Unauthorized', 401)
  }

  const { id } = await params

  const existing = await getArticleById(id)
  if (!existing) return apiError('Article not found', 404)

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return apiError('Invalid JSON body', 400)
  }

  const parsed = updateArticleSchema.safeParse(body)
  if (!parsed.success) {
    return apiError('Validation failed', 400)
  }

  const updated = await updateArticle(id, parsed.data)
  return apiSuccess(updated)
}

// ─── DELETE /api/articles/[id] — admin ───────────────────────────────────────

export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  try {
    await requireAdmin()
  } catch {
    return apiError('Unauthorized', 401)
  }

  const { id } = await params

  const existing = await getArticleById(id)
  if (!existing) return apiError('Article not found', 404)

  await deleteArticle(id)
  return apiSuccess({ success: true })
}
