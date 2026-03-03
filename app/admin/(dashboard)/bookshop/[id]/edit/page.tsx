// app/(admin)/bookshop/[id]/edit/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getBookShopItemById } from '@/lib/books'
import { BookShopForm } from '@/components/admin/BookShopForm'

export const metadata: Metadata = { title: 'Edit BookShop Item — Admin' }

interface PageProps { params: Promise<{ id: string }> }

export default async function EditBookShopPage({ params }: PageProps) {
  const { id } = await params
  const item   = await getBookShopItemById(id)
  if (!item) notFound()

  const initialData = {
    id,
    title:       item.title,
    slug:        item.slug,
    author:      item.author      ?? '',
    description: item.description ?? '',
    price:       String(item.price),
    coverImage:  item.coverImage  ?? '',
    inStock:     item.inStock,
    published:   item.published,
    seoTitle:    item.seoTitle    ?? '',
    seoDesc:     item.seoDesc     ?? '',
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link href="/admin/bookshop" className="btn btn-ghost btn-icon btn-sm" aria-label="Back">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m15 18-6-6 6-6"/></svg>
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold truncate" style={{ color: 'var(--color-ink)' }}>{item.title}</h1>
          <p className="text-sm mt-0.5 font-mono" style={{ color: 'var(--color-ink-muted)' }}>/bookshop/{item.slug}</p>
        </div>
        {item.published && (
          <a href={`/bookshop/${item.slug}`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm shrink-0">View Live ↗</a>
        )}
      </div>
      <BookShopForm initialData={initialData} mode="edit" />
    </div>
  )
}
