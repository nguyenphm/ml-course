import { useEffect, useRef, useState, type ComponentProps } from 'react'

interface ScrollAreaProps extends ComponentProps<'div'> {
  /** Đọc lên khi khung nhận focus, ví dụ "Công thức". */
  label: string
}

/** Tràn vài pixel thường chỉ là phần rìa vô hình của KaTeX. Làm mờ mép vì chừng đó thì che mất chữ số cuối. */
const TOLERANCE = 4

/**
 * Khung cuộn được bằng bàn phím, mờ dần ở phía còn nội dung. Chỉ nhận focus khi nội dung thật sự tràn, để không thêm
 * điểm dừng Tab thừa.
 */
export function ScrollArea({ label, className = '', children, ...props }: ScrollAreaProps) {
  const box = useRef<HTMLDivElement>(null)
  const [scrollable, setScrollable] = useState(false)

  useEffect(() => {
    const element = box.current
    if (!element) return
    const measure = () =>
      setScrollable(element.scrollWidth > element.clientWidth + TOLERANCE || element.scrollHeight > element.clientHeight + TOLERANCE)
    // ResizeObserver tự báo lần đầu, sau khi trình duyệt đã tính xong bố cục. Đo ngay tại đây thì trình duyệt phải tính
    // bố cục thêm một lần, rất chậm ở bài dài.
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    // Font tải xong làm chữ rộng ra mà không đổi kích thước khung, nên ResizeObserver không báo.
    document.fonts.addEventListener('loadingdone', measure)
    return () => {
      observer.disconnect()
      document.fonts.removeEventListener('loadingdone', measure)
    }
  }, [children, props.dangerouslySetInnerHTML?.__html])

  return (
    <div
      ref={box}
      className={`${className} ${scrollable ? 'scrollable' : ''}`}
      {...props}
      {...(scrollable && { tabIndex: 0, role: 'group', 'aria-label': `${label}, cuộn được` })}
    >
      {children}
    </div>
  )
}
