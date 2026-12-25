import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { lessonEntries, moduleColor, splitTitle, type LessonEntry } from '../../lib/curriculum'
import type { Progress } from '../../lib/progress'
import { contours, lessonPoints, trajectoryPath } from './descent'

// Đường đi chỉ vẽ dần ở lần đầu mở trang chủ, các lần quay lại hiện ngay.
let introPlayed = false

interface DescentMapProps {
  progress: Progress
  next: LessonEntry | undefined
}

/**
 * Lối tắt bằng chuột và cảm ứng tới mọi bài học. Danh sách module bên dưới có đủ các link này
 * nên bản đồ được ẩn khỏi trình đọc màn hình và thứ tự Tab, để không phải nghe hai lần.
 */
export function DescentMap({ progress, next }: DescentMapProps) {
  const [hovered, setHovered] = useState<LessonEntry>()
  const [intro] = useState(() => !introPlayed)
  useEffect(() => {
    introPlayed = true
  }, [])

  const shown = hovered ?? next
  return (
    <div aria-hidden className="select-none">
      <div className="relative h-80 sm:h-[26rem]">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="map-contours absolute inset-0 size-full">
          {contours.map(({ d, color }) => (
            <path key={d} d={d} fill="none" strokeWidth={1.25} vectorEffect="non-scaling-stroke" style={{ stroke: color }} />
          ))}
        </svg>
        <div className={intro ? 'map-intro absolute inset-0' : 'absolute inset-0'}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
            <path d={trajectoryPath} fill="none" strokeWidth={2} vectorEffect="non-scaling-stroke" className="stroke-muted" />
          </svg>
          {lessonEntries.map((entry, index) => {
            const { lesson, module } = entry
            const point = lessonPoints[index]!
            const done = progress.completed[lesson.slug] !== undefined
            const startsModule = module.lessons[0] === lesson
            return (
              <Link
                key={lesson.slug}
                to={`/lesson/${lesson.slug}`}
                tabIndex={-1}
                className="map-node"
                data-start={startsModule || undefined}
                data-done={done || undefined}
                data-next={entry === next || undefined}
                style={{ left: `${point.x}%`, top: `${point.y}%`, '--node': moduleColor(module.id) }}
                onPointerEnter={() => setHovered(entry)}
                onPointerLeave={() => setHovered(undefined)}
              >
                <span className="map-dot">{startsModule && module.id}</span>
              </Link>
            )
          })}
        </div>
      </div>
      <p className="mt-3 min-h-6 text-sm text-muted">
        {shown && (
          <>
            {hovered ? `Module ${shown.module.id}, bài ${shown.lesson.id}: ` : `Bài tiếp theo, ${shown.lesson.id}: `}
            <span className="text-text">{splitTitle(shown.lesson.title).main}</span>
          </>
        )}
      </p>
    </div>
  )
}
