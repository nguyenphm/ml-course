import { SlidersHorizontal } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DescentMap } from '../components/home/DescentMap'
import { LessonDot } from '../components/LessonDot'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { lessonEntries, moduleColor, modules, splitTitle, totalMinutes, type Module } from '../lib/curriculum'
import { countCompleted, nextLesson, quizScore, useProgress, type Progress } from '../lib/progress'

export function HomePage() {
  useDocumentTitle()
  const progress = useProgress()
  const next = nextLesson(progress)
  const started = countCompleted(progress) > 0

  return (
    <div className="mx-auto max-w-[68rem] px-4 pt-8 pb-24 sm:px-8 sm:pt-12">
      <h1 className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl xl:text-[2.75rem] xl:leading-[1.15]">
        Học Machine Learning Engineering <span className="md:block">từ con số{'\u00a0'}0 tới production</span>
      </h1>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
        <p className="max-w-[43rem] font-serif text-xl leading-relaxed text-muted">
          {lessonEntries.length} bài học trong {modules.length} module, khoảng {Math.round(totalMinutes / 60)} giờ. Bắt đầu ở nơi loss
          còn cao, mỗi bài là một bước xuống gần đích hơn.
        </p>
        {next ? (
          <Link to={`/lesson/${next.lesson.slug}`} className="btn btn-primary min-h-12 px-5 text-base">
            {started ? `Học tiếp bài ${next.lesson.id}` : 'Bắt đầu bài đầu tiên'}
          </Link>
        ) : (
          <p className="text-base font-medium">Bạn đã học xong cả {lessonEntries.length} bài.</p>
        )}
      </div>

      <div className="mt-6">
        <DescentMap progress={progress} next={next} />
      </div>

      <div className="mt-14 space-y-14">
        {modules.map((module) => (
          <ModuleSection key={module.id} module={module} progress={progress} />
        ))}
      </div>
    </div>
  )
}

function ModuleSection({ module, progress }: { module: Module; progress: Progress }) {
  const color = moduleColor(module.id)
  return (
    <section
      aria-labelledby={`module-${module.id}`}
      className="grid gap-x-12 gap-y-5 border-t-2 pt-6 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]"
      style={{ borderColor: color }}
    >
      <div>
        <h2 id={`module-${module.id}`} className="text-xl leading-snug font-semibold">
          <span style={{ color }}>{module.id}.</span> {module.title}
        </h2>
        <p className="mt-2 text-[0.9375rem] text-muted">{module.description}</p>
        <p className="mt-3 text-sm tabular-nums">
          Đã học {countCompleted(progress, module)}/{module.lessons.length} bài
        </p>
      </div>
      <ul className="-mx-3">
        {module.lessons.map((lesson) => {
          const { main, term } = splitTitle(lesson.title)
          const score = quizScore(progress, lesson.slug)
          return (
            <li key={lesson.slug}>
              <Link to={`/lesson/${lesson.slug}`} className="flex gap-3 rounded-md px-3 py-3 hover:bg-surface">
                <span className="flex h-6 items-center">
                  <LessonDot color={color} done={progress.completed[lesson.slug] !== undefined} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">
                    {lesson.id} {main}
                  </span>
                  {term && (
                    <span lang="en" className="block text-sm text-muted">
                      {term}
                    </span>
                  )}
                </span>
                <span className="shrink-0 text-right text-sm leading-6 text-muted tabular-nums">
                  {lesson.estimatedMinutes} phút
                  {score && (
                    <span className="block">
                      Quiz {score.best}/{score.total}
                    </span>
                  )}
                  {lesson.visualizerId && (
                    <span className="flex items-center justify-end gap-1.5">
                      <SlidersHorizontal size={13} aria-hidden /> Mô phỏng
                    </span>
                  )}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
