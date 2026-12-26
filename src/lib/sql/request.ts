import type { SqlTask } from './judge.ts'

/** Những việc trang có thể giao cho worker chạy SQL. */
export type SqlRequest =
  | {
      type: 'run'
      code: string
      /** SQL chạy trước, không hiện gì: các khối phía trên mà khối này chạy tiếp, hoặc phần chuẩn bị của bài tập. */
      prelude: string
    }
  | { type: 'judge'; code: string; task: SqlTask }
  /** Tải sẵn SQLite và dữ liệu, chưa chạy gì. */
  | { type: 'warm-up' }
