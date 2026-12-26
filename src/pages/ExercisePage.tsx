import { ArrowLeft, ArrowRight, BookOpen, Check, Clock, ExternalLink } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { ContentBoundary } from '../components/ContentBoundary'
import { LevelTag } from '../components/Tag'
import { Outputs } from '../components/code/OutputPanel'
import { CodeBlock } from '../components/lesson/CodeBlock'
import { LessonMarkdown } from '../components/lesson/LessonMarkdown'
import { SchemaPanel } from '../components/lesson/SchemaPanel'
import { ExerciseWorkspace } from '../components/practice/ExerciseWorkspace'
import { useContent } from '../hooks/useContent'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { exercises, findExercise, tracks } from '../lib/catalog'
import { parseExercise, type ExerciseMeta } from '../lib/content/exercise'
import { findLesson, splitTitle } from '../lib/curriculum'
import { useProgress } from '../lib/progress'
import { readOutputs } from '../lib/sql/text'
import { NotFoundPage } from './NotFoundPage'

export function ExercisePage() {
  const exercise = findExercise(useParams().id)
  return exercise ? <ExerciseView key={exercise.id} meta={exercise} /> : <NotFoundPage />
}

function ExerciseView({ meta }: { meta: ExerciseMeta }) {
  useDocumentTitle(meta.title)
  const solved = useProgress(({ solved }) => solved[meta.id]) !== undefined
  const lesson = findLesson(meta.lesson)
  const track = tracks.find(({ id }) => id === meta.track)

  return (
    <div className="mx-auto max-w-[84rem] px-4 pt-8 pb-20 sm:px-8 sm:pt-10">
      <header>
        <Link to="/practice" className="inline-flex min-h-10 items-center gap-1.5 text-sm text-muted hover:text-text">
          <ArrowLeft size={15} aria-hidden /> {track?.title ?? 'Luyện tập'}
        </Link>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{meta.title}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm">
          <LevelTag level={meta.level} />
          <span className="flex items-center gap-1.5 text-muted">
            <Clock size={14} aria-hidden /> Khoảng {meta.minutes} phút
          </span>
          {solved && (
            <span className="flex items-center gap-1.5 text-good">
              <Check size={15} aria-hidden /> Đã giải
            </span>
          )}
          {lesson && (
            <Link to={`/lesson/${lesson.lesson.slug}`} className="link inline-flex items-center gap-1.5">
              <BookOpen size={14} aria-hidden /> Bài {lesson.lesson.id} {splitTitle(lesson.lesson.title).main}
            </Link>
          )}
          {meta.source && (
            <a href={meta.source.url} target="_blank" rel="noreferrer" className="link inline-flex items-center gap-1.5">
              Bài tương tự: {meta.source.name} <ExternalLink size={13} aria-hidden />
            </a>
          )}
        </div>
      </header>
      <ContentBoundary folder="exercises" id={meta.id}>
        <ExerciseBody id={meta.id} />
      </ContentBoundary>
      <Pager id={meta.id} />
    </div>
  )
}

function ExerciseBody({ id }: { id: string }) {
  const exercise = useContent('exercises', id, parseExercise)
  return (
    <div className="mt-7 grid gap-x-10 gap-y-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="min-w-0 space-y-6 [&_.prose]:text-[1.0625rem]">
        <LessonMarkdown slug={`exercise-${id}`} markdown={exercise.statement} />
        {exercise.language === 'python' && exercise.example !== '' && <CodeBlock title="Ví dụ" code={exercise.example} runnable={false} />}
        {exercise.language === 'sql' && (
          <>
            <section aria-label="Kết quả cần ra" className="widget rounded-md border border-line bg-surface font-sans">
              <p className="flex min-h-11 items-center border-b border-line px-4 text-sm text-muted">Kết quả cần ra</p>
              <Outputs outputs={readOutputs(exercise.expected)} />
            </section>
            {exercise.tables.length > 0 && <SchemaPanel names={exercise.tables} />}
          </>
        )}
      </div>
      <div className="min-w-0 [&_.prose]:text-[1.0625rem]">
        <ExerciseWorkspace exercise={exercise} />
      </div>
    </div>
  )
}

function Pager({ id }: { id: string }) {
  const index = exercises.findIndex((exercise) => exercise.id === id)
  const previous = exercises[index - 1]
  const next = exercises[index + 1]
  const style = 'flex min-h-14 items-center gap-3 rounded-md border border-line px-4 py-2.5 hover:border-control hover:bg-surface'
  return (
    <nav aria-label="Bài tập trước và sau" className="mt-12 grid gap-3 sm:grid-cols-2">
      {previous && (
        <Link to={`/practice/${previous.id}`} className={style}>
          <ArrowLeft size={18} className="shrink-0 text-muted" aria-hidden />
          <span className="text-[0.9375rem] font-medium">{previous.title}</span>
        </Link>
      )}
      {next && (
        <Link to={`/practice/${next.id}`} className={`${style} justify-end text-right sm:col-start-2`}>
          <span className="text-[0.9375rem] font-medium">{next.title}</span>
          <ArrowRight size={18} className="shrink-0 text-muted" aria-hidden />
        </Link>
      )}
    </nav>
  )
}
