import { Lightbulb } from 'lucide-react'
import { explainError } from '../../lib/python/errorHelp'
import type { CellOutput } from '../../lib/python/output'
import type { DownloadProgress, TableData } from '../../lib/python/protocol'
import { ScrollArea } from '../ScrollArea'
import { DownloadBar, LOADING_TEXT } from './DownloadBar'
import type { RunStatus } from './useRun'

const STATUS_TEXT: Record<Exclude<RunStatus, 'idle'>, string> = {
  queued: 'Đang chờ khối khác chạy xong…',
  loading: LOADING_TEXT,
  running: 'Đang chạy…',
  done: 'Kết quả',
  'python-error': 'Python báo lỗi',
  stopped: 'Đã dừng',
  timeout: 'Chạy quá lâu nên đã bị dừng',
  unavailable: 'Không tải được Python hoặc gói cần thiết. Kiểm tra kết nối mạng rồi bấm Chạy lại.',
}

interface OutputPanelProps {
  status: RunStatus
  progress?: DownloadProgress
  outputs: readonly CellOutput[]
  /** Đang ở trang bài tập, nơi vài lỗi cần lời khuyên khác. */
  inExercise?: boolean
}

/** Dòng trạng thái và mọi kết quả của một lần chạy: chữ, bảng, hình, lỗi kèm lời giải thích. */
export function OutputPanel({ status, progress, outputs, inExercise = false }: OutputPanelProps) {
  if (status === 'idle' && outputs.length === 0) return null
  const failed = status === 'python-error' || status === 'unavailable' || status === 'timeout'
  const silent = status === 'done' && outputs.length === 0
  return (
    <div className="border-t border-line">
      {status !== 'idle' && (
        <p aria-live="polite" className={`px-4 pt-3 text-sm ${failed ? 'text-bad' : 'text-muted'}`}>
          {silent ? 'Đã chạy xong, đoạn code này không in gì ra.' : STATUS_TEXT[status]}
        </p>
      )}
      {status === 'loading' && progress && <DownloadBar {...progress} />}
      <div className="space-y-3 pt-2 pb-4">
        {outputs.map((output, index) => (
          <Output key={index} output={output} inExercise={inExercise} />
        ))}
      </div>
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
      return <DataTable table={output.table} />
    case 'error':
      return <ErrorOutput text={output.text} inExercise={inExercise} />
  }
}

function ErrorOutput({ text, inExercise }: { text: string; inExercise: boolean }) {
  const explained = explainError(text, inExercise)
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

function DataTable({ table: { columns, index, rows, shape } }: { table: TableData }) {
  const hidden = shape[0] - rows.length
  return (
    <div className="px-4">
      <ScrollArea label="Bảng dữ liệu" className="max-h-96 overflow-auto rounded border border-line">
        <table className="w-max min-w-full text-right text-sm tabular-nums">
          <thead className="sticky top-0 bg-raised">
            <tr>
              <td />
              {columns.map((name, i) => (
                <th key={i} scope="col" className="px-3 py-1.5 font-medium">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r} className="border-t border-line">
                <th scope="row" className="px-3 py-1 font-normal text-muted">
                  {index[r]}
                </th>
                {row.map((cell, c) => (
                  <td key={c} className="px-3 py-1">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollArea>
      <p className="mt-1.5 text-xs text-muted">
        {shape[0]} hàng × {shape[1]} cột{hidden > 0 && `, đang hiện ${rows.length} hàng đầu`}
      </p>
    </div>
  )
}
