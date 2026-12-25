import { Play, Square } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { runCell } from '../../lib/python'
import type { Cell } from '../../lib/ipynb'
import type { CellOutput } from '../../lib/python/output'
import { CodeEditor } from '../code/CodeEditor'
import { OutputPanel } from '../code/OutputPanel'
import { needsStdin, StdinField } from '../code/StdinField'
import { useRun, type RunStatus } from '../code/useRun'

export type RunCell = () => Promise<RunStatus>

interface CodeCellProps {
  kernel: string
  cell: Cell
  number: number
  autoFocus: boolean
  onSource: (source: string) => void
  onOutputs: (outputs: CellOutput[]) => void
  /** Sau khi chạy bằng Shift+Enter thì chuyển sang ô kế tiếp. */
  onAdvance: () => void
  /** Đưa hàm chạy ô này cho notebook, để nút "Chạy tất cả" gọi lần lượt. */
  register: (id: string, run: RunCell | undefined) => void
}

export function CodeCell({ kernel, cell, number, autoFocus, onSource, onOutputs, onAdvance, register }: CodeCellProps) {
  const { status, progress, busy, start, stop } = useRun(onOutputs)
  const [stdin, setStdin] = useState('')
  const { id, source } = cell

  const run = useCallback<RunCell>(
    () => new Promise((resolve) => start((onEvent) => runCell(kernel, source, needsStdin(source) ? stdin : '', onEvent), resolve)),
    [kernel, source, stdin, start],
  )
  useEffect(() => {
    register(id, run)
    return () => register(id, undefined)
  }, [register, id, run])

  return (
    <div className="overflow-hidden rounded-md border border-line bg-surface focus-within:border-control">
      <div className="flex">
        <div className="shrink-0 border-r border-line p-1">
          <button
            type="button"
            className="btn btn-icon"
            onClick={() => (busy ? stop() : void run())}
            aria-label={busy ? `Dừng ô ${number}` : `Chạy ô ${number}`}
            title={busy ? 'Dừng. Python sẽ khởi động lại và mất các biến.' : 'Chạy (Shift + Enter)'}
          >
            {busy ? <Square size={15} aria-hidden /> : <Play size={16} aria-hidden />}
          </button>
        </div>
        <CodeEditor
          className="min-w-0 flex-1"
          value={source}
          onChange={onSource}
          label={`Ô code ${number}`}
          autoFocus={autoFocus}
          onRun={(advance) => {
            if (!busy) void run()
            if (advance) onAdvance()
          }}
        />
      </div>
      {needsStdin(source) && <StdinField value={stdin} onChange={setStdin} />}
      <OutputPanel status={status} progress={progress} outputs={cell.outputs} />
    </div>
  )
}
