// lib/qa.ts — Q&A data access layer

import { prisma } from './prisma'
import { getPaginationParams } from './utils'

export async function listQA(params: { q?: string; page?: string; limit?: string }) {
  const { page, limit, skip } = getPaginationParams(params)
  const where = {
    published: true,
    ...(params.q && { question: { contains: params.q, mode: 'insensitive' as const } }),
  }
  const [qa, total] = await prisma.$transaction([
    prisma.qA.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.qA.count({ where }),
  ])
  return { qa, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }
}

export async function listQAAdmin(params: { q?: string; published?: string; page?: string; limit?: string }) {
  const { page, limit, skip } = getPaginationParams(params)
  const where = {
    ...(params.q && { question: { contains: params.q, mode: 'insensitive' as const } }),
    ...(params.published !== undefined && { published: params.published === 'true' }),
  }
  const [qa, total] = await prisma.$transaction([
    prisma.qA.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.qA.count({ where }),
  ])
  return { qa, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }
}

export async function getQAById(id: string) {
  return prisma.qA.findUnique({ where: { id } })
}

export async function createQA(data: { question: string; answer: string; published: boolean }) {
  return prisma.qA.create({ data })
}

export async function updateQA(id: string, data: Partial<{ question: string; answer: string; published: boolean }>) {
  return prisma.qA.update({ where: { id }, data })
}

export async function deleteQA(id: string) { return prisma.qA.delete({ where: { id } }) }
