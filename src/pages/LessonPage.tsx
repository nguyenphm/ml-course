import { ArrowLeft, ArrowRight, BookmarkCheck, Check, Clock, Dumbbell, ExternalLink, List, NotebookPen, Sigma, X } from 'lucide-react'
import { use, useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ContentBoundary } from '../components/ContentBoundary'
import { Dialog } from '../components/Dialog'
import { LessonDot } from '../components/LessonDot'
import { DoneMark, LevelTag } from '../components/Tag'
import { TableOfContents } from '../components/layout/TableOfContents'
import { LessonMarkdown } from '../components/lesson/LessonMarkdown'
import { LessonNotes } from '../components/lesson/LessonNotes'
import { readLesson } from '../components/lesson/readLesson'
import { useContent } from '../hooks/useContent'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useSections, type TocItem } from '../hooks/useSections'
import { exercisesOf, problemSetsOf } from '../lib/catalog'
import { findLesson, lessonEntries, moduleColor, splitTitle, type LessonEntry } from '../lib/curriculum'
import { setCompleted, setPlace, useProgress } from '../lib/progress'
import { colabUrl } from '../lib/site'
import { NotFoundPage } from './NotFoundPage'

// Tải song song với nội dung bài. Nếu tới lúc vẽ mới tải thì React bỏ phần thân bài vừa dựng xong để dựng lại từ đầu.
const termsModule = import('../components/lesson/LessonTerms')

export function LessonPage() {
  const entry = findLesson(useParams().slug)
  // key buộc trang dựng lại từ đầu khi chuyển bài, để không lẫn mục lục và trạng thái của bài trước.
  return entry ? <LessonView key={entry.lesson.slug} entry={entry} /> : <NotFoundPage />
}

/** Không xuống dòng giữa một từ có gạch nối như "pre-training". */
const keepHyphens = (title: string) =>
  title.split(/(\S+-\S+)/).map((part, index) =>
    index % 2 === 0 ? (
      part
    ) : (
      <span key={index} className="whitespace-nowrap">
        {part}
      </span>
    ),
  )

function LessonView({ entry }: { entry: LessonEntry }) {
  const { lesson, module, index } = entry
  const { main, term } = splitTitle(lesson.title)
  const done = useProgress(({ completed }) => completed[lesson.slug] !== undefined)
  const article = useRef<HTMLElement>(null)
  const [revision, setRevision] = useState('initial')
  const onRendered = useCallback(() => setRevision('content'), [])
  const { items, activeId } = useSections(article, revision)
  useDocumentTitle(`${lesson.id} ${main}`)

  // Nhớ mục đang đọc, trừ khi đã học xong bài này.
  useEffect(() => {
    if (activeId !== undefined && !done) setPlace(lesson.slug, activeId)
  }, [activeId, done, lesson.slug])

  return (
    <div className="mx-auto grid max-w-[68rem] px-4 sm:px-8 xl:grid-cols-[minmax(0,1fr)_12rem] xl:gap-8 2xl:grid-cols-[minmax(0,1fr)_14rem] 2xl:gap-14">
      <article ref={article} className="mx-auto w-full max-w-[43rem] min-w-0 pt-8 pb-20 sm:pt-12">
        <header>
          <p className="text-sm">
            <span className="font-medium" style={{ color: moduleColor(module.id) }}>
              Module {module.id}
            </span>
            <span className="text-muted"> {module.title}</span>
          </p>
          <h1 className="mt-3 text-3xl leading-tight font-semibold tracking-tight sm:text-4xl sm:leading-[1.2]">{keepHyphens(main)}</h1>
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
            <p className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <Link to={`/notebook?bai=${lesson.slug}`} className="link inline-flex min-h-8 items-center gap-1.5">
                <NotebookPen size={14} aria-hidden /> Mở bài này thành notebook
              </Link>
              <a href={colabUrl(lesson.slug)} target="_blank" rel="noreferrer" className="link inline-flex min-h-8 items-center gap-1.5">
                Mở trong Google Colab <ExternalLink size={13} aria-hidden />
              </a>
            </p>
          </div>
        </header>

        <ResumeLink slug={lesson.slug} items={items} />

        <div className="mt-10">
          <ContentBoundary folder="lessons" id={lesson.slug}>
            <LessonContent slug={lesson.slug} onRendered={onRendered} />
          </ContentBoundary>
        </div>

        <div className="mt-14 space-y-12">
          <Practice slug={lesson.slug} />
          <button
            type="button"
            aria-pressed={done}
            className={`btn min-h-12 w-full text-base ${done ? '' : 'btn-primary'}`}
            onClick={() => {
              setCompleted(lesson.slug, !done)
              if (!done) setPlace(lesson.slug, undefined)
            }}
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
      {items.length > 0 && <SectionsButton items={items} activeId={activeId} />}
    </div>
  )
}

function LessonContent({ slug, onRendered }: { slug: string; onRendered: () => void }) {
  const lesson = useContent('lessons', slug, readLesson)
  const { LessonTerms } = use(termsModule)
  useEffect(onRendered, [onRendered])
  return (
    <>
      <LessonMarkdown slug={slug} markdown={lesson} />
      <LessonTerms slug={slug} />
    </>
  )
}

