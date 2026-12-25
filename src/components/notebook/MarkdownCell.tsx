import { useEffect, useRef, useState } from 'react'
import type { Cell } from '../../lib/notebooks'
import { LessonMarkdown } from '../lesson/LessonMarkdown'

interface MarkdownCellProps {
  cell: Cell
  number: number
  autoFocus: boolean
  onSource: (source: string) => void
  onAdvance: () => void
}

export function MarkdownCell({ cell, number, autoFocus, onSource, onAdvance }: MarkdownCellProps) {
  const [editing, setEditing] = useState(autoFocus && cell.source === '')
  const input = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    if (editing) input.current?.focus()
  }, [editing])

  if (!editing) {
    return (
      <div className="group relative rounded-md border border-transparent px-4 py-2 hover:border-line" onDoubleClick={() => setEditing(true)}>
        <div className="[&_.prose]:text-[1.0625rem]">
          {cell.source.trim() === '' ? (
            <p className="text-sm text-muted">Ô chữ trống, bấm “Sửa chữ” để viết.</p>
          ) : (
            <LessonMarkdown slug={`notebook-${cell.id}`} markdown={cell.source} idPrefix={`${cell.id}-`} />
          )}
        </div>
        <button type="button" className="btn mt-2 text-xs opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100" onClick={() => setEditing(true)}>
          Sửa chữ
        </button>
      </div>
    )
  }
  return (
    <div className="rounded-md border border-control bg-surface p-3">
      <textarea
        ref={input}
        aria-label={`Ô chữ ${number}, viết bằng Markdown`}
        value={cell.source}
        onChange={(event) => onSource(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape' || (event.key === 'Enter' && (event.shiftKey || event.ctrlKey || event.metaKey))) {
            event.preventDefault()
            setEditing(false)
            if (event.key === 'Enter' && event.shiftKey) onAdvance()
          }
        }}
        placeholder={'Viết bằng Markdown: **đậm**, `code`, $x^2$, - gạch đầu dòng…'}
        rows={3}
        className="code block field-sizing-content min-h-20 w-full resize-none bg-transparent outline-none placeholder:text-muted"
      />
      <button type="button" className="btn mt-2" onClick={() => setEditing(false)}>
        Xong
      </button>
    </div>
  )
}
