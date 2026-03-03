// app/(admin)/dashboard/page.tsx

import type { Metadata } from 'next'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'

export const metadata: Metadata = { title: 'Dashboard' }

export const dynamic = 'force-dynamic'

async function getStats() {
  const [articles, books, fatawa, bookshop, categories, qa] =
    await prisma.$transaction([
      prisma.article.aggregate({ _count: { _all: true }, where: { published: true } }),
      prisma.book.aggregate({ _count: { _all: true }, where: { published: true } }),
      prisma.fatwa.aggregate({ _count: { _all: true }, where: { published: true } }),
      prisma.bookShopItem.aggregate({ _count: { _all: true }, where: { published: true } }),
      prisma.category.count(),
      prisma.qA.count({ where: { published: true } }),
    ])

  const drafts = await prisma.$transaction([
    prisma.article.count({ where: { published: false } }),
    prisma.fatwa.count({ where: { published: false } }),
  ])

  return {
    articles:   articles._count._all,
    books:      books._count._all,
    fatawa:     fatawa._count._all,
    bookshop:   bookshop._count._all,
    categories,
    qa,
    drafts:     drafts.reduce((a, b) => a + b, 0),
  }
}

const STAT_CARDS = (s: Awaited<ReturnType<typeof getStats>>) => [
  { label: 'Published Articles', value: s.articles,   href: '/admin/articles',   color: 'var(--color-emerald-600)' },
  { label: 'Published Fatawa',   value: s.fatawa,     href: '/admin/fatawa',     color: 'var(--color-gold-600)'    },
  { label: 'Books',              value: s.books,      href: '/admin/books',      color: '#6366f1'                  },
  { label: 'BookShop Items',     value: s.bookshop,   href: '/admin/bookshop',   color: '#ec4899'                  },
  { label: 'Categories',         value: s.categories, href: '/admin/categories', color: '#0891b2'                  },
  { label: 'Unpublished Drafts', value: s.drafts,     href: '/admin/articles',   color: '#f59e0b'                  },
]

const QUICK_LINKS = [
  { href: '/admin/articles/new',   label: '+ New Article' },
  { href: '/admin/fatawa/new',     label: '+ New Fatwa'   },
  { href: '/admin/books/new',      label: '+ New Book'    },
  { href: '/admin/categories/new', label: '+ New Category'},
]

export default async function DashboardPage() {
  const stats = await getStats()

  return (
    <div className="max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold" style={{ color: 'var(--color-ink)' }}>Dashboard</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--color-ink-muted)' }}>
          Welcome back. Here's what's happening on Oushi Foundation.
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
        {STAT_CARDS(stats).map(({ label, value, href, color }) => (
          <Link
            key={label}
            href={href}
            className="card card-body hover:shadow-card-hover transition-shadow"
          >
            <p
              className="text-3xl font-bold tabular-nums"
              style={{ color }}
            >
              {value}
            </p>
            <p className="text-sm mt-1" style={{ color: 'var(--color-ink-muted)' }}>
              {label}
            </p>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-base font-semibold mb-3" style={{ color: 'var(--color-ink)' }}>
          Quick Actions
        </h2>
        <div className="flex flex-wrap gap-2">
          {QUICK_LINKS.map(({ href, label }) => (
            <Link key={href} href={href} className="btn btn-secondary">
              {label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
