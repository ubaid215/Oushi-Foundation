// components/content/FatwaCard.tsx
// Reusable server component for displaying a fatwa in a list

import Link from 'next/link'
import { formatDateShort } from '@/lib/utils'
import { Tag } from '@/components/ui'

interface FatwaSummary {
  id:          string
  title:       string
  slug:        string
  question:    string
  answer:      string
  scholar:     string | null
  publishedAt: Date | null
  categories:  Array<{ category: { name: string; slug: string } }>
}

interface FatwaCardProps {
  fatwa: FatwaSummary
}

interface TextSegment {
  text:       string
  isRTL:      boolean
  fontFamily: string
}

/* ─── Helpers ───────────────────────────────────────────────────────────── */

function decodeEntities(s: string): string {
  return s
    .replace(/&nbsp;/g,  ' ')
    .replace(/&amp;/g,   '&')
    .replace(/&lt;/g,    '<')
    .replace(/&gt;/g,    '>')
    .replace(/&quot;/g,  '"')
    .replace(/&#39;/g,   "'")
}

function innerText(html: string): string {
  return decodeEntities(html.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
}

function readAttr(tag: string, attr: string): string {
  const m = tag.match(new RegExp(attr + '=["\']([^"\']*)["\']'))
  return m ? m[1] : ''
}

/**
 * Unicode ranges for Arabic / Urdu script.
 * Covers Arabic, Arabic Supplement, Arabic Extended-A, and Presentation Forms.
 */
function hasRTLChars(text: string): boolean {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text)
}

/**
 * Parse RTE HTML into segments — each block-level element becomes one segment
 * carrying its own direction and font-family extracted from the tag attributes.
 * This preserves Urdu/Arabic font info that stripHtml would discard.
 */
function parsePreview(html: string, maxLen = 200): TextSegment[] {
  const blockRe = /<(p|h[1-3]|li|blockquote)(\s[^>]*)?>[\s\S]*?<\/\1>/gi
  const segments: TextSegment[] = []
  let used = 0
  let m: RegExpExecArray | null

  while ((m = blockRe.exec(html)) !== null && used < maxLen) {
    const block      = m[0]
    const openTagArr = block.match(/^<[^>]+>/)
    if (!openTagArr) continue
    const tag = openTagArr[0]

    const isRTL  = readAttr(tag, 'dir') === 'rtl'
    const style  = readAttr(tag, 'style')
    const fontM  = style.match(/font-family\s*:\s*([^;]+)/)
    const font   = fontM
      ? fontM[1].trim()
      : isRTL ? 'Jameel Noori Nastaleeq, Amiri, serif' : 'inherit'

    const text = innerText(block)
    if (!text) continue

    const left    = maxLen - used
    const clipped = text.length > left ? text.slice(0, left).trimEnd() + '\u2026' : text

    segments.push({ text: clipped, isRTL, fontFamily: font })
    used += clipped.length
  }

  // Fallback: plain-text question stored without block tags
  if (segments.length === 0) {
    const plain  = innerText(html)
    const text   = plain.length > maxLen ? plain.slice(0, maxLen).trimEnd() + '\u2026' : plain
    const isRTL  = hasRTLChars(text)
    segments.push({ text, isRTL, fontFamily: isRTL ? 'Jameel Noori Nastaleeq, Amiri, serif' : 'inherit' })
  }

  return segments
}

/* ─── Component ─────────────────────────────────────────────────────────── */

export function FatwaCard({ fatwa }: FatwaCardProps) {
  const segments   = parsePreview(fatwa.question, 200)
  const titleIsRTL = hasRTLChars(fatwa.title)

  return (
    <article
      className="card card-body group hover:border-emerald-200 transition-colors"
      style={{ borderColor: 'var(--color-mist-gray)' }}
    >
      {/* Categories */}
      {fatwa.categories.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-2">
          {fatwa.categories.slice(0, 2).map(({ category }) => (
            <Tag key={category.slug} label={category.name} href={`/fatawa?category=${category.slug}`} />
          ))}
        </div>
      )}

      {/* Title — auto Urdu/Arabic font when RTL script detected */}
      <h2 className="font-semibold text-base mb-2">
        <Link
          href={`/fatawa/${fatwa.slug}`}
          className="hover:text-emerald-700 transition-colors"
          style={{
            color:      'var(--color-ink)',
            display:    'block',
            fontFamily: titleIsRTL ? 'Jameel Noori Nastaleeq, Amiri, serif' : undefined,
            lineHeight: titleIsRTL ? 2.2 : 1.3,
            direction:  titleIsRTL ? 'rtl' : undefined,
            textAlign:  titleIsRTL ? 'right' : undefined,
          } as React.CSSProperties}
        >
          {fatwa.title}
        </Link>
      </h2>

      {/* Question preview — each segment renders with its own direction + font.
          Urdu/Arabic segments get Nastaleeq with taller line-height.
          LTR segments get the default sans-serif. */}
      <div className="mb-3 text-sm" style={{ color: 'var(--color-ink-muted)' }}>
        <span className="font-medium" style={{ color: 'var(--color-ink)' }}>Q: </span>
        {segments.map((seg, i) => (
          <span
            key={i}
            style={{
              fontFamily:  seg.fontFamily,
              direction:   seg.isRTL ? 'rtl' : 'ltr',
              // inline-block lets direction take effect without breaking flow
              display:     seg.isRTL ? 'inline-block' : 'inline',
              lineHeight:  seg.isRTL ? 2.2 : 1.6,
              unicodeBidi: seg.isRTL ? 'embed' : undefined,
            } as React.CSSProperties}
          >
            {seg.text}{i < segments.length - 1 ? ' ' : ''}
          </span>
        ))}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="text-xs" style={{ color: 'var(--color-ink-muted)' }}>
          {fatwa.scholar && <span>{fatwa.scholar} · </span>}
          <time dateTime={fatwa.publishedAt?.toString()}>{formatDateShort(fatwa.publishedAt)}</time>
        </div>
        <Link
          href={`/fatawa/${fatwa.slug}`}
          className="text-xs font-medium hover:text-emerald-700 transition-colors"
          style={{ color: 'var(--color-emerald-600)' }}
        >
          Read answer →
        </Link>
      </div>
    </article>
  )
}

/* ── Skeleton ── */
export function FatwaCardSkeleton() {
  return (
    <div className="card card-body space-y-3">
      <div className="flex gap-2">
        <div className="skeleton h-5 w-16 rounded-full" />
        <div className="skeleton h-5 w-20 rounded-full" />
      </div>
      <div className="skeleton h-4 w-full" />
      <div className="skeleton h-4 w-4/5" />
      <div className="skeleton h-3 w-full" />
      <div className="skeleton h-3 w-3/4" />
      <div className="flex justify-between pt-1">
        <div className="skeleton h-3 w-24" />
        <div className="skeleton h-3 w-20" />
      </div>
    </div>
  )
}