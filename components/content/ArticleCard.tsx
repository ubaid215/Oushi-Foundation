// components/content/ArticleCard.tsx
// Server component — no 'use client' needed

import Link from 'next/link'
import Image from 'next/image'
import { formatDateShort, truncate } from '@/lib/utils'
import { Tag } from '@/components/ui'
import type { ArticleSummary } from '@/types'

interface ArticleCardProps {
  article:  ArticleSummary
  priority?: boolean   // true for above-the-fold cards
}

export function ArticleCard({ article, priority = false }: ArticleCardProps) {
  const { title, slug, excerpt, coverImage, publishedAt, categories } = article

  return (
    <article className="card group h-full flex flex-col">
      {/* Cover image */}
      <Link href={`/articles/${slug}`} className="block overflow-hidden" tabIndex={-1} aria-hidden="true">
        <div
          className="relative w-full overflow-hidden"
          style={{ aspectRatio: '16/9' }}
        >
          {coverImage ? (
            <Image
              src={coverImage}
              alt={title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              priority={priority}
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center text-3xl"
              style={{ background: 'var(--color-emerald-50)' }}
            >
              📄
            </div>
          )}
        </div>
      </Link>

      {/* Body */}
      <div className="card-body flex flex-col flex-1 gap-3">

        {/* Categories */}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {categories.slice(0, 2).map(({ category }) => (
              <Tag
                key={category.slug}
                label={category.name}
                href={`/articles?category=${category.slug}`}
              />
            ))}
          </div>
        )}

        {/* Title */}
        <h2 className="font-semibold text-base leading-snug">
          <Link
            href={`/articles/${slug}`}
            className="transition-colors hover:text-emerald-700"
            style={{ color: 'var(--color-ink)' }}
          >
            {title}
          </Link>
        </h2>

        {/* Excerpt */}
        {excerpt && (
          <p className="text-sm leading-relaxed flex-1" style={{ color: 'var(--color-ink-muted)' }}>
            {truncate(excerpt, 130)}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-1 mt-auto">
          <time
            dateTime={publishedAt?.toString()}
            className="text-xs"
            style={{ color: 'var(--color-ink-muted)' }}
          >
            {formatDateShort(publishedAt)}
          </time>

          <Link
            href={`/articles/${slug}`}
            className="text-xs font-medium transition-colors hover:text-emerald-700"
            style={{ color: 'var(--color-emerald-600)' }}
            aria-label={`Read ${title}`}
          >
            Read →
          </Link>
        </div>

      </div>
    </article>
  )
}

/* ── Skeleton variant ── */

export function ArticleCardSkeleton() {
  return (
    <div className="card">
      <div className="skeleton w-full" style={{ aspectRatio: '16/9' }} />
      <div className="card-body space-y-3">
        <div className="flex gap-1.5">
          <div className="skeleton h-5 w-16 rounded-full" />
          <div className="skeleton h-5 w-20 rounded-full" />
        </div>
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-4/5" />
        <div className="skeleton h-3 w-full" />
        <div className="skeleton h-3 w-2/3" />
        <div className="flex justify-between pt-1">
          <div className="skeleton h-3 w-24" />
          <div className="skeleton h-3 w-12" />
        </div>
      </div>
    </div>
  )
}
