import { Check, Copy, Pencil, Play, RotateCcw, Square } from 'lucide-react'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { getDraft, hash, useDraft } from '../../lib/drafts'
import { highlight } from '../../lib/highlight'
import { runPython, warmUp } from '../../lib/python'
import { ScrollArea } from '../ScrollArea'
import { CodeEditor } from '../code/CodeEditor'
import { OutputPanel } from '../code/OutputPanel'
import { StdinField, needsStdin } from '../code/StdinField'
import { useRun } from '../code/useRun'

interface CodeBlockProps {
  code: string
  language?: string
  title?: string
  /** Kết quả lấy từ một lần chạy thật; hiện khi không chạy được trong trình duyệt. */
  expectedOutput?: string
  /** Tắt cho code cần gói không có trong Pyodide, ví dụ PyTorch. */
  runnable?: boolean
  /** Dữ liệu điền sẵn cho input(), mỗi dòng một lần gọi. */
  stdin?: string
  /** Code của các khối phía trên mà khối này dùng lại biến. Khi chạy, chúng được chạy lại trước. */
  prelude?: string[]
  /** Phạm vi của bản nháp, thường là slug của bài. */
  scope?: string
}

const LANGUAGE_NAME: Record<string, string> = {
  python: 'Python',
  bash: 'Terminal',
  json: 'JSON',
  yaml: 'YAML',
  sql: 'SQL',
  docker: 'Dockerfile',
  text: 'Văn bản',
}

/** Code đã tô màu, hoặc null trong lúc shiki đang tải. Tải lỗi thì code vẫn đọc và copy được. */
export function useHighlighted(code: string, language: string): string | null {
  const [result, setResult] = useState<{ code: string; html: string | null }>()
  useEffect(() => {
    let active = true
    highlight(code, language).then(
      (html) => active && setResult({ code, html }),
      () => {},
    )
    return () => {
      active = false
    }
  }, [code, language])
  return result?.code === code ? result.html : null
}

export function CodeBlock({ code, language = 'python', title, expectedOutput, runnable = true, stdin = '', prelude = [], scope = 'code' }: CodeBlockProps) {
  const canRun = runnable && language === 'python'
  // Bản nháp chỉ dành cho khối chạy được; khối khác luôn hiện đúng nội dung của bài.
  const draftKey = (original: string) => `${scope}:${hash(original)}`
  const [draft, setText, edited] = useDraft(draftKey(code), code)
  const [changed, text] = canRun ? [edited, draft] : [false, code]
  const [editing, setEditing] = useState<false | true | { x: number; y: number }>(false)
  const [typed, setTyped] = useState(stdin)
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const { status, progress, outputs, busy, start, stop } = useRun()
  const warmed = useRef(false)
  const html = useHighlighted(text, language)

  useEffect(() => {
    if (copyState === 'idle') return
    const timer = setTimeout(() => setCopyState('idle'), 2000)
    return () => clearTimeout(timer)
  }, [copyState])

  const copy = () =>
    navigator.clipboard.writeText(text).then(
      () => setCopyState('copied'),
      () => setCopyState('failed'),
    )
  // Người học đã sửa khối phía trên thì khối này chạy tiếp từ bản đã sửa.
  const above = () => prelude.map((original) => getDraft(draftKey(original)) ?? original).join('\n\n')
  const run = () => start((onEvent) => runPython(text, needsStdin(text) ? typed : '', onEvent, above()))
  const edit = (next: string) => {
    setText(next)
    if (warmed.current) return
    warmed.current = true
    warmUp(`${above()}\n${next}`)
  }
  /** Bấm chuột vào code là sửa được ngay tại chỗ bấm. Kéo để bôi đen thì vẫn là chọn chữ như thường. */
  const editHere = (event: MouseEvent) => {
    if (window.matchMedia('(pointer: fine)').matches && window.getSelection()?.isCollapsed) setEditing({ x: event.clientX, y: event.clientY })
  }

  return (
    <figure className="widget overflow-hidden rounded-md border border-line bg-surface font-sans">
      <figcaption className="flex flex-wrap items-center gap-x-1 border-b border-line py-1 pr-1.5 pl-4 text-sm">
        <span className="min-w-0 flex-1 basis-44 py-1.5 text-muted">
          {title ?? LANGUAGE_NAME[language] ?? language}
          {prelude.length > 0 && <span className="text-xs"> · chạy tiếp từ khối phía trên</span>}
          {changed && <span className="text-accent"> (bạn đã sửa)</span>}
        </span>
        <span className="ml-auto flex items-center gap-1">
          {changed && (
            <button type="button" className="btn btn-icon w-auto px-2.5" onClick={() => setText(code)} title="Bỏ các thay đổi, quay về code của bài">
              <RotateCcw size={15} aria-hidden /> <span className="max-sm:sr-only">Khôi phục</span>
            </button>
          )}
          <button type="button" className="btn btn-icon w-auto px-2.5" onClick={copy}>
            {copyState === 'copied' ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
            <span aria-live="polite" className="max-sm:sr-only">
              {copyState === 'copied' ? 'Đã copy' : copyState === 'failed' ? 'Không copy được' : 'Copy'}
            </span>
          </button>
          {canRun && (
            <button type="button" className="btn btn-icon w-auto px-2.5" aria-pressed={editing !== false} onClick={() => setEditing(editing === false)}>
              <Pencil size={15} aria-hidden /> {editing === false ? 'Sửa' : 'Xong'}
            </button>
          )}
          {canRun &&
            (busy ? (
              <button type="button" className="btn" onClick={stop}>
                <Square size={14} aria-hidden /> Dừng
              </button>
            ) : (
              <button type="button" className="btn" onClick={run} title="Chạy ngay trong trình duyệt, không cần cài gì">
                <Play size={14} aria-hidden /> {status === 'idle' ? 'Chạy' : 'Chạy lại'}
              </button>
            ))}
        </span>
      </figcaption>

      {editing !== false ? (
        <CodeEditor value={text} onChange={edit} onRun={run} label={`Sửa code: ${title ?? 'Python'}`} autoFocus={editing} />
      ) : (
        <ScrollArea label="Code" className={`code overflow-x-auto p-4 ${canRun ? 'pointer-fine:cursor-text' : ''}`} onClick={canRun ? editHere : undefined}>
          {html === null ? (
            <pre>
              <code>{text}</code>
            </pre>
          ) : (
            <div dangerouslySetInnerHTML={{ __html: html }} />
          )}
        </ScrollArea>
      )}

      {canRun && needsStdin(text) && <StdinField value={typed} onChange={setTyped} />}
      <OutputPanel status={status} progress={progress} outputs={outputs} />

      {expectedOutput !== undefined && (
        <details
          // Khi không tải được Python thì mở sẵn, vì đây là kết quả duy nhất có thể xem.
          key={status === 'unavailable' ? 'fallback' : 'normal'}
          open={status === 'unavailable'}
          className="border-t border-line"
        >
          <summary className="flex min-h-11 items-center gap-2 px-4 text-sm text-muted hover:text-text">
            <Play size={10} className="chevron fill-current" aria-hidden /> Kết quả mong đợi{changed && ' của code gốc'}
          </summary>
          <ScrollArea label="Kết quả mong đợi" className="code overflow-x-auto px-4 pb-4">
            <pre>{expectedOutput}</pre>
          </ScrollArea>
        </details>
      )}
    </figure>
  )
}
