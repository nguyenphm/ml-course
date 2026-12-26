/** Những việc trang có thể giao cho worker chạy Python. */
export type PythonRequest =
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
