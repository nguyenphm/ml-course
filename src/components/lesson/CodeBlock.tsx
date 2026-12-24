import { Check, Copy, Play, Square } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { highlight } from '../../lib/highlight'
import { runPython, type RunEvent } from '../../lib/pyodide'
import { ScrollArea } from '../ScrollArea'

interface CodeBlockProps {
  code: string
  language?: string
  title?: string
  /** Kết quả lấy từ một lần chạy thật; hiện khi không chạy được trong trình duyệt. */
  expectedOutput?: string
  /** Tắt cho code cần gói không có trong Pyodide, ví dụ PyTorch. */
  runnable?: boolean
}

type Status = 'idle' | 'loading' | Exclude<RunEvent['type'], 'output'>

const STATUS_TEXT: Record<Exclude<Status, 'idle'>, string> = {
  loading: 'Đang tải Python, lần đầu có thể mất vài chục giây…',
  running: 'Đang chạy…',
  done: 'Kết quả chạy trong trình duyệt',
  'python-error': 'Python báo lỗi',
  stopped: 'Đã dừng',
  unavailable: 'Không tải được Python. Kiểm tra kết nối mạng rồi bấm Chạy lại.',
}

const LANGUAGE_NAME: Record<string, string> = {
  python: 'Python',
  bash: 'Terminal',
  json: 'JSON',
  yaml: 'YAML',
  sql: 'SQL',
  docker: 'Dockerfile',
}

export function CodeBlock({ code, language = 'python', title, expectedOutput, runnable = true }: CodeBlockProps) {
  const [html, setHtml] = useState<string | null>(null)
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const [status, setStatus] = useState<Status>('idle')
  const [output, setOutput] = useState('')
  const stop = useRef<(() => void) | undefined>(undefined)

  useEffect(() => {
    let active = true
    setHtml(null)
    // Tô màu là phần thêm: nếu tải lỗi thì code vẫn đọc và copy được.
    highlight(code, language).then(
      (result) => active && setHtml(result),
      () => {},
    )
    return () => {
      active = false
    }
  }, [code, language])

  useEffect(() => () => stop.current?.(), [])

  useEffect(() => {
    if (copyState === 'idle') return
    const timer = setTimeout(() => setCopyState('idle'), 2000)
    return () => clearTimeout(timer)
  }, [copyState])

  const copy = () =>
    navigator.clipboard.writeText(code).then(
      () => setCopyState('copied'),
      () => setCopyState('failed'),
    )

  const run = () => {
    setOutput('')
    setStatus('loading')
    stop.current = runPython(code, (event) => {
      if (event.type === 'output') setOutput((previous) => previous + event.text)
      else {
        if (event.type === 'python-error') setOutput((previous) => previous + event.message)
        setStatus(event.type)
      }
    })
  }

  const canRun = runnable && language === 'python'
  const busy = status === 'loading' || status === 'running'
  const showRunPanel = status !== 'idle'
  const finishedSilently = status === 'done' && output === ''

  return (
    <figure className="widget overflow-hidden rounded-md border border-line bg-surface font-sans">
      <figcaption className="flex min-h-12 items-center gap-1 border-b border-line py-1 pr-1.5 pl-4 text-sm">
        <span className="min-w-0 flex-1 truncate text-muted">{title ?? LANGUAGE_NAME[language] ?? language}</span>
        <button type="button" className="btn btn-icon w-auto px-2.5" onClick={copy}>
          {copyState === 'copied' ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
          <span aria-live="polite" className="max-sm:sr-only">
            {copyState === 'copied' ? 'Đã copy' : copyState === 'failed' ? 'Không copy được' : 'Copy'}
          </span>
        </button>
        {canRun &&
          (busy ? (
            <button type="button" className="btn" onClick={() => stop.current?.()}>
              <Square size={14} aria-hidden /> Dừng
            </button>
          ) : (
            <button type="button" className="btn" onClick={run} title="Chạy trong trình duyệt bằng Pyodide">
              <Play size={14} aria-hidden /> {showRunPanel ? 'Chạy lại' : 'Chạy'}
            </button>
          ))}
      </figcaption>

      <ScrollArea label="Code" className="code overflow-x-auto p-4">
        {html === null ? (
          <pre>
            <code>{code}</code>
          </pre>
        ) : (
          <div dangerouslySetInnerHTML={{ __html: html }} />
        )}
      </ScrollArea>

      {showRunPanel && (
        <div className="border-t border-line">
          <p
            aria-live="polite"
            className={`px-4 pt-3 text-sm ${status === 'python-error' || status === 'unavailable' ? 'text-bad' : 'text-muted'}`}
          >
            {finishedSilently ? 'Đã chạy xong, đoạn code này không in gì ra.' : STATUS_TEXT[status]}
          </p>
          <ScrollArea label="Kết quả" className="code max-h-96 overflow-auto px-4 pt-2 pb-4">
            <pre>{output}</pre>
          </ScrollArea>
        </div>
      )}

      {expectedOutput !== undefined && (
        <details
          // Khi không tải được Python thì mở sẵn, vì đây là kết quả duy nhất có thể xem.
          key={status === 'unavailable' ? 'fallback' : 'normal'}
          open={status === 'unavailable'}
          className="border-t border-line"
        >
          <summary className="flex min-h-11 items-center gap-2 px-4 text-sm text-muted hover:text-text">
            <Play size={10} className="chevron fill-current" aria-hidden /> Kết quả mong đợi
          </summary>
          <ScrollArea label="Kết quả mong đợi" className="code overflow-x-auto px-4 pb-4">
            <pre>{expectedOutput}</pre>
          </ScrollArea>
        </details>
      )}
    </figure>
  )
}
