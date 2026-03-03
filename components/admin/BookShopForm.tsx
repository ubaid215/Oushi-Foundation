// components/admin/BookShopForm.tsx
'use client'

import { useState, useTransition, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { slugify } from '@/lib/utils'
import { PublishSidebar, SeoPanel, SlugField, TabBar, FormError } from './FormParts'
import { FileUpload } from './FileUpload'
import dynamic from 'next/dynamic'

const RichTextEditor = dynamic(
  () => import('./RichTextEditor').then((mod) => mod.RichTextEditor),
  { ssr: false, loading: () => <div className="skeleton rounded-xl" style={{ minHeight: 240 }} /> }
)

interface BSFormData {
  title: string; slug: string; author: string; description: string
  price: string; coverImage: string; inStock: boolean; published: boolean
  seoTitle: string; seoDesc: string
}
const EMPTY: BSFormData = {
  title: '', slug: '', author: '', description: '', price: '', coverImage: '',
  inStock: true, published: false, seoTitle: '', seoDesc: '',
}
interface Props { initialData?: Partial<BSFormData> & { id?: string }; mode: 'create' | 'edit' }

export function BookShopForm({ initialData, mode }: Props) {
  const router = useRouter()
  const [data, setData] = useState<BSFormData>({ ...EMPTY, ...initialData })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isPending, startTransition] = useTransition()
  const [tab, setTab] = useState<'content' | 'seo'>('content')

  const handleTitleChange = useCallback((title: string) => {
    setData((prev) => ({ ...prev, title, ...(mode === 'create' && !prev.slug ? { slug: slugify(title) } : {}) }))
  }, [mode])

  function set<K extends keyof BSFormData>(key: K, value: BSFormData[K]) {
    setData((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => { const e = { ...prev }; delete e[key]; return e })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!data.title.trim()) errs.title = 'Title is required'
    if (!data.slug.trim()) errs.slug = 'Slug is required'
    if (!data.price || isNaN(Number(data.price)) || Number(data.price) <= 0) errs.price = 'Valid price required'
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    startTransition(async () => {
      const url = mode === 'edit' ? `/api/bookshop/${initialData?.id}` : '/api/bookshop'
      const method = mode === 'edit' ? 'PATCH' : 'POST'
      const res = await fetch(url, {
        method, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, price: Number(data.price) })
      })
      if (!res.ok) { const b = await res.json().catch(() => ({})); setErrors({ _form: b.error ?? 'Error' }); return }
      router.push('/admin/bookshop')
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
              <SlugField value={data.slug} prefix="/bookshop/" onChange={(s) => set('slug', s)} error={errors.slug} />
              <div>
                <label className="label">Author <span style={{ color: 'var(--color-ink-muted)' }}>(optional)</span></label>
                <input className="input" value={data.author} onChange={(e) => set('author', e.target.value)} placeholder="Author name" />
              </div>
              <div>
                <label className="label">Description</label>
                <RichTextEditor
                  value={data.description}
                  onChangeAction={(html) => set('description', html)}
                  placeholder="Description…"
                />
              </div>
              <div>
                <label className="label">Price (USD) *</label>
                <input className={`input ${errors.price ? 'input-error' : ''}`} type="number" step="0.01" min="0" value={data.price} onChange={(e) => set('price', e.target.value)} placeholder="0.00" />
                {errors.price && <p className="field-error">{errors.price}</p>}
              </div>
              <div>
                <FileUpload
                  label="Cover Image"
                  accept="image/*"
                  value={data.coverImage}
                  onChange={(url) => set('coverImage', url)}
                />
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={data.inStock} onChange={(e) => set('inStock', e.target.checked)} className="w-4 h-4 rounded accent-emerald-600" />
                <span className="text-sm" style={{ color: 'var(--color-ink)' }}>In Stock</span>
              </label>
            </div>
          )}
          {tab === 'seo' && (
            <SeoPanel seoTitle={data.seoTitle} seoDesc={data.seoDesc} seoKeywords="" titleFallback={data.title} descFallback={data.description} slug={data.slug} basePath="/bookshop"
              onChange={(field, value) => field !== 'seoKeywords' && set(field as 'seoTitle' | 'seoDesc', value)} />
          )}
        </div>
        <div>
          <PublishSidebar published={data.published} onToggle={(v) => set('published', v)} isPending={isPending} mode={mode} noun="Item" onCancel={() => router.push('/admin/bookshop')} />
        </div>
      </div>
    </form>
  )
}
