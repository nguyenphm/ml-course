import { ArrowLeft, BookOpen } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ContentBoundary } from '../components/ContentBoundary'
import { SectionsButton } from '../components/layout/SectionsButton'
import { TableOfContents } from '../components/layout/TableOfContents'
import { ProblemCard } from '../components/practice/ProblemCard'
import { useContent } from '../hooks/useContent'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useSections } from '../hooks/useSections'
import { findProblemSet } from '../lib/catalog'
import { parseProblemSet, type ProblemSetMeta } from '../lib/content/problemSet'
import { findLesson, splitTitle } from '../lib/curriculum'
import { NotFoundPage } from './NotFoundPage'

export function ProblemSetPage() {
  const set = findProblemSet(useParams().id)
  return set ? <ProblemSetView key={set.id} meta={set} /> : <NotFoundPage />
}

function ProblemSetView({ meta }: { meta: ProblemSetMeta }) {
  useDocumentTitle(meta.title)
  const lesson = findLesson(meta.lesson)
  const article = useRef<HTMLElement>(null)
  const [revision, setRevision] = useState('initial')
  const onRendered = useCallback(() => setRevision('content'), [])
  const { items, activeId } = useSections(article, revision)

  return (
    <div className="mx-auto grid max-w-[68rem] px-4 sm:px-8 xl:grid-cols-[minmax(0,1fr)_12rem] xl:gap-8 2xl:grid-cols-[minmax(0,1fr)_14rem] 2xl:gap-14">
      <article ref={article} className="mx-auto w-full max-w-[43rem] min-w-0 pt-8 pb-20 sm:pt-12">
        <Link to="/practice?loai=toan" className="inline-flex min-h-10 items-center gap-1.5 text-sm text-muted hover:text-text">
          <ArrowLeft size={15} aria-hidden /> Bài tập toán
        </Link>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">{meta.title}</h1>
        <p className="mt-4 font-serif text-xl leading-relaxed">{meta.description}</p>
        {lesson && (
          <p className="mt-4 text-sm">
            <Link to={`/lesson/${lesson.lesson.slug}`} className="link inline-flex items-center gap-1.5">
              <BookOpen size={14} aria-hidden /> Lý thuyết: bài {lesson.lesson.id} {splitTitle(lesson.lesson.title).main}
            </Link>
          </p>
        )}
        <p className="mt-5 rounded-md bg-surface px-4 py-3 text-[0.9375rem]">
          Làm ra giấy trước rồi mới điền đáp án. Ô trả lời hiểu các cách viết <code className="font-mono">0,5</code>,{' '}
          <code className="font-mono">3/4</code>, <code className="font-mono">sqrt(2)</code>, <code className="font-mono">2pi</code>,{' '}
          <code className="font-mono">x^2</code>, <code className="font-mono">e^(-x)</code>, <code className="font-mono">ln(3)</code>. Số lớn viết liền{' '}
          <code className="font-mono">109386</code> hay ngăn hàng nghìn <code className="font-mono">109.386</code> đều được. Số lẻ được làm tròn, lệch trong 1%
          vẫn tính là đúng.
        </p>
        <div className="mt-10">
          <ContentBoundary folder="problem-sets" id={meta.id}>
            <Problems id={meta.id} onRendered={onRendered} />
          </ContentBoundary>
        </div>
      </article>
      <nav aria-label="Danh sách bài" className="hidden xl:block">
        {items.length > 0 && (
          <div className="sticky top-14 max-h-[calc(100dvh-3.5rem)] overflow-y-auto pt-12 pb-8">
            <p className="mb-3 text-sm font-medium">Trong bộ đề này</p>
            <TableOfContents items={items} activeId={activeId} />
          </div>
        )}
      </nav>
      {items.length > 0 && <SectionsButton items={items} activeId={activeId} title="Trong bộ đề này" />}
    </div>
  )
}

function Problems({ id, onRendered }: { id: string; onRendered: () => void }) {
  const { problems } = useContent('problem-sets', id, parseProblemSet)
  useEffect(onRendered, [onRendered])
  return (
    <div className="space-y-12 [&_.prose]:text-[1.0625rem]">
      {problems.map((problem, index) => (
        <ProblemCard key={problem.id} setId={id} problem={problem} number={index + 1} />
      ))}
    </div>
  )
}
