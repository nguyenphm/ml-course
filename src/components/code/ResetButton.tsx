import { RotateCcw, Undo2 } from 'lucide-react'
import { useState } from 'react'

interface ResetButtonProps {
  label: string
  text: string
  original: string
  onChange: (text: string) => void
  /** Chỉ còn icon trên màn hình hẹp, cho thanh công cụ có nhiều nút. */
  compact?: boolean
}

/** Nút đưa code về bản gốc. Bấm xong thì chính nút này thành "Hoàn tác", để lỡ tay vẫn lấy lại được bài đã viết. */
export function ResetButton({ label, text, original, onChange, compact = false }: ResetButtonProps) {
  const [discarded, setDiscarded] = useState<string>()
  const changed = text !== original
  if (!changed && discarded === undefined) return null
  const Icon = changed ? RotateCcw : Undo2

  return (
    <>
      <button
        type="button"
        className="btn btn-icon w-auto px-2.5 whitespace-nowrap"
        title={changed ? 'Bỏ các thay đổi, quay về code ban đầu' : 'Lấy lại code bạn vừa bỏ'}
        onClick={(event) => {
          // Người quen bấm đúp thì lần bấm thứ hai không được hoàn tác ngay lần thứ nhất.
          if (event.detail > 1) return
          setDiscarded(changed ? text : undefined)
          onChange(changed ? original : (discarded ?? original))
        }}
      >
        <Icon size={15} aria-hidden /> <span className={compact && changed ? 'max-sm:sr-only' : ''}>{changed ? label : 'Hoàn tác'}</span>
      </button>
      <span role="status" className="sr-only">
        {!changed && 'Đã quay về code ban đầu.'}
      </span>
    </>
  )
}
