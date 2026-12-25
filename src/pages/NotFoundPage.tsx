import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function NotFoundPage() {
  useDocumentTitle('Không tìm thấy trang')
  return (
    <div className="mx-auto max-w-xl px-4 py-24 sm:px-8">
      <h1 className="text-3xl font-semibold tracking-tight">Không tìm thấy trang này</h1>
      <p className="mt-4 text-muted">Đường dẫn có thể bị gõ sai, hoặc bài học đã đổi địa chỉ.</p>
      <Link to="/" className="btn btn-primary mt-8">
        Về trang tổng quan
      </Link>
    </div>
  )
}
