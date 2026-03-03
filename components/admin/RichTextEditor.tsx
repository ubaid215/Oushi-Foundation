// components/admin/RichTextEditor.tsx
'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import TiptapLink from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import TextDirection from 'tiptap-text-direction'
import { TextStyle } from '@tiptap/extension-text-style'
import Color from '@tiptap/extension-color'
import Highlight from '@tiptap/extension-highlight'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import FontFamily from '@tiptap/extension-font-family'
import { useCallback, useEffect, useRef, useState } from 'react'

interface RichTextEditorProps {
  value:          string
  onChangeAction: (html: string) => void
  placeholder?:   string
  minHeight?:     number
  error?:         boolean
}

/* ─── Colour palettes ─────────────────────────────────────────────────────── */
const TEXT_COLORS = [
  { label: 'Default',   value: ''        },
  { label: 'Black',     value: '#000000' },
  { label: 'Dark Gray', value: '#374151' },
  { label: 'Gray',      value: '#6b7280' },
  { label: 'Red',       value: '#dc2626' },
  { label: 'Orange',    value: '#ea580c' },
  { label: 'Amber',     value: '#d97706' },
  { label: 'Green',     value: '#16a34a' },
  { label: 'Emerald',   value: '#059669' },
  { label: 'Teal',      value: '#0d9488' },
  { label: 'Blue',      value: '#2563eb' },
  { label: 'Indigo',    value: '#4f46e5' },
  { label: 'Purple',    value: '#9333ea' },
  { label: 'Pink',      value: '#db2777' },
  { label: 'White',     value: '#ffffff' },
]

const HIGHLIGHT_COLORS = [
  { label: 'None',   value: ''        },
  { label: 'Yellow', value: '#fef08a' },
  { label: 'Green',  value: '#bbf7d0' },
  { label: 'Blue',   value: '#bfdbfe' },
  { label: 'Pink',   value: '#fbcfe8' },
  { label: 'Orange', value: '#fed7aa' },
  { label: 'Purple', value: '#e9d5ff' },
]

const FONT_FAMILIES = [
  { label: 'Default', value: '',                                isRTL: false },
  { label: 'Serif',   value: 'Georgia, serif',                  isRTL: false },
  { label: 'Mono',    value: 'ui-monospace, monospace',          isRTL: false },
  { label: 'Arabic',  value: 'Amiri, Scheherazade New, serif',   isRTL: true  },
  { label: 'Urdu',    value: 'Jameel Noori Nastaleeq, serif',    isRTL: true  },
]

