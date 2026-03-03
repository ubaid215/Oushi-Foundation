// app/(admin)/articles/[id]/edit/page.tsx

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getArticleById, getAllCategoriesFlat } from '@/lib/articles'
import { ArticleForm } from '@/components/admin/ArticleForm'

export const metadata: Metadata = { title: 'Edit Article — Admin' }

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function EditArticlePage({ params }: PageProps) {
  const { id } = await params

  const [article, categories] = await Promise.all([
    getArticleById(id),
    getAllCategoriesFlat(),
  ])

  if (!article) notFound()

  const initialData = {
    id,
    title:       article.title,
    slug:        article.slug,
    excerpt:     article.excerpt      ?? '',
    content:     article.content,
    coverImage:  article.coverImage   ?? '',
    published:   article.published,
    categoryIds: article.categories.map((c: any) => c.category.id),
    seoTitle:    article.seoTitle     ?? '',
    seoDesc:     article.seoDesc      ?? '',
    seoKeywords: article.seoKeywords  ?? '',
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link
          href="/admin/articles"
          className="btn btn-ghost btn-icon btn-sm"
          aria-label="Back"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="m15 18-6-6 6-6"/>
          </svg>
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold truncate" style={{ color: 'var(--color-ink)' }}>
            {article.title}
          </h1>
          <p className="text-sm mt-0.5 font-mono" style={{ color: 'var(--color-ink-muted)' }}>
            /articles/{article.slug}
          </p>
        </div>

        {article.published && (
          <a
            href={`/articles/${article.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary btn-sm shrink-0"
          >
            View Live ↗
          </a>
        )}
      </div>

      <ArticleForm
        categories={categories}
        initialData={initialData}
        mode="edit"
      />
    </div>
  )
}