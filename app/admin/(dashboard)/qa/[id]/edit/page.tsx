// app/(admin)/qa/[id]/edit/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getQAById } from '@/lib/qa'
import { QAForm } from '@/components/admin/QAForm'
import { truncate } from '@/lib/utils'

export const metadata: Metadata = { title: 'Edit Q&A — Admin' }

interface PageProps { params: Promise<{ id: string }> }

export default async function EditQAPage({ params }: PageProps) {
  const { id } = await params
  const item   = await getQAById(id)
  if (!item) notFound()

  const initialData = {
    id,
    question:  item.question,
    answer:    item.answer,
    published: item.published,
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link href="/admin/qa" className="btn btn-ghost btn-icon btn-sm" aria-label="Back">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m15 18-6-6 6-6"/></svg>
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold" style={{ color: 'var(--color-ink)' }}>
            {truncate(item.question, 60)}
          </h1>
        </div>
      </div>
      <QAForm initialData={initialData} mode="edit" />
    </div>
  )
}
