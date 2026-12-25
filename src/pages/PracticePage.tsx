import { Clock } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { DoneMark, LevelTag } from '../components/Tag'
import { Choices } from '../components/visualizers/kit/controls'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { exercises, problemCount, problemSets, tracks, type Track } from '../lib/catalog'
import type { Level } from '../lib/content/exercise'
import type { ProblemSetMeta } from '../lib/content/problemSet'
import { findLesson, moduleColor, modules, splitTitle } from '../lib/curriculum'
import { useProgress, type Progress } from '../lib/progress'

type Filter = Level | 'tất cả'
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'tất cả', label: 'Tất cả' },
  { id: 'dễ', label: 'Dễ' },
  { id: 'vừa', label: 'Vừa' },
  { id: 'khó', label: 'Khó' },
]

const ReviewList = lazy(() => import('../components/practice/ReviewList').then((module) => ({ default: module.ReviewList })))

type View = 'code' | 'toan' | 'on-lai'

export function PracticePage() {
  useDocumentTitle('Luyện tập')
  const [params, setParams] = useSearchParams()
  const kind = params.get('loai')
  const view: View = kind === 'toan' || kind === 'on-lai' ? kind : 'code'
  const progress = useProgress()
  const solved = exercises.filter(({ id }) => progress.solved[id]).length
  const doneProblems = problemSets.reduce((sum, set) => sum + countDone(progress, set), 0)

  return (
    <div className="mx-auto max-w-[62rem] px-4 pt-8 pb-24 sm:px-8 sm:pt-12">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Luyện tập</h1>
      <p className="mt-4 max-w-[43rem] font-serif text-xl leading-relaxed text-muted">
        Đọc hiểu và làm được là hai việc khác nhau. Mỗi bài ở đây chấm ngay trong trình duyệt, có gợi ý khi bí và lời giải để đối chiếu.
      </p>
      <div className="mt-7">
        <Choices
          label="Loại bài"
          hideLabel
          options={[
            { id: 'code', label: `Bài tập code (${solved}/${exercises.length})` },
            { id: 'toan', label: `Bài tập toán (${doneProblems}/${problemCount})` },
            { id: 'on-lai', label: `Câu cần ôn lại (${Object.keys(progress.missed).length})` },
          ]}
          value={view}
          onChange={(id) => setParams(id === 'code' ? {} : { loai: id }, { replace: true })}
        />
      </div>
      {view === 'code' && <CodeTracks progress={progress} />}
      {view === 'toan' && <MathSets progress={progress} />}
      {view === 'on-lai' && (
        <Suspense>
          <ReviewList />
        </Suspense>
      )}
    </div>
  )
}

function CodeTracks({ progress }: { progress: Progress }) {
  const [level, setLevel] = useState<Filter>('tất cả')
  const [onlyLeft, setOnlyLeft] = useState(false)
  const shown = tracks
    .map((track) => ({
      ...track,
      visible: track.exercises.filter(
        (exercise) => (level === 'tất cả' || exercise.level === level) && !(onlyLeft && progress.solved[exercise.id]),
      ),
    }))
    .filter(({ visible }) => visible.length > 0)

  return (
    <>
      <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-3">
        <Choices label="Độ khó" options={FILTERS} value={level} onChange={setLevel} />
        <label className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm">
          <input type="checkbox" className="size-4.5 accent-accent" checked={onlyLeft} onChange={(event) => setOnlyLeft(event.target.checked)} />
          Chỉ hiện bài chưa giải
        </label>
      </div>
      <div className="mt-10 space-y-12">
        {shown.map((track) => (
          <TrackSection key={track.id} track={track} visible={track.visible} progress={progress} />
        ))}
        {shown.length === 0 && <p className="text-muted">Không còn bài nào khớp với bộ lọc này.</p>}
      </div>
    </>
  )
}

function TrackSection({ track, visible, progress }: { track: Track; visible: Track['exercises']; progress: Progress }) {
  const solved = track.exercises.filter(({ id }) => progress.solved[id]).length
  return (
    <section aria-labelledby={`track-${track.id}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b-2 border-line pb-2">
        <h2 id={`track-${track.id}`} className="text-xl font-semibold">
          {track.title}
        </h2>
        <p className="text-sm text-muted tabular-nums">
          Đã giải {solved}/{track.exercises.length}
        </p>
      </div>
      <p className="mt-2 text-[0.9375rem] text-muted">{track.description}</p>
      <ul className="-mx-3 mt-2">
        {visible.map((exercise) => {
          const lesson = findLesson(exercise.lesson)
          return (
            <li key={exercise.id}>
              <Link to={`/practice/${exercise.id}`} className="flex items-center gap-3 rounded-md px-3 py-2.5 hover:bg-surface">
                <DoneMark done={progress.solved[exercise.id] !== undefined} />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{exercise.title}</span>
                  {lesson && (
                    <span className="block text-sm text-muted">
                      Theo bài {lesson.lesson.id} {splitTitle(lesson.lesson.title).main}
                    </span>
                  )}
                </span>
                <span className="hidden items-center gap-1.5 text-sm text-muted tabular-nums sm:flex">
                  <Clock size={14} aria-hidden /> {exercise.minutes} phút
                </span>
                <span className="w-9 text-right">
                  <LevelTag level={exercise.level} />
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

const countDone = (progress: Progress, set: ProblemSetMeta) => Object.keys(progress.problems).filter((key) => key.startsWith(`${set.id}/`)).length

function MathSets({ progress }: { progress: Progress }) {
  const groups = modules
    .map((module) => ({ module, sets: problemSets.filter((set) => findLesson(set.lesson)?.module.id === module.id) }))
    .filter(({ sets }) => sets.length > 0)
  return (
    <div className="mt-10 space-y-12">
      {groups.map(({ module, sets }) => (
        <section key={module.id} aria-labelledby={`sets-${module.id}`}>
          <h2 id={`sets-${module.id}`} className="border-b-2 pb-2 text-xl font-semibold" style={{ borderColor: moduleColor(module.id) }}>
            {module.title}
          </h2>
          <ul className="-mx-3 mt-2">
            {sets.map((set) => {
              const done = countDone(progress, set)
              return (
                <li key={set.id}>
                  <Link to={`/problems/${set.id}`} className="flex gap-3 rounded-md px-3 py-2.5 hover:bg-surface">
                    <span className="flex h-6 items-center">
                      <DoneMark done={done >= set.count} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{set.title}</span>
                      <span className="block text-sm text-muted">{set.description}</span>
                    </span>
                    <span className="shrink-0 text-sm leading-6 text-muted tabular-nums">
                      {done}/{set.count} bài
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
