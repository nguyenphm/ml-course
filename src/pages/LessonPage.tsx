import { ArrowLeft, ArrowRight, Check, ChevronRight, Clock } from 'lucide-react'
import { Suspense, use, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { LessonDot } from '../components/LessonDot'
import { TableOfContents } from '../components/layout/TableOfContents'
import { LessonMarkdown } from '../components/lesson/LessonMarkdown'
import { LessonNotes } from '../components/lesson/LessonNotes'
import { VisualizerSlot } from '../components/lesson/VisualizerSlot'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useSections } from '../hooks/useSections'
import { findLesson, lessonEntries, moduleColor, splitTitle, type Lesson, type LessonEntry } from '../lib/curriculum'
import { hasContent, loadContent } from '../lib/lessonContent'
import { setCompleted, useProgress } from '../lib/progress'
import { NotFoundPage } from './NotFoundPage'

export function LessonPage() {
  const entry = findLesson(useParams().slug)
  // key buộc trang dựng lại từ đầu khi chuyển bài, để không lẫn mục lục và trạng thái của bài trước.
  return entry ? <LessonView key={entry.lesson.slug} entry={entry} /> : <NotFoundPage />
}

function LessonView({ entry }: { entry: LessonEntry }) {
  const { lesson, module, index } = entry
  const { main, term } = splitTitle(lesson.title)
  const progress = useProgress()
  const done = progress.completed[lesson.slug] !== undefined
  const article = useRef<HTMLElement>(null)
  const [revision, setRevision] = useState('initial')
  const onRendered = useCallback(() => setRevision('content'), [])
  const { items, activeId } = useSections(article, revision)
  useDocumentTitle(`${lesson.id} ${main}`)

  return (
    <div className="mx-auto grid max-w-[68rem] px-4 sm:px-8 xl:grid-cols-[minmax(0,1fr)_14rem] xl:gap-14">
      <article ref={article} className="mx-auto w-full max-w-[43rem] min-w-0 pt-8 pb-20 sm:pt-12">
        <header>
          <p className="text-sm">
            <span className="font-medium" style={{ color: moduleColor(module.id) }}>
              Module {module.id}
            </span>
            <span className="text-muted"> {module.title}</span>
          </p>
          <h1 className="mt-3 text-3xl leading-tight font-semibold tracking-tight sm:text-4xl sm:leading-[1.2]">{main}</h1>
          {term && (
            <p lang="en" className="mt-1.5 text-lg text-muted">
              {term}
            </p>
          )}
          <p className="mt-5 font-serif text-xl leading-relaxed">{lesson.description}</p>
          <div className="mt-5 space-y-2 border-y border-line py-4 text-sm">
            <p className="flex items-center gap-2">
              <Clock size={15} className="text-muted" aria-hidden /> Khoảng {lesson.estimatedMinutes} phút
            </p>
            {lesson.prerequisites.length > 0 && <Prerequisites slugs={lesson.prerequisites} />}
          </div>
        </header>

        {items.length > 0 && (
          <details className="mt-5 rounded-md border border-line xl:hidden">
            <summary className="flex min-h-11 items-center gap-2 px-4 text-sm font-medium">
              <ChevronRight size={16} className="chevron text-muted" aria-hidden /> Trong bài này
            </summary>
            <nav aria-label="Mục lục" className="px-4 pb-4">
              <TableOfContents items={items} activeId={activeId} />
            </nav>
          </details>
        )}

        <div className="mt-10">
          {hasContent(lesson.slug) ? (
            <ErrorBoundary message="Không tải được nội dung bài học. Kiểm tra kết nối mạng rồi tải lại trang.">
              <Suspense fallback={<p className="py-16 text-center text-sm text-muted">Đang tải bài học…</p>}>
                <LessonContent slug={lesson.slug} onRendered={onRendered} />
              </Suspense>
            </ErrorBoundary>
          ) : (
            <LessonOutline lesson={lesson} />
          )}
        </div>

        <div className="mt-14 space-y-12">
          <button
            type="button"
            aria-pressed={done}
            className={`btn min-h-12 w-full text-base ${done ? '' : 'btn-primary'}`}
            onClick={() => setCompleted(lesson.slug, !done)}
          >
            {done ? (
              <>
                <Check size={18} className="text-good" aria-hidden /> Đã học xong, bấm để bỏ đánh dấu
              </>
            ) : (
              'Đánh dấu đã học xong'
            )}
          </button>
          <LessonNotes slug={lesson.slug} />
          <Pager index={index} />
        </div>
      </article>

      <nav aria-label="Mục lục" className="hidden xl:block">
        {items.length > 0 && (
          <div className="sticky top-14 max-h-[calc(100dvh-3.5rem)] overflow-y-auto pt-12 pb-8">
            <p className="mb-3 text-sm font-medium">Trong bài này</p>
            <TableOfContents items={items} activeId={activeId} />
          </div>
        )}
      </nav>
    </div>
  )
}

