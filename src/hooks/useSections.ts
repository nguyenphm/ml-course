import { useEffect, useRef, useState, type RefObject } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'

export interface TocItem {
  id: string
  text: string
  level: 2 | 3
}

/** Khoảng cách từ mép trên màn hình tới dòng "đang đọc", ngay dưới header dính. */
const READING_LINE = 110

/**
 * Mục lục của trang, lấy từ các h2/h3 có id trong `container` (trừ tiêu đề nằm trong lời giải đang gập),
 * mục đang đọc, và việc cuộn tới mục ghi trong ?muc=. `revision` đổi khi nội dung được vẽ lại.
 */
export function useSections(container: RefObject<HTMLElement | null>, revision: string): { items: TocItem[]; activeId?: string } {
  const [items, setItems] = useState<TocItem[]>([])
  const [activeId, setActiveId] = useState<string>()
  const section = useSearchParams()[0].get('muc')
  const { key } = useLocation()
  // Mục vừa được chọn vẫn là mục đang đọc cho tới khi người học cuộn đi, kể cả khi trang quá ngắn
  // để đưa mục đó lên đầu màn hình.
  const chosen = useRef<{ id: string; scrollY: number }>(undefined)

  useEffect(() => {
    const headings = [...(container.current?.querySelectorAll<HTMLElement>('h2[id], h3[id]') ?? [])].filter(
      (heading) => !heading.closest('details'),
    )
    setItems(
      headings.map((heading) => ({
        id: heading.id,
        text: heading.textContent ?? '',
        level: heading.tagName === 'H2' ? 2 : 3,
      })),
    )

    let frame = 0
    const update = () => {
      frame = 0
      if (chosen.current && Math.abs(window.scrollY - chosen.current.scrollY) < 40) return
      chosen.current = undefined
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      const passed = headings.filter((heading) => heading.getBoundingClientRect().top <= READING_LINE)
      setActiveId((atBottom && window.scrollY > 0 ? headings.at(-1) : passed.at(-1))?.id)
    }
    const schedule = () => {
      frame ||= requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [container, revision])

  // `key` đổi mỗi lần bấm, nên bấm lại đúng link đang mở vẫn cuộn.
  useEffect(() => {
    const heading = section === null ? null : document.getElementById(section)
    if (!heading) return
    heading.closest('details')?.setAttribute('open', '')
    heading.scrollIntoView()
    heading.tabIndex = -1
    heading.focus({ preventScroll: true })
    chosen.current = { id: heading.id, scrollY: window.scrollY }
    setActiveId(heading.id)
  }, [section, key, revision])

  return { items, activeId }
}
