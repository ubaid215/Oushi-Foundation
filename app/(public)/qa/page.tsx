// app/public-routes/qa/page.tsx
// Public Q&A accordion list

import type { Metadata } from 'next'
import { Suspense } from 'react'
import { listQA } from '@/lib/qa'
import { SearchBar } from '@/components/search/SearchBar'
import { Pagination, EmptyState } from '@/components/ui'
import type { SearchParams } from '@/types'

export const revalidate = 3600

export const metadata: Metadata = {
  title:       'Q&A',
  description: 'Commonly asked Islamic questions with concise, scholar-sourced answers.',
  alternates:  { canonical: '/qa' },
  openGraph:   { type: 'website', title: 'Q&A — Oushi Foundation' },
}

interface PageProps { searchParams: Promise<SearchParams> }

export default async function QAPage({ searchParams }: PageProps) {
  const params = await searchParams
  const { qa, pagination } = await listQA({ ...params, limit: '20' })

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type':    'FAQPage',
    mainEntity: (qa as any[]).slice(0, 10).map((item) => ({
      '@type':           'Question',
      name:              item.question,
      acceptedAnswer:    { '@type': 'Answer', text: item.answer },
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="page-container py-8 lg:py-12 max-w-3xl">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl lg:text-3xl font-bold mb-2" style={{ color: 'var(--color-ink)' }}>
            Q&amp;A
          </h1>
          <p style={{ color: 'var(--color-ink-muted)' }}>
            Concise answers to commonly asked Islamic questions.
          </p>
        </div>

        {/* Search */}
        <Suspense>
          <SearchBar placeholder="Search questions…" className="mb-8 max-w-full" />
        </Suspense>

        {qa.length === 0 ? (
          <EmptyState
            title="No questions found"
            message="Try a different search term."
          />
        ) : (
          <>
            <p className="text-sm mb-5" style={{ color: 'var(--color-ink-muted)' }}>
              {pagination.total} question{pagination.total !== 1 ? 's' : ''}
            </p>

            {/* Q&A list */}
            <ol className="space-y-4">
              {(qa as any[]).map((item, idx) => (
                <li
                  key={item.id}
                  className="card card-body"
                >
                  {/* Question */}
                  <div className="flex gap-3">
                    <span
                      className="font-bold text-lg leading-none pt-0.5 shrink-0"
                      style={{ color: 'var(--color-emerald-600)' }}
                    >
                      Q
                    </span>
                    <p
                      className="font-semibold text-base leading-snug"
                      style={{ color: 'var(--color-ink)' }}
                    >
                      {item.question}
                    </p>
                  </div>

                  {/* Divider */}
                  <div
                    className="my-3 border-t"
                    style={{ borderColor: 'var(--color-mist-gray)' }}
                  />

                  {/* Answer */}
                  <div className="flex gap-3">
                    <span
                      className="font-bold text-lg leading-none pt-0.5 shrink-0"
                      style={{ color: 'var(--color-gold-600)' }}
                    >
                      A
                    </span>
                    <div
                      className="prose-islamic text-sm leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: item.answer }}
                    />
                  </div>
                </li>
              ))}
            </ol>

            <Suspense>
              <Pagination
                total={pagination.total}
                limit={20}
                current={pagination.page}
                baseUrl="/qa"
              />
            </Suspense>
          </>
        )}
      </div>
    </>
  )
}
