import { Dialog } from '../Dialog'
import { SearchPanel } from './SearchPanel'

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
      {open && <SearchPanel onClose={onClose} />}
    </Dialog>
  )
}
