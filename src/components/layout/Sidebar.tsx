import { ChevronRight, House, SlidersHorizontal } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { NavLink, useParams } from 'react-router-dom'
import { findLesson, lessonEntries, moduleColor, modules, splitTitle } from '../../lib/curriculum'
import { countCompleted, nextLesson, useProgress } from '../../lib/progress'
import { LessonDot } from '../LessonDot'
import { StepBar } from './StepBar'

const topLink = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-10 items-center gap-2.5 rounded-md px-3 text-sm ${isActive ? 'bg-raised font-medium' : 'text-muted hover:text-text'}`

/** `shown`: false khi nằm trong drawer đang đóng. */
export function Sidebar({ shown = true }: { shown?: boolean }) {
  const progress = useProgress()
  const { slug } = useParams()
  const currentModule = findLesson(slug)?.module.id
  const [open, setOpen] = useState<ReadonlySet<number>>(
    () => new Set([currentModule ?? nextLesson(progress)?.module.id ?? 0]),
  )
  const [lastModule, setLastModule] = useState(currentModule)
  const id = useId()
  const nav = useRef<HTMLElement>(null)

  // Đưa bài đang mở vào tầm nhìn; chờ một frame để drawer và danh sách bài kịp hiện ra.
  useEffect(() => {
    if (!shown) return
    const frame = requestAnimationFrame(() =>
      nav.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' }),
    )
    return () => cancelAnimationFrame(frame)
  }, [slug, shown])

  // Chuyển sang bài ở module khác thì mở module đó, các module đang mở giữ nguyên.
  if (currentModule !== lastModule) {
    setLastModule(currentModule)
    if (currentModule !== undefined) setOpen(new Set([...open, currentModule]))
  }

  const toggle = (moduleId: number) => {
    const next = new Set(open)
    if (!next.delete(moduleId)) next.add(moduleId)
    setOpen(next)
  }

  return (
    <nav ref={nav} aria-label="Lộ trình khóa học" className="flex flex-col gap-6 px-3 py-5">
      <div className="space-y-0.5">
        <NavLink to="/" end className={topLink}>
          <House size={16} aria-hidden /> Tổng quan
        </NavLink>
        <NavLink to="/playground" className={topLink}>
          <SlidersHorizontal size={16} aria-hidden /> Mô phỏng tương tác
        </NavLink>
      </div>

      <div className="px-3">
        <p className="mb-2 flex justify-between text-sm tabular-nums">
          <span className="text-muted">Tiến độ</span>
          {countCompleted(progress)}/{lessonEntries.length} bài
        </p>
        <StepBar progress={progress} />
      </div>

      <ul className="space-y-1">
        {modules.map((module) => {
          const expanded = open.has(module.id)
          const percent = Math.round((countCompleted(progress, module) / module.lessons.length) * 100)
          return (
            <li key={module.id}>
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={`${id}-${module.id}`}
                onClick={() => toggle(module.id)}
                className="flex min-h-11 w-full items-start gap-2 rounded-md px-3 py-2.5 text-left text-sm font-medium hover:bg-surface"
              >
                <ChevronRight
                  size={15}
                  aria-hidden
                  className={`mt-0.5 shrink-0 text-muted transition-transform duration-150 ease-out ${expanded ? 'rotate-90' : ''}`}
                />
                <span className="min-w-0 flex-1">
                  <span style={{ color: moduleColor(module.id) }}>{module.id}.</span> {module.title}
                </span>
                <span className="shrink-0 font-normal text-muted tabular-nums">
                  {percent}%<span className="sr-only"> hoàn thành</span>
                </span>
              </button>
              <ul id={`${id}-${module.id}`} hidden={!expanded} className="pt-0.5 pb-3">
                {module.lessons.map((lesson) => (
                  <li key={lesson.slug}>
                    <NavLink
                      to={`/lesson/${lesson.slug}`}
                      className={({ isActive }) =>
                        `flex min-h-10 items-start gap-2.5 rounded-md py-2 pr-3 pl-8 text-sm leading-6 ${isActive ? 'bg-raised font-medium' : 'text-muted hover:text-text'}`
                      }
                    >
                      <span className="flex h-6 items-center">
                        <LessonDot color={moduleColor(module.id)} done={progress.completed[lesson.slug] !== undefined} />
                      </span>
                      <span className="min-w-0">{splitTitle(lesson.title).main}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
