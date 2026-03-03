// app/api/fatawa/[id]/route.ts
import { type NextRequest } from 'next/server'
import { getFatwaById, updateFatwa, deleteFatwa } from '@/lib/fatawa'
import { updateFatwaSchema } from '@/lib/validations'
import { requireAdmin } from '@/lib/auth'
import { apiSuccess, apiError } from '@/lib/utils'

interface Ctx { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Ctx) {
  try { await requireAdmin() } catch { return apiError('Unauthorized', 401) }
  const { id } = await params
  const item = await getFatwaById(id)
  return item ? apiSuccess(item) : apiError('Not found', 404)
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  try { await requireAdmin() } catch { return apiError('Unauthorized', 401) }
  const { id } = await params
  if (!await getFatwaById(id)) return apiError('Not found', 404)
  const body = await req.json().catch(() => null)
  const parsed = updateFatwaSchema.safeParse(body)
  if (!parsed.success) return apiError('Validation failed', 400)
  return apiSuccess(await updateFatwa(id, parsed.data))
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  try { await requireAdmin() } catch { return apiError('Unauthorized', 401) }
  const { id } = await params
  if (!await getFatwaById(id)) return apiError('Not found', 404)
  await deleteFatwa(id)
  return apiSuccess({ success: true })
}
