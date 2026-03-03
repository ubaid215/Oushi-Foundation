// app/public-routes/categories/[slug]/page.tsx
// Dynamic category landing page — shows articles, books, and fatawa under a category

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getCategoryBySlug } from '@/lib/categories'
import { ArticleCard } from '@/components/content/ArticleCard'
import { BookCard } from '@/components/content/BookCard'
import { FatwaCard } from '@/components/content/FatwaCard'

export const revalidate = 3600

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const category = await getCategoryBySlug(slug)
  if (!category) return {}
  const base = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://oushifoundation.com'
  return {
    title:       category.name,
    description: category.description ?? `Browse all Islamic content in the ${category.name} category.`,
    alternates:  { canonical: `${base}/categories/${slug}` },
    openGraph:   { type: 'website', title: category.name },
  }
}

export default async function CategoryPage({ params }: PageProps) {
  const { slug } = await params
  const category = await getCategoryBySlug(slug)
  if (!category) notFound()

  const base = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://oushifoundation.com'

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type':    'CollectionPage',
    name:       category.name,
    description: category.description ?? '',
    url:        `${base}/categories/${slug}`,
    publisher:  { '@type': 'Organization', name: 'Oushi Foundation' },
  }

  const hasArticles = category.articles.length > 0
  const hasBooks    = category.books.length > 0
  const hasFatawa   = category.fatawa.length > 0
  const totalItems  = category.articles.length + category.books.length + category.fatawa.length

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="page-container py-8 lg:py-12">

        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm mb-8" aria-label="Breadcrumb">
          <Link href="/" className="hover:underline" style={{ color: 'var(--color-ink-muted)' }}>
            Home
          </Link>
          <span style={{ color: 'var(--color-mist-gray)' }}>/</span>
          {category.parent && (
            <>
              <Link
                href={`/categories/${category.parent.slug}`}
                className="hover:underline"
                style={{ color: 'var(--color-ink-muted)' }}
              >
                {category.parent.name}
              </Link>
              <span style={{ color: 'var(--color-mist-gray)' }}>/</span>
            </>
          )}
          <span style={{ color: 'var(--color-ink)' }} aria-current="page">
            {category.name}
          </span>
        </nav>

        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl lg:text-4xl font-bold mb-3" style={{ color: 'var(--color-ink)' }}>
            {category.name}
          </h1>
          {category.description && (
            <p className="text-base max-w-2xl" style={{ color: 'var(--color-ink-muted)' }}>
              {category.description}
            </p>
          )}
          <p className="text-sm mt-2" style={{ color: 'var(--color-ink-muted)' }}>
            {totalItems} item{totalItems !== 1 ? 's' : ''}
          </p>

          {/* Sub-categories */}
          {category.children.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-5">
              {category.children.map((child) => (
                <Link
                  key={child.slug}
                  href={`/categories/${child.slug}`}
                  className="tag"
                >
                  {child.name}
                </Link>
              ))}
            </div>
          )}
        </div>

        {totalItems === 0 && (
          <div className="text-center py-20" style={{ color: 'var(--color-ink-muted)' }}>
            <p className="text-4xl mb-4">📂</p>
            <p className="font-semibold">No content yet in this category.</p>
            <p className="text-sm mt-1">Check back soon or browse other categories.</p>
          </div>
        )}

        {/* Articles section */}
        {hasArticles && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold" style={{ color: 'var(--color-ink)' }}>
                Articles
              </h2>
              <Link
                href={`/articles?category=${slug}`}
                className="text-sm font-medium hover:text-emerald-700 transition-colors"
                style={{ color: 'var(--color-emerald-600)' }}
              >
                View all →
              </Link>
            </div>
            <div className="content-grid">
              {category.articles.map(({ article }, i) => (
                <ArticleCard key={article.id} article={article as any} priority={i < 2} />
              ))}
            </div>
          </section>
        )}

        {/* Books section */}
        {hasBooks && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold" style={{ color: 'var(--color-ink)' }}>
                Books
              </h2>
              <Link
                href={`/books?category=${slug}`}
                className="text-sm font-medium hover:text-emerald-700 transition-colors"
                style={{ color: 'var(--color-emerald-600)' }}
              >
                View all →
              </Link>
            </div>
            <div className="content-grid">
              {category.books.map(({ book }) => (
                <BookCard key={book.id} book={book as any} />
              ))}
            </div>
          </section>
        )}

        {/* Fatawa section */}
        {hasFatawa && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold" style={{ color: 'var(--color-ink)' }}>
                Fatawa
              </h2>
              <Link
                href={`/fatawa?category=${slug}`}
                className="text-sm font-medium hover:text-emerald-700 transition-colors"
                style={{ color: 'var(--color-emerald-600)' }}
              >
                View all →
              </Link>
            </div>
            <div className="space-y-4">
              {category.fatawa.map(({ fatwa }) => (
                <FatwaCard key={fatwa.id} fatwa={fatwa as any} />
              ))}
            </div>
          </section>
        )}

      </div>
    </>
  )
}
