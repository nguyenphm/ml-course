import { List, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { TocItem } from '../../hooks/useSections'
import { Dialog } from '../Dialog'
import { TableOfContents } from './TableOfContents'

/** Rung tay vài pixel không tính là đổi hướng cuộn. */
const JITTER = 12

/** true khi người học đang cuộn xuống để đọc tiếp; thành false khi cuộn lên hoặc đã tới cuối trang. */
function useReadingOn(): boolean {
  const [readingOn, setReadingOn] = useState(false)
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const moved = window.scrollY - last
      if (Math.abs(moved) < JITTER) return
      last = window.scrollY
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      setReadingOn(moved > 0 && !atEnd)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return readingOn
}

interface SectionsButtonProps {
  items: TocItem[]
  activeId?: string
  /** Dòng đầu của hộp thoại, ví dụ "Trong bài này". */
  title: string
}

/** Mục lục của màn hình hẹp: nút nổi mở hộp thoại. Nút ẩn đi khi người học đang đọc xuống, để không che chữ. */
export function SectionsButton({ items, activeId, title }: SectionsButtonProps) {
  const [open, setOpen] = useState(false)
  const hidden = useReadingOn()
  return (
    <div className="xl:hidden">
      <button
        type="button"
        className={`btn fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-20 rounded-full bg-bg px-4 shadow-lg transition-[translate,opacity] duration-200 ease-out focus-visible:pointer-events-auto focus-visible:translate-y-0 focus-visible:opacity-100 ${
          hidden ? 'pointer-events-none translate-y-4 opacity-0' : ''
        }`}
        onClick={() => setOpen(true)}
      >
        <List size={16} aria-hidden /> Mục lục
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        label="Mục lục"
        className="mx-auto mt-auto mb-0 max-h-[75dvh] w-full max-w-[32rem] overflow-y-auto rounded-t-xl border border-line bg-bg shadow-2xl sm:mb-6 sm:rounded-xl"
      >
        <div className="sticky top-0 flex items-center justify-between bg-bg py-2 pr-2 pl-5">
          <p className="font-medium">{title}</p>
          <button type="button" className="btn btn-icon" aria-label="Đóng mục lục" onClick={() => setOpen(false)}>
            <X size={20} aria-hidden />
          </button>
        </div>
        {/* Bấm một mục là đóng hộp thoại, trang cuộn tới mục đó ngay phía sau. */}
        <nav aria-label="Mục lục" className="px-5 pb-6" onClick={(event) => event.target instanceof HTMLAnchorElement && setOpen(false)}>
          <TableOfContents items={items} activeId={activeId} />
        </nav>
      </Dialog>
    </div>
  )
}
