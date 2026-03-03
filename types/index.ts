// types/index.ts — Central type exports

export type Role = 'ADMIN' | 'SUPER_ADMIN'

// ─── AUTH ─────────────────────────────────────────────────────────────────────

export interface AdminUser {
  id: string
  email: string
  name: string | null
  role: Role
}

// ─── CATEGORY ────────────────────────────────────────────────────────────────

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  parentId: string | null
  children?: Category[]
  _count?: {
    articles: number
    books: number
    fatawa: number
  }
}

export interface CategoryTree extends Category {
  children: CategoryTree[]
}

// ─── ARTICLE ─────────────────────────────────────────────────────────────────

export interface ArticleSummary {
  id: string
  title: string
  slug: string
  excerpt: string | null
  coverImage: string | null
  publishedAt: Date | null
  categories: { category: Pick<Category, 'name' | 'slug'> }[]
}

export interface ArticleFull extends ArticleSummary {
  content: string
  seoTitle: string | null
  seoDesc: string | null
  seoKeywords: string | null
  createdAt: Date
  updatedAt: Date
}

// ─── FATWA ───────────────────────────────────────────────────────────────────

export interface FatwaSummary {
  id: string
  title: string
  slug: string
  question: string
  scholar: string | null
  publishedAt: Date | null
  categories: { category: Pick<Category, 'name' | 'slug'> }[]
}

export interface FatwaFull extends FatwaSummary {
  answer: string
  seoTitle: string | null
  seoDesc: string | null
  seoKeywords: string | null
}

// ─── BOOK ────────────────────────────────────────────────────────────────────

export interface BookSummary {
  id: string
  title: string
  slug: string
  author: string | null
  description: string | null
  pdfUrl: string
  coverImage: string | null
  categories: { category: Pick<Category, 'name' | 'slug'> }[]
}

// ─── BOOKSHOP ────────────────────────────────────────────────────────────────

export interface BookShopItem {
  id: string
  title: string
  slug: string
  author: string | null
  description: string | null
  price: number
  coverImage: string | null
  inStock: boolean
}

// ─── Q&A ─────────────────────────────────────────────────────────────────────

export interface QAItem {
  id: string
  question: string
  answer: string
  createdAt: Date
}

// ─── PAGINATION ──────────────────────────────────────────────────────────────

export interface PaginatedResult<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

// ─── API ─────────────────────────────────────────────────────────────────────

export interface ApiError {
  error: string
  details?: unknown
}

export type SearchParams = {
  q?: string
  category?: string
  page?: string
  limit?: string
}
