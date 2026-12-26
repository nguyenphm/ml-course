// Chạy Python trong Web Worker để vòng lặp nặng không làm đứng trang và có thể dừng giữa chừng.
import { countDownloads } from './download'
import harness from './harness.py?raw'
import type { JudgeResult, TableData, WorkerRequest, WorkerResponse } from '../run/protocol'
import type { PythonRequest } from './request'

interface Pyodide {
  loadPackage(names: string[], options: PackageOptions): Promise<unknown>
  loadPackagesFromImports(code: string, options: PackageOptions): Promise<unknown>
  runPythonAsync(code: string, options?: { globals?: PyProxy; locals?: PyProxy; filename?: string }): Promise<unknown>
  runPython(code: string, options?: { locals?: PyProxy; filename?: string }): unknown
  toPy(value: object): PyProxy
  setStdin(options: { stdin: () => string | null; isatty: boolean }): void
  setStdout(options: StreamHandler): void
  setStderr(options: StreamHandler): void
  registerJsModule(name: string, module: object): void
  FS: {
    mkdirTree(path: string): void
    writeFile(path: string, data: string | Uint8Array): void
    analyzePath(path: string): { exists: boolean }
  }
}
interface PackageOptions {
  messageCallback: () => void
  errorCallback: (message: string) => void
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
/** Code của trang mang tên file khác với code của người học ("<exec>"), để traceback tách được hai phần. */
const INTERNAL = '<page>'
const HOME = '/home/pyodide'

const post = (message: WorkerResponse) => self.postMessage(message)

/** Các dòng người học gõ sẵn cho input(), chưa đọc tới. */
let typed: string[] = []

/** Lượt chạy hiện tại, để hàm display() và plt.show() của Python biết gửi hình về đâu. */
let current = 0
/** Đang chạy lại các khối phía trên: giữ biến, bỏ kết quả. */
let muted = false

let ready: Promise<Pyodide> | undefined
const kernels = new Map<string, PyProxy>()

const downloads = countDownloads(PYODIDE_URL, (progress) => post({ id: current, type: 'progress', ...progress }))

const SETUP = `
import builtins, functools, json, os, sys, warnings
# Worker không có DOM nên matplotlib phải dùng backend không cần cửa sổ.
os.environ["MPLBACKEND"] = "AGG"
# threadpoolctl (đi kèm scikit-learn) gọi một hàm cũ của Pyodide; cảnh báo đó không liên quan tới code của bài.
warnings.filterwarnings("ignore", message=r"JsProxy\\.as_object_map")
sys.path.insert(0, "/lib/ml-course")
import _harness, _page

def _show_figures(*args, **kwargs):
    sys.stdout.flush()
    for png in _harness.figures():
        _page.figure(png)

def _display(*values):
    for value in values:
        table = _harness.table_of(value)
        if table is not None:
            sys.stdout.flush()
            _page.table(json.dumps(table, ensure_ascii=False))
        elif type(value).__module__.startswith("matplotlib"):
            _show_figures()
        else:
            print(repr(value))

def _input(prompt=""):
    line = _page.line()
    print(prompt, end="")
    if line is None:
        raise EOFError("EOF when reading a line")
    # Hiện lại dòng vừa đọc, giống như gõ nó trong terminal.
    print(line)
    return line

def _raise_on_nan(np, name, message):
    original = getattr(np.linalg, name)
    @functools.wraps(original)
    def checked(*args, **kwargs):
        result = original(*args, **kwargs)
        if np.isnan(result).any() and all(np.isfinite(value).all() for value in args):
            raise np.linalg.LinAlgError(message)
        return result
    for module in (np.linalg, np.linalg._linalg):
        setattr(module, name, checked)

_numpy_patched = False
def _patch_numpy():
    # WebAssembly không có cờ lỗi của phép tính số thực. Ma trận suy biến khi đó cho ra toàn nan trong im lặng,
    # còn NumPy trên máy thường thì báo LinAlgError.
    global _numpy_patched
    if _numpy_patched:
        return
    try:
        import numpy as np
    except ImportError:
        return
    _numpy_patched = True
    _raise_on_nan(np, "inv", "Singular matrix")
    _raise_on_nan(np, "solve", "Singular matrix")
    _raise_on_nan(np, "cholesky", "Matrix is not positive definite")

def _patch_matplotlib():
    # Chỉ có tác dụng khi code của người học đã nạp gói matplotlib.
    try:
        import matplotlib.pyplot as plt
    except ImportError:
        return
    plt.show = _show_figures

builtins.display = _display
builtins.input = _input

async def _run_cell(code, space):
    from pyodide.code import eval_code_async
    _harness.remember(code, "<exec>")
    value = await eval_code_async(code, space, filename="<exec>")
    if value is not None:
        _display(value)
`

async function boot(): Promise<Pyodide> {
  const { loadPyodide } = (await import(/* @vite-ignore */ `${PYODIDE_URL}pyodide.mjs`)) as {
    loadPyodide(options: { indexURL: string }): Promise<Pyodide>
  }
  const pyodide = await loadPyodide({ indexURL: PYODIDE_URL })
  pyodide.registerJsModule('_page', {
    figure: (png: string) => muted || post({ id: current, type: 'figure', png }),
    table: (json: string) => muted || post({ id: current, type: 'table', table: JSON.parse(json) as TableData }),
    line: () => typed.shift(),
  })
  pyodide.FS.mkdirTree('/lib/ml-course')
  pyodide.FS.writeFile('/lib/ml-course/_harness.py', harness)
  pyodide.runPython(SETUP, { filename: INTERNAL })
  return pyodide
}

/** Bỏ các dòng nội bộ của Pyodide và của trang, chỉ giữ phần thuộc code của bài. */
const cleanTraceback = (message: string) =>
  message.replace(/(Traceback \(most recent call last\):\n)[\s\S]*?(?= {2}File "<exec>")/, '$1').replace(/^ {2}File "<page>".*\n(?: {4}.*\n)*/gm, '')

/** Tên gói trong các dòng %pip install của notebook, và code đã bỏ những dòng đó. */
function extractInstalls(code: string): { code: string; names: string[] } {
  const names: string[] = []
  const rest = code.replace(/^[ \t]*[%!]pip install (.*)$/gm, (_, list: string) => {
    names.push(...list.split(/\s+/).filter((name) => name !== '' && !name.startsWith('-')))
    return ''
  })
  return { code: rest, names }
}

/** Tải gói mà code import, và file dữ liệu của khóa học mà code nhắc tới. */
async function prepare(pyodide: Pyodide, code: string, installs: string[]) {
  // Khi tải gói thất bại, Pyodide chỉ báo qua errorCallback chứ không ném lỗi.
  const failures: string[] = []
  const options: PackageOptions = { messageCallback: () => {}, errorCallback: (message) => failures.push(message) }
  await pyodide.loadPackagesFromImports(code, options)
  pyodide.runPython('_patch_numpy()')
  if (installs.length > 0) {
    await pyodide.loadPackage(['micropip'], options)
    await pyodide.runPythonAsync(`import micropip\nawait micropip.install(${JSON.stringify(installs)})`)
  }
  if (failures.length > 0) throw new Error(failures.join('\n'))
  if (/matplotlib|seaborn|\.plot\b/.test(code)) {
    await pyodide.loadPackage(['matplotlib'], options)
    pyodide.runPython('_patch_matplotlib()')
  }
  for (const [, name] of code.matchAll(/["']data\/([\w-]+\.(?:csv|json|txt|db))["']/g)) {
    const path = `${HOME}/data/${name}`
    if (pyodide.FS.analyzePath(path).exists) continue
    // Code có thể sắp tự ghi ra file này, nên không tải được thì để Python báo lỗi đúng chỗ.
    const response = await fetch(`${import.meta.env.BASE_URL}data/${name}`)
    pyodide.FS.mkdirTree(`${HOME}/data`)
    if (response.ok) pyodide.FS.writeFile(path, new Uint8Array(await response.arrayBuffer()))
  }
}

function connectStreams(pyodide: Pyodide, id: number, stdin: string) {
  let written = 0
  const emit = (text: string) => {
    if (muted || written > OUTPUT_LIMIT) return
    written += text.length
    post({ id, type: 'output', text: written > OUTPUT_LIMIT ? '\n… (đã cắt bớt vì kết quả quá dài)' : text })
  }
  const stream = (): StreamHandler => {
    // Mỗi luồng một decoder: một ký tự UTF-8 có thể bị cắt giữa hai lần ghi.
    const decoder = new TextDecoder()
    return {
      // Python đẩy dữ liệu ra sau từng dòng khi nghĩ rằng đang ghi vào terminal.
      isatty: true,
      write: (bytes) => {
        emit(decoder.decode(bytes, { stream: true }))
        return bytes.length
      },
    }
  }
  pyodide.setStdout(stream())
  pyodide.setStderr(stream())
  typed = stdin === '' ? [] : stdin.replace(/\n$/, '').split('\n')
  // input() đi đường riêng ở trên; cái này dành cho code đọc thẳng sys.stdin.
  pyodide.setStdin({ isatty: false, stdin: () => typed.shift() ?? null })
}

/** Chạy lại các khối phía trên để có biến, bỏ mọi thứ chúng in ra. */
async function runPrelude(pyodide: Pyodide, prelude: string, globals: PyProxy) {
  muted = true
  try {
    await pyodide.runPythonAsync(prelude, { globals })
    pyodide.runPython('_show_figures(); sys.stdout.flush(); sys.stderr.flush()')
  } catch (error) {
    throw new Error(`Khối này chạy tiếp từ các khối phía trên, và một khối phía trên bị lỗi.\n${error instanceof Error ? error.message : String(error)}`)
  } finally {
    muted = false
  }
}

async function run(request: WorkerRequest<PythonRequest>) {
  const { id } = request
  current = id
  downloads.reset()
  post({ id, type: 'loading' })
  const { code, names } = extractInstalls('code' in request ? request.code : '')
  let pyodide: Pyodide
  try {
    ready ??= boot()
    pyodide = await ready
    const context = request.type === 'judge' ? request.tests : request.type === 'run' ? (request.prelude ?? '') : ''
    await prepare(pyodide, `${context}\n${code}`, names)
  } catch (error) {
    post({ id, type: 'load-error', message: String(error) })
    return
  }
  post({ id, type: 'running' })
  await execute(pyodide, { ...request, ...('code' in request && { code }) } as WorkerRequest<PythonRequest>)
}

async function execute(pyodide: Pyodide, request: WorkerRequest<PythonRequest>) {
  const { id } = request
  if (request.type === 'forget') {
    kernels.get(request.kernel)?.destroy()
    kernels.delete(request.kernel)
    return post({ id, type: 'done' })
  }
  if (request.type === 'write-file') {
    pyodide.FS.writeFile(`${HOME}/${request.name}`, request.bytes)
    return post({ id, type: 'done' })
  }
  if (request.type === 'warm-up') return post({ id, type: 'done' })
  if (request.type === 'judge') {
    const locals = pyodide.toPy({ code: request.code, tests: request.tests })
    const json = pyodide.runPython('_harness.judge_json(code, tests)', { locals }) as string
    locals.destroy()
    return post({ id, type: 'judged', result: JSON.parse(json) as JudgeResult })
  }

  for (const [name, bytes] of request.files ?? []) pyodide.FS.writeFile(`${HOME}/${name}`, bytes)
  connectStreams(pyodide, id, request.stdin ?? '')
  // Khối code trong bài chạy ở namespace riêng, để không phụ thuộc ngầm vào khối khác. Notebook thì dùng chung.
  const fresh = () => pyodide.toPy({ __name__: '__main__' })
  let space = request.kernel === undefined ? fresh() : kernels.get(request.kernel)
  if (!space) kernels.set(request.kernel!, (space = fresh()))
  const locals = pyodide.toPy({ code: request.code, space })
  try {
    if (request.prelude) await runPrelude(pyodide, request.prelude, space)
    if (request.kernel === undefined) {
      pyodide.runPython('_harness.remember(code, "<exec>")', { locals })
      await pyodide.runPythonAsync(request.code, { globals: space })
    } else {
      await pyodide.runPythonAsync('await _run_cell(code, space)', { locals, filename: INTERNAL })
    }
    pyodide.runPython('_show_figures(); sys.stdout.flush(); sys.stderr.flush()')
    post({ id, type: 'done' })
  } catch (error) {
    pyodide.runPython('_show_figures(); sys.stdout.flush(); sys.stderr.flush()')
    // Trang tự đọc số dòng và loại lỗi từ traceback, xem errorHelp.ts.
    post({ id, type: 'error', error: { text: cleanTraceback(error instanceof Error ? error.message : String(error)), line: null } })
  } finally {
    locals.destroy()
    if (request.kernel === undefined) space.destroy()
  }
}

self.onmessage = (event: MessageEvent<WorkerRequest<PythonRequest>>) => {
  // Trang chỉ gửi việc tiếp theo khi việc trước đã xong, nên ở đây không cần hàng đợi.
  void run(event.data)
}
