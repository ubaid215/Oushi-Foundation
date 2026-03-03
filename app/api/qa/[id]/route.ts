// app/api/qa/[id]/route.ts
import { type NextRequest } from 'next/server'
import { getQAById, updateQA, deleteQA } from '@/lib/qa'
import { updateQASchema } from '@/lib/validations'
import { requireAdmin } from '@/lib/auth'
import { apiSuccess, apiError } from '@/lib/utils'

interface Ctx { params: Promise<{ id: string }> }

export async function PATCH(req: NextRequest, { params }: Ctx) {
  try { await requireAdmin() } catch { return apiError('Unauthorized', 401) }
  const { id } = await params
  if (!await getQAById(id)) return apiError('Not found', 404)
  const body = await req.json().catch(() => null)
  const parsed = updateQASchema.safeParse(body)
  if (!parsed.success) return apiError('Validation failed', 400)
  return apiSuccess(await updateQA(id, parsed.data))
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  try { await requireAdmin() } catch { return apiError('Unauthorized', 401) }
  const { id } = await params
  if (!await getQAById(id)) return apiError('Not found', 404)
  await deleteQA(id)
  return apiSuccess({ success: true })
}
