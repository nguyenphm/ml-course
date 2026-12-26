import type { CodeError, DownloadProgress, JudgeResult, TableData, WorkerRequest, WorkerResponse } from './protocol'

export type RunEvent =
  /** Đang chờ khối khác chạy xong. */
  | { type: 'queued' }
  | { type: 'loading' }
  | ({ type: 'progress' } & DownloadProgress)
  | { type: 'running' }
  | { type: 'output'; text: string }
  | { type: 'figure'; png: string }
  | { type: 'table'; table: TableData }
  | { type: 'judged'; result: JudgeResult }
  | { type: 'done' }
  /** Code của người học bị lỗi. */
  | { type: 'error'; error: CodeError }
  /** Không tải được thứ dùng để chạy code: offline, CDN bị chặn, quá thời gian. */
  | { type: 'unavailable' }
  | { type: 'stopped' }
  | { type: 'timeout' }

/** Sự kiện kết thúc một lượt chạy. */
const FINAL = new Set<RunEvent['type']>(['done', 'judged', 'error', 'unavailable', 'stopped', 'timeout'])

/** Loại việc nào cũng có `type`; "warm-up" nghĩa là chỉ tải sẵn, chưa chạy gì. */
export interface AnyRequest {
  type: string
}

export interface Job<Request> {
  id: number
  request: Request
  onEvent: (event: RunEvent) => void
  /** Giới hạn thời gian tính từ lúc code bắt đầu chạy, không tính lúc tải. */
  timeout?: number
}

/** Phần của Worker mà hàng đợi cần tới, để test thay được bằng bản giả. */
export interface WorkerLike<Request> {
  onmessage: ((event: { data: WorkerResponse }) => void) | null
  onerror: ((event: never) => void) | null
  postMessage(message: WorkerRequest<Request>): void
  terminate(): void
}

/** Tính từ lần cuối nhận được dữ liệu: mạng chậm mà vẫn đang tải thì cứ chờ. */
const LOAD_TIMEOUT_MS = 180_000

/**
 * Hàng đợi nằm ở phía trang và mỗi lúc chỉ giao cho worker một việc. Code đang chạy không nhận được tín hiệu dừng
 * nên dừng nghĩa là kết thúc cả worker; nhờ hàng đợi ở đây, các khối đang chờ không bị dừng lây mà chạy tiếp ở worker mới.
 */
export class Runner<Request extends AnyRequest> {
  private worker: WorkerLike<Request> | undefined
  private queue: Job<Request>[] = []
  private active: Job<Request> | undefined
  private timer: ReturnType<typeof setTimeout> | undefined
  private nextId = 0
  private readonly createWorker: () => WorkerLike<Request>
  /** Gọi khi worker bị kết thúc, lúc đó mọi biến trong các kernel đều mất. */
  private readonly onReset: () => void

  constructor(createWorker: () => WorkerLike<Request>, onReset: () => void = () => {}) {
    this.createWorker = createWorker
    this.onReset = onReset
  }

  get started(): boolean {
    return this.worker !== undefined
  }

  /** Xếp một việc vào hàng đợi và trả về hàm dừng nó. */
  submit(request: Request, onEvent: (event: RunEvent) => void, timeout?: number): () => void {
    const job: Job<Request> = { id: this.nextId++, request, onEvent, timeout }
    this.queue.push(job)
    // Đang tải sẵn thì thứ người học phải chờ là việc tải, không phải một khối khác.
    if (this.active) onEvent({ type: this.active.request.type === 'warm-up' ? 'loading' : 'queued' })
    this.advance()
    return () => this.stop(job)
  }

  /** Dừng mọi việc và bỏ worker. */
  reset() {
    const waiting = this.queue
    this.queue = []
    if (this.active) this.abort({ type: 'stopped' })
    else this.discardWorker()
    for (const job of waiting) job.onEvent({ type: 'stopped' })
  }

  private stop(job: Job<Request>) {
    if (this.active === job) return this.abort({ type: 'stopped' })
    const index = this.queue.indexOf(job)
    if (index < 0) return
    this.queue.splice(index, 1)
    job.onEvent({ type: 'stopped' })
  }

  private advance() {
    if (this.active) return
    const job = this.queue.shift()
    if (!job) return
    this.active = job
    this.worker ??= this.spawn()
    this.setTimer(LOAD_TIMEOUT_MS, { type: 'unavailable' })
    this.worker.postMessage({ id: job.id, ...job.request })
  }

  private spawn(): WorkerLike<Request> {
    const worker = this.createWorker()
    worker.onmessage = ({ data }) => this.receive(data)
    worker.onerror = () => this.abort({ type: 'unavailable' })
    return worker
  }

  private receive({ id, ...message }: WorkerResponse) {
    const job = this.active
    if (!job || job.id !== id) return
    if (message.type === 'load-error') {
      console.warn('Không tải được môi trường chạy code:', message.message)
      // Bỏ worker này: trình duyệt có thể nhớ lần import thất bại, nên lần chạy sau cần một worker mới.
      return this.abort({ type: 'unavailable' })
    }
    if (message.type === 'progress') {
      this.setTimer(LOAD_TIMEOUT_MS, { type: 'unavailable' })
      if (job.request.type === 'warm-up') this.queue.forEach((waiting) => waiting.onEvent(message))
    }
    if (message.type === 'running') this.setTimer(job.timeout, { type: 'timeout' })
    if (FINAL.has(message.type)) this.finish(message as RunEvent)
    else job.onEvent(message as RunEvent)
  }

  private setTimer(delay: number | undefined, event: RunEvent) {
    clearTimeout(this.timer)
    if (delay !== undefined) this.timer = setTimeout(() => this.abort(event), delay)
  }

  private finish(event: RunEvent) {
    const job = this.active
    clearTimeout(this.timer)
    this.active = undefined
    job?.onEvent(event)
    this.advance()
  }

  private abort(event: RunEvent) {
    this.discardWorker()
    this.finish(event)
  }

  private discardWorker() {
    if (!this.worker) return
    this.worker.onmessage = null
    this.worker.terminate()
    this.worker = undefined
    this.onReset()
  }
}
