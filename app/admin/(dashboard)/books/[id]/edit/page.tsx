// app/(admin)/books/[id]/edit/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getBookById } from '@/lib/books'
import { getAllCategoriesFlat } from '@/lib/articles'
import { BookForm } from '@/components/admin/BookForm'

export const metadata: Metadata = { title: 'Edit Book — Admin' }

interface PageProps { params: Promise<{ id: string }> }

export default async function EditBookPage({ params }: PageProps) {
  const { id } = await params
  const [book, categories] = await Promise.all([getBookById(id), getAllCategoriesFlat()])
  if (!book) notFound()

  const initialData = {
    id,
    title:       book.title,
    slug:        book.slug,
    author:      book.author      ?? '',
    description: book.description ?? '',
    pdfUrl:      book.pdfUrl,
    coverImage:  book.coverImage  ?? '',
    published:   book.published,
    categoryIds: (book as any).categories.map((c: any) => c.category.id),
    seoTitle:    book.seoTitle    ?? '',
    seoDesc:     book.seoDesc     ?? '',
    seoKeywords: book.seoKeywords ?? '',
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link href="/admin/books" className="btn btn-ghost btn-icon btn-sm" aria-label="Back">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m15 18-6-6 6-6"/></svg>
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold truncate" style={{ color: 'var(--color-ink)' }}>{book.title}</h1>
          <p className="text-sm mt-0.5 font-mono" style={{ color: 'var(--color-ink-muted)' }}>/books/{book.slug}</p>
        </div>
        {book.published && (
          <a href={`/books/${book.slug}`} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm shrink-0">View Live ↗</a>
        )}
      </div>
      <BookForm categories={categories} initialData={initialData} mode="edit" />
    </div>
  )
}
