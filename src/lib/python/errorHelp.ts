/** Giải thích lỗi Python bằng tiếng Việt cho người mới, kèm nguyên nhân hay gặp nhất. */
const HELP: Record<string, string> = {
  SyntaxError: 'Python không đọc được câu lệnh. Xem lại dấu ngoặc, dấu nháy hoặc dấu hai chấm ở cuối dòng def, if, for; lỗi thật có thể nằm ở dòng ngay trước đó.',
  IndentationError: 'Dòng này thụt vào không khớp với các dòng xung quanh. Mỗi cấp thụt vào nên dùng đúng 4 dấu cách.',
  TabError: 'Trong cùng một khối có chỗ dùng tab, có chỗ dùng dấu cách. Chọn một kiểu, nên là 4 dấu cách.',
  NameError: 'Tên này chưa được tạo ra. Thường là gõ sai chính tả, dùng biến trước khi gán, hoặc quên import.',
  UnboundLocalError: 'Biến được gán trong hàm nhưng lại được đọc trước khi gán. Nếu muốn dùng biến bên ngoài, hãy truyền nó vào làm tham số.',
  TypeError: 'Phép tính hoặc hàm nhận sai kiểu dữ liệu, ví dụ cộng số với chuỗi, hoặc gọi hàm thiếu hay thừa tham số.',
  ValueError: 'Kiểu dữ liệu đúng nhưng giá trị không hợp lệ, ví dụ int("ba") hoặc hai mảng có shape không khớp.',
  IndexError: 'Chỉ số vượt quá độ dài. Danh sách n phần tử có chỉ số từ 0 tới n − 1.',
  KeyError: 'Dict hoặc bảng không có khóa này. In ra các khóa đang có, hoặc dùng .get().',
  AttributeError: 'Đối tượng này không có thuộc tính hay phương thức đó. Kiểm tra chính tả, và xem biến có đang là None không.',
  ZeroDivisionError: 'Có phép chia cho 0. Kiểm tra trường hợp danh sách rỗng hoặc mẫu số bằng 0.',
  ModuleNotFoundError: 'Không tìm thấy thư viện này. Trong trình duyệt chỉ có các gói mà Pyodide hỗ trợ; ở Notebook có thể thử %pip install tên-gói.',
  ImportError: 'Thư viện có tồn tại nhưng không có tên bạn muốn lấy ra. Kiểm tra chính tả hoặc phiên bản.',
  RecursionError: 'Hàm gọi chính nó quá nhiều lần. Thường là thiếu điều kiện dừng, hoặc tham số không nhỏ dần.',
  EOFError: 'Code gọi input() nhưng không còn dòng nào để đọc. Điền thêm vào ô “Dữ liệu nhập”, mỗi dòng cho một lần gọi.',
  FileNotFoundError: 'Không có file này trong môi trường chạy của trình duyệt. Kiểm tra đường dẫn, hoặc tải file lên trong Notebook.',
  AssertionError: 'Một câu assert không đúng: kết quả khác với điều code đang khẳng định.',
  OverflowError: 'Kết quả quá lớn so với kiểu số đang dùng.',
  MemoryError: 'Hết bộ nhớ. Giảm kích thước dữ liệu hoặc mảng.',
  LinAlgError: 'Ma trận không dùng được cho phép tính này, thường vì nó suy biến (không có nghịch đảo).',
  StopIteration: 'Iterator đã hết phần tử mà vẫn gọi next().',
  UnicodeDecodeError: 'File không được mã hóa theo kiểu đang đọc. Thử thêm encoding="utf-8" khi mở file.',
}

/** Lời khuyên riêng cho trang bài tập: ở đó không có ô nhập dữ liệu, và bộ chấm gọi thẳng hàm của người học. */
const EXERCISE_HELP: Record<string, string> = {
  EOFError: 'Bài tập không có chỗ để gõ dữ liệu vào, vì bộ chấm gọi thẳng hàm của bạn. Bỏ input() đi và lấy dữ liệu từ tham số của hàm.',
}
const helpOf = (type: string, inExercise: boolean): string | null => (inExercise ? EXERCISE_HELP[type] : undefined) ?? HELP[type] ?? null

export interface ExplainedError {
  /** Tên loại lỗi, ví dụ "TypeError". */
  type: string
  message: string
  line: number | null
  help: string | null
}

/** Đọc dòng cuối của traceback và số dòng cuối cùng thuộc code của người học. */
export function explainError(traceback: string, inExercise = false): ExplainedError | null {
  const lines = traceback.trimEnd().split('\n')
  const last = lines.findLast((line) => /^[A-Za-z_][\w.]*(Error|Exception|Iteration|Interrupt|Exit)\b/.test(line))
  if (!last) return null
  const [, name = '', message = ''] = /^([\w.]+)(?::\s*([\s\S]*))?$/.exec(last) ?? []
  const type = name.split('.').at(-1)!
  const numbers = [...traceback.matchAll(/File "<exec>", line (\d+)/g)]
  return { type, message, line: numbers.length > 0 ? Number(numbers.at(-1)![1]) : null, help: helpOf(type, inExercise) }
}

/** Lời khuyên cho một lỗi mà bộ chấm bài tập báo về, ví dụ "TypeError: ...". */
export const helpFor = (text: string): string | null => helpOf(/^[\w.]+/.exec(text)?.[0].split('.').at(-1) ?? '', true)
