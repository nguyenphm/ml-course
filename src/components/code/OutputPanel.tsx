import { Lightbulb } from 'lucide-react'
import { explainError } from '../../lib/python/errorHelp'
import type { CellOutput } from '../../lib/run/output'
import type { DownloadProgress } from '../../lib/run/protocol'
import { ScrollArea } from '../ScrollArea'
import { DataTable } from './DataTable'
import { DownloadBar, LOADING_TEXT } from './DownloadBar'
import type { RunStatus } from './useRun'

export type Language = 'python' | 'sql'

const STATUS_TEXT: Record<Exclude<RunStatus, 'idle' | 'loading' | 'error' | 'unavailable'>, string> = {
  queued: 'Đang chờ khối khác chạy xong…',
  running: 'Đang chạy…',
  done: 'Kết quả',
  stopped: 'Đã dừng',
  timeout: 'Chạy quá lâu nên đã bị dừng',
}
const LANGUAGE_TEXT: Record<Language, { error: string; unavailable: string; silent: string }> = {
  python: {
    error: 'Python báo lỗi',
    unavailable: 'Không tải được Python hoặc gói cần thiết. Kiểm tra kết nối mạng rồi bấm Chạy lại.',
    silent: 'Đã chạy xong, đoạn code này không in gì ra.',
  },
  sql: {
    error: 'SQLite báo lỗi',
    unavailable: 'Không tải được SQLite hoặc dữ liệu mẫu. Kiểm tra kết nối mạng rồi bấm Chạy lại.',
    silent: 'Đã chạy xong, nhưng chưa có câu lệnh nào.',
  },
}

function statusText(status: Exclude<RunStatus, 'idle'>, language: Language, silent: boolean): string {
  if (status === 'loading') return LOADING_TEXT[language]
  if (status === 'error' || status === 'unavailable') return LANGUAGE_TEXT[language][status]
  return silent ? LANGUAGE_TEXT[language].silent : STATUS_TEXT[status]
}

interface OutputPanelProps {
  status: RunStatus
  progress?: DownloadProgress
  outputs: readonly CellOutput[]
  language?: Language
  /** Đang ở trang bài tập, nơi vài lỗi cần lời khuyên khác. */
  inExercise?: boolean
}

/** Dòng trạng thái và mọi kết quả của một lần chạy: chữ, bảng, hình, lỗi kèm lời giải thích. */
export function OutputPanel({ status, progress, outputs, language = 'python', inExercise = false }: OutputPanelProps) {
  if (status === 'idle' && outputs.length === 0) return null
  const failed = status === 'error' || status === 'unavailable' || status === 'timeout'
  const silent = status === 'done' && outputs.length === 0
  return (
    <div className="border-t border-line">
      {status !== 'idle' && (
        <p aria-live="polite" className={`px-4 pt-3 text-sm ${failed ? 'text-bad' : 'text-muted'}`}>
          {statusText(status, language, silent)}
        </p>
      )}
      {status === 'loading' && progress && <DownloadBar {...progress} />}
      <Outputs outputs={outputs} inExercise={inExercise} />
    </div>
  )
}

export function Outputs({ outputs, inExercise = false }: Pick<OutputPanelProps, 'outputs' | 'inExercise'>) {
  return (
    <div className="space-y-3 pt-2 pb-4">
      {outputs.map((output, index) => (
        <Output key={index} output={output} inExercise={inExercise} />
      ))}
    </div>
  )
}

function Output({ output, inExercise }: { output: CellOutput; inExercise: boolean }) {
  switch (output.type) {
    case 'text':
      return (
        <ScrollArea label="Kết quả" className="code max-h-96 overflow-auto px-4">
          <pre>{output.text}</pre>
        </ScrollArea>
      )
    case 'figure':
      if (output.png === undefined) {
        return <p className="px-4 text-sm text-muted">Ở đây từng có một hình. Hình quá nặng để lưu trong trình duyệt, chạy lại ô này để vẽ lại.</p>
      }
      // Hình do matplotlib vẽ có nền trắng, nên đặt trong khung trắng để không bị lạc giữa giao diện tối.
      return (
        <div className="px-4">
          <img src={`data:image/png;base64,${output.png}`} alt="Hình do đoạn code vẽ ra" className="max-w-full rounded bg-white" />
        </div>
      )
    case 'table':
      return (
        <div className="px-4">
          <DataTable table={output.table} />
        </div>
      )
    case 'error':
      return <ErrorOutput error={output} inExercise={inExercise} />
  }
}

function ErrorOutput({ error: { text, line, help }, inExercise }: { error: Extract<CellOutput, { type: 'error' }>; inExercise: boolean }) {
  // Lỗi SQL có sẵn số dòng và lời giải thích; lỗi Python thì đọc từ traceback.
  const explained = help ? { type: 'Lỗi', line: line ?? null, help } : explainError(text, inExercise)
  return (
    <>
      <ScrollArea label="Thông báo lỗi" className="code max-h-96 overflow-auto px-4">
        <pre>{text}</pre>
      </ScrollArea>
      {explained?.help && (
        <p className="mx-4 flex gap-2.5 rounded-md bg-raised px-3 py-2.5 text-sm">
          <Lightbulb size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden />
          <span>
            <span className="font-medium">
              {explained.type}
              {explained.line !== null && ` ở dòng ${explained.line}`}.
            </span>{' '}
            {explained.help}
          </span>
        </p>
      )}
    </>
  )
}
