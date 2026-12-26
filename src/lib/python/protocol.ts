/** Thông điệp giữa trang và Web Worker chạy Python. */
export type WorkerRequest = { id: number } & JobRequest

export type JobRequest =
  | {
      type: 'run'
      code: string
      /** Chạy trước trong cùng namespace, không hiện gì: các khối phía trên mà khối này dùng lại biến. */
      prelude?: string
      /** Các dòng trả lời sẵn cho input(), theo thứ tự. */
      stdin?: string
      /** Có tên thì biến được giữ lại cho lần chạy sau cùng tên (notebook). Bỏ trống: mỗi lần chạy một namespace mới. */
      kernel?: string
      /** Các file phải có mặt trước khi chạy. */
      files?: [name: string, bytes: Uint8Array][]
    }
  | { type: 'judge'; code: string; tests: string }
  | { type: 'forget'; kernel: string }
  | { type: 'write-file'; name: string; bytes: Uint8Array }
  /** Tải sẵn Python cùng các gói và dữ liệu mà đoạn code này cần, chưa chạy gì. */
  | { type: 'warm-up'; code: string }

/** Số byte tải qua mạng cho lần chạy hiện tại. `total` tăng thêm khi biết code cần gói nào. */
export interface DownloadProgress {
  loaded: number
  total: number
}

export interface TableData {
  columns: string[]
  index: string[]
  rows: string[][]
  /** Kích thước đầy đủ của bảng, vì chỉ các hàng đầu được gửi sang. */
  shape: [rows: number, columns: number]
}

export interface PythonError {
  /** "TypeError: ..." */
  text: string
  line: number | null
}

export interface CaseResult {
  ok: boolean
  hidden: boolean
  call: string
  expected: string | null
  actual: string | null
  error: PythonError | null
  note: string | null
  stdout: string
  ms: number
}

export interface JudgeResult {
  /** Lỗi khiến bài làm không chấm được, ví dụ sai cú pháp hoặc thiếu hàm. */
  error: PythonError | null
  stdout: string
  cases: CaseResult[]
}

export type WorkerResponse = { id: number } & (
  | { type: 'loading' }
  | ({ type: 'progress' } & DownloadProgress)
  | { type: 'running' }
  | { type: 'output'; text: string }
  | { type: 'figure'; png: string }
  | { type: 'table'; table: TableData }
  | { type: 'judged'; result: JudgeResult }
  | { type: 'done' }
  | { type: 'python-error'; message: string }
  | { type: 'load-error'; message: string }
)
