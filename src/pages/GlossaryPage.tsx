import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import glossary from '../data/glossary.json'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { findLesson, splitTitle } from '../lib/curriculum'
import type { Term } from '../lib/search'
import { fold, slugify } from '../lib/text'

const terms = (glossary as Term[]).toSorted((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }))
const letterOf = ({ term }: Term) => fold(term).charAt(0).toUpperCase()

export function GlossaryPage() {
  useDocumentTitle('Thuật ngữ')
  const [params] = useSearchParams()
  const target = params.get('muc')
  const [query, setQuery] = useState('')
  const wanted = fold(query.trim())
  const shown = useMemo(
    () => terms.filter(({ term, vi, meaning }) => fold(`${term} ${vi ?? ''} ${meaning}`).includes(wanted)),
    [wanted],
  )
  const letters = [...new Set(shown.map(letterOf))]

  return (
    <div className="mx-auto max-w-[52rem] px-4 pt-8 pb-24 sm:px-8 sm:pt-12">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Thuật ngữ</h1>
      <p className="mt-4 max-w-[43rem] font-serif text-xl leading-relaxed text-muted">
        {terms.length} từ hay gặp trong khóa học, giải thích bằng lời thường. Tài liệu và công việc thật đều dùng tiếng Anh nên khóa học giữ nguyên thuật ngữ gốc.
      </p>
      <label className="mt-7 flex max-w-[32rem] items-center gap-2.5 rounded-md border border-control bg-surface px-3.5">
        <Search size={17} className="shrink-0 text-muted" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Tìm thuật ngữ"
          aria-label="Tìm thuật ngữ"
          className="h-11 min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted"
        />
      </label>
      <p aria-live="polite" className="mt-3 text-sm text-muted">
        {wanted !== '' && (shown.length > 0 ? `${shown.length} thuật ngữ` : 'Không có thuật ngữ nào khớp. Thử một từ ngắn hơn.')}
      </p>

      {letters.map((letter) => (
        <section key={letter} aria-label={`Vần ${letter}`} className="mt-8 grid gap-x-6 sm:grid-cols-[2rem_minmax(0,1fr)]">
          <h2 className="border-t border-line pt-3 text-lg font-semibold text-muted">{letter}</h2>
          <dl>
            {shown
              .filter((term) => letterOf(term) === letter)
              .map((term) => {
                const anchor = slugify(term.term)
                const lesson = findLesson(term.lesson)
                return (
                  <div
                    key={term.term}
                    id={anchor}
                    ref={anchor === target ? (node) => node?.scrollIntoView({ block: 'center' }) : undefined}
                    className={`border-t py-3.5 ${anchor === target ? 'border-accent' : 'border-line'}`}
                  >
                    <dt>
                      <span className="font-semibold" lang="en">
                        {term.term}
                      </span>
                      {term.vi && <span className="text-muted">, {term.vi}</span>}
                    </dt>
                    <dd className="mt-1 font-serif text-[1.0625rem] leading-relaxed">
                      {term.meaning}{' '}
                      {lesson && (
                        <Link to={`/lesson/${lesson.lesson.slug}`} className="link font-sans text-sm">
                          Bài {lesson.lesson.id} {splitTitle(lesson.lesson.title).main}
                        </Link>
                      )}
                    </dd>
                  </div>
                )
              })}
          </dl>
        </section>
      ))}
    </div>
  )
}
