import { lazy, Suspense } from 'react'
import { Dialog } from '../Dialog'

// Chỉ mục tìm kiếm gồm cả bài tập, công thức và thuật ngữ nên chỉ tải khi người học mở ô tìm kiếm.
const SearchPanel = lazy(() => import('./SearchPanel').then((module) => ({ default: module.SearchPanel })))

interface SearchDialogProps {
  open: boolean
  onClose: () => void
}

export function SearchDialog({ open, onClose }: SearchDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      label="Tìm trong khóa học"
      className="mx-auto mt-[10vh] max-h-[75vh] w-[min(42rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-lg border border-line bg-bg shadow-2xl open:flex"
    >
      {open && (
        <Suspense fallback={<p className="px-4 py-4 text-sm text-muted">Đang mở ô tìm kiếm…</p>}>
          <SearchPanel onClose={onClose} />
        </Suspense>
      )}
    </Dialog>
  )
}
