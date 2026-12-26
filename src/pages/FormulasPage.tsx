import { Search } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ContentBoundary } from '../components/ContentBoundary'
import { LessonMarkdown } from '../components/lesson/LessonMarkdown'
import { useContent } from '../hooks/useContent'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { formulaTopics } from '../lib/catalog'
import { parseFormulaTopic } from '../lib/content/formulas'
import { scrollToCenter } from '../lib/scroll'
import { fold, slugify } from '../lib/text'

export function FormulasPage() {
  const [params, setParams] = useSearchParams()
  const topic = formulaTopics.find(({ id }) => id === params.get('chuong')) ?? formulaTopics[0]
  const [query, setQuery] = useState(params.get('tim') ?? '')
  useDocumentTitle(topic ? `Công thức: ${topic.title}` : 'Sổ tay công thức')

  const wanted = fold(query.trim())
  const found = useMemo(
    () =>
      wanted === ''
        ? []
        : formulaTopics.flatMap((item) => item.names.filter((name) => fold(name).includes(wanted)).map((name) => ({ topic: item, name }))),
    [wanted],
  )
  // Trên điện thoại các chương nằm thành một hàng cuộn ngang: đưa chương đang xem vào tầm nhìn.
  const current = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    current.current?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [topic?.id])
  if (!topic) return null

  return (
    <div className="mx-auto max-w-[68rem] px-4 pt-8 pb-24 sm:px-8 sm:pt-12">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Sổ tay công thức</h1>
      <p className="mt-4 max-w-[43rem] font-serif text-xl leading-relaxed text-muted">
        {formulaTopics.reduce((sum, { names }) => sum + names.length, 0)} công thức và mẫu câu SQL hay gặp nhất trong ML, mỗi cái kèm ý nghĩa bằng lời và lúc nào dùng tới.
      </p>
      <label className="mt-7 flex max-w-[32rem] items-center gap-2.5 rounded-md border border-control bg-surface px-3.5">
        <Search size={17} className="shrink-0 text-muted" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Tìm: bayes, chain rule, phương sai, nối bảng…"
          aria-label="Tìm công thức"
          className="h-11 min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted"
        />
      </label>
      {wanted !== '' && (
        <ul className="mt-3 flex max-w-[43rem] flex-wrap gap-1.5" aria-live="polite">
          {found.map(({ topic: { id }, name }) => (
            <li key={`${id}-${name}`}>
              <Link to={{ search: `?chuong=${id}&muc=${slugify(name)}` }} className="btn font-normal" onClick={() => setQuery('')}>
                {name}
              </Link>
            </li>
          ))}
          {found.length === 0 && <li className="text-sm text-muted">Không có công thức nào tên như vậy. Thử một từ ngắn hơn.</li>}
        </ul>
      )}

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-8 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <nav aria-label="Chương">
          <ul className="flex gap-1.5 overflow-x-auto pb-1 max-lg:-mx-4 max-lg:px-4 lg:sticky lg:top-20 lg:flex-col lg:gap-0.5">
            {formulaTopics.map((item) => (
              <li key={item.id} className="shrink-0">
                <button
                  type="button"
                  ref={item.id === topic.id ? current : undefined}
                  aria-current={item.id === topic.id ? 'true' : undefined}
                  onClick={() => setParams({ chuong: item.id })}
                  className={`flex min-h-10 w-full items-baseline justify-between gap-3 rounded-md px-3 py-2 text-left text-sm whitespace-nowrap lg:whitespace-normal ${item.id === topic.id ? 'bg-raised font-medium' : 'text-muted hover:text-text'}`}
                >
                  {item.title} <span className="font-normal text-muted tabular-nums">{item.names.length}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <ContentBoundary key={topic.id} folder="formulas" id={topic.id}>
          <Topic id={topic.id} target={params.get('muc')} />
        </ContentBoundary>
      </div>
    </div>
  )
}

function Topic({ id, target }: { id: string; target: string | null }) {
  const topic = useContent('formulas', id, parseFormulaTopic)
  return (
    <div className="min-w-0">
      <p className="font-serif text-lg leading-relaxed">{topic.description}</p>
      {topic.groups.map((group) => (
        <section key={group.title} className="mt-10 first-of-type:mt-7">
          <h2 className="text-xl font-semibold">{group.title}</h2>
          <div className="mt-4 space-y-4 [&_.prose]:text-base [&_.prose]:leading-relaxed">
            {group.cards.map((card) => {
              const anchor = slugify(card.name)
              return (
                <article
                  key={card.name}
                  id={anchor}
                  // Vừa tìm ra công thức này thì cuộn tới và viền nổi nó lên.
                  ref={anchor === target ? scrollToCenter : undefined}
                  className={`min-w-0 rounded-md border bg-surface px-4 py-3.5 sm:px-5 ${anchor === target ? 'border-accent' : 'border-line'}`}
                >
                  <h3 className="mb-2 font-semibold">{card.name}</h3>
                  <LessonMarkdown slug={`formula-${id}`} markdown={card.body} idPrefix={`${anchor}-`} />
                </article>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
