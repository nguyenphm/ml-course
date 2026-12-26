/** Giải thích lỗi của SQLite bằng tiếng Việt, kèm chỗ sai và nguyên nhân hay gặp nhất. */
import { closest, distance, isWord, tokensOf, type Token } from './tokens.ts'

/** Tên cột của từng bảng. */
export type Schema = Record<string, string[]>

interface Failure {
  message: string
  /** Đoạn SQL tính từ đầu câu lệnh bị lỗi. */
  sql: string
  schema: Schema
  /** Thử biên dịch một đoạn SQL: trả về thông báo lỗi, hoặc undefined nếu hợp lệ. */
  prepare: (sql: string) => string | undefined
}

/** Các phần của câu SELECT, đúng thứ tự phải viết. */
const CLAUSES = ['SELECT', 'FROM', 'WHERE', 'GROUP', 'HAVING', 'ORDER', 'LIMIT']
const ORDER_OF_CLAUSES = 'SELECT, FROM, JOIN, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT'
const KEYWORDS = [
  ...CLAUSES, 'BY', 'JOIN', 'LEFT', 'INNER', 'ON', 'AND', 'OR', 'NOT', 'NULL', 'BETWEEN', 'LIKE', 'DISTINCT', 'AS', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END',
  'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE', 'INDEX', 'WITH', 'UNION', 'DESC', 'ASC', 'OVER', 'PARTITION', 'OFFSET', 'EXISTS',
]

/** Hàm của hệ khác mà người học hay chép về, và cách viết tương đương ở SQLite. */
const FUNCTIONS: Record<string, string> = {
  NOW: "Ở SQLite, thời điểm hiện tại là datetime('now').",
  GETDATE: "Ở SQLite, thời điểm hiện tại là datetime('now').",
  CURDATE: "Ở SQLite, ngày hôm nay là date('now').",
  YEAR: "Ở SQLite viết strftime('%Y', cột).",
  MONTH: "Ở SQLite viết strftime('%m', cột).",
  DAY: "Ở SQLite viết strftime('%d', cột).",
  DATE_TRUNC: "Đây là hàm của PostgreSQL. Ở SQLite, ngày đầu tháng là date(cột, 'start of month').",
  DATE_FORMAT: "Đây là hàm của MySQL. Ở SQLite viết strftime('%Y-%m', cột).",
  TO_CHAR: "Đây là hàm của PostgreSQL. Ở SQLite viết strftime('%Y-%m', cột).",
  DATEDIFF: 'Ở SQLite, số ngày giữa hai mốc là julianday(sau) - julianday(trước).',
  DATEADD: "Ở SQLite viết date(cột, '+7 days').",
  NVL: 'Viết COALESCE(cột, giá trị thay thế).',
  ISNULL: 'Viết cột IS NULL để hỏi, hoặc COALESCE(cột, giá trị thay thế) để thay.',
  STDDEV: 'SQLite không có sẵn độ lệch chuẩn. Tính bằng AVG(x*x) - AVG(x)*AVG(x) rồi lấy căn.',
  STDEV: 'SQLite không có sẵn độ lệch chuẩn. Tính bằng AVG(x*x) - AVG(x)*AVG(x) rồi lấy căn.',
  VARIANCE: 'SQLite không có sẵn phương sai. Tính bằng AVG(x*x) - AVG(x)*AVG(x).',
  MEDIAN: 'Bản SQLite này không có sẵn trung vị. Đánh số các hàng theo thứ tự bằng ROW_NUMBER(), rồi lấy hàng đứng giữa.',
  PERCENTILE_CONT: 'Bản SQLite này không có sẵn hàm phân vị. Đánh số các hàng theo thứ tự bằng ROW_NUMBER(), rồi lấy hàng ở vị trí cần.',
  LEN: 'Ở SQLite, độ dài chuỗi là LENGTH(cột).',
}

/** Vị trí đầu tiên của một tên trong câu lệnh; tên có thể có tiền tố như `d.ma_don`. */
function find(tokens: Token[], name: string): number {
  const parts = name.toLowerCase().split('.')
  const bare = ({ text, kind }: Token) => (kind === 'name' ? text.slice(1, -1) : text).toLowerCase()
  const index = tokens.findIndex((_, i) => parts.every((part, k) => tokens[i + 2 * k] && bare(tokens[i + 2 * k]!) === part))
  return tokens[index]?.start ?? 0
}

/**
 * SQLite chỉ nói lỗi ở gần chữ nào chứ không nói ở đâu, mà chữ đó có thể xuất hiện nhiều lần. Nó đọc từ trái sang phải, nên
 * chỗ sai là chỗ đầu tiên mà cắt câu lệnh tới đó đã đủ gây ra đúng lỗi này.
 */
