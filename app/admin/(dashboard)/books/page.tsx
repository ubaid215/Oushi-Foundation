// app/(admin)/books/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import { listBooksAdmin } from '@/lib/books'
import { formatDateShort } from '@/lib/utils'
import { Badge, Pagination } from '@/components/ui'
import { AdminSearchBar } from '@/components/admin/AdminSearchBar'
import { RowActions } from '@/components/admin/RowActions'
import type { SearchParams } from '@/types'

export const metadata: Metadata = { title: 'Books — Admin' }
export const dynamic = 'force-dynamic'
const LIMIT = 20

interface PageProps { searchParams: Promise<SearchParams & { published?: string }> }

export default async function AdminBooksPage({ searchParams }: PageProps) {
  const params = await searchParams
  const { books, pagination } = await listBooksAdmin({ ...params, limit: String(LIMIT) })

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-ink)' }}>Books</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--color-ink-muted)' }}>{pagination.total} book{pagination.total !== 1 ? 's' : ''}</p>
        </div>
        <Link href="/admin/books/new" className="btn btn-primary">+ New Book</Link>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-5">
        <AdminSearchBar placeholder="Search books…" className="flex-1 min-w-48 max-w-xs" />
        <div className="flex gap-1">
          {[{ label: 'All', value: '' }, { label: 'Published', value: 'true' }, { label: 'Drafts', value: 'false' }].map(({ label, value }) => (
            <Link key={label} href={`/admin/books${value ? `?published=${value}` : ''}`}
              className={`btn btn-sm ${(params.published === value || (!params.published && !value)) ? 'btn-primary' : 'btn-secondary'}`}
            >{label}</Link>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-mist-gray)', background: 'var(--color-cool-white)' }}>
                <th className="text-left px-4 py-3 font-medium" style={{ color: 'var(--color-ink-muted)' }}>Title</th>
                <th className="text-left px-4 py-3 font-medium hidden md:table-cell" style={{ color: 'var(--color-ink-muted)' }}>Author</th>
                <th className="text-left px-4 py-3 font-medium hidden sm:table-cell" style={{ color: 'var(--color-ink-muted)' }}>Status</th>
                <th className="text-left px-4 py-3 font-medium hidden lg:table-cell" style={{ color: 'var(--color-ink-muted)' }}>Added</th>
                <th className="px-4 py-3 w-28" />
              </tr>
            </thead>
            <tbody>
              {(books as any[]).length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-12 text-center text-sm" style={{ color: 'var(--color-ink-muted)' }}>
                  No books yet. <Link href="/admin/books/new" className="underline" style={{ color: 'var(--color-emerald-600)' }}>Add one</Link>
                </td></tr>
              ) : (books as any[]).map((b, i) => (
                <tr key={b.id} style={{ borderBottom: i < books.length - 1 ? '1px solid var(--color-mist-gray)' : 'none' }}>
                  <td className="px-4 py-3">
                    <Link href={`/admin/books/${b.id}/edit`} className="font-medium hover:underline line-clamp-1" style={{ color: 'var(--color-ink)' }}>{b.title}</Link>
                    <p className="text-xs mt-0.5 font-mono" style={{ color: 'var(--color-ink-muted)' }}>/{b.slug}</p>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-sm" style={{ color: 'var(--color-ink-muted)' }}>{b.author ?? '—'}</td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <Badge variant={b.published ? 'published' : 'draft'}>{b.published ? 'Published' : 'Draft'}</Badge>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell text-xs" style={{ color: 'var(--color-ink-muted)' }}>{formatDateShort(b.createdAt)}</td>
                  <td className="px-4 py-3">
                    <RowActions
                      id={b.id} slug={b.slug} published={b.published}
                      editHref={`/admin/books/${b.id}/edit`}
                      viewHref={b.published ? `/books/${b.slug}` : undefined}
                      apiPath="/api/books"
                      deleteLabel={`book "${b.title}"`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination total={pagination.total} limit={LIMIT} current={pagination.page} baseUrl="/admin/books" />
    </div>
  )
}
