import { Suspense, useState, type ReactNode } from 'react'
import { forgetFailure, type Folder } from '../lib/contentFiles'
import { ErrorBoundary } from './ErrorBoundary'

interface ContentBoundaryProps {
  folder: Folder
  id: string
  children: ReactNode
}

/** Bọc phần nội dung tải trễ. Mở lại trang hoặc bấm "Thử lại" mới tải lần nữa, không tự lặp khi mất mạng. */
export function ContentBoundary({ folder, id, children }: ContentBoundaryProps) {
  useState(() => forgetFailure(folder, id))
  return (
    <ErrorBoundary
      message="Không tải được nội dung. Có thể mạng đang gián đoạn, hoặc trang vừa được cập nhật và cần tải lại."
      onRetry={() => forgetFailure(folder, id)}
    >
      <Suspense fallback={<p className="py-16 text-center text-sm text-muted">Đang tải nội dung…</p>}>{children}</Suspense>
    </ErrorBoundary>
  )
}
