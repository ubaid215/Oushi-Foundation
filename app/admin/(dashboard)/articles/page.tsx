// app/(admin)/articles/page.tsx

import type { Metadata } from 'next'
import Link from 'next/link'
import { listArticlesAdmin } from '@/lib/articles'
import { formatDateShort } from '@/lib/utils'
import { Badge, Pagination } from '@/components/ui'
import { AdminSearchBar } from '@/components/admin/AdminSearchBar'
import { ArticleRowActions } from '@/components/admin/ArticleRowActions'
import type { SearchParams } from '@/types'

export const metadata: Metadata = { title: 'Articles — Admin' }
export const dynamic = 'force-dynamic'

const LIMIT = 20

interface PageProps {
  searchParams: Promise<SearchParams & { published?: string }>
}

export default async function AdminArticlesPage({ searchParams }: PageProps) {
  const params = await searchParams
  const { articles, pagination } = await listArticlesAdmin({
    ...params,
    limit: String(LIMIT),
  })

  return (
    <div className="max-w-5xl">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-ink)' }}>Articles</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--color-ink-muted)' }}>
            {pagination.total} article{pagination.total !== 1 ? 's' : ''}
          </p>
        </div>
        <Link href="/admin/articles/new" className="btn btn-primary">
          + New Article
        </Link>
      </div>

      {/* Filters row */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <AdminSearchBar placeholder="Search articles…" className="flex-1 min-w-48 max-w-xs" />

        {/* Published filter */}
        <div className="flex gap-1">
          {[
            { label: 'All',       value: '' },
            { label: 'Published', value: 'true' },
            { label: 'Drafts',    value: 'false' },
          ].map(({ label, value }) => (
            <Link
              key={label}
              href={`/admin/articles${value ? `?published=${value}` : ''}`}
              className={`btn btn-sm ${params.published === value || (!params.published && !value) ? 'btn-primary' : 'btn-secondary'}`}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-mist-gray)', background: 'var(--color-cool-white)' }}>
                <th className="text-left px-4 py-3 font-medium" style={{ color: 'var(--color-ink-muted)' }}>Title</th>
                <th className="text-left px-4 py-3 font-medium hidden md:table-cell" style={{ color: 'var(--color-ink-muted)' }}>Categories</th>
                <th className="text-left px-4 py-3 font-medium hidden sm:table-cell" style={{ color: 'var(--color-ink-muted)' }}>Status</th>
                <th className="text-left px-4 py-3 font-medium hidden lg:table-cell" style={{ color: 'var(--color-ink-muted)' }}>Date</th>
                <th className="px-4 py-3 w-20" />
              </tr>
            </thead>
            <tbody>
              {articles.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-sm" style={{ color: 'var(--color-ink-muted)' }}>
                    No articles found.{' '}
                    <Link href="/admin/articles/new" className="underline" style={{ color: 'var(--color-emerald-600)' }}>
                      Create one
                    </Link>
                  </td>
                </tr>
              ) : (
                articles.map((article, i) => (
                  <tr
                    key={article.id}
                    style={{
                      borderBottom: i < articles.length - 1 ? '1px solid var(--color-mist-gray)' : 'none',
                    }}
                    className="hover:bg-cool-white transition-colors"
                  >
                    {/* Title */}
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/articles/${article.id}/edit`}
                        className="font-medium hover:underline line-clamp-2"
                        style={{ color: 'var(--color-ink)' }}
                      >
                        {article.title}
                      </Link>
                      <p className="text-xs mt-0.5 font-mono" style={{ color: 'var(--color-ink-muted)' }}>
                        /{article.slug}
                      </p>
                    </td>

                    {/* Categories */}
                    <td className="px-4 py-3 hidden md:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {(article as any).categories.slice(0, 2).map(({ category }: any) => (
                          <span key={category.slug} className="tag text-xs py-0.5 px-2">
                            {category.name}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <Badge variant={(article as any).published ? 'published' : 'draft'}>
                        {(article as any).published ? 'Published' : 'Draft'}
                      </Badge>
                    </td>

                    {/* Date */}
                    <td className="px-4 py-3 hidden lg:table-cell text-xs" style={{ color: 'var(--color-ink-muted)' }}>
                      {formatDateShort((article as any).publishedAt ?? (article as any).createdAt)}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3">
                      <ArticleRowActions
                        articleId={article.id}
                        published={(article as any).published}
                        slug={article.slug}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <Pagination
        total={pagination.total}
        limit={LIMIT}
        current={pagination.page}
        baseUrl="/admin/articles"
      />
    </div>
  )
}
