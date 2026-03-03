// components/admin/FatwaForm.tsx
'use client'

import { useState, useTransition, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { slugify } from '@/lib/utils'
import {
  PublishSidebar, CategorySelector, SeoPanel, SlugField,
  TabBar, FormError, type Category,
} from './FormParts'
import dynamic from 'next/dynamic'

const RichTextEditor = dynamic(
  () => import('./RichTextEditor').then((mod) => mod.RichTextEditor),
  { ssr: false, loading: () => <div className="skeleton rounded-xl" style={{ minHeight: 280 }} /> }
)

interface FatwaFormData {
  title: string; slug: string; question: string; answer: string
  scholar: string; published: boolean; categoryIds: string[]
  seoTitle: string; seoDesc: string; seoKeywords: string
}

const EMPTY: FatwaFormData = {
  title: '', slug: '', question: '', answer: '', scholar: '',
  published: false, categoryIds: [], seoTitle: '', seoDesc: '', seoKeywords: '',
}

interface Props {
  initialData?: Partial<FatwaFormData> & { id?: string }
  categories: Category[]
  mode: 'create' | 'edit'
}

export function FatwaForm({ initialData, categories, mode }: Props) {
  const router = useRouter()
  const [data, setData] = useState<FatwaFormData>({ ...EMPTY, ...initialData })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isPending, startTransition] = useTransition()
  const [tab, setTab] = useState<'content' | 'seo'>('content')

  const handleTitleChange = useCallback((title: string) => {
    setData((prev) => ({ ...prev, title, ...(mode === 'create' && !prev.slug ? { slug: slugify(title) } : {}) }))
  }, [mode])

  function set<K extends keyof FatwaFormData>(key: K, value: FatwaFormData[K]) {
    setData((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => { const e = { ...prev }; delete e[key]; return e })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!data.title.trim()) errs.title = 'Title is required'
    if (!data.slug.trim()) errs.slug = 'Slug is required'
    if (!data.question.trim()) errs.question = 'Question is required'
    if (!data.answer.trim()) errs.answer = 'Answer is required'
    if (data.categoryIds.length === 0) errs.categoryIds = 'Select at least one category'
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    startTransition(async () => {
      const url = mode === 'edit' ? `/api/fatawa/${initialData?.id}` : '/api/fatawa'
      const method = mode === 'edit' ? 'PATCH' : 'POST'
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        setErrors({ _form: body.error ?? 'Something went wrong.' })
        return
      }
      router.push('/admin/fatawa')
      router.refresh()
    })
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
      <FormError message={errors._form} />
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6">

        {/* Left */}
        <div className="space-y-5">
          <TabBar
            tabs={[{ value: 'content', label: 'Content' }, { value: 'seo', label: 'SEO' }]}
            active={tab} onChange={setTab}
          />

          {tab === 'content' && (
            <div className="space-y-4">
              {/* Title */}
              <div>
                <label className="label">Title *</label>
                <input className={`input ${errors.title ? 'input-error' : ''}`} value={data.title}
                  onChange={(e) => handleTitleChange(e.target.value)} placeholder="Fatwa title" />
                {errors.title && <p className="field-error">{errors.title}</p>}
              </div>

              <SlugField value={data.slug} prefix="/fatawa/" onChange={(s) => set('slug', s)} error={errors.slug} />

              {/* Scholar */}
              <div>
                <label className="label">Scholar <span style={{ color: 'var(--color-ink-muted)' }}>(optional)</span></label>
                <input className="input" value={data.scholar} onChange={(e) => set('scholar', e.target.value)} placeholder="Sheikh / Mufti name" />
              </div>

              {/* Question */}
              <div>
                <label className="label">Question *</label>
                <RichTextEditor
                  value={data.question}
                  onChangeAction={(html: string) => set('question', html)}
                  placeholder="The full question as submitted…"
                  error={!!errors.question}
                />
                {errors.question && <p className="field-error">{errors.question}</p>}
              </div>

              {/* Answer — rich text */}
              <div>
                <label className="label">Answer * <span style={{ color: 'var(--color-ink-muted)', fontSize: '0.75rem' }}>(supports Arabic & Urdu — use RTL button)</span></label>
                <RichTextEditor
                  value={data.answer}
                  onChangeAction={(html: string) => set('answer', html)}
                  placeholder="Write the scholarly answer here…"
                  error={!!errors.answer}
                />
                {errors.answer && <p className="field-error">{errors.answer}</p>}
              </div>
            </div>
          )}

          {tab === 'seo' && (
            <SeoPanel
              seoTitle={data.seoTitle} seoDesc={data.seoDesc} seoKeywords={data.seoKeywords}
              titleFallback={data.title} descFallback={data.question.slice(0, 160)}
              slug={data.slug} basePath="/fatawa"
              onChange={(field, value) => set(field, value)}
            />
          )}
        </div>

        {/* Right */}
        <div className="space-y-4">
          <PublishSidebar
            published={data.published} onToggle={(v) => set('published', v)}
            isPending={isPending} mode={mode} noun="Fatwa" onCancel={() => router.push('/admin/fatawa')}
          />
          <CategorySelector
            categories={categories} selected={data.categoryIds}
            onToggle={(id) => setData((prev) => ({
              ...prev, categoryIds: prev.categoryIds.includes(id)
                ? prev.categoryIds.filter((c) => c !== id) : [...prev.categoryIds, id]
            }))}
            error={errors.categoryIds}
          />
        </div>
      </div>
    </form>
  )
}