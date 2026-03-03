// app/(admin)/categories/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import { listCategoriesAdmin } from '@/lib/categories'
import { RowActions } from '@/components/admin/RowActions'

export const metadata: Metadata = { title: 'Categories — Admin' }
export const dynamic = 'force-dynamic'

export default async function AdminCategoriesPage() {
  const categories = await listCategoriesAdmin()

  // Split roots and children for grouped display
  const roots    = categories.filter((c) => !c.parentId)
  const childMap = new Map<string, typeof categories>()
  for (const c of categories) {
    if (c.parentId) {
      if (!childMap.has(c.parentId)) childMap.set(c.parentId, [])
      childMap.get(c.parentId)!.push(c)
    }
  }

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-ink)' }}>Categories</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--color-ink-muted)' }}>
            {categories.length} categor{categories.length !== 1 ? 'ies' : 'y'}
          </p>
        </div>
        <Link href="/admin/categories/new" className="btn btn-primary">+ New Category</Link>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-mist-gray)', background: 'var(--color-cool-white)' }}>
                <th className="text-left px-4 py-3 font-medium" style={{ color: 'var(--color-ink-muted)' }}>Name</th>
                <th className="text-left px-4 py-3 font-medium hidden md:table-cell" style={{ color: 'var(--color-ink-muted)' }}>Slug</th>
                <th className="text-left px-4 py-3 font-medium hidden sm:table-cell" style={{ color: 'var(--color-ink-muted)' }}>Content</th>
                <th className="px-4 py-3 w-24" />
              </tr>
            </thead>
            <tbody>
              {roots.length === 0 ? (
                <tr><td colSpan={4} className="px-4 py-12 text-center text-sm" style={{ color: 'var(--color-ink-muted)' }}>
                  No categories yet. <Link href="/admin/categories/new" className="underline" style={{ color: 'var(--color-emerald-600)' }}>Create one</Link>
                </td></tr>
              ) : roots.map((cat, ri) => {
                const children = childMap.get(cat.id) ?? []
                const isLastRoot = ri === roots.length - 1 && children.length === 0
                return [
                  // Root row
                  <tr
                    key={cat.id}
                    style={{ borderBottom: isLastRoot ? 'none' : '1px solid var(--color-mist-gray)' }}
                    className="hover:bg-cool-white transition-colors"
                  >
                    <td className="px-4 py-3 font-semibold" style={{ color: 'var(--color-ink)' }}>
                      {cat.name}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell font-mono text-xs" style={{ color: 'var(--color-ink-muted)' }}>
                      {cat.slug}
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell text-xs" style={{ color: 'var(--color-ink-muted)' }}>
                      {cat._count.articles}a · {cat._count.books}b · {cat._count.fatawa}f
                    </td>
                    <td className="px-4 py-3">
                      <RowActions
                        id={cat.id}
                        editHref={`/admin/categories/${cat.id}/edit`}
                        apiPath="/api/categories"
                        deleteLabel={`category "${cat.name}"`}
                      />
                    </td>
                  </tr>,
                  // Child rows
                  ...children.map((child, ci) => (
                    <tr
                      key={child.id}
                      style={{
                        borderBottom: (ri === roots.length - 1 && ci === children.length - 1) ? 'none' : '1px solid var(--color-mist-gray)',
                        background: 'var(--color-cool-white)',
                      }}
                    >
                      <td className="px-4 py-2.5" style={{ paddingLeft: '2.5rem' }}>
                        <span style={{ color: 'var(--color-ink-muted)', marginRight: '0.5rem' }}>↳</span>
                        <span style={{ color: 'var(--color-ink)' }}>{child.name}</span>
                      </td>
                      <td className="px-4 py-2.5 hidden md:table-cell font-mono text-xs" style={{ color: 'var(--color-ink-muted)' }}>
                        {child.slug}
                      </td>
                      <td className="px-4 py-2.5 hidden sm:table-cell text-xs" style={{ color: 'var(--color-ink-muted)' }}>
                        {child._count.articles}a · {child._count.books}b · {child._count.fatawa}f
                      </td>
                      <td className="px-4 py-2.5">
                        <RowActions
                          id={child.id}
                          editHref={`/admin/categories/${child.id}/edit`}
                          apiPath="/api/categories"
                          deleteLabel={`category "${child.name}"`}
                        />
                      </td>
                    </tr>
                  ))
                ]
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
