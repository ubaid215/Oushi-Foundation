// app/(admin)/qa/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import { listQAAdmin } from '@/lib/qa'
import { formatDateShort, truncate } from '@/lib/utils'
import { Badge, Pagination } from '@/components/ui'
import { AdminSearchBar } from '@/components/admin/AdminSearchBar'
import { RowActions } from '@/components/admin/RowActions'
import type { SearchParams } from '@/types'

export const metadata: Metadata = { title: 'Q&A — Admin' }
export const dynamic = 'force-dynamic'
const LIMIT = 20

interface PageProps { searchParams: Promise<SearchParams & { published?: string }> }

export default async function AdminQAPage({ searchParams }: PageProps) {
  const params = await searchParams
  const { qa, pagination } = await listQAAdmin({ ...params, limit: String(LIMIT) })

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-ink)' }}>Q & A</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--color-ink-muted)' }}>
            {pagination.total} question{pagination.total !== 1 ? 's' : ''}
          </p>
        </div>
        <Link href="/admin/qa/new" className="btn btn-primary">+ New Q&A</Link>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-5">
        <AdminSearchBar placeholder="Search questions…" className="flex-1 min-w-48 max-w-xs" />
        <div className="flex gap-1">
          {[{ label: 'All', value: '' }, { label: 'Published', value: 'true' }, { label: 'Drafts', value: 'false' }].map(({ label, value }) => (
            <Link key={label} href={`/admin/qa${value ? `?published=${value}` : ''}`}
              className={`btn btn-sm ${(params.published === value || (!params.published && !value)) ? 'btn-primary' : 'btn-secondary'}`}
            >{label}</Link>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: '1px solid var(--color-mist-gray)', background: 'var(--color-cool-white)' }}>
              <th className="text-left px-4 py-3 font-medium" style={{ color: 'var(--color-ink-muted)' }}>Question</th>
              <th className="text-left px-4 py-3 font-medium hidden sm:table-cell" style={{ color: 'var(--color-ink-muted)' }}>Status</th>
              <th className="text-left px-4 py-3 font-medium hidden lg:table-cell" style={{ color: 'var(--color-ink-muted)' }}>Date</th>
              <th className="px-4 py-3 w-24" />
            </tr>
          </thead>
          <tbody>
            {(qa as any[]).length === 0 ? (
              <tr><td colSpan={4} className="px-4 py-12 text-center text-sm" style={{ color: 'var(--color-ink-muted)' }}>
                No Q&A items yet. <Link href="/admin/qa/new" className="underline" style={{ color: 'var(--color-emerald-600)' }}>Create one</Link>
              </td></tr>
            ) : (qa as any[]).map((item, i) => (
              <tr key={item.id} style={{ borderBottom: i < qa.length - 1 ? '1px solid var(--color-mist-gray)' : 'none' }}>
                <td className="px-4 py-3">
                  <Link href={`/admin/qa/${item.id}/edit`} className="font-medium hover:underline" style={{ color: 'var(--color-ink)' }}>
                    {truncate(item.question, 80)}
                  </Link>
                </td>
                <td className="px-4 py-3 hidden sm:table-cell">
                  <Badge variant={item.published ? 'published' : 'draft'}>{item.published ? 'Published' : 'Draft'}</Badge>
                </td>
                <td className="px-4 py-3 hidden lg:table-cell text-xs" style={{ color: 'var(--color-ink-muted)' }}>
                  {formatDateShort(item.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <RowActions
                    id={item.id}
                    published={item.published}
                    editHref={`/admin/qa/${item.id}/edit`}
                    apiPath="/api/qa"
                    deleteLabel="this Q&A"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination total={pagination.total} limit={LIMIT} current={pagination.page} baseUrl="/admin/qa" />
    </div>
  )
}
