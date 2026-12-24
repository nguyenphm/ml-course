export interface WorkerRequest {
  id: number
  code: string
}

export type WorkerResponse = { id: number } & (
  | { type: 'loading' }
  | { type: 'running' }
  | { type: 'output'; text: string }
  | { type: 'done' }
  | { type: 'python-error'; message: string }
  | { type: 'load-error'; message: string }
)

export type RunEvent =
  | { type: 'running' }
  | { type: 'output'; text: string }
  | { type: 'done' }
  | { type: 'python-error'; message: string }
  /** Không tải được Python hoặc gói cần thiết: offline, CDN bị chặn, quá thời gian. */
  | { type: 'unavailable' }
  | { type: 'stopped' }

const LOAD_TIMEOUT_MS = 180_000

let worker: Worker | undefined
let nextId = 0
const runs = new Map<number, { onEvent: (event: RunEvent) => void; timer?: number }>()

function finish(id: number, event: RunEvent) {
  const run = runs.get(id)
  if (!run) return
  clearTimeout(run.timer)
  runs.delete(id)
  run.onEvent(event)
}

function shutdown(event: RunEvent) {
  worker?.terminate()
  worker = undefined
  for (const id of [...runs.keys()]) finish(id, event)
}

function getWorker(): Worker {
  if (worker) return worker
  worker = new Worker(new URL('./pyodide.worker.ts', import.meta.url), { type: 'module' })
  worker.onmessage = ({ data }: MessageEvent<WorkerResponse>) => {
    const run = runs.get(data.id)
    if (!run) return
    if (data.type === 'loading') {
      // Tính giờ từ lúc tới lượt, để khối đang chờ không bị hủy vì khối trước chạy lâu.
      run.timer = window.setTimeout(() => shutdown({ type: 'unavailable' }), LOAD_TIMEOUT_MS)
    } else if (data.type === 'load-error') {
      console.warn('Pyodide:', data.message)
      // Bỏ worker này: trình duyệt có thể nhớ lần import thất bại, nên lần chạy sau cần một worker mới.
      shutdown({ type: 'unavailable' })
    } else if (data.type === 'done' || data.type === 'python-error') {
      finish(data.id, data)
    } else {
      if (data.type === 'running') clearTimeout(run.timer)
      run.onEvent(data)
    }
  }
  worker.onerror = () => shutdown({ type: 'unavailable' })
  return worker
}

/** Chạy một đoạn Python; Pyodide chỉ được tải ở lần gọi đầu tiên. Trả về hàm dừng. */
export function runPython(code: string, onEvent: (event: RunEvent) => void): () => void {
  const id = nextId++
  if (!navigator.onLine && !worker) {
    onEvent({ type: 'unavailable' })
    return () => {}
  }
  runs.set(id, { onEvent })
  getWorker().postMessage({ id, code } satisfies WorkerRequest)
  // Python đang chạy không nhận được tín hiệu dừng, nên phải kết thúc cả worker.
  return () => {
    if (runs.has(id)) shutdown({ type: 'stopped' })
  }
}