function LessonContent({ slug, onRendered }: { slug: string; onRendered: () => void }) {
  const markdown = use(loadContent(slug))
  useEffect(onRendered, [onRendered])
  return <LessonMarkdown slug={slug} markdown={markdown} />
}

function SectionHeading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="text-xl font-semibold outline-none">
      {children}
    </h2>
  )
}

/** Bài chưa có nội dung vẫn cho biết sẽ học gì, thay vì một trang trống. */
function LessonOutline({ lesson }: { lesson: Lesson }) {
  return (
    <div className="space-y-10">
      <p className="rounded-md bg-surface px-4 py-3 text-[0.9375rem]">
        Bài này chưa có nội dung. Bạn vẫn xem trước được các khái niệm chính và ghi chú cho bài.
      </p>
      <section>
        <SectionHeading id="khai-niem-chinh">Khái niệm chính</SectionHeading>
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 font-serif text-lg" lang="en">
          {lesson.concepts.map((concept) => (
            <li key={concept}>{concept}</li>
          ))}
        </ul>
      </section>
      {lesson.visualizerId && (
        <section>
          <SectionHeading id="mo-phong">Mô phỏng tương tác</SectionHeading>
          <div className="mt-3">
            <VisualizerSlot visualizerId={lesson.visualizerId} />
          </div>
        </section>
      )}
    </div>
  )
}

function Prerequisites({ slugs }: { slugs: string[] }) {
  const progress = useProgress()
  return (
    <div className="flex flex-wrap gap-x-4">
      <span className="py-1 text-muted">Nên học trước</span>
      <ul className="min-w-0 flex-1 basis-72">
        {slugs.map(findLesson).map(
          (entry) =>
            entry && (
              <li key={entry.lesson.slug}>
                <Link to={`/lesson/${entry.lesson.slug}`} className="group flex items-center gap-2 py-1">
                  <LessonDot
                    color={moduleColor(entry.module.id)}
                    done={progress.completed[entry.lesson.slug] !== undefined}
                  />
                  <span className="link group-hover:decoration-current">
                    {entry.lesson.id} {splitTitle(entry.lesson.title).main}
                  </span>
                </Link>
              </li>
            ),
        )}
      </ul>
    </div>
  )
}

function Pager({ index }: { index: number }) {
  const previous = lessonEntries[index - 1]
  const next = lessonEntries[index + 1]
  const style = 'flex min-h-16 items-center gap-3 rounded-md border border-line px-4 py-3 hover:border-control hover:bg-surface'
  return (
    <nav aria-label="Bài trước và bài sau" className="grid gap-3 sm:grid-cols-2">
      {previous && (
        <Link to={`/lesson/${previous.lesson.slug}`} className={style}>
          <ArrowLeft size={18} className="shrink-0 text-muted" aria-hidden />
          <span className="min-w-0">
            <span className="block text-sm text-muted">Bài trước, {previous.lesson.id}</span>
            <span className="block text-[0.9375rem] font-medium">{splitTitle(previous.lesson.title).main}</span>
          </span>
        </Link>
      )}
      {next && (
        <Link to={`/lesson/${next.lesson.slug}`} className={`${style} text-right sm:col-start-2`}>
          <span className="min-w-0 flex-1">
            <span className="block text-sm text-muted">Bài sau, {next.lesson.id}</span>
            <span className="block text-[0.9375rem] font-medium">{splitTitle(next.lesson.title).main}</span>
          </span>
          <ArrowRight size={18} className="shrink-0 text-muted" aria-hidden />
        </Link>
      )}
    </nav>
  )
}
