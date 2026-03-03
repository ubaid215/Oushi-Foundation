// components/admin/ArticleForm.tsx
'use client'

import { useState, useTransition, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { slugify } from '@/lib/utils'
import dynamic from 'next/dynamic'
import { FileUpload } from './FileUpload'

// Dynamically imported — keeps the 300kb+ TipTap bundle out of every page
const RichTextEditor = dynamic(
  () => import('./RichTextEditor').then((mod) => mod.RichTextEditor),
  { ssr: false, loading: () => <div className="skeleton rounded-xl" style={{ minHeight: 320 }} /> }
)

interface Category {
  id: string
  name: string
  slug: string
  parentId: string | null
}

interface ArticleFormData {
  title: string
  slug: string
  excerpt: string
  content: string
  coverImage: string
  published: boolean
  categoryIds: string[]
  seoTitle: string
  seoDesc: string
  seoKeywords: string
}

interface ArticleFormProps {
  initialData?: Partial<ArticleFormData> & { id?: string }
  categories: Category[]
  mode: 'create' | 'edit'
}

const EMPTY: ArticleFormData = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  coverImage: '',
  published: false,
  categoryIds: [],
  seoTitle: '',
  seoDesc: '',
  seoKeywords: '',
}

export function ArticleForm({ initialData, categories, mode }: ArticleFormProps) {
  const router = useRouter()
  const [data, setData] = useState<ArticleFormData>({ ...EMPTY, ...initialData })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isPending, startTransition] = useTransition()
  const [activeTab, setActiveTab] = useState<'content' | 'seo'>('content')

  // Auto-generate slug from title (only on create)
  const handleTitleChange = useCallback((title: string) => {
    setData((prev) => ({
      ...prev,
      title,
      ...(mode === 'create' && !prev.slug ? { slug: slugify(title) } : {}),
    }))
  }, [mode])

  function set<K extends keyof ArticleFormData>(key: K, value: ArticleFormData[K]) {
    setData((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => { const e = { ...prev }; delete e[key]; return e })
  }

  function toggleCategory(id: string) {
    setData((prev) => ({
      ...prev,
      categoryIds: prev.categoryIds.includes(id)
        ? prev.categoryIds.filter((c) => c !== id)
        : [...prev.categoryIds, id],
    }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErrors({})

    const errs: Record<string, string> = {}
    if (!data.title.trim()) errs.title = 'Title is required'
    if (!data.slug.trim()) errs.slug = 'Slug is required'
    if (!data.content.trim()) errs.content = 'Content is required'
    if (data.categoryIds.length === 0) errs.categoryIds = 'Select at least one category'
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    startTransition(async () => {
      const url = mode === 'edit' ? `/api/articles/${initialData?.id}` : '/api/articles'
      const method = mode === 'edit' ? 'PATCH' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        setErrors({ _form: body.error ?? 'Something went wrong. Please try again.' })
        return
      }

      router.push('/admin/articles')
      router.refresh()
    })
  }

  // Group categories: roots + children
  const rootCats = categories.filter((c) => !c.parentId)
  const childMap = new Map<string, Category[]>()
  for (const c of categories) {
    if (c.parentId) {
      if (!childMap.has(c.parentId)) childMap.set(c.parentId, [])
      childMap.get(c.parentId)!.push(c)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">

      {/* Form-level error */}
      {errors._form && (
        <div className="px-4 py-3 rounded-lg text-sm" style={{ background: '#fee2e2', color: '#b91c1c' }}>
          {errors._form}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">

        {/* ── Left: main content ── */}
        <div className="space-y-5">

          {/* Tab bar */}
          <div
            className="flex gap-1 p-1 rounded-lg w-fit"
            style={{ background: 'var(--color-mist-light)' }}
          >
            {(['content', 'seo'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors capitalize ${activeTab === tab ? 'bg-white shadow-sm' : ''
                  }`}
                style={{ color: activeTab === tab ? 'var(--color-ink)' : 'var(--color-ink-muted)' }}
              >
                {tab === 'seo' ? 'SEO' : tab}
              </button>
            ))}
          </div>

          {/*
            ── IMPORTANT: both tabs are always mounted.
               We toggle visibility via display:none so the TipTap editor
               instance is never destroyed on tab switch — preventing the
               "content disappears when switching tabs" bug.
          ── */}

          {/* Content tab */}
          <div style={{ display: activeTab === 'content' ? 'block' : 'none' }}>
            <div className="space-y-4">

              {/* Title */}
              <div>
                <label className="label">Title *</label>
                <input
                  className={`input ${errors.title ? 'input-error' : ''}`}
                  value={data.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Enter article title"
                />
                {errors.title && <p className="field-error">{errors.title}</p>}
              </div>

              {/* Slug */}
              <div>
                <label className="label">Slug *</label>
                <div className="flex items-center gap-0">
                  <span
                    className="inline-flex items-center px-3 py-2.5 text-sm rounded-l-lg border border-r-0"
                    style={{
                      background: 'var(--color-mist-light)',
                      borderColor: 'var(--color-mist-gray)',
                      color: 'var(--color-ink-muted)',
                    }}
                  >
                    /articles/
                  </span>
                  <input
                    className={`input rounded-l-none ${errors.slug ? 'input-error' : ''}`}
                    value={data.slug}
                    onChange={(e) => set('slug', e.target.value.toLowerCase().replace(/\s/g, '-'))}
                    placeholder="article-slug"
                  />
                </div>
                {errors.slug && <p className="field-error">{errors.slug}</p>}
              </div>

              {/* Excerpt */}
              <div>
                <label className="label">
                  Excerpt{' '}
                  <span style={{ color: 'var(--color-ink-muted)' }}>(optional)</span>
                </label>
                <textarea
                  className="input textarea"
                  value={data.excerpt}
                  onChange={(e) => set('excerpt', e.target.value)}
                  placeholder="Brief summary shown on listing pages…"
                  rows={3}
                  maxLength={300}
                />
                <p className="text-xs mt-1 text-right" style={{ color: 'var(--color-ink-muted)' }}>
                  {data.excerpt.length}/300
                </p>
              </div>

              {/* Content — RichTextEditor stays mounted even when tab is hidden */}
              <div>
                <label className="label">
                  Content *{' '}
                  <span style={{ color: 'var(--color-ink-muted)', fontSize: '0.75rem' }}>
                    (supports Arabic & Urdu — use RTL button in toolbar)
                  </span>
                </label>
                <RichTextEditor
                  value={data.content}
                  onChangeAction={(html) => set('content', html)}
                  placeholder="Write your article content here…"
                  error={!!errors.content}
                />
                {errors.content && <p className="field-error">{errors.content}</p>}
              </div>

              {/* Cover image */}
              <div>
                <FileUpload
                  label="Cover Image (optional)"
                  accept="image/*"
                  value={data.coverImage}
                  onChange={(url) => set('coverImage', url)}
                />
              </div>

            </div>
          </div>

          {/* SEO tab */}
          <div style={{ display: activeTab === 'seo' ? 'block' : 'none' }}>
            <div className="space-y-4">

              <div
                className="p-4 rounded-lg text-sm"
                style={{
                  background: 'var(--color-emerald-50)',
                  color: 'var(--color-emerald-700)',
                  border: '1px solid var(--color-emerald-100)',
                }}
              >
                Leave blank to auto-generate from title and excerpt.
              </div>

              <div>
                <label className="label">
                  SEO Title{' '}
                  <span style={{ color: 'var(--color-ink-muted)' }}>(max 70 chars)</span>
                </label>
                <input
                  className="input"
                  value={data.seoTitle}
                  onChange={(e) => set('seoTitle', e.target.value)}
                  placeholder={data.title || 'SEO title…'}
                  maxLength={70}
                />
                <p
                  className="text-xs mt-1 text-right"
                  style={{ color: data.seoTitle.length > 60 ? '#f59e0b' : 'var(--color-ink-muted)' }}
                >
                  {data.seoTitle.length}/70
                </p>
              </div>

              <div>
                <label className="label">
                  Meta Description{' '}
                  <span style={{ color: 'var(--color-ink-muted)' }}>(max 160 chars)</span>
                </label>
                <textarea
                  className="input textarea"
                  value={data.seoDesc}
                  onChange={(e) => set('seoDesc', e.target.value)}
                  placeholder={data.excerpt || 'Meta description…'}
                  rows={3}
                  maxLength={160}
                />
                <p
                  className="text-xs mt-1 text-right"
                  style={{ color: data.seoDesc.length > 140 ? '#f59e0b' : 'var(--color-ink-muted)' }}
                >
                  {data.seoDesc.length}/160
                </p>
              </div>

              <div>
                <label className="label">
                  Keywords{' '}
                  <span style={{ color: 'var(--color-ink-muted)' }}>(comma separated)</span>
                </label>
                <input
                  className="input"
                  value={data.seoKeywords}
                  onChange={(e) => set('seoKeywords', e.target.value)}
                  placeholder="Islam, fiqh, article, Quran…"
                />
              </div>

              {/* SERP preview */}
              {(data.title || data.seoTitle) && (
                <div
                  className="p-4 rounded-lg border"
                  style={{ borderColor: 'var(--color-mist-gray)', background: 'white' }}
                >
                  <p className="text-xs font-medium mb-2" style={{ color: 'var(--color-ink-muted)' }}>
                    SERP Preview
                  </p>
                  <p className="text-base font-medium" style={{ color: '#1a0dab' }}>
                    {data.seoTitle || data.title} | Oushi Foundation
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: '#006621' }}>
                    oushifoundation.com/articles/{data.slug || 'article-slug'}
                  </p>
                  <p className="text-sm mt-1" style={{ color: '#545454' }}>
                    {data.seoDesc || data.excerpt || 'No description.'}
                  </p>
                </div>
              )}

            </div>
          </div>

        </div>

        {/* ── Right: sidebar ── */}
        <div className="space-y-4">

          {/* Publish card */}
          <div className="card card-body space-y-3">
            <h3 className="font-semibold text-sm" style={{ color: 'var(--color-ink)' }}>Publish</h3>

            <label className="flex items-center gap-3 cursor-pointer">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={data.published}
                  onChange={(e) => set('published', e.target.checked)}
                  className="sr-only"
                />
                <div
                  className="w-10 h-6 rounded-full transition-colors"
                  style={{ background: data.published ? 'var(--color-emerald-600)' : 'var(--color-mist-gray)' }}
                >
                  <div
                    className="absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform"
                    style={{ transform: data.published ? 'translateX(1.25rem)' : 'translateX(0.25rem)' }}
                  />
                </div>
              </div>
              <span className="text-sm" style={{ color: 'var(--color-ink)' }}>
                {data.published ? 'Published' : 'Draft'}
              </span>
            </label>

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="submit"
                className="btn btn-primary w-full"
                disabled={isPending}
              >
                {isPending
                  ? (mode === 'create' ? 'Creating…' : 'Saving…')
                  : (mode === 'create' ? 'Create Article' : 'Save Changes')}
              </button>
              <button
                type="button"
                className="btn btn-secondary w-full"
                onClick={() => router.push('/admin/articles')}
              >
                Cancel
              </button>
            </div>
          </div>

          {/* Categories card */}
          <div className="card card-body">
            <h3 className="font-semibold text-sm mb-3" style={{ color: 'var(--color-ink)' }}>
              Categories *
            </h3>
            {errors.categoryIds && (
              <p className="field-error mb-2">{errors.categoryIds}</p>
            )}
            <div className="space-y-1 max-h-72 overflow-y-auto">
              {rootCats.map((root) => (
                <div key={root.id}>
                  <label className="flex items-center gap-2.5 cursor-pointer py-1.5 hover:bg-cool-white rounded-md px-1 transition-colors">
                    <input
                      type="checkbox"
                      checked={data.categoryIds.includes(root.id)}
                      onChange={() => toggleCategory(root.id)}
                      className="w-4 h-4 rounded accent-emerald-600"
                    />
                    <span className="text-sm font-medium" style={{ color: 'var(--color-ink)' }}>
                      {root.name}
                    </span>
                  </label>

                  {childMap.get(root.id)?.map((child) => (
                    <label
                      key={child.id}
                      className="flex items-center gap-2.5 cursor-pointer py-1.5 hover:bg-cool-white rounded-md pl-6 pr-1 transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={data.categoryIds.includes(child.id)}
                        onChange={() => toggleCategory(child.id)}
                        className="w-4 h-4 rounded accent-emerald-600"
                      />
                      <span className="text-sm" style={{ color: 'var(--color-ink-muted)' }}>
                        {child.name}
                      </span>
                    </label>
                  ))}
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </form>
  )
}