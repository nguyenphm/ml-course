/** Cơ sở dữ liệu mẫu của các bài SQL, do scripts/data/make_quan_ca_phe.py tạo ra. Đường dẫn tính từ thư mục public. */
export const DATABASE_FILE = 'data/quan-ca-phe.db'

/** Mô tả một bảng, lấy từ src/data/database.json. */
export interface TableInfo {
  name: string
  /** Một hàng của bảng nghĩa là gì. */
  about: string
  count: number
  columns: {
    name: string
    type: string
    note: string
    /** Nằm trong khóa chính. */
    key?: boolean
    /** Cột mà khóa ngoại này trỏ tới, ví dụ "mon.ma_mon". */
    ref?: string
  }[]
  /** Vài hàng đầu, để nhìn là hình dung được. */
  sample: (string | number | null)[][]
}
