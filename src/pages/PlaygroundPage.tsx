import { useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { VisualizerSlot } from '../components/lesson/VisualizerSlot'
import { findVisualizer, lessonForVisualizer, visualizers } from '../components/visualizers/registry'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { splitTitle } from '../lib/curriculum'

export function PlaygroundPage() {
  // Mô phỏng đang mở nằm trên URL (?id=...) để chia sẻ được và nút Back hoạt động.
  const [params] = useSearchParams()
  const { id, title, description } = findVisualizer(params.get('id') ?? '') ?? visualizers[0]!
  const lesson = lessonForVisualizer(id)
  const current = useRef<HTMLAnchorElement>(null)
  useDocumentTitle(`Mô phỏng: ${title}`)

  // Trên mobile danh sách cuộn ngang, nên đưa mục đang chọn vào giữa khung nhìn của danh sách.
  useEffect(() => {
    const link = current.current
    const list = link?.closest('ul')
    if (link && list) list.scrollLeft = link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2
  }, [id])

  return (
    <div className="mx-auto max-w-[62rem] px-4 pt-8 pb-20 sm:px-8 sm:pt-12">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Mô phỏng tương tác</h1>
      <nav aria-label="Chọn mô phỏng" className="mt-6">
        <ul className="relative -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
          {visualizers.map((visualizer) => {
            const active = visualizer.id === id
            return (
              <li key={visualizer.id} className="shrink-0">
                <Link
                  ref={active ? current : undefined}
                  to={{ search: `?id=${visualizer.id}` }}
                  aria-current={active ? 'page' : undefined}
                  className={`btn font-normal ${active ? 'border-accent! bg-raised' : ''}`}
                >
                  {visualizer.title}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
      <p className="mt-5 max-w-[43rem] font-serif text-lg leading-relaxed">
        {description}{' '}
        {lesson && (
          <>
            Dùng trong bài{' '}
            <Link to={`/lesson/${lesson.lesson.slug}`} className="link">
              {lesson.lesson.id} {splitTitle(lesson.lesson.title).main}
            </Link>
            .
          </>
        )}
      </p>
      <div className="mt-5">
        <VisualizerSlot key={id} visualizerId={id} />
      </div>
    </div>
  )
}
