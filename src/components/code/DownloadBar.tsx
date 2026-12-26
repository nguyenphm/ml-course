import { fixed } from '../../lib/number'
import type { DownloadProgress } from '../../lib/run/protocol'

export const LOADING_TEXT = {
  python: 'Đang tải Python. Chỉ lần đầu phải chờ lâu, các lần sau trình duyệt đã có sẵn.',
  sql: 'Đang tải SQLite và dữ liệu mẫu…',
}

const MEGABYTE = 1e6

/** Đã tải được bao nhiêu MB. Con số đổi liên tục nên không nằm trong vùng tự đọc to của trình đọc màn hình. */
export function DownloadBar({ loaded, total }: DownloadProgress) {
  // Các file nhỏ trả lời trước, lúc chưa biết cỡ của file lớn thì chưa có gì đáng hiện.
  if (total < MEGABYTE) return null
  return (
    <div className="px-4 pt-2 pb-3">
      <div
        role="progressbar"
        aria-label="Tải Python"
        aria-valuenow={Math.round((100 * loaded) / total)}
        className="h-1 overflow-hidden rounded-full bg-raised"
      >
        <div className="h-full origin-left bg-accent transition-transform duration-150 ease-linear" style={{ transform: `scaleX(${loaded / total})` }} />
      </div>
      <p className="mt-1.5 text-xs text-muted tabular-nums">
        Đã tải {fixed(loaded / MEGABYTE, 1)}
        {loaded < total ? ` trên ${fixed(total / MEGABYTE, 1)} MB` : ' MB, đang khởi động…'}
      </p>
    </div>
  )
}
