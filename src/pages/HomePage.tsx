import { Dumbbell, NotebookPen, Play, Sigma, SlidersHorizontal, SquarePen, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import counts from 'virtual:content-counts'
import { DescentMap } from '../components/home/DescentMap'
import { LessonDot } from '../components/LessonDot'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import {
  findLesson,
  isExtra,
  lessonEntries,
  lessonGroups,
  mainEntries,
  mainMinutes,
  moduleColor,
  modules,
  splitTitle,
  totalMinutes,
  type Lesson,
  type Module,
} from '../lib/curriculum'
import { countCompleted, nextLesson, quizScore, useProgress, type Progress } from '../lib/progress'

/** Ba điểm xuất phát, để người đã biết một phần không phải học lại từ đầu. */
const STARTS = [
  { slug: 'machine-learning-la-gi', who: 'Mình chưa biết gì', advice: 'Chưa từng lập trình, chưa rõ ML là gì. Đi theo thứ tự từ bài đầu.' },
  { slug: 'python-cho-ml', who: 'Mình biết Python cơ bản', advice: 'Viết được vòng lặp và hàm. Bỏ qua phần nhập môn lập trình.' },
  { slug: 'hoi-quy-tuyen-tinh', who: 'Mình vững toán và NumPy', advice: 'Biết đạo hàm, ma trận, xác suất. Vào thẳng các thuật toán.' },
]

const TOOLS: { to: string; icon: LucideIcon; label: string; detail: string }[] = [
  { to: '/practice', icon: Dumbbell, label: `${counts.exercises} bài tập code`, detail: 'Python và SQL, chấm ngay trong trình duyệt' },
  { to: '/practice?loai=toan', icon: SquarePen, label: `${counts.problems} bài tập toán`, detail: 'Có đáp án và lời giải từng bước' },
  { to: '/notebook', icon: NotebookPen, label: 'Notebook', detail: 'Viết và chạy Python, không cần cài gì' },
  { to: '/formulas', icon: Sigma, label: `${counts.formulas} công thức`, detail: 'Tra nhanh, có cả mẫu câu SQL chạy được' },
  { to: '/videos', icon: Play, label: `${counts.videos} video`, detail: 'Chọn sẵn cho từng bài, có tiếng Việt' },
  { to: '/playground', icon: SlidersHorizontal, label: 'Mô phỏng tương tác', detail: 'Kéo, chỉnh và xem thuật toán chạy' },
]

const mainHours = Math.round(mainMinutes / 60)
/** Làm tròn tới hàng chục, vì phần tự làm mỗi người một khác. */
const allHours = Math.round((totalMinutes + counts.practiceMinutes) / 600) * 10

export function HomePage() {
  useDocumentTitle()
  const progress = useProgress()
  const next = nextLesson(progress)
  const started = countCompleted(progress) > 0
  const missed = Object.keys(progress.missed).length

  return (
    <div className="mx-auto max-w-[68rem] px-4 pt-8 pb-24 sm:px-8 sm:pt-12">
      <h1 className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl xl:text-[2.75rem] xl:leading-[1.15]">
        Học Machine Learning Engineering <span className="md:block">từ con số{'\u00a0'}0 tới production</span>
      </h1>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
        <p className="max-w-[43rem] font-serif text-xl leading-relaxed text-muted">
          Lộ trình chính có {mainEntries.length} bài trong {modules.length} module, khoảng {mainHours} giờ để đọc và chạy code. Thêm{' '}
          {lessonEntries.length - mainEntries.length} bài đào sâu, để dành khi cần tới. Học và làm hết mọi thứ, kể cả bốn dự án, thì chừng{' '}
          {allHours} giờ. Bắt đầu ở nơi loss còn cao, mỗi bài là một bước xuống gần đích hơn.
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          {next ? (
            <Link to={`/lesson/${next.lesson.slug}`} className="btn btn-primary min-h-12 px-5 text-base">
              {started ? `Học tiếp bài ${next.lesson.id}` : 'Bắt đầu bài đầu tiên'}
            </Link>
          ) : (
            <p className="text-base font-medium">Bạn đã học xong cả {lessonEntries.length} bài.</p>
          )}
          {missed > 0 && (
            <Link to="/practice?loai=on-lai" className="link">
              Ôn lại {missed} câu từng làm sai
            </Link>
          )}
        </div>
      </div>

      <div className="mt-6">
        <DescentMap progress={progress} next={next} />
      </div>

      {!started && (
        <section aria-labelledby="bat-dau" className="mt-12">
          <h2 id="bat-dau" className="text-xl font-semibold">
            Bắt đầu từ đâu?
          </h2>
          <ul className="mt-4 grid gap-3 md:grid-cols-3">
            {STARTS.map(({ slug, who, advice }) => {
              const start = findLesson(slug)
              return (
                start && (
                  <li key={slug}>
                    <Link to={`/lesson/${slug}`} className="flex h-full flex-col rounded-md border border-line px-4 py-3.5 hover:border-control hover:bg-surface">
                      <span className="font-medium">{who}</span>
                      <span className="mt-1 mb-3 text-[0.9375rem] text-muted">{advice}</span>
                      <span className="link mt-auto text-sm">
                        Bài {start.lesson.id} {splitTitle(start.lesson.title).main}
                      </span>
                    </Link>
                  </li>
                )
              )
            })}
          </ul>
        </section>
      )}

      <section aria-labelledby="cong-cu" className="mt-12">
        <h2 id="cong-cu" className="text-xl font-semibold">
          Học bằng cách làm
        </h2>
        <ul className="-mx-3 mt-3 grid gap-x-4 sm:grid-cols-2 xl:grid-cols-3">
          {TOOLS.map(({ to, icon: Icon, label, detail }) => (
            <li key={to}>
              <Link to={to} className="flex gap-3 rounded-md px-3 py-2.5 hover:bg-surface">
                <Icon size={18} className="mt-1 shrink-0 text-accent" aria-hidden />
                <span>
                  <span className="block font-medium">{label}</span>
                  <span className="block text-sm text-muted">{detail}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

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
      <div className="space-y-5">
        {lessonGroups(module).map((group) => (
          <div key={group.title ?? 'all'}>
            {group.title && <h3 className="mb-1 text-sm font-medium text-muted">{group.title}</h3>}
            <ul className="-mx-3">
              {group.lessons.map((lesson) => (
                <LessonRow key={lesson.slug} lesson={lesson} color={color} progress={progress} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

function LessonRow({ lesson, color, progress }: { lesson: Lesson; color: string; progress: Progress }) {
  const { main, term } = splitTitle(lesson.title)
  const score = quizScore(progress, lesson.slug)
  return (
    <li>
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
          {isExtra(lesson) && <span className="block">Đào sâu</span>}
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
}
