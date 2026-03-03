// app/api/categories/route.ts

import { getCategoryTree, getAllCategoriesFlat } from '@/lib/articles'
import { createCategory } from '@/lib/categories'
import { createCategorySchema } from '@/lib/validations'
import { requireAdmin } from '@/lib/auth'
import { apiSuccess, apiError } from '@/lib/utils'
import { type NextRequest } from 'next/server'

// GET /api/categories?flat=true  — flat list (for selects)
// GET /api/categories             — full tree (for sidebar)

export async function GET(req: NextRequest) {
  const flat = req.nextUrl.searchParams.get('flat') === 'true'
  if (flat) {
    return apiSuccess(await getAllCategoriesFlat())
  }
  return apiSuccess(await getCategoryTree())
}

// POST /api/categories — admin only

export async function POST(req: NextRequest) {
  try { await requireAdmin() } catch { return apiError('Unauthorized', 401) }
  const body = await req.json().catch(() => null)
  const parsed = createCategorySchema.safeParse(body)
  if (!parsed.success) return apiError('Validation failed', 400)
  return apiSuccess(await createCategory(parsed.data), 201)
}
