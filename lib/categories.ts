// lib/categories.ts — Category data access layer (Phase 4 — complete)

import { prisma } from './prisma'

// ─── Admin ────────────────────────────────────────────────────────────────────

export async function listCategoriesAdmin() {
  return prisma.category.findMany({
    orderBy: [{ parentId: 'asc' }, { name: 'asc' }],
    include: {
      parent: { select: { name: true } },
      _count:  { select: { articles: true, books: true, fatawa: true } },
    },
  })
}

export async function getCategoryById(id: string) {
  return prisma.category.findUnique({ where: { id } })
}

export async function createCategory(data: {
  name: string; slug: string; description?: string; parentId?: string | null
}) {
  return prisma.category.create({ data })
}

export async function updateCategory(
  id:   string,
  data: Partial<{ name: string; slug: string; description: string; parentId: string | null }>,
) {
  return prisma.category.update({ where: { id }, data })
}

export async function deleteCategory(id: string) {
  const children = await prisma.category.count({ where: { parentId: id } })
  if (children > 0) throw new Error('Cannot delete a category that has sub-categories.')
  return prisma.category.delete({ where: { id } })
}

// ─── Public ───────────────────────────────────────────────────────────────────

/**
 * Returns a full category with its parent, children, and a preview of
 * related published articles, books, and fatawa (up to 6 each).
 */
export async function getCategoryBySlug(slug: string) {
  return prisma.category.findUnique({
    where: { slug },
    include: {
      parent:   { select: { name: true, slug: true } },
      children: { select: { id: true, name: true, slug: true }, orderBy: { name: 'asc' } },

      articles: {
        where:  { article: { published: true } },
        take:   6,
        orderBy: { article: { publishedAt: 'desc' } },
        select: {
          article: {
            select: {
              id: true, title: true, slug: true, excerpt: true,
              coverImage: true, publishedAt: true,
              categories: {
                select: { category: { select: { name: true, slug: true } } },
              },
            },
          },
        },
      },

      books: {
        where:  { book: { published: true } },
        take:   6,
        orderBy: { book: { createdAt: 'desc' } },
        select: {
          book: {
            select: {
              id: true, title: true, slug: true, author: true,
              description: true, pdfUrl: true, coverImage: true,
              categories: {
                select: { category: { select: { name: true, slug: true } } },
              },
            },
          },
        },
      },

      fatawa: {
        where:  { fatwa: { published: true } },
        take:   6,
        orderBy: { fatwa: { publishedAt: 'desc' } },
        select: {
          fatwa: {
            select: {
              id: true, title: true, slug: true, question: true,
              scholar: true, publishedAt: true,
              categories: {
                select: { category: { select: { name: true, slug: true } } },
              },
            },
          },
        },
      },
    },
  })
}

/**
 * Flat list of all categories for sitemap generation.
 */
export async function listCategoriesPublic() {
  return prisma.category.findMany({
    select: { slug: true, updatedAt: true },
    orderBy: { name: 'asc' },
  })
}
