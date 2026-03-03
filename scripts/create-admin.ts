// scripts/create-admin.ts
// Usage: npx tsx scripts/create-admin.ts
// Env:   ADMIN_EMAIL, ADMIN_PASSWORD, DATABASE_URL must be set

import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const email    = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD

  if (!email || !password) {
    console.error('❌  ADMIN_EMAIL and ADMIN_PASSWORD env vars are required.')
    process.exit(1)
  }

  if (password.length < 8) {
    console.error('❌  Password must be at least 8 characters.')
    process.exit(1)
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    console.log(`ℹ️  Admin with email "${email}" already exists. Skipping.`)
    return
  }

  const passwordHash = await bcrypt.hash(password, 12)

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      name: 'Admin',
      role: 'ADMIN',
    },
  })

  console.log(`✅  Admin created: ${user.email} (id: ${user.id})`)
}

main()
  .catch((e) => {
    console.error('❌  Error:', e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
