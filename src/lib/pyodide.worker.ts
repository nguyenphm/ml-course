// Chạy Python trong Web Worker để vòng lặp nặng không làm đứng trang và có thể dừng giữa chừng.
import type { WorkerRequest, WorkerResponse } from './pyodide'

interface Pyodide {
  loadPackagesFromImports(
    code: string,
    options: { messageCallback: () => void; errorCallback: (message: string) => void },
  ): Promise<unknown>
  runPythonAsync(code: string, options: { globals: PyProxy }): Promise<unknown>
  runPython(code: string): unknown
  toPy(value: object): PyProxy
  setStdout(options: StreamHandler): void
  setStderr(options: StreamHandler): void
}
interface StreamHandler {
  write(bytes: Uint8Array): number
  isatty: boolean
}
interface PyProxy {
  destroy(): void
}

const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/'
const OUTPUT_LIMIT = 100_000

const post = (message: WorkerResponse) => self.postMessage(message)

let ready: Promise<Pyodide> | undefined

async function boot(): Promise<Pyodide> {
  const { loadPyodide } = (await import(/* @vite-ignore */ `${PYODIDE_URL}pyodide.mjs`)) as {
    loadPyodide(options: { indexURL: string }): Promise<Pyodide>
  }
  const pyodide = await loadPyodide({ indexURL: PYODIDE_URL })
  // Worker không có DOM nên matplotlib phải dùng backend không cần cửa sổ.
  pyodide.runPython("import os; os.environ['MPLBACKEND'] = 'AGG'")
  // threadpoolctl (đi kèm scikit-learn) gọi một hàm cũ của Pyodide; cảnh báo đó không liên quan tới code của bài.
  pyodide.runPython("import warnings; warnings.filterwarnings('ignore', message=r'JsProxy\\.as_object_map')")
  return pyodide
}

/** Bỏ các dòng nội bộ của Pyodide, chỉ giữ phần thuộc code của bài. */
const cleanTraceback = (message: string) =>
  message.replace(/(Traceback \(most recent call last\):\n)[\s\S]*?(?= {2}File "<exec>")/, '$1')

async function run({ id, code }: WorkerRequest) {
  post({ id, type: 'loading' })
  let pyodide: Pyodide
  try {
    ready ??= boot()
    pyodide = await ready
    // Khi tải gói thất bại, Pyodide chỉ báo qua errorCallback chứ không ném lỗi.
    const failures: string[] = []
    await pyodide.loadPackagesFromImports(code, {
      messageCallback: () => {},
      errorCallback: (message) => failures.push(message),
    })
    if (failures.length > 0) throw new Error(failures.join('\n'))
  } catch (error) {
    post({ id, type: 'load-error', message: String(error) })
    return
  }

  post({ id, type: 'running' })
  let written = 0
  const stream = (): StreamHandler => {
    // Mỗi luồng một decoder: một ký tự UTF-8 có thể bị cắt giữa hai lần ghi.
    const decoder = new TextDecoder()
    return {
      // Python đẩy dữ liệu ra sau từng dòng khi nghĩ rằng đang ghi vào terminal.
      isatty: true,
      write: (bytes) => {
        const text = decoder.decode(bytes, { stream: true })
        if (written <= OUTPUT_LIMIT) {
          written += text.length
          post({ id, type: 'output', text: written > OUTPUT_LIMIT ? '\n… (đã cắt bớt vì kết quả quá dài)' : text })
        }
        return bytes.length
      },
    }
  }
  pyodide.setStdout(stream())
  pyodide.setStderr(stream())

  // Mỗi lần chạy có namespace riêng, để khối code này không phụ thuộc ngầm vào khối khác.
  const globals = pyodide.toPy({ __name__: '__main__' })
  try {
    await pyodide.runPythonAsync(code, { globals })
    pyodide.runPython('import sys; sys.stdout.flush(); sys.stderr.flush()')
    post({ id, type: 'done' })
  } catch (error) {
    post({ id, type: 'python-error', message: cleanTraceback(error instanceof Error ? error.message : String(error)) })
  } finally {
    globals.destroy()
  }
}

let queue: Promise<void> = Promise.resolve()
self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  queue = queue.then(() => run(event.data))
}
