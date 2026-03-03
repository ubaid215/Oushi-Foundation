// components/admin/CategoryForm.tsx
'use client'

import { useState, useTransition, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { slugify } from '@/lib/utils'
import { SlugField, FormError } from './FormParts'
import dynamic from 'next/dynamic'

const RichTextEditor = dynamic(
  () => import('./RichTextEditor').then((mod) => mod.RichTextEditor),
  { ssr: false, loading: () => <div className="skeleton rounded-xl" style={{ minHeight: 240 }} /> }
)

interface CategoryFormData {
  name: string
  slug: string
  description: string
  parentId: string
}

const EMPTY: CategoryFormData = { name: '', slug: '', description: '', parentId: '' }

interface FlatCategory {
  id: string
  name: string
  parentId: string | null
}

interface Props {
  initialData?: Partial<CategoryFormData> & { id?: string }
  allCategories: FlatCategory[]   // for parent selector — excludes self on edit
  mode: 'create' | 'edit'
}

export function CategoryForm({ initialData, allCategories, mode }: Props) {
  const router = useRouter()
  const [data, setData] = useState<CategoryFormData>({ ...EMPTY, ...initialData })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isPending, startTransition] = useTransition()

  const handleNameChange = useCallback((name: string) => {
    setData((prev) => ({
      ...prev,
      name,
      ...(mode === 'create' && !prev.slug ? { slug: slugify(name) } : {}),
    }))
  }, [mode])

  function set<K extends keyof CategoryFormData>(key: K, value: CategoryFormData[K]) {
    setData((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => { const e = { ...prev }; delete e[key]; return e })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!data.name.trim()) errs.name = 'Name is required'
    if (!data.slug.trim()) errs.slug = 'Slug is required'
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    startTransition(async () => {
      const url = mode === 'edit' ? `/api/categories/${initialData?.id}` : '/api/categories'
      const method = mode === 'edit' ? 'PATCH' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          slug: data.slug,
          description: data.description || undefined,
          parentId: data.parentId || null,
        }),
      })
      if (!res.ok) {
        const b = await res.json().catch(() => ({}))
        setErrors({ _form: b.error ?? 'Something went wrong.' })
        return
      }
      router.push('/admin/categories')
      router.refresh()
    })
  }

  // Don't allow a category to be its own parent
  const parentOptions = allCategories.filter((c) => c.id !== initialData?.id)

  // Group: roots first, then children indented
  const roots = parentOptions.filter((c) => !c.parentId)
  const children = parentOptions.filter((c) => c.parentId)

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-5">
      <FormError message={errors._form} />

      {/* Name */}
      <div>
        <label className="label">Name *</label>
        <input
          className={`input ${errors.name ? 'input-error' : ''}`}
          value={data.name}
          onChange={(e) => handleNameChange(e.target.value)}
          placeholder="Category name"
        />
        {errors.name && <p className="field-error">{errors.name}</p>}
      </div>

      {/* Slug */}
      <SlugField
        value={data.slug}
        prefix="/categories/"
        onChange={(s) => set('slug', s)}
        error={errors.slug}
      />

      {/* Description */}
      <div>
        <label className="label">
          Description <span style={{ color: 'var(--color-ink-muted)' }}>(optional)</span>
        </label>
        <RichTextEditor
          value={data.description}
          onChangeAction={(html) => set('description', html)}
          placeholder="Brief description of this category…"
        />
      </div>

      {/* Parent category */}
      <div>
        <label className="label">
          Parent Category <span style={{ color: 'var(--color-ink-muted)' }}>(optional)</span>
        </label>
        <select
          className="input"
          value={data.parentId}
          onChange={(e) => set('parentId', e.target.value)}
          style={{ cursor: 'pointer' }}
        >
          <option value="">— No parent (root category) —</option>
          {roots.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
          {children.map((cat) => (
            <option key={cat.id} value={cat.id}>
              &nbsp;&nbsp;↳ {cat.name}
            </option>
          ))}
        </select>
        <p className="text-xs mt-1" style={{ color: 'var(--color-ink-muted)' }}>
          Root categories appear in the main sidebar. Sub-categories are nested beneath their parent.
        </p>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn btn-primary" disabled={isPending}>
          {isPending
            ? (mode === 'create' ? 'Creating…' : 'Saving…')
            : (mode === 'create' ? 'Create Category' : 'Save Changes')}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => router.push('/admin/categories')}
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
