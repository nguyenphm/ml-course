import { Search } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { moduleColor, splitTitle } from '../../lib/curriculum'
import { loadSearchBodies } from '../../lib/lessonContent'
import { search } from '../../lib/search'
import { Dialog } from '../Dialog'

const EXAMPLES = ['gradient', 'xác suất', 'overfitting', 'pytorch', 'transformer', 'mlops']
const NO_BODIES: ReadonlyMap<string, string> = new Map()

interface SearchDialogProps {
  open: boolean
  onClose: () => void
}

export function SearchDialog({ open, onClose }: SearchDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      label="Tìm bài học"
      className="mx-auto mt-[10vh] max-h-[75vh] w-[min(40rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-lg border border-line bg-bg shadow-2xl open:flex"
    >
      {open && <SearchPanel onClose={onClose} />}
    </Dialog>
  )
}

function SearchPanel({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [bodies, setBodies] = useState(NO_BODIES)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const id = useId()

  useEffect(() => {
    input.current?.focus()
    let mounted = true
    // Nội dung bài tải sau; trong lúc chờ vẫn tìm được theo tên, khái niệm và tag.
    void loadSearchBodies().then((loaded) => mounted && setBodies(loaded))
    return () => {
      mounted = false
    }
  }, [])

  const hits = useMemo(() => search(query, bodies), [query, bodies])
  const current = Math.min(active, hits.length - 1)

  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [current, hits])

  const type = (value: string) => {
    setQuery(value)
    setActive(0)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    // Bộ gõ tiếng Việt dùng Enter và phím mũi tên trong lúc đang ghép dấu.
    if (event.nativeEvent.isComposing || hits.length === 0) return
    if (event.key === 'ArrowDown') setActive((current + 1) % hits.length)
    else if (event.key === 'ArrowUp') setActive((current - 1 + hits.length) % hits.length)
    else if (event.key === 'Enter') {
      navigate(`/lesson/${hits[current]!.entry.lesson.slug}`)
      onClose()
    } else return
    event.preventDefault()
  }

  const searching = query.trim() !== ''
  return (
    <>
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Search size={18} className="shrink-0 text-muted" aria-hidden />
        <input
          ref={input}
          type="search"
          name="q"
          role="combobox"
          aria-label="Tìm theo tên bài, khái niệm hoặc tag"
          aria-expanded={hits.length > 0}
          aria-controls={`${id}-list`}
          aria-activedescendant={hits.length > 0 ? `${id}-${current}` : undefined}
          autoComplete="off"
          spellCheck={false}
          placeholder="Tên bài, khái niệm hoặc tag…"
          value={query}
          onChange={(event) => type(event.target.value)}
          onKeyDown={onKeyDown}
          className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
        />
        <button type="button" className="btn btn-icon w-auto px-2 text-sm" onClick={onClose}>
          Đóng
        </button>
      </div>

      <p aria-live="polite" className="sr-only">
        {searching ? `${hits.length} kết quả` : ''}
      </p>

      <div ref={list} id={`${id}-list`} role="listbox" aria-label="Kết quả" className="overflow-y-auto overscroll-contain empty:hidden">
        {hits.map(({ entry: { lesson, module }, matched, inBody }, index) => (
          <Link
            key={lesson.slug}
            id={`${id}-${index}`}
            role="option"
            aria-selected={index === current}
            tabIndex={-1}
            to={`/lesson/${lesson.slug}`}
            onClick={onClose}
            onPointerMove={() => setActive(index)}
            className="flex gap-3 px-4 py-3 aria-selected:bg-raised"
          >
            <span className="w-7 shrink-0 font-medium tabular-nums" style={{ color: moduleColor(module.id) }}>
              {lesson.id}
            </span>
            <span className="min-w-0">
              <span className="block font-medium">{splitTitle(lesson.title).main}</span>
              <span className="block text-sm text-muted">
                {matched.length > 0 ? `Có: ${matched.join(', ')}` : inBody ? 'Có trong nội dung bài' : module.title}
              </span>
            </span>
          </Link>
        ))}
      </div>

      {hits.length === 0 && (
        <div className="px-4 py-5 text-sm">
          <p className="text-muted">
            {searching ? `Không có bài nào khớp với “${query.trim()}”. Thử một từ ngắn hơn, hoặc:` : 'Gõ có dấu hay không dấu đều được. Ví dụ:'}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {EXAMPLES.map((example) => (
              <button
                key={example}
                type="button"
                className="btn"
                onClick={() => {
                  type(example)
                  input.current?.focus()
                }}
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
