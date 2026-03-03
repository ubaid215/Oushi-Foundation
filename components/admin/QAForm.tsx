// components/admin/QAForm.tsx
'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { PublishSidebar, FormError } from './FormParts'
import dynamic from 'next/dynamic'

const RichTextEditor = dynamic(
  () => import('./RichTextEditor').then((mod) => mod.RichTextEditor),
  { ssr: false, loading: () => <div className="skeleton rounded-xl" style={{ minHeight: 240 }} /> }
)

interface QAFormData { question: string; answer: string; published: boolean }
const EMPTY: QAFormData = { question: '', answer: '', published: false }

interface Props { initialData?: Partial<QAFormData> & { id?: string }; mode: 'create' | 'edit' }

export function QAForm({ initialData, mode }: Props) {
  const router = useRouter()
  const [data, setData] = useState<QAFormData>({ ...EMPTY, ...initialData })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isPending, startTransition] = useTransition()

  function set<K extends keyof QAFormData>(key: K, value: QAFormData[K]) {
    setData((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => { const e = { ...prev }; delete e[key]; return e })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!data.question.trim()) errs.question = 'Question is required'
    if (!data.answer.trim()) errs.answer = 'Answer is required'
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    startTransition(async () => {
      const url = mode === 'edit' ? `/api/qa/${initialData?.id}` : '/api/qa'
      const method = mode === 'edit' ? 'PATCH' : 'POST'
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      if (!res.ok) { const b = await res.json().catch(() => ({})); setErrors({ _form: b.error ?? 'Error' }); return }
      router.push('/admin/qa')
      router.refresh()
    })
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
      <FormError message={errors._form} />
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-6">
        <div className="space-y-4">
          <div>
            <label className="label">Question *</label>
            <RichTextEditor
              value={data.question}
              onChangeAction={(html) => set('question', html)}
              placeholder="The question…"
              error={!!errors.question}
            />
            {errors.question && <p className="field-error">{errors.question}</p>}
          </div>
          <div>
            <label className="label">Answer * <span style={{ color: 'var(--color-ink-muted)', fontSize: '0.75rem' }}>(supports RTL)</span></label>
            <RichTextEditor value={data.answer} onChangeAction={(html) => set('answer', html)} placeholder="The answer…" error={!!errors.answer} />
            {errors.answer && <p className="field-error">{errors.answer}</p>}
          </div>
        </div>
        <div>
          <PublishSidebar published={data.published} onToggle={(v) => set('published', v)} isPending={isPending} mode={mode} noun="Q&A" onCancel={() => router.push('/admin/qa')} />
        </div>
      </div>
    </form>
  )
}