function syntaxPosition({ message, sql, prepare }: Failure, tokens: Token[], near: string): number {
  const places = tokens.filter(({ text }) => text.toLowerCase() === near.toLowerCase())
  const exact = places.length > 1 ? places.find(({ start, text }) => prepare(sql.slice(0, start + text.length)) === message) : places[0]
  return (exact ?? places[0])?.start ?? 0
}

function syntaxHelp(tokens: Token[], at: number, names: ReadonlySet<string>): string {
  const index = tokens.findIndex(({ start }) => start === at)
  const token = tokens[index]
  const before = tokens[index - 1]
  if (!token) return 'Câu lệnh sai ngữ pháp. Xem lại dấu phẩy, dấu ngoặc và dấu nháy.'
  const word = token.text.toUpperCase()
  // Từ khóa gõ sai thường khiến SQLite chỉ nhận ra vấn đề ở chữ ngay sau nó, nên phải xem cả hai chữ.
  for (const suspect of [token, before, tokens[index - 2]]) {
    if (suspect?.kind !== 'word' || KEYWORDS.includes(suspect.text.toUpperCase()) || names.has(suspect.text.toLowerCase()) || suspect.text.length < 3) continue
    const keyword = KEYWORDS.find((name) => name.length > 3 && distance(suspect.text.toUpperCase(), name) === 1)
    if (keyword) return `Có phải bạn định viết ${keyword} thay vì ${suspect.text}?`
  }
  if (word === 'DO' && tokens.slice(0, index).some((other) => isWord(other, 'SELECT')) && tokens.slice(0, index).some((other) => isWord(other, 'CONFLICT'))) {
    return 'SQLite đang hiểu ON CONFLICT là điều kiện nối bảng của câu SELECT phía trên. Thêm WHERE true vào cuối câu SELECT, ngay trước ON CONFLICT.'
  }
  if (before?.text === ',' && (KEYWORDS.includes(word) || token.text === ')' || token.text === ';')) return `Thừa dấu phẩy ngay trước ${token.text}.`
  if (isWord(before, 'GROUP', 'ORDER', 'PARTITION') && word !== 'BY') return `Thiếu BY sau ${before!.text.toUpperCase()}.`
  const depths = tokens.slice(0, index).filter((other) => other.depth === token.depth)
  if (KEYWORDS.includes(word) && depths.filter((other) => isWord(other, 'CASE')).length > depths.filter((other) => isWord(other, 'END')).length) return 'Có một CASE chưa được đóng lại bằng END.'
  const place = CLAUSES.indexOf(word)
  if (place >= 0) {
    const late = depths.find((other) => CLAUSES.indexOf(other.text.toUpperCase()) > place)
    if (late) return `${withBy(word)} phải viết trước ${withBy(late.text.toUpperCase())}. Thứ tự đúng là ${ORDER_OF_CLAUSES}.`
  }
  if (KEYWORDS.includes(word) && (isWord(before, 'AS', 'TABLE', 'FROM', 'BY') || before?.text === '.')) return `${token.text} là từ khóa của SQL nên không dùng làm tên được. Đổi sang tên khác.`
  if (token.kind === 'word' && !KEYWORDS.includes(word) && (before?.kind === 'word' || before?.kind === 'name') && !KEYWORDS.includes(before.text.toUpperCase())) {
    return hasAccent(token.text + before.text)
      ? "Giá trị là chữ phải đặt trong dấu nháy đơn, ví dụ 'Hà Nội'."
      : `Có thể thiếu dấu phẩy giữa ${before.text} và ${token.text}. Nếu đây là giá trị chữ thì đặt trong dấu nháy đơn.`
  }
  if (token.kind === 'text' && before?.kind === 'text') return 'Hai chuỗi đứng cạnh nhau, thiếu dấu phẩy ở giữa. Nếu trong chuỗi có dấu nháy đơn thì viết hai lần, ví dụ \'McDonald\'\'s\'.'
  return `SQLite đọc tới chữ này thì không hiểu nữa. Lỗi thường nằm ngay trước đó: thiếu dấu phẩy, thiếu ngoặc, hoặc sai thứ tự các phần (${ORDER_OF_CLAUSES}).`
}

/** Có chữ ngoài bảng ASCII, tức là gần như chắc chắn là giá trị tiếng Việt quên đặt trong dấu nháy. */
const hasAccent = (text: string): boolean => /[\u0080-\uffff]/.test(text)

const withBy = (word: string): string => (word === 'GROUP' || word === 'ORDER' ? `${word} BY` : word)

