// app/api/categories/[id]/route.ts
import { type NextRequest } from 'next/server'
import { getCategoryById, updateCategory, deleteCategory } from '@/lib/categories'
import { updateCategorySchema } from '@/lib/validations'
import { requireAdmin } from '@/lib/auth'
import { apiSuccess, apiError } from '@/lib/utils'

interface Ctx { params: Promise<{ id: string }> }

export async function PATCH(req: NextRequest, { params }: Ctx) {
  try { await requireAdmin() } catch { return apiError('Unauthorized', 401) }
  const { id } = await params
  if (!await getCategoryById(id)) return apiError('Not found', 404)
  const body = await req.json().catch(() => null)
  const parsed = updateCategorySchema.safeParse(body)
  if (!parsed.success) return apiError('Validation failed', 400)
  return apiSuccess(await updateCategory(id, parsed.data))
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  try { await requireAdmin() } catch { return apiError('Unauthorized', 401) }
  const { id } = await params
  try {
    await deleteCategory(id)
    return apiSuccess({ success: true })
  } catch (e: any) {
    return apiError(e.message ?? 'Delete failed', 400)
  }
}
