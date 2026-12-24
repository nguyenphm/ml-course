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

  const { component: Component, title, description } = visualizer
  if (!Component) {
    return (
      <div data-visualizer={visualizerId} data-status="pending" className="widget rounded-md border border-dashed border-control p-5 font-sans">
        <p className="font-medium">{title}</p>
        <p className="mt-1 text-[0.9375rem] text-muted">{description}</p>
        <p className="mt-3 text-sm text-muted">Mô phỏng này chưa được xây dựng.</p>
      </div>
    )
  }

  return (
    <div data-visualizer={visualizerId} data-status="ready" className="widget font-sans text-base">
      <ErrorBoundary message="Mô phỏng này gặp lỗi. Tải lại trang để thử lại.">
        <Suspense fallback={<p className="py-10 text-center text-sm text-muted">Đang tải mô phỏng…</p>}>
          <Component />
        </Suspense>
      </ErrorBoundary>
    </div>
  )
}
