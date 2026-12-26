import type { DownloadProgress, JudgeResult } from './protocol'
import type { AnyRequest, RunEvent, Runner } from './runner'

export type JudgeOutcome = { type: 'result'; result: JudgeResult } | { type: 'unavailable' | 'timeout' | 'stopped' }

export interface JudgeListener {
  onStatus: (status: 'queued' | 'loading' | 'running') => void
  onProgress: (progress: DownloadProgress) => void
  onOutcome: (outcome: JudgeOutcome) => void
}

/** Giao một việc cho worker. Đang mất mạng mà worker chưa từng chạy thì báo ngay, khỏi phải chờ. */
export function submitTo<Request extends AnyRequest>(
  runner: Runner<Request>,
  request: Request,
  onEvent: (event: RunEvent) => void,
  timeout?: number,
): () => void {
  if (!navigator.onLine && !runner.started) {
    onEvent({ type: 'unavailable' })
    return () => {}
  }
  return runner.submit(request, onEvent, timeout)
}

/** Bài làm sai có thể lặp vô hạn, nên việc chấm có giới hạn thời gian. */
const JUDGE_TIMEOUT_MS = 15_000

export const judgeWith = <Request extends AnyRequest>(runner: Runner<Request>, request: Request, { onStatus, onProgress, onOutcome }: JudgeListener) =>
  submitTo(
    runner,
    request,
    (event) => {
      if (event.type === 'queued' || event.type === 'loading' || event.type === 'running') onStatus(event.type)
      else if (event.type === 'progress') onProgress(event)
      else if (event.type === 'judged') onOutcome({ type: 'result', result: event.result })
      else if (event.type === 'unavailable' || event.type === 'timeout' || event.type === 'stopped') onOutcome({ type: event.type })
    },
    JUDGE_TIMEOUT_MS,
  )

/** Tải sẵn lúc người học bắt đầu gõ code, vì gần như chắc chắn họ sắp bấm chạy. Trừ khi máy đang bật chế độ tiết kiệm dữ liệu. */
export function shouldWarmUp(): boolean {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } }
  return navigator.onLine && !connection?.saveData
}
