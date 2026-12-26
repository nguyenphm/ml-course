/** Thông điệp giữa trang và các Web Worker chạy code. Python và SQL mỗi bên một worker, dùng chung kiểu trả lời này. */
export type WorkerRequest<Request> = { id: number } & Request

/** Số byte tải qua mạng cho lần chạy hiện tại. `total` tăng thêm khi biết code cần gói nào. */
export interface DownloadProgress {
  loaded: number
  total: number
}

export interface TableData {
  columns: string[]
  /** Tên từng hàng. Bảng của SQL không có, vì hàng trong cơ sở dữ liệu không có số thứ tự. */
  index?: string[]
  /** `null` là NULL của SQL, để không bị nhầm với chữ "NULL". */
  rows: (string | null)[][]
  /** Kích thước đầy đủ của bảng, vì chỉ các hàng đầu được gửi sang. */
  shape: [rows: number, columns: number]
  /** Cột nào là số thì canh phải. Bỏ trống: mọi cột đều canh phải, như bảng của pandas. */
  numeric?: boolean[]
  /** Vị trí các hàng cần tô nổi, tính trong `rows`. */
  marked?: number[]
}

export interface CodeError {
  /** Thông báo gốc, ví dụ "TypeError: ..." hoặc "no such table: mn". */
  text: string
  line: number | null
  /** Lời giải thích đã có sẵn. Bỏ trống thì trang tự tra theo loại lỗi. */
  help?: string
}

export interface CaseResult {
  ok: boolean
  hidden: boolean
  call: string
  expected: string | TableData | null
  actual: string | TableData | null
  error: CodeError | null
  note: string | null
  stdout: string
  ms: number
}

export interface JudgeResult {
  /** Lỗi khiến bài làm không chấm được, ví dụ sai cú pháp hoặc thiếu hàm. */
  error: CodeError | null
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
  | { type: 'error'; error: CodeError }
  | { type: 'load-error'; message: string }
)