/** Mở lại bài đang đọc dở thì có link nhảy về đúng mục lần trước. */
function ResumeLink({ slug, items }: { slug: string; items: TocItem[] }) {
  const places = useProgress(({ places }) => places)
  const linked = useSearchParams()[0].has('muc')
  // Chỉ lấy chỗ đọc lúc mở trang, vì `places` thay đổi theo từng lần cuộn.
  const [place] = useState(() => (linked ? undefined : places[slug]))
  const position = items.findIndex(({ id }) => id === place)
  if (position <= 0) return null
  return (
    <p className="mt-5 flex items-center gap-2.5 rounded-md bg-surface px-4 py-3 text-[0.9375rem]">
      <BookmarkCheck size={17} className="shrink-0 text-accent" aria-hidden />
      <span>
        Lần trước bạn đọc tới{' '}
        <Link to={{ search: `?muc=${place}` }} className="link">
          {items[position]!.text}
        </Link>
      </span>
    </p>
  )
}

/** Màn hình hẹp không có cột mục lục, nên có nút nổi để nhảy giữa các mục ở bất cứ chỗ nào trong bài. */
function SectionsButton({ items, activeId }: { items: TocItem[]; activeId: string | undefined }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="xl:hidden">
      <button
        type="button"
        className="btn fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-20 rounded-full bg-bg px-4 shadow-lg"
        onClick={() => setOpen(true)}
      >
        <List size={16} aria-hidden /> Mục lục
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        label="Mục lục của bài"
        className="mx-auto mt-auto mb-0 max-h-[75dvh] w-full max-w-[32rem] overflow-y-auto rounded-t-xl border border-line bg-bg shadow-2xl sm:mb-6 sm:rounded-xl"
      >
        <div className="sticky top-0 flex items-center justify-between bg-bg py-2 pr-2 pl-5">
          <p className="font-medium">Trong bài này</p>
          <button type="button" className="btn btn-icon" aria-label="Đóng mục lục" onClick={() => setOpen(false)}>
            <X size={20} aria-hidden />
          </button>
        </div>
        {/* Bấm một mục là đóng hộp thoại, trang cuộn tới mục đó ngay phía sau. */}
        <nav aria-label="Mục lục" className="px-5 pb-6" onClick={(event) => event.target instanceof HTMLAnchorElement && setOpen(false)}>
          <TableOfContents items={items} activeId={activeId} />
        </nav>
      </Dialog>
    </div>
  )
}

/** Bài tập gắn với bài học này, đặt ngay sau phần kiểm tra để làm luôn khi còn nhớ. */
function Practice({ slug }: { slug: string }) {
  const problems = useProgress(({ problems }) => problems)
  const solvedExercises = useProgress(({ solved }) => solved)
  const code = exercisesOf(slug)
  const math = problemSetsOf(slug)
  if (code.length + math.length === 0) return null
  const row = 'flex items-center gap-3 rounded-md px-3 py-2.5 hover:bg-surface'
  return (
    <section aria-labelledby="luyen-tap">
      <h2 id="luyen-tap" className="text-2xl font-semibold tracking-tight">
        Luyện tập cho bài này
      </h2>
      <ul className="-mx-3 mt-3">
        {math.map((set) => {
          const solved = Object.keys(problems).filter((key) => key.startsWith(`${set.id}/`)).length
          return (
            <li key={set.id}>
              <Link to={`/problems/${set.id}`} className={row}>
                <DoneMark done={solved >= set.count} />
                <span className="min-w-0 flex-1 font-medium">{set.title}</span>
                <span className="flex shrink-0 items-center gap-1.5 text-sm text-muted tabular-nums">
                  <Sigma size={14} aria-hidden /> {solved}/{set.count} bài toán
                </span>
              </Link>
            </li>
          )
        })}
        {code.map((exercise) => (
          <li key={exercise.id}>
            <Link to={`/practice/${exercise.id}`} className={row}>
              <DoneMark done={solvedExercises[exercise.id] !== undefined} />
              <span className="min-w-0 flex-1 font-medium">{exercise.title}</span>
              <span className="flex shrink-0 items-center gap-1.5 text-sm text-muted">
                <Dumbbell size={14} aria-hidden /> code
              </span>
              <span className="w-8 text-right">
                <LevelTag level={exercise.level} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Prerequisites({ slugs }: { slugs: string[] }) {
  const completed = useProgress(({ completed }) => completed)
  return (
    <div className="flex flex-wrap gap-x-4">
      <span className="py-1 text-muted">Nên học trước</span>
      <ul className="min-w-0 flex-1 basis-72">
        {slugs.map(findLesson).map(
          (entry) =>
            entry && (
              <li key={entry.lesson.slug}>
                <Link to={`/lesson/${entry.lesson.slug}`} className="group flex items-center gap-2 py-1">
                  <LessonDot color={moduleColor(entry.module.id)} done={completed[entry.lesson.slug] !== undefined} />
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
