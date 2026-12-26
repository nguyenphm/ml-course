import { judgeWith, shouldWarmUp, submitTo, type JudgeListener } from '../run'
import { Runner, type RunEvent, type WorkerLike } from '../run/runner'
import type { PythonRequest } from './request'

const createWorker = () => new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' }) as WorkerLike<PythonRequest>

const resetListeners = new Set<() => void>()

/** Khối code trong bài và bài tập dùng chung một worker. Notebook có worker riêng, để dừng một khối trong bài không xóa biến của notebook. */
const lessons = new Runner(createWorker)
const notebook = new Runner(createWorker, () => {
  filesLost = files.size > 0
  resetListeners.forEach((notify) => notify())
})
/** File người học đưa vào notebook. Chúng nằm trong bộ nhớ của worker, nên dừng một ô là mất; ô chạy kế tiếp sẽ mang file theo. */
const files = new Map<string, Uint8Array>()
let filesLost = false

/**
 * Tải sẵn Python và các gói mà code cần. Người chỉ đọc bài thì không tải gì.
 * Hỏng cũng không sao: lần bấm chạy sẽ tự tải lại và báo lỗi nếu cần.
 */
export function warmUp(code: string) {
  if (shouldWarmUp()) lessons.submit({ type: 'warm-up', code }, () => {})
}

/** Chạy một đoạn Python độc lập; Pyodide chỉ được tải khi có code cần chạy. Trả về hàm dừng. */
export const runPython = (code: string, stdin: string, onEvent: (event: RunEvent) => void, prelude = ''): (() => void) =>
  submitTo(lessons, { type: 'run', code, stdin, prelude }, onEvent)

export const judge = (code: string, tests: string, listener: JudgeListener): (() => void) => judgeWith(lessons, { type: 'judge', code, tests }, listener)

/** Chạy một ô notebook; biến được giữ lại cho các ô sau của cùng `kernel`. */
export function runCell(kernel: string, code: string, stdin: string, onEvent: (event: RunEvent) => void): () => void {
  const restored = filesLost ? { files: [...files] } : {}
  filesLost = false
  return submitTo(notebook, { type: 'run', kernel, code, stdin, ...restored }, onEvent)
}

export const forgetKernel = (kernel: string) => {
  if (notebook.started) notebook.submit({ type: 'forget', kernel }, () => {})
}

export function writeNotebookFile(name: string, bytes: Uint8Array, onEvent: (event: RunEvent) => void) {
  files.set(name, bytes)
  submitTo(notebook, { type: 'write-file', name, bytes }, onEvent)
}

/** Báo khi worker của notebook bị kết thúc và mọi biến đã mất. */
export function onKernelReset(notify: () => void): () => void {
  resetListeners.add(notify)
  return () => {
    resetListeners.delete(notify)
  }
}
