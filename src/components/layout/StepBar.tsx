import { lessonEntries, modules, moduleColor } from '../../lib/curriculum'
import { countCompleted, type Progress } from '../../lib/progress'

/** 28 vạch, mỗi vạch một bài, nhóm theo module; vạch có màu là bài đã học xong. */
export function StepBar({ progress }: { progress: Progress }) {
  const done = countCompleted(progress)
  return (
    <div role="img" aria-label={`Đã học xong ${done} trên ${lessonEntries.length} bài`} className="flex h-2 gap-1.5">
      {modules.map((module) => (
        <span key={module.id} className="flex gap-0.5" style={{ flexGrow: module.lessons.length }}>
          {module.lessons.map((lesson) => (
            <span
              key={lesson.slug}
              className="flex-1 rounded-[2px]"
              style={{ background: progress.completed[lesson.slug] ? moduleColor(module.id) : 'var(--line)' }}
            />
          ))}
        </span>
      ))}
    </div>
  )
}
