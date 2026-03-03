// app/(admin)/categories/new/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import { getAllCategoriesFlat } from '@/lib/articles'
import { CategoryForm } from '@/components/admin/CategoryForm'

export const metadata: Metadata = { title: 'New Category — Admin' }

export default async function NewCategoryPage() {
  const categories = await getAllCategoriesFlat()
  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link href="/admin/categories" className="btn btn-ghost btn-icon btn-sm" aria-label="Back">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m15 18-6-6 6-6"/></svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-ink)' }}>New Category</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--color-ink-muted)' }}>Create a root or sub-category</p>
        </div>
      </div>
      <CategoryForm allCategories={categories} mode="create" />
    </div>
  )
}
