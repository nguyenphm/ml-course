import { useCallback, useEffect, useRef, useState } from 'react'
import { appendOutput, type CellOutput } from '../../lib/python/output'
import type { DownloadProgress } from '../../lib/python/protocol'
import type { RunEvent } from '../../lib/python/runner'

export type RunStatus = 'idle' | Exclude<RunEvent['type'], 'progress' | 'output' | 'figure' | 'table' | 'judged'>
export type Starter = (onEvent: (event: RunEvent) => void) => () => void

const IS_STATUS = new Set<string>(['queued', 'loading', 'running', 'done', 'python-error', 'unavailable', 'stopped', 'timeout'])
const IS_BUSY = new Set<RunStatus>(['queued', 'loading', 'running'])

/** Trạng thái và kết quả của một khung chạy code. */
export function useRun(onOutputs?: (outputs: CellOutput[]) => void) {
  const [status, setStatus] = useState<RunStatus>('idle')
  const [progress, setProgress] = useState<DownloadProgress>()
  const [outputs, setOutputs] = useState<CellOutput[]>([])
  const stopper = useRef<() => void>(undefined)
  const collected = useRef<CellOutput[]>([])
  const frame = useRef(0)
  const report = useRef(onOutputs)
  useEffect(() => {
    report.current = onOutputs
  })

  // Rời trang thì dừng code đang chạy.
  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current)
      stopper.current?.()
    },
    [],
  )

  const start = useCallback((starter: Starter, onSettled?: (status: RunStatus) => void) => {
    collected.current = []
    setOutputs([])
    setProgress(undefined)
    setStatus('loading')
    // Vòng lặp in hàng nghìn dòng gửi hàng nghìn sự kiện, nên gom lại và chỉ vẽ một lần mỗi khung hình.
    const flush = () => {
      frame.current = 0
      setOutputs(collected.current)
      report.current?.(collected.current)
    }
    stopper.current = starter((event) => {
      if (event.type === 'progress') return setProgress(event)
      const next = appendOutput(collected.current, event)
      if (next !== collected.current) {
        collected.current = next
        frame.current ||= requestAnimationFrame(flush)
      }
      if (!IS_STATUS.has(event.type)) return
      const reached = event.type as RunStatus
      setStatus(reached)
      if (IS_BUSY.has(reached)) return
      cancelAnimationFrame(frame.current)
      flush()
      stopper.current = undefined
      onSettled?.(reached)
    })
  }, [])

  const stop = useCallback(() => stopper.current?.(), [])
  const clear = useCallback(() => {
    setStatus('idle')
    setOutputs([])
  }, [])
  return { status, progress, outputs, busy: IS_BUSY.has(status), start, stop, clear }
}
