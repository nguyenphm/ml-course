import { ArrowDown, ArrowLeft, ArrowUp, Download, ListRestart, Play, Plus, Square, Trash2, Type, Upload } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import { download } from '../../lib/download'
import { newCell, toIpynb, type Cell } from '../../lib/ipynb'
import { deleteNotebook, saveNotebook, type Notebook } from '../../lib/notebooks'
import { forgetKernel, onKernelReset, writeNotebookFile } from '../../lib/python'
import { useSaveFailed } from '../../lib/store'
import { slugify } from '../../lib/text'
import { CodeCell, type RunCell } from './CodeCell'
import { MarkdownCell } from './MarkdownCell'

const SAVE_DELAY_MS = 500

export function NotebookEditor({ initial, onDeleted }: { initial: Notebook; onDeleted: () => void }) {
  const [notebook, setNotebook] = useState(initial)
  const [focused, setFocused] = useState<string>()
  const [notice, setNotice] = useState('')
  const [removed, setRemoved] = useState<{ cell: Cell; index: number }>()
  const [runningAll, setRunningAll] = useState(false)
  const runners = useRef(new Map<string, RunCell>())
  const cancelled = useRef(false)
  const fileInput = useRef<HTMLInputElement>(null)
  const saveFailed = useSaveFailed()
  const { id, title, cells } = notebook

  // Lưu sau khi ngừng gõ một chút, và lưu ngay khi rời trang.
  const latest = useRef({ notebook, saved: initial })
  const save = useCallback(() => {
    const { notebook: current, saved } = latest.current
    if (current === saved) return
    latest.current.saved = current
    saveNotebook(current)
  }, [])
  useEffect(() => {
    latest.current.notebook = notebook
    const timer = setTimeout(save, SAVE_DELAY_MS)
    return () => clearTimeout(timer)
  }, [notebook, save])
  useEffect(() => {
    window.addEventListener('pagehide', save)
    return () => {
      window.removeEventListener('pagehide', save)
      save()
    }
  }, [save])

  useEffect(() => onKernelReset(() => setNotice('Python vừa khởi động lại nên các biến đã mất. Chạy lại từ ô đầu, hoặc bấm “Chạy tất cả”.')), [])

  const setCells = (change: (cells: Cell[]) => Cell[]) => setNotebook((current) => ({ ...current, cells: change(current.cells) }))
  const updateCell = (cellId: string, next: Partial<Cell>) =>
    setCells((current) => current.map((cell) => (cell.id === cellId ? { ...cell, ...next } : cell)))
  const register = useCallback((cellId: string, run: RunCell | undefined) => {
    if (run) runners.current.set(cellId, run)
    else runners.current.delete(cellId)
  }, [])

  const insert = (index: number, type: Cell['type']) => {
    const cell = newCell(type)
    setCells((current) => [...current.slice(0, index), cell, ...current.slice(index)])
    setFocused(cell.id)
  }
  const move = (index: number, by: 1 | -1) =>
    setCells((current) => {
      const next = [...current]
      const [cell] = next.splice(index, 1)
      next.splice(index + by, 0, cell!)
      return next
    })
  const remove = (index: number) => {
    setRemoved({ cell: cells[index]!, index })
    setCells((current) => current.filter((_, i) => i !== index))
  }
  /** Sang ô kế tiếp; ở ô cuối thì thêm một ô code mới. */
  const advance = (index: number) => {
    const next = cells[index + 1]
    if (!next) insert(index + 1, 'code')
    else document.querySelector<HTMLElement>(`[data-cell="${next.id}"] :is(.cm-content, textarea)`)?.focus()
  }

  const runAll = async () => {
    cancelled.current = false
    setNotice('')
    setRunningAll(true)
    for (const cell of cells) {
      if (cell.type !== 'code' || cell.source.trim() === '') continue
      if (cancelled.current) break
      // Có lỗi thì dừng, vì các ô sau thường cần kết quả của ô này.
      if ((await runners.current.get(cell.id)?.()) !== 'done') break
    }
    setRunningAll(false)
  }
  const restart = () => {
    forgetKernel(id)
    setNotebook((current) => ({ ...current, cells: current.cells.map((cell) => ({ ...cell, outputs: [] })) }))
    setNotice('Đã xóa mọi biến và kết quả. Bắt đầu lại từ ô đầu.')
  }
  const addFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const name = file.name.replace(/[^\p{L}\p{N}._-]+/gu, '_')
    setNotice(`Đang đưa ${name} vào notebook…`)
    writeNotebookFile(name, new Uint8Array(await file.arrayBuffer()), ({ type }) => {
      if (type === 'done') setNotice(`Đã có file ${name}. Đọc bằng open("${name}")${name.endsWith('.csv') ? ` hoặc pd.read_csv("${name}")` : ''}. File mất khi bạn tải lại trang.`)
      if (type === 'unavailable') setNotice('Không tải được Python nên chưa đưa file vào được. Kiểm tra kết nối mạng.')
    })
  }

  return (
    <div className="mx-auto max-w-[56rem] px-4 pt-6 pb-24 sm:px-8">
      <Link to="/notebook" className="inline-flex min-h-10 items-center gap-1.5 text-sm text-muted hover:text-text">
        <ArrowLeft size={15} aria-hidden /> Mọi notebook
      </Link>
      <input
        aria-label="Tên notebook"
        value={title}
        onChange={(event) => setNotebook({ ...notebook, title: event.target.value })}
        className="mt-1 block w-full rounded bg-transparent text-2xl font-semibold tracking-tight outline-offset-4 sm:text-3xl"
      />

      <div className="sticky top-14 z-20 -mx-4 mt-4 flex gap-1.5 overflow-x-auto border-b border-line bg-bg px-4 py-2 sm:-mx-2 sm:flex-wrap sm:px-2">
        {runningAll ? (
          <button type="button" className="btn shrink-0" onClick={() => (cancelled.current = true)}>
            <Square size={14} aria-hidden /> Dừng sau ô này
          </button>
        ) : (
          <button type="button" className="btn btn-primary shrink-0" onClick={() => void runAll()}>
            <Play size={15} aria-hidden /> Chạy tất cả
          </button>
        )}
        <button type="button" className="btn shrink-0" onClick={() => insert(cells.length, 'code')}>
          <Plus size={15} aria-hidden /> Code
        </button>
        <button type="button" className="btn shrink-0" onClick={() => insert(cells.length, 'markdown')}>
          <Type size={15} aria-hidden /> Chữ
        </button>
        <button type="button" className="btn shrink-0" onClick={restart} title="Xóa mọi biến và kết quả để chạy lại từ đầu">
          <ListRestart size={16} aria-hidden /> Xóa biến
        </button>
        <button type="button" className="btn shrink-0" onClick={() => fileInput.current?.click()} title="Đưa file CSV, ảnh… từ máy vào notebook. File không rời khỏi máy bạn.">
          <Upload size={15} aria-hidden /> Thêm file
        </button>
        <button
          type="button"
          className="btn shrink-0"
          onClick={() => download(`${slugify(title)}.ipynb`, JSON.stringify(toIpynb(cells), null, 1), 'application/x-ipynb+json')}
          title="Mở được bằng Jupyter, VS Code và Google Colab"
        >
          <Download size={15} aria-hidden /> Tải .ipynb
        </button>
        <button
          type="button"
          className="btn btn-icon ml-auto shrink-0"
          aria-label="Xóa notebook này"
          title="Xóa notebook này"
          onClick={() => {
            if (!window.confirm(`Xóa hẳn notebook “${title}”? Không khôi phục lại được.`)) return
            latest.current.saved = latest.current.notebook
            deleteNotebook(id)
            onDeleted()
          }}
        >
          <Trash2 size={16} aria-hidden />
        </button>
        <input ref={fileInput} type="file" hidden aria-label="File đưa vào notebook" onChange={(event) => void addFile(event)} />
      </div>

      <div aria-live="polite" className="text-sm">
        {notice !== '' && <p className="mt-3 rounded-md bg-surface px-3.5 py-2.5">{notice}</p>}
        {saveFailed && <p className="mt-3 text-bad">Trình duyệt không lưu được notebook (hết chỗ hoặc bị chặn). Hãy tải file .ipynb về máy.</p>}
        {removed && (
          <p className="mt-3">
            Đã xóa một ô.{' '}
            <button
              type="button"
              className="link min-h-10"
              onClick={() => {
                setCells((current) => [...current.slice(0, removed.index), removed.cell, ...current.slice(removed.index)])
                setRemoved(undefined)
              }}
            >
              Hoàn tác
            </button>
          </p>
        )}
      </div>

      <ol className="mt-4 space-y-3">
        {cells.map((cell, index) => (
          <li key={cell.id} data-cell={cell.id} className="group/cell relative">
            {cell.type === 'code' ? (
              <CodeCell
                kernel={id}
                cell={cell}
                number={index + 1}
                autoFocus={cell.id === focused}
                onSource={(source) => updateCell(cell.id, { source })}
                onOutputs={(outputs) => updateCell(cell.id, { outputs })}
                onAdvance={() => advance(index)}
                register={register}
              />
            ) : (
              <MarkdownCell
                cell={cell}
                number={index + 1}
                autoFocus={cell.id === focused}
                onSource={(source) => updateCell(cell.id, { source })}
                onAdvance={() => advance(index)}
              />
            )}
            {/* Thanh nút nổi ở góc ô khi rê chuột hoặc đang soạn. Màn hình cảm ứng không rê được nên luôn hiện, nằm dưới ô. */}
            <div className="flex justify-end gap-0.5 pointer-fine:absolute pointer-fine:-top-4.5 pointer-fine:right-2 pointer-fine:z-10 pointer-fine:rounded-md pointer-fine:border pointer-fine:border-line pointer-fine:bg-raised pointer-fine:opacity-0 pointer-fine:transition-opacity pointer-fine:duration-150 pointer-fine:group-focus-within/cell:opacity-100 pointer-fine:group-hover/cell:opacity-100">
              <button type="button" className="btn btn-icon w-auto min-h-8 px-2 text-xs" onClick={() => insert(index + 1, 'code')}>
                <Plus size={13} aria-hidden /> Code
              </button>
              <button type="button" className="btn btn-icon w-auto min-h-8 px-2 text-xs" onClick={() => insert(index + 1, 'markdown')}>
                <Plus size={13} aria-hidden /> Chữ
              </button>
              <button type="button" className="btn btn-icon min-h-8" aria-label={`Đưa ô ${index + 1} lên trên`} disabled={index === 0} onClick={() => move(index, -1)}>
                <ArrowUp size={15} aria-hidden />
              </button>
              <button type="button" className="btn btn-icon min-h-8" aria-label={`Đưa ô ${index + 1} xuống dưới`} disabled={index === cells.length - 1} onClick={() => move(index, 1)}>
                <ArrowDown size={15} aria-hidden />
              </button>
              <button type="button" className="btn btn-icon min-h-8" aria-label={`Xóa ô ${index + 1}`} onClick={() => remove(index)}>
                <Trash2 size={15} aria-hidden />
              </button>
            </div>
          </li>
        ))}
      </ol>
      {cells.length === 0 && (
        <p className="mt-6 text-muted">
          Notebook trống.{' '}
          <button type="button" className="link min-h-10" onClick={() => insert(0, 'code')}>
            Thêm ô code đầu tiên
          </button>
        </p>
      )}
    </div>
  )
}
