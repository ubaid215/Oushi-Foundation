// lib/validations/index.ts — All Zod schemas

import { z } from 'zod'

// ─── Common ───────────────────────────────────────────────────────────────────

const slugSchema = z
  .string()
  .min(1)
  .max(200)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase alphanumeric with hyphens')

const seoFields = {
  seoTitle:    z.string().max(70).optional(),
  seoDesc:     z.string().max(160).optional(),
  seoKeywords: z.string().max(255).optional(),
}

// ─── Article ──────────────────────────────────────────────────────────────────

export const createArticleSchema = z.object({
  title:       z.string().min(3).max(200),
  slug:        slugSchema,
  excerpt:     z.string().max(300).optional(),
  content:     z.string().min(10),
  coverImage:  z.string().url().optional().or(z.literal('')),
  published:   z.boolean().default(false),
  categoryIds: z.array(z.string().cuid()).min(1, 'At least one category required'),
  ...seoFields,
})

export const updateArticleSchema = createArticleSchema.partial()

export type CreateArticleInput = z.infer<typeof createArticleSchema>
export type UpdateArticleInput = z.infer<typeof updateArticleSchema>

// ─── Fatwa ────────────────────────────────────────────────────────────────────

export const createFatwaSchema = z.object({
  title:       z.string().min(3).max(200),
  slug:        slugSchema,
  question:    z.string().min(10),
  answer:      z.string().min(10),
  scholar:     z.string().max(100).optional(),
  published:   z.boolean().default(false),
  categoryIds: z.array(z.string().cuid()).min(1),
  ...seoFields,
})

export const updateFatwaSchema = createFatwaSchema.partial()

export type CreateFatwaInput = z.infer<typeof createFatwaSchema>
export type UpdateFatwaInput = z.infer<typeof updateFatwaSchema>

// ─── Book ─────────────────────────────────────────────────────────────────────

export const createBookSchema = z.object({
  title:       z.string().min(3).max(200),
  slug:        slugSchema,
  author:      z.string().max(100).optional(),
  description: z.string().max(1000).optional(),
  pdfUrl:      z.string().min(1, 'PDF is required'),
  coverImage:  z.string().url().optional().or(z.literal('')),
  published:   z.boolean().default(false),
  categoryIds: z.array(z.string().cuid()).min(1),
  ...seoFields,
})

export const updateBookSchema = createBookSchema.partial()

export type CreateBookInput = z.infer<typeof createBookSchema>
export type UpdateBookInput = z.infer<typeof updateBookSchema>

// ─── BookShop ─────────────────────────────────────────────────────────────────

export const createBookShopSchema = z.object({
  title:       z.string().min(3).max(200),
  slug:        slugSchema,
  author:      z.string().max(100).optional(),
  description: z.string().max(1000).optional(),
  price:       z.number().positive().max(9999.99),
  coverImage:  z.string().url().optional().or(z.literal('')),
  inStock:     z.boolean().default(true),
  published:   z.boolean().default(false),
  ...seoFields,
})

export const updateBookShopSchema = createBookShopSchema.partial()

// ─── Category ─────────────────────────────────────────────────────────────────

export const createCategorySchema = z.object({
  name:        z.string().min(2).max(100),
  slug:        slugSchema,
  description: z.string().max(300).optional(),
  parentId:    z.string().cuid().optional().nullable(),
})

export const updateCategorySchema = createCategorySchema.partial()

export type CreateCategoryInput = z.infer<typeof createCategorySchema>

// ─── QA ───────────────────────────────────────────────────────────────────────

export const createQASchema = z.object({
  question:  z.string().min(5).max(500),
  answer:    z.string().min(10),
  published: z.boolean().default(false),
})

export const updateQASchema = createQASchema.partial()

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  email:    z.string().email(),
  password: z.string().min(8),
})

export type LoginInput = z.infer<typeof loginSchema>

// ─── Search / Query ───────────────────────────────────────────────────────────

export const listQuerySchema = z.object({
  q:        z.string().max(200).optional(),
  category: z.string().optional(),
  page:     z.coerce.number().int().min(1).default(1),
  limit:    z.coerce.number().int().min(1).max(50).default(12),
})

export type ListQuery = z.infer<typeof listQuerySchema>