/* ─── Main component ──────────────────────────────────────────────────────── */
export function RichTextEditor({
  value,
  onChangeAction,
  placeholder = 'Start writing…',
  minHeight = 320,
  error = false,
}: RichTextEditorProps) {

  // Tracks the last HTML value we emitted so the sync effect can skip
  // updates that originated from inside the editor (avoids double-paste).
  const lastEmittedValue = useRef(value)

  // Debounce timer — collapses burst onUpdate calls into one.
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const editor = useEditor({
    immediatelyRender: false,
    editable: true,
    extensions: [
      StarterKit.configure({
        heading:     { levels: [1, 2, 3] },
        bulletList:  { keepMarks: true },
        orderedList: { keepMarks: true },
      }),
      TiptapLink.configure({
        openOnClick:    false,
        HTMLAttributes: { class: 'rte-link', rel: 'noopener noreferrer' },
        // Both disabled — each fires an extra transaction on paste
        // which triggered a second onUpdate → double content bug.
        autolink:    false,
        linkOnPaste: false,
      }),
      Placeholder.configure({ placeholder }),
      TextDirection.configure({ types: ['heading', 'paragraph', 'listItem'] }),
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      FontFamily,
    ],

    content: value || '',

    onUpdate: ({ editor }) => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current)
      debounceTimer.current = setTimeout(() => {
        const html = editor.getHTML()
        lastEmittedValue.current = html
        onChangeAction(html)
      }, 30)
    },

    editorProps: {
      attributes: {
        class: 'rte-content',
      },
    },
  })

  // Sync external value changes (form reset, edit-mode pre-fill, etc.)
  // Skip if value matches what we just emitted (our own update).
  useEffect(() => {
    if (!editor) return
    if (value === lastEmittedValue.current) return
    const current = editor.getHTML()
    if (value !== current) {
      editor.commands.setContent(value || '', { emitUpdate: false })
    }
  }, [value, editor])

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current)
    }
  }, [])

  const setLink = useCallback(() => {
    if (!editor) return
    const prev = editor.getAttributes('link').href as string
    const url  = window.prompt('Enter URL', prev)
    if (url === null) return
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }, [editor])

  if (!editor) return <div className="skeleton rounded-xl" style={{ minHeight }} />

  const currentColor     = editor.getAttributes('textStyle').color      as string | undefined
  const currentHighlight = editor.getAttributes('highlight').color      as string | undefined
  const currentFont      = editor.getAttributes('textStyle').fontFamily as string | undefined

  return (
    <div
      className={`rte-wrapper ${error ? 'rte-error' : ''}`}
      data-testid="rich-text-editor"
      style={{ '--rte-min-height': `${minHeight}px` } as React.CSSProperties}
    >
      {/* ── Toolbar ── */}
      {/* onMouseDown preventDefault keeps editor focus when clicking toolbar buttons */}
      <div
        className="rte-toolbar"
        onMouseDown={(e) => e.preventDefault()}
      >
        {/* ── Text style ── */}
        <ToolGroup>
          <ToolBtn label="Bold"          active={editor.isActive('bold')}
            onClick={() => editor.chain().focus().toggleBold().run()}>
            <b>B</b>
          </ToolBtn>
          <ToolBtn label="Italic"        active={editor.isActive('italic')}
            onClick={() => editor.chain().focus().toggleItalic().run()}>
            <i>I</i>
          </ToolBtn>
          <ToolBtn label="Underline"     active={editor.isActive('underline')}
            onClick={() => editor.chain().focus().toggleUnderline().run()}>
            <u>U</u>
          </ToolBtn>
          <ToolBtn label="Strikethrough" active={editor.isActive('strike')}
            onClick={() => editor.chain().focus().toggleStrike().run()}>
            <s>S</s>
          </ToolBtn>
          <ToolBtn label="Code"          active={editor.isActive('code')}
            onClick={() => editor.chain().focus().toggleCode().run()}>
            <CodeIcon />
          </ToolBtn>
        </ToolGroup>

        <Divider />

        {/* ── Headings ── */}
        <ToolGroup>
          {([1, 2, 3] as const).map((level) => (
            <ToolBtn
              key={level}
              label={`Heading ${level}`}
              active={editor.isActive('heading', { level })}
              onClick={() => editor.chain().focus().toggleHeading({ level }).run()}
            >
              H{level}
            </ToolBtn>
          ))}
        </ToolGroup>

        <Divider />

        {/* ── Alignment ── */}
        <ToolGroup>
          <ToolBtn label="Align left"   active={editor.isActive({ textAlign: 'left' })}
            onClick={() => editor.chain().focus().setTextAlign('left').run()}>
            <AlignLeftIcon />
          </ToolBtn>
          <ToolBtn label="Align centre" active={editor.isActive({ textAlign: 'center' })}
            onClick={() => editor.chain().focus().setTextAlign('center').run()}>
            <AlignCenterIcon />
          </ToolBtn>
          <ToolBtn label="Align right"  active={editor.isActive({ textAlign: 'right' })}
            onClick={() => editor.chain().focus().setTextAlign('right').run()}>
            <AlignRightIcon />
          </ToolBtn>
          <ToolBtn label="Justify"      active={editor.isActive({ textAlign: 'justify' })}
            onClick={() => editor.chain().focus().setTextAlign('justify').run()}>
            <AlignJustifyIcon />
          </ToolBtn>
        </ToolGroup>

        <Divider />

        {/* ── Lists + blocks ── */}
        <ToolGroup>
          <ToolBtn label="Bullet list"   active={editor.isActive('bulletList')}
            onClick={() => editor.chain().focus().toggleBulletList().run()}>
            <BulletListIcon />
          </ToolBtn>
          <ToolBtn label="Numbered list" active={editor.isActive('orderedList')}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}>
            <OrderedListIcon />
          </ToolBtn>
          <ToolBtn label="Blockquote"    active={editor.isActive('blockquote')}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}>
            <QuoteIcon />
          </ToolBtn>
          <ToolBtn label="Code block"    active={editor.isActive('codeBlock')}
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}>
            <CodeBlockIcon />
          </ToolBtn>
        </ToolGroup>

        <Divider />

        {/* ── Text colour ── */}
        <ColorPicker
          label="Text color"
          colors={TEXT_COLORS}
          current={currentColor ?? ''}
          onSelect={(c) => {
            if (!c) editor.chain().focus().unsetColor().run()
            else    editor.chain().focus().setColor(c).run()
          }}
          swatchType="text"
        />

        {/* ── Highlight ── */}
        <ColorPicker
          label="Highlight"
          colors={HIGHLIGHT_COLORS}
          current={currentHighlight ?? ''}
          onSelect={(c) => {
            if (!c) editor.chain().focus().unsetHighlight().run()
            else    editor.chain().focus().setHighlight({ color: c }).run()
          }}
          swatchType="highlight"
        />

        <Divider />

        {/* ── Font family ── */}
        <FontSelect
          value={currentFont ?? ''}
          onChange={(f) => {
            if (!f) {
              editor.chain().focus().unsetFontFamily().run()
            } else {
              editor.chain().focus().setFontFamily(f).run()
              // Auto-apply RTL direction for Urdu / Arabic fonts
              const isRTL = FONT_FAMILIES.find(x => x.value === f)?.isRTL ?? false
              if (isRTL) {
                editor.chain().focus().setTextDirection('rtl').run()
              }
            }
          }}
        />

        <Divider />

        {/* ── Link ── */}
        <ToolGroup>
          <ToolBtn label="Link"   active={editor.isActive('link')} onClick={setLink}>
            <LinkIcon />
          </ToolBtn>
          {editor.isActive('link') && (
            <ToolBtn label="Unlink" active={false}
              onClick={() => editor.chain().focus().unsetLink().run()}>
              <UnlinkIcon />
            </ToolBtn>
          )}
        </ToolGroup>

        <Divider />

        {/* ── RTL / LTR ── */}
        <ToolGroup>
          <ToolBtn
            label="Left-to-right"
            active={!editor.isActive({ textDirection: 'rtl' })}
            onClick={() => editor.chain().focus().setTextDirection('ltr').run()}
          >
            <LTRIcon />
          </ToolBtn>
          <ToolBtn
            label="Right-to-left (Urdu / Arabic)"
            active={editor.isActive({ textDirection: 'rtl' })}
            onClick={() => editor.chain().focus().setTextDirection('rtl').run()}
          >
            <RTLIcon />
          </ToolBtn>
        </ToolGroup>

        <Divider />

        {/* ── History ── */}
        <ToolGroup>
          <ToolBtn label="Undo" active={false}
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()}>
            <UndoIcon />
          </ToolBtn>
          <ToolBtn label="Redo" active={false}
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()}>
            <RedoIcon />
          </ToolBtn>
        </ToolGroup>
      </div>

      {/* ── Editor area ── */}
      <EditorContent editor={editor} />
    </div>
  )
}

