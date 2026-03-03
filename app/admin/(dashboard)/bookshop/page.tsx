// app/(admin)/bookshop/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import { listBookShopAdmin } from '@/lib/books'
import { formatDateShort } from '@/lib/utils'
import { Badge, Pagination } from '@/components/ui'
import { AdminSearchBar } from '@/components/admin/AdminSearchBar'
import { RowActions } from '@/components/admin/RowActions'
import type { SearchParams } from '@/types'

export const metadata: Metadata = { title: 'BookShop — Admin' }
export const dynamic = 'force-dynamic'
const LIMIT = 20

interface PageProps { searchParams: Promise<SearchParams & { published?: string }> }

export default async function AdminBookShopPage({ searchParams }: PageProps) {
  const params = await searchParams
  const { items, pagination } = await listBookShopAdmin({ ...params, limit: String(LIMIT) })

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-ink)' }}>BookShop</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--color-ink-muted)' }}>{pagination.total} item{pagination.total !== 1 ? 's' : ''}</p>
        </div>
        <Link href="/admin/bookshop/new" className="btn btn-primary">+ New Item</Link>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-5">
        <AdminSearchBar placeholder="Search items…" className="flex-1 min-w-48 max-w-xs" />
        <div className="flex gap-1">
          {[{ label: 'All', value: '' }, { label: 'Published', value: 'true' }, { label: 'Drafts', value: 'false' }].map(({ label, value }) => (
            <Link key={label} href={`/admin/bookshop${value ? `?published=${value}` : ''}`}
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
                <th className="text-left px-4 py-3 font-medium hidden md:table-cell" style={{ color: 'var(--color-ink-muted)' }}>Price</th>
                <th className="text-left px-4 py-3 font-medium hidden sm:table-cell" style={{ color: 'var(--color-ink-muted)' }}>Status</th>
                <th className="text-left px-4 py-3 font-medium hidden lg:table-cell" style={{ color: 'var(--color-ink-muted)' }}>Stock</th>
                <th className="px-4 py-3 w-28" />
              </tr>
            </thead>
            <tbody>
              {(items as any[]).length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-12 text-center text-sm" style={{ color: 'var(--color-ink-muted)' }}>
                  No items yet. <Link href="/admin/bookshop/new" className="underline" style={{ color: 'var(--color-emerald-600)' }}>Add one</Link>
                </td></tr>
              ) : (items as any[]).map((item, i) => (
                <tr key={item.id} style={{ borderBottom: i < items.length - 1 ? '1px solid var(--color-mist-gray)' : 'none' }}>
                  <td className="px-4 py-3">
                    <Link href={`/admin/bookshop/${item.id}/edit`} className="font-medium hover:underline line-clamp-1" style={{ color: 'var(--color-ink)' }}>{item.title}</Link>
                    {item.author && <p className="text-xs mt-0.5" style={{ color: 'var(--color-ink-muted)' }}>{item.author}</p>}
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell font-medium" style={{ color: 'var(--color-emerald-700)' }}>
                    ${Number(item.price).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <Badge variant={item.published ? 'published' : 'draft'}>{item.published ? 'Published' : 'Draft'}</Badge>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <Badge variant={item.inStock ? 'published' : 'red'}>{item.inStock ? 'In Stock' : 'Out of Stock'}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <RowActions
                      id={item.id} slug={item.slug} published={item.published}
                      editHref={`/admin/bookshop/${item.id}/edit`}
                      viewHref={item.published ? `/bookshop/${item.slug}` : undefined}
                      apiPath="/api/bookshop"
                      deleteLabel={`item "${item.title}"`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination total={pagination.total} limit={LIMIT} current={pagination.page} baseUrl="/admin/bookshop" />
    </div>
  )
}
