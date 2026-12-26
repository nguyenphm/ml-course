import { Component, type ReactNode } from 'react'

interface Props {
  message: string
  /** Có thì hiện thêm nút thử lại, dựng lại phần này mà không tải lại cả trang. */
  onRetry?: () => void
  /** Lề của khung báo lỗi, khi chỗ đặt nó không có sẵn lề. */
  className?: string
  children: ReactNode
}

/** Giữ lỗi trong một phần của trang, để phần còn lại vẫn dùng được. */
export class ErrorBoundary extends Component<Props, { failed: boolean }> {
  override state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  override render() {
    if (!this.state.failed) return this.props.children
    return (
      <div role="alert" className={`rounded-md border border-bad p-4 font-sans text-sm ${this.props.className ?? ''}`}>
        <p>{this.props.message}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {this.props.onRetry && (
            <button
              type="button"
              className="btn"
              onClick={() => {
                this.props.onRetry?.()
                this.setState({ failed: false })
              }}
            >
              Thử lại
            </button>
          )}
          <button type="button" className="btn" onClick={() => location.reload()}>
            Tải lại trang
          </button>
        </div>
      </div>
    )
  }
}
