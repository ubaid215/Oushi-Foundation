// app/(public)/articles/loading.tsx — Shown during RSC streaming

import { ArticleCardSkeleton } from '@/components/content/ArticleCard'

export default function ArticlesLoading() {
  return (
    <div className="page-container py-8">
      {/* Header skeleton */}
      <div className="flex items-center gap-3 mb-6">
        <div className="skeleton h-8 w-28" />
        <div className="skeleton h-4 w-32" />
      </div>
      {/* Search skeleton */}
      <div className="skeleton h-10 w-64 mb-6 rounded-lg" />
      {/* Grid skeleton */}
      <div className="content-grid">
        {Array.from({ length: 6 }).map((_, i) => (
          <ArticleCardSkeleton key={i} />
        ))}
      </div>
    </div>
  )
}