function columnHelp(name: string, schema: Schema, tokens: Token[]): string {
  if (/[‘’“”]/.test(name)) return "Dấu nháy trong câu này là nháy cong, thường do chép từ Word hoặc điện thoại tự đổi. Thay bằng nháy đơn thẳng '."
  const used = Object.keys(schema).filter((table) => tokens.some(({ text }) => text.toLowerCase() === table.toLowerCase()))
  const bare = name.split('.').at(-1)!
  const near = closest(bare, used.flatMap((table) => schema[table]!))
  const elsewhere = Object.keys(schema).filter((table) => schema[table]!.includes(bare.toLowerCase()))
  if (elsewhere.length > 0 && !elsewhere.some((table) => used.includes(table))) return `Cột ${bare} nằm ở bảng ${elsewhere.join(', ')}, mà câu này chưa lấy dữ liệu từ bảng đó.`
  if (name.includes('.') && elsewhere.some((table) => used.includes(table))) return `Cột ${bare} có thật nhưng không thuộc bảng mang tên tắt ${name.split('.')[0]}. Xem lại tên tắt sau FROM và JOIN.`
  if (near && near !== bare) return `Không có cột nào tên ${bare}. Có phải bạn định viết ${near}?`
  if (hasAccent(bare)) return `SQLite tưởng ${bare} là tên cột. Nếu đây là giá trị chữ thì đặt trong dấu nháy đơn: '${bare}'.`
  const columns = used.map((table) => `${table} (${schema[table]!.join(', ')})`).join('; ')
  return `Không có cột nào tên ${bare}. Nếu đây là giá trị chữ thì đặt trong dấu nháy đơn.${columns && ` Các cột đang dùng được: ${columns}.`}`
}

/** Phần giải thích không cần nhìn vào câu lệnh. Nhóm ngoặc đầu tiên trong mẫu là tên cần nhắc tới. */
const RULES: [RegExp, (name: string) => string][] = [
  [/^incomplete input/, () => 'Câu lệnh chưa viết xong. Thường là thiếu dấu ) để đóng ngoặc, thiếu END của CASE, hoặc bỏ dở sau từ cuối cùng.'],
  [/^unrecognized token: "['"]/, () => "Có một dấu nháy mở ra mà không có dấu nháy đóng lại."],
  [/^unrecognized token: "(.*)"/, (name) => `SQLite không hiểu ký tự ${name}. Có thể nó bị lẫn vào khi chép code.`],
  [/^misuse of aggregate(?: function|:)? ?(\w*)/, (name) => `Hàm gom nhóm${name && ` ${name}`} không dùng được ở đây. WHERE chạy trước khi gom nhóm, nên muốn lọc theo kết quả gom nhóm thì dùng HAVING.`],
  [/^misuse of window function ?(\w*)/, (name) => `Window function${name && ` ${name}`} chỉ dùng được trong SELECT và ORDER BY. Muốn lọc theo nó thì đặt câu này vào một CTE rồi lọc ở câu bên ngoài.`],
  [/^ambiguous column name: (.*)/, (name) => `Cột ${name} có ở nhiều bảng trong câu này nên SQLite không biết lấy ở đâu. Viết rõ bảng ở phía trước, ví dụ d.${name.split('.').at(-1)}.`],
  [/^(?:a GROUP BY clause is required before HAVING|HAVING clause on a non-aggregate query)/, () => 'HAVING dùng để lọc các nhóm, nên phải đi sau GROUP BY. Muốn lọc từng hàng thì dùng WHERE.'],
  [/^no such function: (.*)/, (name) => FUNCTIONS[name.toUpperCase()] ?? `SQLite không có hàm ${name}. Kiểm tra chính tả; hàm của PostgreSQL hay MySQL có thể mang tên khác.`],
  [/^wrong number of arguments to function (\w+)/, (name) => `Hàm ${name} nhận sai số lượng tham số.`],
  [/^SELECTs to the left and right of (UNION ALL|UNION|INTERSECT|EXCEPT)/, (name) => `Hai câu SELECT ở hai phía của ${name} phải có cùng số cột.`],
  [/^sub-select returns (\d+) columns/, (name) => `Truy vấn con ở đây chỉ được trả về một cột, nhưng đang trả về ${name}.`],
  [/ORDER BY term out of range/, () => 'Con số sau ORDER BY là số thứ tự của cột, và câu này không có nhiều cột tới vậy.'],
  [/^ORDER BY clause should come after (\w+)/, () => 'Khi ghép nhiều câu SELECT bằng UNION thì chỉ có một ORDER BY, đặt ở cuối cùng.'],
  [/^UNIQUE constraint failed: (.*)/, (name) => `Giá trị của ${name} không được trùng nhau, mà trong bảng đã có một hàng mang giá trị này.`],
  [/^NOT NULL constraint failed: (.*)/, (name) => `Cột ${name} bắt buộc phải có giá trị.`],
  [/^CHECK constraint failed: (.*)/, (name) => `Giá trị vi phạm điều kiện đã đặt cho bảng: ${name}.`],
  [/^FOREIGN KEY constraint failed/, () => 'Khóa ngoại đang trỏ tới một hàng không tồn tại, hoặc bạn đang xóa một hàng mà bảng khác còn trỏ tới.'],
  [/^table (\S+) already exists/, (name) => `Đã có bảng tên ${name}. Đặt tên khác, hoặc viết CREATE TABLE IF NOT EXISTS.`],
  [/^table (\S+ has \d+ columns but \d+ values were supplied)/, () => 'Số giá trị không khớp với số cột. Nên ghi rõ tên cột: INSERT INTO bảng (cột 1, cột 2) VALUES (...).'],
  [/^\d+ values for \d+ columns/, () => 'Số giá trị trong VALUES không khớp với số cột đã liệt kê.'],
  [/^cannot store \w+ value in \w+ column (.*)/, (name) => `Cột ${name} chỉ nhận đúng kiểu đã khai báo, vì bảng được tạo với chữ STRICT.`],
  [/^datatype mismatch/, () => 'Giá trị không đúng kiểu mà cột này bắt buộc, ví dụ đưa chữ vào cột INTEGER PRIMARY KEY.'],
  [/^cannot start a transaction within a transaction/, () => 'Đang có một transaction chưa đóng. COMMIT hoặc ROLLBACK nó trước khi BEGIN lần nữa.'],
  [/^cannot (?:commit|rollback) - no transaction is active/, () => 'Chưa có transaction nào đang mở. Phải BEGIN trước.'],
  [/^no tables specified/, () => 'SELECT * cần biết lấy từ bảng nào. Thêm FROM và tên bảng.'],
  [/^row value misused/, () => 'Danh sách cột sau SELECT không đặt trong ngoặc: viết SELECT a, b chứ không viết SELECT (a, b).'],
]

