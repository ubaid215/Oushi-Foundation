// lib/articles.ts — Article data access layer (server-only)
// All Prisma queries go here. Never query Prisma directly from pages.

import { prisma } from './prisma'
import { getPaginationParams } from './utils'
import type { ArticleSummary, ArticleFull, CategoryTree } from '@/types'

// ─── Shared select shapes ─────────────────────────────────────────────────────

const SUMMARY_SELECT = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  coverImage: true,
  publishedAt: true,
  categories: {
    select: {
      category: {
        select: { name: true, slug: true },
      },
    },
  },
} as const

// ─── Public queries ───────────────────────────────────────────────────────────

export interface ListArticlesParams {
  [key: string]: string | undefined
  q?: string
  category?: string
  page?: string
  limit?: string
}

export async function listArticles(params: ListArticlesParams) {
  const { page, limit, skip } = getPaginationParams(params)

  const where = {
    published: true,
    ...(params.q && {
      OR: [
        { title: { contains: params.q, mode: 'insensitive' as const } },
        { excerpt: { contains: params.q, mode: 'insensitive' as const } },
        { content: { contains: params.q, mode: 'insensitive' as const } },
      ],
    }),
    ...(params.category && {
      categories: {
        some: { category: { slug: params.category } },
      },
    }),
  }

  const [articles, total] = await prisma.$transaction([
    prisma.article.findMany({
      where,
      skip,
      take: limit,
      orderBy: { publishedAt: 'desc' },
      select: SUMMARY_SELECT,
    }),
    prisma.article.count({ where }),
  ])

  return {
    articles: articles as ArticleSummary[],
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  }
}

export async function getArticleBySlug(slug: string): Promise<ArticleFull | null> {
  const article = await prisma.article.findUnique({
    where: { slug, published: true },
    include: {
      categories: {
        include: { category: { select: { name: true, slug: true } } },
      },
    },
  })
  return article as ArticleFull | null
}

export async function getRelatedArticles(
  articleId: string,
  categoryIds: string[],
  limit = 3
): Promise<ArticleSummary[]> {
  const articles = await prisma.article.findMany({
    where: {
      published: true,
      id: { not: articleId },
      categories: {
        some: { categoryId: { in: categoryIds } },
      },
    },
    take: limit,
    orderBy: { publishedAt: 'desc' },
    select: SUMMARY_SELECT,
  })
  return articles as ArticleSummary[]
}

// ─── Admin queries ────────────────────────────────────────────────────────────

export interface ListArticlesAdminParams {
  [key: string]: string | undefined
  q?: string
  category?: string
  published?: string   // 'true' | 'false' | undefined (all)
  page?: string
  limit?: string
}

export async function listArticlesAdmin(params: ListArticlesAdminParams) {
  const { page, limit, skip } = getPaginationParams(params)

  const where = {
    ...(params.q && {
      OR: [
        { title: { contains: params.q, mode: 'insensitive' as const } },
        { excerpt: { contains: params.q, mode: 'insensitive' as const } },
      ],
    }),
    ...(params.published !== undefined && {
      published: params.published === 'true',
    }),
    ...(params.category && {
      categories: {
        some: { category: { slug: params.category } },
      },
    }),
  }

  const [articles, total] = await prisma.$transaction([
    prisma.article.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        slug: true,
        published: true,
        publishedAt: true,
        createdAt: true,
        updatedAt: true,
        categories: {
          select: { category: { select: { name: true, slug: true } } },
        },
      },
    }),
    prisma.article.count({ where }),
  ])

  return { articles, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }
}

export async function getArticleById(id: string) {
  return prisma.article.findUnique({
    where: { id },
    include: {
      categories: {
        include: { category: { select: { id: true, name: true, slug: true } } },
      },
    },
  })
}

export async function createArticle(data: {
  title: string
  slug: string
  excerpt?: string
  content: string
  coverImage?: string
  published: boolean
  categoryIds: string[]
  seoTitle?: string
  seoDesc?: string
  seoKeywords?: string
}) {
  const { categoryIds, ...rest } = data
  return prisma.article.create({
    data: {
      ...rest,
      publishedAt: rest.published ? new Date() : null,
      categories: {
        create: categoryIds.map((categoryId) => ({ categoryId })),
      },
    },
    include: { categories: { include: { category: true } } },
  })
}

export async function updateArticle(
  id: string,
  data: {
    title?: string
    slug?: string
    excerpt?: string
    content?: string
    coverImage?: string
    published?: boolean
    categoryIds?: string[]
    seoTitle?: string
    seoDesc?: string
    seoKeywords?: string
  }
) {
  const { categoryIds, published, ...rest } = data

  // Re-fetch current state to decide publishedAt
  const current = await prisma.article.findUnique({
    where: { id },
    select: { published: true, publishedAt: true },
  })

  const publishedAt =
    published === true && !current?.published
      ? new Date()
      : published === false
        ? null
        : undefined // no change

  return prisma.article.update({
    where: { id },
    data: {
      ...rest,
      ...(published !== undefined && { published }),
      ...(publishedAt !== undefined && { publishedAt }),
      ...(categoryIds && {
        categories: {
          deleteMany: {},
          create: categoryIds.map((categoryId) => ({ categoryId })),
        },
      }),
    },
    include: { categories: { include: { category: true } } },
  })
}

export async function deleteArticle(id: string) {
  return prisma.article.delete({ where: { id } })
}

// ─── Category helpers ─────────────────────────────────────────────────────────

export async function getCategoryTree(): Promise<CategoryTree[]> {
  const all = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: {
          articles: { where: { article: { published: true } } },
        },
      },
    },
  })

  // Build tree client-side to avoid N+1
  const map = new Map<string, CategoryTree>()
  const roots: CategoryTree[] = []

  for (const cat of all) {
    map.set(cat.id, { ...cat, children: [] } as unknown as CategoryTree)
  }

  for (const cat of all) {
    if (cat.parentId) {
      map.get(cat.parentId)?.children.push(map.get(cat.id)!)
    } else {
      roots.push(map.get(cat.id)!)
    }
  }

  return roots as unknown as CategoryTree[]
}

export async function getAllCategoriesFlat() {
  return prisma.category.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true, slug: true, parentId: true },
  })
}
