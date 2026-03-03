// lib/fatawa.ts — Fatawa data access layer

import { prisma } from './prisma'
import { getPaginationParams } from './utils'

const SUMMARY_SELECT = {
  id:          true,
  title:       true,
  slug:        true,
  question:    true,
  scholar:     true,
  publishedAt: true,
  categories: {
    select: { category: { select: { name: true, slug: true } } },
  },
} as const

// ─── Public ───────────────────────────────────────────────────────────────────

export async function listFatawa(params: {
  q?: string; category?: string; page?: string; limit?: string
}) {
  const { page, limit, skip } = getPaginationParams(params)
  const where = {
    published: true,
    ...(params.q && {
      OR: [
        { title:    { contains: params.q, mode: 'insensitive' as const } },
        { question: { contains: params.q, mode: 'insensitive' as const } },
        { answer:   { contains: params.q, mode: 'insensitive' as const } },
      ],
    }),
    ...(params.category && {
      categories: { some: { category: { slug: params.category } } },
    }),
  }
  const [fatawa, total] = await prisma.$transaction([
    prisma.fatwa.findMany({ where, skip, take: limit, orderBy: { publishedAt: 'desc' }, select: SUMMARY_SELECT }),
    prisma.fatwa.count({ where }),
  ])
  return { fatawa, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }
}

export async function getFatwaBySlug(slug: string) {
  return prisma.fatwa.findUnique({
    where: { slug, published: true },
    include: { categories: { include: { category: { select: { name: true, slug: true } } } } },
  })
}

/**
 * Fetch related fatawa in the same categories, excluding the current fatwa.
 * Mirrors the pattern used by getRelatedArticles in lib/articles.ts.
 */
export async function getRelatedFatawa(
  fatwaId: string,
  categoryIds: string[],
  limit = 3
) {
  const fatawa = await prisma.fatwa.findMany({
    where: {
      published: true,
      id: { not: fatwaId },
      categories: {
        some: { categoryId: { in: categoryIds } },
      },
    },
    take: limit,
    orderBy: { publishedAt: 'desc' },
    select: SUMMARY_SELECT,
  })
  return fatawa
}

// ─── Admin ────────────────────────────────────────────────────────────────────

export async function listFatawaAdmin(params: {
  q?: string; published?: string; page?: string; limit?: string
}) {
  const { page, limit, skip } = getPaginationParams(params)
  const where = {
    ...(params.q && {
      OR: [
        { title:    { contains: params.q, mode: 'insensitive' as const } },
        { question: { contains: params.q, mode: 'insensitive' as const } },
      ],
    }),
    ...(params.published !== undefined && { published: params.published === 'true' }),
  }
  const [fatawa, total] = await prisma.$transaction([
    prisma.fatwa.findMany({
      where, skip, take: limit, orderBy: { createdAt: 'desc' },
      select: { id: true, title: true, slug: true, scholar: true, published: true, publishedAt: true, createdAt: true,
        categories: { select: { category: { select: { name: true, slug: true } } } } },
    }),
    prisma.fatwa.count({ where }),
  ])
  return { fatawa, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }
}

export async function getFatwaById(id: string) {
  return prisma.fatwa.findUnique({
    where: { id },
    include: { categories: { include: { category: { select: { id: true, name: true, slug: true } } } } },
  })
}

export async function createFatwa(data: {
  title: string; slug: string; question: string; answer: string
  scholar?: string; published: boolean; categoryIds: string[]
  seoTitle?: string; seoDesc?: string; seoKeywords?: string
}) {
  const { categoryIds, ...rest } = data
  return prisma.fatwa.create({
    data: { ...rest, publishedAt: rest.published ? new Date() : null,
      categories: { create: categoryIds.map((categoryId) => ({ categoryId })) } },
    include: { categories: { include: { category: true } } },
  })
}

export async function updateFatwa(id: string, data: Partial<{
  title: string; slug: string; question: string; answer: string
  scholar: string; published: boolean; categoryIds: string[]
  seoTitle: string; seoDesc: string; seoKeywords: string
}>) {
  const { categoryIds, published, ...rest } = data
  const current = await prisma.fatwa.findUnique({ where: { id }, select: { published: true } })
  const publishedAt = published === true && !current?.published ? new Date()
    : published === false ? null : undefined
  return prisma.fatwa.update({
    where: { id },
    data: { ...rest,
      ...(published !== undefined && { published }),
      ...(publishedAt !== undefined && { publishedAt }),
      ...(categoryIds && { categories: { deleteMany: {}, create: categoryIds.map((categoryId) => ({ categoryId })) } }),
    },
    include: { categories: { include: { category: true } } },
  })
}

export async function deleteFatwa(id: string) {
  return prisma.fatwa.delete({ where: { id } })
}