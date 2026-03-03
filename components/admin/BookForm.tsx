// components/admin/BookForm.tsx
'use client'

import { useState, useTransition, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { slugify } from '@/lib/utils'
import { PublishSidebar, CategorySelector, SeoPanel, SlugField, TabBar, FormError, type Category } from './FormParts'
import { FileUpload } from './FileUpload'
import dynamic from 'next/dynamic'

const RichTextEditor = dynamic(
  () => import('./RichTextEditor').then((mod) => mod.RichTextEditor),
  { ssr: false, loading: () => <div className="skeleton rounded-xl" style={{ minHeight: 240 }} /> }
)

interface BookFormData {
  title: string; slug: string; author: string; description: string
  pdfUrl: string; coverImage: string; published: boolean; categoryIds: string[]
  seoTitle: string; seoDesc: string; seoKeywords: string
}
const EMPTY: BookFormData = {
  title: '', slug: '', author: '', description: '', pdfUrl: '', coverImage: '',
  published: false, categoryIds: [], seoTitle: '', seoDesc: '', seoKeywords: '',
}
interface Props {
  initialData?: Partial<BookFormData> & { id?: string }
  categories: Category[]
  mode: 'create' | 'edit'
}

export function BookForm({ initialData, categories, mode }: Props) {
  const router = useRouter()
  const [data, setData] = useState<BookFormData>({ ...EMPTY, ...initialData })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isPending, startTransition] = useTransition()
  const [tab, setTab] = useState<'content' | 'seo'>('content')

  const handleTitleChange = useCallback((title: string) => {
    setData((prev) => ({ ...prev, title, ...(mode === 'create' && !prev.slug ? { slug: slugify(title) } : {}) }))
  }, [mode])

  function set<K extends keyof BookFormData>(key: K, value: BookFormData[K]) {
    setData((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => { const e = { ...prev }; delete e[key]; return e })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!data.title.trim()) errs.title = 'Title is required'
    if (!data.slug.trim()) errs.slug = 'Slug is required'
    if (!data.pdfUrl.trim()) errs.pdfUrl = 'PDF URL is required'
    if (data.categoryIds.length === 0) errs.categoryIds = 'Select at least one category'
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    startTransition(async () => {
      const url = mode === 'edit' ? `/api/books/${initialData?.id}` : '/api/books'
      const method = mode === 'edit' ? 'PATCH' : 'POST'
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      if (!res.ok) { const b = await res.json().catch(() => ({})); setErrors({ _form: b.error ?? 'Error' }); return }
      router.push('/admin/books')
      router.refresh()
    })
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
      <FormError message={errors._form} />
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">
        <div className="space-y-5">
          <TabBar tabs={[{ value: 'content', label: 'Content' }, { value: 'seo', label: 'SEO' }]} active={tab} onChange={setTab} />
          {tab === 'content' && (
            <div className="space-y-4">
              <div>
                <label className="label">Title *</label>
                <input className={`input ${errors.title ? 'input-error' : ''}`} value={data.title} onChange={(e) => handleTitleChange(e.target.value)} placeholder="Book title" />
                {errors.title && <p className="field-error">{errors.title}</p>}
              </div>
              <SlugField value={data.slug} prefix="/books/" onChange={(s) => set('slug', s)} error={errors.slug} />
              <div>
                <label className="label">Author <span style={{ color: 'var(--color-ink-muted)' }}>(optional)</span></label>
                <input className="input" value={data.author} onChange={(e) => set('author', e.target.value)} placeholder="Author name" />
              </div>
              <div>
                <label className="label">Description <span style={{ color: 'var(--color-ink-muted)' }}>(optional)</span></label>
                <RichTextEditor
                  value={data.description}
                  onChangeAction={(html) => set('description', html)}
                  placeholder="Brief description of the book…"
                />
              </div>
              <div>
                <FileUpload
                  label="PDF URL *"
                  accept="application/pdf"
                  value={data.pdfUrl}
                  onChange={(url) => set('pdfUrl', url)}
                />
                {errors.pdfUrl && <p className="field-error">{errors.pdfUrl}</p>}
                <p className="text-xs mt-1" style={{ color: 'var(--color-ink-muted)' }}>Upload the PDF document here.</p>
              </div>
              <div>
                <FileUpload
                  label="Cover Image (optional)"
                  accept="image/*"
                  value={data.coverImage}
                  onChange={(url) => set('coverImage', url)}
                />
              </div>
            </div>
          )}
          {tab === 'seo' && (
            <SeoPanel seoTitle={data.seoTitle} seoDesc={data.seoDesc} seoKeywords={data.seoKeywords}
              titleFallback={data.title} descFallback={data.description} slug={data.slug} basePath="/books"
              onChange={(field, value) => set(field, value)} />
          )}
        </div>
        <div className="space-y-4">
          <PublishSidebar published={data.published} onToggle={(v) => set('published', v)} isPending={isPending} mode={mode} noun="Book" onCancel={() => router.push('/admin/books')} />
          <CategorySelector categories={categories} selected={data.categoryIds}
            onToggle={(id) => setData((prev) => ({ ...prev, categoryIds: prev.categoryIds.includes(id) ? prev.categoryIds.filter((c) => c !== id) : [...prev.categoryIds, id] }))}
            error={errors.categoryIds} />
        </div>
      </div>
    </form>
  )
}
