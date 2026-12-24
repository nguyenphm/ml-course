import { Link } from 'react-router-dom'
import { VisualizerSlot } from '../components/lesson/VisualizerSlot'
import { lessonForVisualizer, visualizers } from '../components/visualizers/registry'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { splitTitle } from '../lib/curriculum'

export function PlaygroundPage() {
  useDocumentTitle('Mô phỏng tương tác')
  return (
    <div className="mx-auto max-w-[60rem] px-4 pt-8 pb-20 sm:px-8 sm:pt-12">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Mô phỏng tương tác</h1>
      <p className="mt-4 max-w-[43rem] font-serif text-xl leading-relaxed">
        {visualizers.length} mô phỏng đi kèm các bài học, gom về một chỗ để bạn thử lại bất cứ lúc nào.
      </p>
      <ul className="mt-10 space-y-8">
        {visualizers.map(({ id }) => {
          const entry = lessonForVisualizer(id)
          return (
            <li key={id}>
              <VisualizerSlot visualizerId={id} />
              {entry && (
                <p className="mt-2 text-sm text-muted">
                  Dùng trong bài{' '}
                  <Link to={`/lesson/${entry.lesson.slug}`} className="link">
                    {entry.lesson.id} {splitTitle(entry.lesson.title).main}
                  </Link>
                </p>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
