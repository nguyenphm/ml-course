import { Download, Upload, X } from 'lucide-react'
import { useRef, useState, type ChangeEvent } from 'react'
import { parseFile, restoreBackup, toFile, useBackup, type Backup } from '../../lib/backup'
import { download } from '../../lib/download'
import { countCompleted } from '../../lib/progress'
import { useSaveFailed } from '../../lib/store'
import { Dialog } from '../Dialog'

const exportFile = (backup: Backup) =>
  // Locale "sv" cho ngày dạng YYYY-MM-DD theo giờ địa phương.
  download(`ml-course-tien-do-${new Date().toLocaleDateString('sv')}.json`, JSON.stringify(toFile(backup), null, 2), 'application/json')

const size = (record: object) => Object.keys(record).length
const summarize = (backup: Backup) =>
  [
    `${countCompleted(backup)} bài đã học xong`,
    `${size(backup.quizzes)} bài quiz`,
    `${size(backup.solved) + size(backup.problems)} bài tập đã giải`,
    `${size(backup.notes)} ghi chú`,
    `${size(backup.notebooks)} notebook`,
  ].join(', ')

const isEmpty = (backup: Backup) => Object.values(backup).every((record) => size(record) === 0)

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
  const backup = useBackup()
  const saveFailed = useSaveFailed()
  const input = useRef<HTMLInputElement>(null)
  const [incoming, setIncoming] = useState<Backup>()
  /** Dữ liệu ngay trước lần nhập gần nhất, để hoàn tác. */
  const [previous, setPrevious] = useState<Backup>()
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

  const accept = (how: 'merge' | 'replace') => {
    if (!incoming) return
    setPrevious(backup)
    restoreBackup(incoming, how)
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
        Tiến độ, điểm quiz, ghi chú, code và notebook của bạn chỉ nằm trong trình duyệt này. Xuất ra file để sao lưu hoặc chuyển sang máy khác.
      </p>
      <p className="text-[0.9375rem]">Hiện có {summarize(backup)}.</p>
      {saveFailed && (
        <p role="alert" className="text-[0.9375rem] text-bad">
          Trình duyệt không cho lưu dữ liệu. Hãy xuất ra file trước khi đóng trang.
        </p>
      )}

      {incoming ? (
        <div className="space-y-3 rounded-md bg-surface p-4">
          <p className="text-[0.9375rem]">File bạn chọn có {summarize(incoming)}.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" onClick={() => accept('merge')}>
              {isEmpty(backup) ? 'Nhập' : 'Gộp vào tiến độ hiện tại'}
            </button>
            {!isEmpty(backup) && (
              <button type="button" className="btn" onClick={() => accept('replace')}>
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
          <button type="button" className="btn btn-primary" onClick={() => exportFile(backup)}>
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
                restoreBackup(previous, 'replace')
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
