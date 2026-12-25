import { Search } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loadSearchBodies } from '../../lib/contentFiles'

const EXAMPLES = ['đạo hàm', 'xác suất', 'overfitting', 'softmax', 'transformer', 'vòng lặp']
const NO_BODIES: ReadonlyMap<string, string> = new Map()
type Search = typeof import('../../lib/search').search

export function SearchPanel({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [search, setSearch] = useState<Search | 'loading' | 'failed'>('loading')
  const [bodies, setBodies] = useState(NO_BODIES)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const id = useId()

  useEffect(() => {
    input.current?.focus()
    let mounted = true
    // Chỉ mục gồm cả bài tập, công thức và thuật ngữ nên tải riêng. Ô nhập hiện trước để không mất chữ gõ trong lúc chờ.
    import('../../lib/search').then(
      (module) => mounted && setSearch(() => module.search),
      () => mounted && setSearch('failed'),
    )
    // Nội dung bài tải sau cùng; chưa có thì vẫn tìm được theo tên, khái niệm và tag.
    void loadSearchBodies().then((loaded) => mounted && setBodies(loaded))
    return () => {
      mounted = false
    }
  }, [])

  const hits = useMemo(() => (typeof search === 'function' ? search(query, bodies) : []), [search, query, bodies])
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
      navigate(hits[current]!.to)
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
          // Không dùng type="search": ở đó phím Esc đầu tiên chỉ xóa chữ chứ chưa đóng hộp thoại.
          type="text"
          enterKeyHint="search"
          name="q"
          role="combobox"
          aria-label="Tìm bài học, công thức, thuật ngữ, bài tập"
          aria-expanded={hits.length > 0}
          aria-controls={`${id}-list`}
          aria-activedescendant={hits.length > 0 ? `${id}-${current}` : undefined}
          autoComplete="off"
          spellCheck={false}
          placeholder="Bài học, công thức, thuật ngữ, bài tập…"
          value={query}
          onChange={(event) => type(event.target.value)}
          onKeyDown={onKeyDown}
          className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
        />
        <button type="button" className="btn btn-icon w-auto px-2 text-sm" onClick={onClose}>
          Đóng
        </button>
      </div>

      <p aria-live="polite" className="sr-only">
        {searching && typeof search === 'function' ? `${hits.length} kết quả` : ''}
      </p>

      <div ref={list} id={`${id}-list`} role="listbox" aria-label="Kết quả" className="overflow-y-auto overscroll-contain empty:hidden">
        {hits.map(({ key, kind, title, detail, to, badge }, index) => (
          <Link
            key={key}
            id={`${id}-${index}`}
            role="option"
            aria-selected={index === current}
            tabIndex={-1}
            to={to}
            onClick={onClose}
            onPointerMove={() => setActive(index)}
            className="flex items-baseline gap-3 px-4 py-2.5 aria-selected:bg-raised"
          >
            <span className="min-w-0 flex-1">
              <span className="block font-medium">
                {badge && (
                  <span className="mr-2 tabular-nums" style={{ color: badge.color }}>
                    {badge.text}
                  </span>
                )}
                {title}
              </span>
              <span className="block truncate text-sm text-muted">{detail}</span>
            </span>
            <span className="shrink-0 text-xs text-muted">{kind}</span>
          </Link>
        ))}
      </div>

      {hits.length === 0 && (
        <div className="px-4 py-5 text-sm">
          <p className="text-muted">
            {search === 'failed'
              ? 'Không tải được danh mục tìm kiếm. Kiểm tra kết nối mạng rồi mở lại ô này.'
              : !searching
                ? 'Gõ có dấu hay không dấu đều được. Ví dụ:'
                : search === 'loading'
                  ? 'Đang tìm…'
                  : `Không có gì khớp với “${query.trim()}”. Thử một từ ngắn hơn, hoặc:`}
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
