import { Download, Upload, X } from 'lucide-react'
import { useRef, useState, type ChangeEvent } from 'react'
import {
  countCompleted,
  mergeProgress,
  parseFile,
  replaceProgress,
  toFile,
  useProgress,
  useSaveFailed,
  type Progress,
} from '../../lib/progress'
import { Dialog } from '../Dialog'

function download(progress: Progress) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(toFile(progress), null, 2)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  // Locale "sv" cho ngày dạng YYYY-MM-DD theo giờ địa phương.
  link.download = `ml-course-tien-do-${new Date().toLocaleDateString('sv')}.json`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

const summarize = (progress: Progress) =>
  `${countCompleted(progress)} bài đã học xong, ${Object.keys(progress.quizzes).length} bài quiz, ${Object.keys(progress.notes).length} ghi chú`

const isEmpty = (progress: Progress) =>
  [progress.completed, progress.quizzes, progress.notes].every((record) => Object.keys(record).length === 0)

interface ProgressDialogProps {
  open: boolean
  onClose: () => void
}

export function ProgressDialog({ open, onClose }: ProgressDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      label="Dữ liệu học tập"
      className="m-auto w-[min(30rem,calc(100vw-1.5rem))] rounded-lg border border-line bg-bg shadow-2xl"
    >
      {open && <ProgressPanel onClose={onClose} />}
    </Dialog>
  )
}

function ProgressPanel({ onClose }: { onClose: () => void }) {
  const progress = useProgress()
  const saveFailed = useSaveFailed()
  const input = useRef<HTMLInputElement>(null)
  const [incoming, setIncoming] = useState<Progress>()
  /** Tiến độ ngay trước lần nhập gần nhất, để hoàn tác. */
  const [previous, setPrevious] = useState<Progress>()
  const [error, setError] = useState('')

  const readFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    // Xóa giá trị để chọn lại cùng một file vẫn kích hoạt sự kiện.
    event.target.value = ''
    if (!file) return
    setPrevious(undefined)
    const parsed = parseFile(await file.text())
    setIncoming(parsed ?? undefined)
    setError(parsed ? '' : `“${file.name}” không phải file tiến độ của khóa học này. Chọn file .json bạn đã xuất từ đây.`)
  }

  const accept = (apply: (value: Progress) => void) => {
    if (!incoming) return
    setPrevious(progress)
    apply(incoming)
    setIncoming(undefined)
  }

  return (
    <div className="flex flex-col gap-5 p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Dữ liệu học tập</h2>
        <button type="button" className="btn btn-icon -my-1 -mr-2" aria-label="Đóng" onClick={onClose}>
          <X size={18} aria-hidden />
        </button>
      </div>

      <p className="text-[0.9375rem] text-muted">
        Tiến độ, điểm quiz và ghi chú chỉ nằm trong trình duyệt này. Xuất ra file để sao lưu hoặc chuyển sang máy khác.
      </p>
      <p className="text-[0.9375rem]">Hiện có {summarize(progress)}.</p>
      {saveFailed && (
        <p role="alert" className="text-[0.9375rem] text-bad">
          Trình duyệt không cho lưu dữ liệu. Hãy xuất ra file trước khi đóng trang.
        </p>
      )}

      {incoming ? (
        <div className="space-y-3 rounded-md bg-surface p-4">
          <p className="text-[0.9375rem]">File bạn chọn có {summarize(incoming)}.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" onClick={() => accept(mergeProgress)}>
              {isEmpty(progress) ? 'Nhập' : 'Gộp vào tiến độ hiện tại'}
            </button>
            {!isEmpty(progress) && (
              <button type="button" className="btn" onClick={() => accept(replaceProgress)}>
                Thay toàn bộ tiến độ hiện tại
              </button>
            )}
            <button type="button" className="btn" onClick={() => setIncoming(undefined)}>
              Hủy
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-primary" onClick={() => download(progress)}>
            <Download size={16} aria-hidden /> Xuất file JSON
          </button>
          <button type="button" className="btn" onClick={() => input.current?.click()}>
            <Upload size={16} aria-hidden /> Nhập từ file
          </button>
        </div>
      )}
      <input
        ref={input}
        type="file"
        accept=".json,application/json"
        aria-label="File tiến độ"
        hidden
        onChange={(event) => void readFile(event)}
      />

      <div aria-live="polite" className="text-[0.9375rem] empty:hidden">
        {error && <p className="text-bad">{error}</p>}
        {previous && (
          <p className="flex flex-wrap items-center gap-x-3">
            Đã nhập tiến độ từ file.
            <button
              type="button"
              className="link min-h-10"
              onClick={() => {
                replaceProgress(previous)
                setPrevious(undefined)
              }}
            >
              Hoàn tác
            </button>
          </p>
        )}
      </div>
    </div>
  )
}
