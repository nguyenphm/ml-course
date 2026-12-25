import { Component, type ReactNode } from 'react'

interface Props {
  message: string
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
      <div role="alert" className="rounded-md border border-bad p-4 font-sans text-sm">
        <p>{this.props.message}</p>
        <button type="button" className="btn mt-3" onClick={() => location.reload()}>
          Tải lại trang
        </button>
      </div>
    )
  }
}
