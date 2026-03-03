// app/api/admin/profile/route.ts
// PATCH — update admin name or password (authenticated only)

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { z } from 'zod'

const nameSchema = z.object({
  name: z.string().min(1).max(80),
})

const passwordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword:     z.string().min(8),
})

export async function PATCH(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  // Determine intent: updating name or password
  const bodyObj = body as Record<string, unknown>
  const isPasswordChange = 'currentPassword' in bodyObj || 'newPassword' in bodyObj

  if (isPasswordChange) {
    const parsed = passwordSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })
    }
    const { currentPassword, newPassword } = parsed.data

    const user = await prisma.user.findUnique({ where: { email: session.user.email } })
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    const valid = await bcrypt.compare(currentPassword, user.passwordHash)
    if (!valid) return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 403 })

    const hash = await bcrypt.hash(newPassword, 12)
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash: hash } })
    return NextResponse.json({ success: true })
  }

  // Name update
  const parsed = nameSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })
  }
  const user = await prisma.user.update({
    where: { email: session.user.email },
    data:  { name: parsed.data.name },
    select: { id: true, name: true, email: true },
  })
  return NextResponse.json({ user })
}