export function explain(failure: Failure): { position: number; help: string | undefined } {
  const { message, sql, schema } = failure
  const tokens = tokensOf(sql)
  const start = tokens[0]?.start ?? 0
  const near = /^near "([\s\S]*)": syntax error/.exec(message)?.[1]
  if (near !== undefined) {
    const position = syntaxPosition(failure, tokens, near)
    const names = new Set(Object.entries(schema).flatMap(([name, columns]) => [name, ...columns]).map((name) => name.toLowerCase()))
    return { position, help: syntaxHelp(tokens, position, names) }
  }
  const table = /^no such table: (.*)/.exec(message)?.[1]
  if (table !== undefined) {
    const known = Object.keys(schema)
    const guess = closest(table, known)
    return { position: find(tokens, table) || start, help: `Không có bảng nào tên ${table}. ${guess ? `Có phải bạn định viết ${guess}?` : `Các bảng đang có: ${known.join(', ')}.`}` }
  }
  const column = /^no such column: (.*)/.exec(message)?.[1]
  if (column !== undefined) return { position: find(tokens, column) || start, help: columnHelp(column, schema, tokens) }
  const inserted = /^table (\S+) has no column named (.*)/.exec(message)
  if (inserted) {
    const [, target = '', name = ''] = inserted
    return { position: find(tokens, name) || start, help: `Bảng ${target} có các cột: ${(schema[target] ?? []).join(', ')}.` }
  }
  const rule = RULES.map(([pattern, write]) => ({ found: pattern.exec(message), write })).find(({ found }) => found)
  const name = rule?.found?.[1] ?? ''
  // Hàm gom nhóm đứng ở SELECT thì đúng rồi, chỗ dùng sai nằm từ WHERE trở đi.
  const after = message.startsWith('misuse') ? tokens.findIndex((token) => isWord(token, 'WHERE', 'ON', 'GROUP')) : 0
  const at = name && /^(?:ambiguous column|no such function|misuse|wrong number)/.test(message) ? find(tokens.slice(Math.max(0, after)), name) : 0
  if (message.startsWith('misuse of aggregate') && (after < 0 || at === 0)) {
    return { position: at || start, help: 'Hai hàm gom nhóm không lồng vào nhau được. Tính hàm bên trong ở một CTE trước, rồi tính tiếp ở câu bên ngoài.' }
  }
  return { position: at || start, help: rule?.write(name) }
}
