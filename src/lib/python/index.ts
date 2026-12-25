import type { JobRequest, JudgeResult } from './protocol'
import { PythonRunner, type RunEvent, type WorkerLike } from './runner'

export type { CaseResult, JudgeResult, PythonError, TableData } from './protocol'
export type { RunEvent } from './runner'

const createWorker = () => new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' }) as WorkerLike

const resetListeners = new Set<() => void>()

/** Khối code trong bài và bài tập dùng chung một worker. Notebook có worker riêng, để dừng một khối trong bài không xóa biến của notebook. */
const lessons = new PythonRunner(createWorker)
const notebook = new PythonRunner(createWorker, () => resetListeners.forEach((notify) => notify()))

function submit(runner: PythonRunner, request: JobRequest, onEvent: (event: RunEvent) => void, timeout?: number): () => void {
  if (!navigator.onLine && !runner.started) {
    onEvent({ type: 'unavailable' })
    return () => {}
  }
  return runner.submit(request, onEvent, timeout)
}

/** Chạy một đoạn Python độc lập; Pyodide chỉ được tải ở lần gọi đầu tiên. Trả về hàm dừng. */
export const runPython = (code: string, stdin: string, onEvent: (event: RunEvent) => void, prelude = ''): (() => void) =>
  submit(lessons, { type: 'run', code, stdin, prelude }, onEvent)

/** Bài làm sai có thể lặp vô hạn, nên việc chấm có giới hạn thời gian. */
const JUDGE_TIMEOUT_MS = 15_000

export type JudgeOutcome = { type: 'result'; result: JudgeResult } | { type: 'unavailable' | 'timeout' | 'stopped' }

export function judge(
  code: string,
  tests: string,
  onStatus: (status: 'queued' | 'loading' | 'running') => void,
  onOutcome: (outcome: JudgeOutcome) => void,
): () => void {
  return submit(
    lessons,
    { type: 'judge', code, tests },
    (event) => {
      if (event.type === 'queued' || event.type === 'loading' || event.type === 'running') onStatus(event.type)
      else if (event.type === 'judged') onOutcome({ type: 'result', result: event.result })
      else if (event.type === 'unavailable' || event.type === 'timeout' || event.type === 'stopped') onOutcome({ type: event.type })
    },
    JUDGE_TIMEOUT_MS,
  )
}

/** Chạy một ô notebook; biến được giữ lại cho các ô sau của cùng `kernel`. */
export const runCell = (kernel: string, code: string, stdin: string, onEvent: (event: RunEvent) => void): (() => void) =>
  submit(notebook, { type: 'run', kernel, code, stdin }, onEvent)

export const forgetKernel = (kernel: string) => {
  if (notebook.started) notebook.submit({ type: 'forget', kernel }, () => {})
}

export const writeNotebookFile = (name: string, bytes: Uint8Array, onEvent: (event: RunEvent) => void) =>
  submit(notebook, { type: 'write-file', name, bytes }, onEvent)

/** Báo khi worker của notebook bị kết thúc và mọi biến đã mất. */
export function onKernelReset(notify: () => void): () => void {
  resetListeners.add(notify)
  return () => {
    resetListeners.delete(notify)
  }
}
