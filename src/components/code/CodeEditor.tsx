import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { EditorHandle, EditorOptions } from './editor'

interface CodeEditorProps {
  value: string
  onChange: (value: string) => void
  label: string
  language?: EditorOptions['language']
  onRun?: (advance: boolean) => void
  /** Đưa con trỏ vào khung ngay khi mở; kèm tọa độ thì đặt đúng chỗ người học vừa bấm. */
  autoFocus?: boolean | { x: number; y: number }
  className?: string
}

/**
 * Khung soạn code. Trong lúc CodeMirror đang tải (hoặc tải không được) thì dùng ô nhập chữ thường,
 * nên người học luôn gõ được ngay.
 */
export function CodeEditor({ value, onChange, label, language = 'python', onRun, autoFocus = false, className = '' }: CodeEditorProps) {
  const host = useRef<HTMLDivElement>(null)
  const plain = useRef<HTMLTextAreaElement>(null)
  const editor = useRef<EditorHandle>(undefined)
  const [ready, setReady] = useState(false)
  // Editor chỉ được tạo một lần, nên các hàm và nội dung mới nhất phải đọc qua ref.
  const latest = useRef({ value, onChange, onRun })
  useEffect(() => {
    latest.current = { value, onChange, onRun }
  })

  useEffect(() => {
    let active = true
    import('./editor').then(
      ({ createEditor }) => {
        if (!active || !host.current) return
        const hadFocus = document.activeElement === plain.current
        editor.current = createEditor({
          parent: host.current,
          text: latest.current.value,
          label,
          language,
          onChange: (text) => latest.current.onChange(text),
          onRun: (advance) => latest.current.onRun?.(advance),
        })
        setReady(true)
        if (autoFocus || hadFocus) editor.current.focus(typeof autoFocus === 'object' ? autoFocus : undefined)
      },
      () => {},
    )
    return () => {
      active = false
      editor.current?.destroy()
      editor.current = undefined
    }
    // Đổi nhãn hay autoFocus không cần dựng lại editor, còn ngôn ngữ thì không bao giờ đổi.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    editor.current?.setText(value)
  }, [value])

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || !(event.shiftKey || event.ctrlKey || event.metaKey) || !onRun) return
    event.preventDefault()
    onRun(event.shiftKey)
  }

  return (
    <div className={`code-editor ${className}`}>
      <div ref={host} />
      {!ready && (
        <textarea
          ref={plain}
          aria-label={label}
          value={value}
          autoFocus={autoFocus !== false}
          spellCheck={false}
          autoCapitalize="off"
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={onKeyDown}
          rows={value.split('\n').length}
          className="code block field-sizing-content w-full resize-none bg-transparent px-4 py-3 whitespace-pre outline-none"
        />
      )}
    </div>
  )
}
