// app/(admin)/categories/[id]/edit/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getCategoryById } from '@/lib/categories'
import { getAllCategoriesFlat } from '@/lib/articles'
import { CategoryForm } from '@/components/admin/CategoryForm'

export const metadata: Metadata = { title: 'Edit Category — Admin' }

interface PageProps { params: Promise<{ id: string }> }

export default async function EditCategoryPage({ params }: PageProps) {
  const { id } = await params
  const [category, allCategories] = await Promise.all([getCategoryById(id), getAllCategoriesFlat()])
  if (!category) notFound()

  const initialData = {
    id,
    name:        category.name,
    slug:        category.slug,
    description: category.description ?? '',
    parentId:    category.parentId    ?? '',
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link href="/admin/categories" className="btn btn-ghost btn-icon btn-sm" aria-label="Back">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m15 18-6-6 6-6"/></svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-ink)' }}>{category.name}</h1>
          <p className="text-sm mt-0.5 font-mono" style={{ color: 'var(--color-ink-muted)' }}>/{category.slug}</p>
        </div>
      </div>
      <CategoryForm allCategories={allCategories} initialData={initialData} mode="edit" />
    </div>
  )
}
