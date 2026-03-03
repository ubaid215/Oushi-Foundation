// app/(admin)/fatawa/[id]/edit/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getFatwaById } from '@/lib/fatawa'
import { getAllCategoriesFlat } from '@/lib/articles'
import { FatwaForm } from '@/components/admin/FatwaForm'

export const metadata: Metadata = { title: 'Edit Fatwa — Admin' }

interface PageProps { params: Promise<{ id: string }> }

export default async function EditFatwaPage({ params }: PageProps) {
  const { id } = await params
  const [fatwa, categories] = await Promise.all([getFatwaById(id), getAllCategoriesFlat()])
  if (!fatwa) notFound()

  const initialData = {
    id,
    title:       fatwa.title,
    slug:        fatwa.slug,
    question:    fatwa.question,
    answer:      fatwa.answer,
    scholar:     fatwa.scholar      ?? '',
    published:   fatwa.published,
    categoryIds: (fatwa as any).categories.map((c: any) => c.category.id),
    seoTitle:    fatwa.seoTitle     ?? '',
    seoDesc:     fatwa.seoDesc      ?? '',
    seoKeywords: fatwa.seoKeywords  ?? '',
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link href="/admin/fatawa" className="btn btn-ghost btn-icon btn-sm" aria-label="Back">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m15 18-6-6 6-6"/></svg>
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold truncate" style={{ color: 'var(--color-ink)' }}>{fatwa.title}</h1>
          <p className="text-sm mt-0.5 font-mono" style={{ color: 'var(--color-ink-muted)' }}>/fatawa/{fatwa.slug}</p>
        </div>
        {fatwa.published && (
          <a href={`/fatawa/${fatwa.slug}`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm shrink-0">
            View Live ↗
          </a>
        )}
      </div>
      <FatwaForm categories={categories} initialData={initialData} mode="edit" />
    </div>
  )
}
