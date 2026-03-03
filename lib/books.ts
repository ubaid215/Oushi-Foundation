// lib/books.ts — Books + BookShop data access layer

import { prisma } from './prisma'
import { getPaginationParams } from './utils'

// ═══════════════════════════════════════════════════════════════════
//  BOOKS (free PDF downloads)
// ═══════════════════════════════════════════════════════════════════

const BOOK_SUMMARY = {
  id: true, title: true, slug: true, author: true,
  description: true, pdfUrl: true, coverImage: true,
  categories: { select: { category: { select: { name: true, slug: true } } } },
} as const

export async function listBooks(params: {
  q?: string; category?: string; page?: string; limit?: string
}) {
  const { page, limit, skip } = getPaginationParams(params)
  const where = {
    published: true,
    ...(params.q && {
      OR: [
        { title:       { contains: params.q, mode: 'insensitive' as const } },
        { author:      { contains: params.q, mode: 'insensitive' as const } },
        { description: { contains: params.q, mode: 'insensitive' as const } },
      ],
    }),
    ...(params.category && { categories: { some: { category: { slug: params.category } } } }),
  }
  const [books, total] = await prisma.$transaction([
    prisma.book.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' }, select: BOOK_SUMMARY }),
    prisma.book.count({ where }),
  ])
  return { books, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }
}

export async function getBookBySlug(slug: string) {
  return prisma.book.findUnique({
    where: { slug, published: true },
    include: { categories: { include: { category: { select: { name: true, slug: true } } } } },
  })
}

export async function listBooksAdmin(params: {
  q?: string; published?: string; page?: string; limit?: string
}) {
  const { page, limit, skip } = getPaginationParams(params)
  const where = {
    ...(params.q && { OR: [
      { title:  { contains: params.q, mode: 'insensitive' as const } },
      { author: { contains: params.q, mode: 'insensitive' as const } },
    ] }),
    ...(params.published !== undefined && { published: params.published === 'true' }),
  }
  const [books, total] = await prisma.$transaction([
    prisma.book.findMany({
      where, skip, take: limit, orderBy: { createdAt: 'desc' },
      select: { id: true, title: true, slug: true, author: true, pdfUrl: true,
        coverImage: true, published: true, createdAt: true,
        categories: { select: { category: { select: { name: true, slug: true } } } } },
    }),
    prisma.book.count({ where }),
  ])
  return { books, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }
}

export async function getBookById(id: string) {
  return prisma.book.findUnique({
    where: { id },
    include: { categories: { include: { category: { select: { id: true, name: true, slug: true } } } } },
  })
}

export async function createBook(data: {
  title: string; slug: string; author?: string; description?: string
  pdfUrl: string; coverImage?: string; published: boolean; categoryIds: string[]
  seoTitle?: string; seoDesc?: string; seoKeywords?: string
}) {
  const { categoryIds, ...rest } = data
  return prisma.book.create({
    data: { ...rest, categories: { create: categoryIds.map((categoryId) => ({ categoryId })) } },
    include: { categories: { include: { category: true } } },
  })
}

export async function updateBook(id: string, data: Partial<{
  title: string; slug: string; author: string; description: string
  pdfUrl: string; coverImage: string; published: boolean; categoryIds: string[]
  seoTitle: string; seoDesc: string; seoKeywords: string
}>) {
  const { categoryIds, ...rest } = data
  return prisma.book.update({
    where: { id },
    data: { ...rest,
      ...(categoryIds && { categories: { deleteMany: {}, create: categoryIds.map((categoryId) => ({ categoryId })) } }),
    },
    include: { categories: { include: { category: true } } },
  })
}

export async function deleteBook(id: string) { return prisma.book.delete({ where: { id } }) }


// ═══════════════════════════════════════════════════════════════════
//  BOOKSHOP (purchasable items)
// ═══════════════════════════════════════════════════════════════════

export async function listBookShop(params: {
  q?: string; page?: string; limit?: string
}) {
  const { page, limit, skip } = getPaginationParams(params)
  const where = {
    published: true,
    ...(params.q && { OR: [
      { title:  { contains: params.q, mode: 'insensitive' as const } },
      { author: { contains: params.q, mode: 'insensitive' as const } },
    ] }),
  }
  const [items, total] = await prisma.$transaction([
    prisma.bookShopItem.findMany({
      where, skip, take: limit, orderBy: { createdAt: 'desc' },
      select: { id: true, title: true, slug: true, author: true, description: true,
        price: true, coverImage: true, inStock: true },
    }),
    prisma.bookShopItem.count({ where }),
  ])
  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }
}

export async function getBookShopItemBySlug(slug: string) {
  return prisma.bookShopItem.findUnique({ where: { slug, published: true } })
}

export async function listBookShopAdmin(params: {
  q?: string; published?: string; page?: string; limit?: string
}) {
  const { page, limit, skip } = getPaginationParams(params)
  const where = {
    ...(params.q && { OR: [
      { title:  { contains: params.q, mode: 'insensitive' as const } },
      { author: { contains: params.q, mode: 'insensitive' as const } },
    ] }),
    ...(params.published !== undefined && { published: params.published === 'true' }),
  }
  const [items, total] = await prisma.$transaction([
    prisma.bookShopItem.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.bookShopItem.count({ where }),
  ])
  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }
}

export async function getBookShopItemById(id: string) {
  return prisma.bookShopItem.findUnique({ where: { id } })
}

export async function createBookShopItem(data: {
  title: string; slug: string; author?: string; description?: string
  price: number; coverImage?: string; inStock: boolean; published: boolean
  seoTitle?: string; seoDesc?: string
}) {
  return prisma.bookShopItem.create({ data })
}

export async function updateBookShopItem(id: string, data: Partial<{
  title: string; slug: string; author: string; description: string
  price: number; coverImage: string; inStock: boolean; published: boolean
  seoTitle: string; seoDesc: string
}>) {
  return prisma.bookShopItem.update({ where: { id }, data })
}

export async function deleteBookShopItem(id: string) {
  return prisma.bookShopItem.delete({ where: { id } })
}