/* ─── Color picker dropdown ───────────────────────────────────────────────── */
function ColorPicker({
  label, colors, current, onSelect, swatchType,
}: {
  label:      string
  colors:     { label: string; value: string }[]
  current:    string
  onSelect:   (v: string) => void
  swatchType: 'text' | 'highlight'
}) {
  const [open, setOpen]         = useState(false)
  const [dropPos, setDropPos]   = useState({ top: 0, left: 0 })
  const btnRef                  = useRef<HTMLButtonElement>(null)
  const dropRef                 = useRef<HTMLDivElement>(null)

  // Close on outside click
  useEffect(() => {
    if (!open) return
    function handler(e: MouseEvent) {
      if (
        btnRef.current  && btnRef.current.contains(e.target as Node)  ||
        dropRef.current && dropRef.current.contains(e.target as Node)
      ) return
      setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  // Close on scroll / resize
  useEffect(() => {
    if (!open) return
    const close = () => setOpen(false)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [open])

  const handleToggle = () => {
    if (open) { setOpen(false); return }

    // ── Calculate position using fixed coords so the dropdown always shows ──
    if (btnRef.current) {
      const rect       = btnRef.current.getBoundingClientRect()
      const dropWidth  = 172
      const dropHeight = 160  // approx

      // Align left edge with button, but flip left if it would overflow viewport
      let left = rect.left
      if (left + dropWidth > window.innerWidth - 8) {
        left = rect.right - dropWidth
      }
      // Flip upward if not enough space below
      let top = rect.bottom + 6
      if (top + dropHeight > window.innerHeight - 8) {
        top = rect.top - dropHeight - 6
      }

      setDropPos({ top, left })
    }
    setOpen(true)
  }

  const displayColor = current || (swatchType === 'text' ? '#000000' : '#fef08a')

  return (
    <div className="rte-tool-group" style={{ position: 'relative' }}>
      <button
        ref={btnRef}
        type="button"
        title={label}
        aria-label={label}
        aria-expanded={open}
        onClick={handleToggle}
        className="rte-tool-btn"
        style={{
          flexDirection:  'column',
          gap:            '2px',
          paddingBottom:  '3px',
          minWidth:       '28px',
          height:         '28px',
        }}
      >
        {swatchType === 'text'
          ? <span style={{ fontSize: '11px', fontWeight: 700, lineHeight: 1, color: current || 'currentColor' }}>A</span>
          : <HighlightIcon />
        }
        <span style={{
          display:      'block',
          width:        14,
          height:       3,
          background:   displayColor,
          opacity:      current ? 1 : 0.3,
          borderRadius: '2px',
          flexShrink:   0,
        }} />
      </button>

      {open && (
        // Rendered into a portal-like fixed position so no parent clips it
        <div
          ref={dropRef}
          className="rte-color-dropdown"
          style={{ top: dropPos.top, left: dropPos.left }}
          // Prevent mousedown from bubbling and closing via the outside-click handler
          onMouseDown={(e) => e.stopPropagation()}
        >
          <p className="rte-color-dropdown__label">{label}</p>
          <div className="rte-color-dropdown__grid">
            {colors.map(({ label: l, value }) => (
              <button
                key={value || 'none'}
                type="button"
                title={l}
                onClick={() => { onSelect(value); setOpen(false) }}
                className="rte-color-swatch"
                style={{
                  border:     `2px solid ${current === value ? 'var(--color-emerald-500)' : 'var(--color-mist-gray)'}`,
                  background: value || 'transparent',
                  outline:    value === '' ? '1px dashed var(--color-mist-gray)' : 'none',
                }}
                aria-label={l}
                aria-pressed={current === value}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/* ─── Font family select ──────────────────────────────────────────────────── */
function FontSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <select
      title="Font family"
      value={value}
      onChange={e => onChange(e.target.value)}
      aria-label="Font family"
      style={{
        display:      'inline-flex',
        alignItems:   'center',
        height:       '28px',
        padding:      '2px 6px',
        minWidth:     '84px',
        cursor:       'pointer',
        fontFamily:   value || 'inherit',
        background:   'transparent',
        border:       'none',
        outline:      'none',
        fontSize:     '12px',
        color:        'var(--color-ink)',
        borderRadius: '5px',
      }}
    >
      {FONT_FAMILIES.map(({ label, value: v }) => (
        <option key={v || 'default'} value={v} style={{ fontFamily: v || 'inherit' }}>
          {label}
        </option>
      ))}
    </select>
  )
}

/* ─── Sub-components ──────────────────────────────────────────────────────── */
function ToolGroup({ children }: { children: React.ReactNode }) {
  return (
    <div className="rte-tool-group">
      {children}
    </div>
  )
}

function Divider() {
  return (
    <div className="rte-divider" />
  )
}

interface ToolBtnProps {
  label:     string
  active:    boolean
  onClick:   () => void
  disabled?: boolean
  children:  React.ReactNode
}

function ToolBtn({ label, active, onClick, disabled, children }: ToolBtnProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`rte-tool-btn${active ? ' rte-tool-btn--active' : ''}`}
    >
      {children}
    </button>
  )
}

/* ─── SVG icons ───────────────────────────────────────────────────────────── */
function CodeIcon()         { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg> }
function BulletListIcon()   { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="9" y1="6" x2="20" y2="6"/><line x1="9" y1="12" x2="20" y2="12"/><line x1="9" y1="18" x2="20" y2="18"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/></svg> }
function OrderedListIcon()  { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="10" y1="6" x2="21" y2="6"/><line x1="10" y1="12" x2="21" y2="12"/><line x1="10" y1="18" x2="21" y2="18"/><path d="M4 6h1v4"/><path d="M4 10h2"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/></svg> }
function QuoteIcon()        { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/></svg> }
function CodeBlockIcon()    { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg> }
function LinkIcon()         { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg> }
function UnlinkIcon()       { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/><line x1="2" y1="2" x2="22" y2="22"/></svg> }
function LTRIcon()          { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><polyline points="18 9 21 12 18 15"/></svg> }
function RTLIcon()          { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="9" y1="12" x2="21" y2="12"/><polyline points="6 9 3 12 6 15"/></svg> }
function UndoIcon()         { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg> }
function RedoIcon()         { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="15 14 20 9 15 4"/><path d="M4 20v-7a4 4 0 0 1 4-4h12"/></svg> }
function HighlightIcon()    { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/></svg> }
function AlignLeftIcon()    { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="18" y2="18"/></svg> }
function AlignCenterIcon()  { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="6" y1="12" x2="18" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg> }
function AlignRightIcon()   { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="9" y1="12" x2="21" y2="12"/><line x1="6" y1="18" x2="21" y2="18"/></svg> }
function AlignJustifyIcon() { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg> }