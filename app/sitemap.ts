// app/sitemap.ts — Dynamic sitemap covering ALL public content (Phase 4 — complete)

import type { MetadataRoute } from 'next'
import { prisma } from '@/lib/prisma'

const BASE = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://oushifoundation.com'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, books, fatawa, bookshop, categories] = await Promise.all([
    prisma.article.findMany({
      where:  { published: true },
      select: { slug: true, updatedAt: true },
    }),
    prisma.book.findMany({
      where:  { published: true },
      select: { slug: true, updatedAt: true },
    }),
    prisma.fatwa.findMany({
      where:  { published: true },
      select: { slug: true, updatedAt: true },
    }),
    prisma.bookShopItem.findMany({
      where:  { published: true },
      select: { slug: true, updatedAt: true },
    }),
    prisma.category.findMany({
      select: { slug: true, updatedAt: true },
    }),
  ])

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE,                       lastModified: new Date(), changeFrequency: 'weekly',  priority: 1.0 },
    { url: `${BASE}/articles`,         lastModified: new Date(), changeFrequency: 'daily',   priority: 0.9 },
    { url: `${BASE}/books`,            lastModified: new Date(), changeFrequency: 'weekly',  priority: 0.8 },
    { url: `${BASE}/fatawa`,           lastModified: new Date(), changeFrequency: 'weekly',  priority: 0.8 },
    { url: `${BASE}/bookshop`,         lastModified: new Date(), changeFrequency: 'weekly',  priority: 0.7 },
    { url: `${BASE}/services`,         lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/qa`,               lastModified: new Date(), changeFrequency: 'weekly',  priority: 0.7 },
  ]

  const articleRoutes: MetadataRoute.Sitemap = articles.map((a) => ({
    url:             `${BASE}/articles/${a.slug}`,
    lastModified:    a.updatedAt,
    changeFrequency: 'monthly',
    priority:        0.7,
  }))

  const bookRoutes: MetadataRoute.Sitemap = books.map((b) => ({
    url:             `${BASE}/books/${b.slug}`,
    lastModified:    b.updatedAt,
    changeFrequency: 'monthly',
    priority:        0.6,
  }))

  const fatwaRoutes: MetadataRoute.Sitemap = fatawa.map((f) => ({
    url:             `${BASE}/fatawa/${f.slug}`,
    lastModified:    f.updatedAt,
    changeFrequency: 'monthly',
    priority:        0.6,
  }))

  const bookshopRoutes: MetadataRoute.Sitemap = bookshop.map((b) => ({
    url:             `${BASE}/bookshop/${b.slug}`,
    lastModified:    b.updatedAt,
    changeFrequency: 'weekly',
    priority:        0.6,
  }))

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((c) => ({
    url:             `${BASE}/categories/${c.slug}`,
    lastModified:    c.updatedAt,
    changeFrequency: 'weekly',
    priority:        0.5,
  }))

  return [
    ...staticRoutes,
    ...articleRoutes,
    ...bookRoutes,
    ...fatwaRoutes,
    ...bookshopRoutes,
    ...categoryRoutes,
  ]
}
