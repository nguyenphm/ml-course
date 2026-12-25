import { Suspense } from 'react'
import { findVisualizer } from '../visualizers/registry'
import { ErrorBoundary } from '../ErrorBoundary'

/** Ánh xạ visualizerId sang component trong src/components/visualizers/registry.ts. */
export function VisualizerSlot({ visualizerId }: { visualizerId: string }) {
  const visualizer = findVisualizer(visualizerId)
  if (!visualizer) {
    return (
      <p role="alert" className="rounded-md border border-bad p-4 font-sans text-sm">
        Không tìm thấy visualizer có id <code>{visualizerId}</code>. Kiểm tra lại <code>visualizerId</code> của bài học.
      </p>
    )
  }

  const { component: Component, title } = visualizer
  return (
    <section data-visualizer={visualizerId} aria-label={title} className="widget overflow-hidden rounded-md border border-line bg-surface font-sans text-base">
      <p className="flex min-h-12 items-center border-b border-line px-4 text-sm text-muted">{title}</p>
      <div className="@container p-4 sm:p-5">
        <ErrorBoundary message="Mô phỏng này gặp lỗi. Tải lại trang để thử lại.">
          <Suspense fallback={<p className="grid min-h-96 place-items-center text-sm text-muted">Đang tải mô phỏng…</p>}>
            <Component />
          </Suspense>
        </ErrorBoundary>
      </div>
    </section>
  )
}
