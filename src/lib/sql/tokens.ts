/*
  Tách một đoạn SQL thành từng mẩu, chỉ đủ để trang hiểu sơ bộ: câu này là SELECT hay UPDATE, có ORDER BY ở ngoài cùng không,
  lỗi nằm ở dòng nào. Việc hiểu SQL thật sự là của SQLite.
*/
export interface Token {
  /** word: từ khóa hoặc tên viết trần; name: tên đặt trong "", `` hoặc []; text: chuỗi trong nháy đơn. */
  kind: 'word' | 'name' | 'text' | 'number' | 'symbol'
  text: string
  start: number
  /** Đang nằm trong bao nhiêu lớp ngoặc. */
  depth: number
}

const PIECE =
  /(?<skip>\s+|--[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|(?<text>'(?:[^']|'')*(?:'|$))|(?<name>"(?:[^"]|"")*(?:"|$)|`[^`]*(?:`|$)|\[[^\]]*(?:\]|$))|(?<word>[\p{L}\p{M}_\u0080-\uffff][\p{L}\p{M}\p{N}_$\u0080-\uffff]*)|(?<number>\d[\w.]*|\.\d\w*)|(?<symbol><>|[<>!=]=|\|\||[\s\S])/uy

export function tokensOf(sql: string): Token[] {
  const tokens: Token[] = []
  let depth = 0
  PIECE.lastIndex = 0
  for (let match = PIECE.exec(sql); match; match = PIECE.exec(sql)) {
    const { skip, ...kinds } = match.groups!
    if (skip === undefined) {
      const kind = (Object.keys(kinds) as Token['kind'][]).find((name) => kinds[name] !== undefined)!
      if (match[0] === ')') depth = Math.max(0, depth - 1)
      tokens.push({ kind, text: match[0], start: match.index, depth })
      if (match[0] === '(') depth += 1
    }
    if (PIECE.lastIndex >= sql.length) break
  }
  return tokens
}

export const isWord = (token: Token | undefined, ...words: string[]): boolean => token?.kind === 'word' && words.includes(token.text.toUpperCase())

/** Các mẩu của từng câu lệnh, ngăn nhau bằng dấu chấm phẩy. */
export function statementsOf(sql: string): Token[][] {
  const statements: Token[][] = [[]]
  for (const token of tokensOf(sql)) {
    if (token.text === ';' && token.kind === 'symbol') statements.push([])
    else statements.at(-1)!.push(token)
  }
  return statements.filter((tokens) => tokens.length > 0)
}

/**
 * Thay các dấu chấm phẩy thừa bằng dấu cách, giữ nguyên vị trí mọi chữ khác. sql.js coi một câu lệnh rỗng là đã hết,
 * nên gặp ";;" là nó bỏ qua mọi câu phía sau.
 */
export function withoutEmptyStatements(sql: string): string {
  const letters = [...tokensOf(sql).entries()]
  const extra = letters.flatMap(([index, token]) => (token.text === ';' && (index === 0 || letters[index - 1]![1].text === ';') ? [token.start] : []))
  return extra.reduce((text, at) => `${text.slice(0, at)} ${text.slice(at + 1)}`, sql)
}

const VERBS = ['SELECT', 'VALUES', 'INSERT', 'REPLACE', 'UPDATE', 'DELETE']

/** Từ nói câu lệnh làm gì, viết hoa: SELECT, INSERT, CREATE... Câu bắt đầu bằng WITH thì tính theo phần sau các CTE. */
export function verbOf(tokens: Token[]): string {
  const first = tokens[0]
  if (!isWord(first, 'WITH')) return first?.text.toUpperCase() ?? ''
  return tokens.find((token) => token.depth === 0 && isWord(token, ...VERBS))?.text.toUpperCase() ?? 'WITH'
}

/** Câu lệnh cuối cùng có tự quy định thứ tự các hàng không, tức là có ORDER BY nằm ngoài mọi dấu ngoặc. */
export function isOrdered(sql: string): boolean {
  const last = statementsOf(sql).at(-1) ?? []
  return last.some((token, index) => token.depth === 0 && isWord(token, 'ORDER') && isWord(last[index + 1], 'BY'))
}

/** Số dòng (đếm từ 1) của một vị trí trong đoạn code. */
export const lineAt = (sql: string, position: number): number => sql.slice(0, position).split('\n').length

/** Phải sửa ít nhất bao nhiêu lần để biến `a` thành `b`; đảo chỗ hai chữ cạnh nhau (FORM, FROM) tính là một lần. */
export function distance(a: string, b: string): number {
  let above: number[] = []
  let row = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) next[j] = Math.min(next[j]!, above[j - 2]! + 1)
    }
    above = row
    row = next
  }
  return row[b.length]!
}

/** Bỏ dấu tiếng Việt, gạch dưới và khoảng trắng, để "Khách hàng" và khach_hang được coi là giống nhau. */
const plain = (text: string): string =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\p{M}_\s]/gu, '')
    .replaceAll('đ', 'd')

/** Cái tên giống `name` nhất, hoặc undefined khi không có tên nào đủ giống để đoán là gõ nhầm. */
export function closest(name: string, candidates: readonly string[]): string | undefined {
  const wanted = plain(name)
  // Chỉ viết một phần của tên, ví dụ khach thay cho khach_hang.
  const longer = wanted.length < 3 ? [] : candidates.filter((candidate) => plain(candidate).includes(wanted))
  if (longer.length > 0) return longer.length === 1 ? longer[0] : undefined
  const allowed = wanted.length <= 3 ? 1 : wanted.length <= 6 ? 2 : 3
  const [best] = candidates.map((candidate) => ({ candidate, far: distance(wanted, plain(candidate)) })).sort((a, b) => a.far - b.far)
  return best && best.far <= allowed ? best.candidate : undefined
}
