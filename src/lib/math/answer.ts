/*
  Đọc và chấm đáp án toán do người học gõ. Có bộ đọc biểu thức riêng thay vì eval, nên chuỗi gõ vào
  chỉ có thể là phép tính. Hiểu cách viết quen thuộc: 0,5  3/4  2√3  2pi  x^2  sin(2x)  e^(-x)  25%  1.234.567.
*/
type Evaluate = (variables: Readonly<Record<string, number>>) => number

const FUNCTIONS: Record<string, (x: number) => number> = {
  sqrt: Math.sqrt,
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  arcsin: Math.asin,
  arccos: Math.acos,
  arctan: Math.atan,
  tanh: Math.tanh,
  exp: Math.exp,
  // Trong ML, log không ghi cơ số nghĩa là logarit tự nhiên.
  ln: Math.log,
  log: Math.log,
  log2: Math.log2,
  log10: Math.log10,
  abs: Math.abs,
}
const CONSTANTS: Record<string, number> = { pi: Math.PI, e: Math.E }
/** Tên dài đứng trước, để "log2" không bị đọc thành "log" rồi "2". */
const NAMES = [...Object.keys(FUNCTIONS), 'pi'].sort((a, b) => b.length - a.length)

type Token = { type: 'number'; value: number } | { type: 'name' | 'symbol'; value: string }

const withoutSeparators = (number: string) => number.replace(/[., ]/g, '')

/** Số lớn mà dấu ngăn hàng nghìn không thể hiểu nhầm thành dấu thập phân: 1.234,5  1,234.5  1.234.567. */
const joinClearGroups = (text: string) =>
  text.replace(/(?<![\d.,])[1-9]\d{0,2}(?:(?:\.\d{3})+(?=,\d)|(?:,\d{3})+(?=\.\d)|(?:\.\d{3}){2,}(?![\d.,])|(?:,\d{3}){2,}(?![\d.,]))/g, withoutSeparators)

/**
 * Cách đọc thứ hai cho "109.386" và "1 572 864": số nguyên có dấu ngăn hàng nghìn, như trong lời giải của trang.
 * Bình thường hai chuỗi này là 109 phẩy 386 và một phép nhân ngầm, nên chỉ dùng khi đáp án là số lớn.
 */
const joinAllGroups = (text: string) =>
  text.normalize('NFKC').replace(/(?<![\d.,])[1-9]\d{0,2}(?:(?:\.\d{3})+|(?:,\d{3})+|(?: \d{3})+)(?![\d.,])/g, withoutSeparators)

function tokenize(text: string): Token[] {
  const source = joinClearGroups(text.normalize('NFKC'))
    .replace(/[−–]/g, '-')
    .replace(/[·×∙•]/g, '*')
    .replace(/[÷:]/g, '/')
    .replace(/π/g, 'pi')
    .replace(/√/g, 'sqrt')
    .replace(/\*\*/g, '^')
    // Dấu phẩy thập phân kiểu Việt Nam.
    .replace(/(\d),(\d)/g, '$1.$2')
  const tokens: Token[] = []
  let rest = source
  while (rest !== '') {
    const space = /^\s+/.exec(rest)
    if (space) {
      rest = rest.slice(space[0].length)
      continue
    }
    const number = /^(\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(rest)
    if (number) {
      tokens.push({ type: 'number', value: Number(number[0]) })
      rest = rest.slice(number[0].length)
      continue
    }
    const name = NAMES.find((candidate) => rest.toLowerCase().startsWith(candidate)) ?? /^[a-zA-Zα-ω]/.exec(rest)?.[0]
    if (name) {
      tokens.push({ type: 'name', value: name })
      rest = rest.slice(name.length)
      continue
    }
    if (!'+-*/^()%!'.includes(rest[0]!)) throw new Error(`Không hiểu ký tự “${rest[0]}”.`)
    tokens.push({ type: 'symbol', value: rest[0]! })
    rest = rest.slice(1)
  }
  return tokens
}

export interface Expression {
  evaluate: Evaluate
  variables: ReadonlySet<string>
}

/** NFKC đổi "x²" thành "x2", nên số mũ viết trên phải được tách ra trước. */
const SUPERSCRIPTS: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' }
const expandSuperscripts = (text: string) =>
  text.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (run) => `^(${[...run].map((digit) => SUPERSCRIPTS[digit]).join('')})`)

export function parseExpression(text: string): Expression {
  const tokens = tokenize(expandSuperscripts(text))
  const variables = new Set<string>()
  let position = 0
  const peek = () => tokens[position]
  const isSymbol = (value: string) => peek()?.type === 'symbol' && peek()!.value === value
  const take = (value: string) => {
    if (!isSymbol(value)) return false
    position += 1
    return true
  }

  function sum(): Evaluate {
    let left = product()
    for (;;) {
      if (take('+')) {
        const [a, b] = [left, product()]
        left = (v) => a(v) + b(v)
      } else if (take('-')) {
        const [a, b] = [left, product()]
        left = (v) => a(v) - b(v)
      } else return left
    }
  }
  const startsFactor = () => {
    const token = peek()
    return token !== undefined && (token.type !== 'symbol' || token.value === '(')
  }
  function product(): Evaluate {
    let left = signed()
    for (;;) {
      if (take('*')) {
        const [a, b] = [left, signed()]
        left = (v) => a(v) * b(v)
      } else if (take('/')) {
        const [a, b] = [left, signed()]
        left = (v) => a(v) / b(v)
      } else if (startsFactor()) {
        // Nhân ngầm: 2x, 3(x + 1), x sin(x).
        const [a, b] = [left, power()]
        left = (v) => a(v) * b(v)
      } else return left
    }
  }
  function signed(): Evaluate {
    if (take('-')) {
      const inner = signed()
      return (v) => -inner(v)
    }
    if (take('+')) return signed()
    return power()
  }
  function power(): Evaluate {
    const base = postfix()
    if (!take('^')) return base
    const exponent = signed()
    return (v) => base(v) ** exponent(v)
  }
  function postfix(): Evaluate {
    let value = atom()
    for (;;) {
      const inner = value
      if (take('%')) value = (v) => inner(v) / 100
      else if (take('!')) value = (v) => factorial(inner(v))
      else return value
    }
  }
  function atom(): Evaluate {
    const token = peek()
    if (!token) throw new Error('Biểu thức bị thiếu ở cuối.')
    position += 1
    if (token.type === 'number') return () => token.value
    if (token.type === 'symbol') {
      if (token.value !== '(') throw new Error(`Dấu “${token.value}” đứng sai chỗ.`)
      const inner = sum()
      if (!take(')')) throw new Error('Thiếu dấu đóng ngoặc.')
      return inner
    }
    const apply = FUNCTIONS[token.value]
    if (apply) {
      // sin²(x) nghĩa là (sin x)².
      const exponent = take('^') ? postfix() : undefined
      const argument = isSymbol('(') ? atom() : signed()
      return exponent ? (v) => apply(argument(v)) ** exponent(v) : (v) => apply(argument(v))
    }
    const constant = CONSTANTS[token.value]
    if (constant !== undefined) return () => constant
    variables.add(token.value)
    return (v) => v[token.value] ?? NaN
  }

  if (tokens.length === 0) throw new Error('Chưa nhập gì.')
  const evaluate = sum()
  if (position < tokens.length) throw new Error(isSymbol(')') ? 'Thừa dấu đóng ngoặc.' : 'Không đọc được phần cuối của biểu thức.')
  return { evaluate, variables }
}

function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0) return NaN
  let result = 1
  for (let i = 2; i <= n; i++) result *= i
  return result
}

/** Các điểm thử cho đáp án là biểu thức chứa biến. Có cả số âm, và không trùng các giá trị đặc biệt như 0, 1, π. */
const SAMPLES = [0.37, 1.21, 2.13, 0.83, 1.74, -0.58, -1.37]

function close(actual: number, expected: number, tolerance: number | undefined): boolean {
  if (tolerance !== undefined) return Math.abs(actual - expected) <= tolerance + 1e-12
  // Đáp án nguyên thì phải đúng hẳn; đáp án lẻ cho phép làm tròn trong khoảng 1%.
  const allowed = Number.isInteger(expected) ? 1e-6 * Math.max(1, Math.abs(expected)) : 0.01 * Math.abs(expected)
  return Math.abs(actual - expected) <= allowed + 1e-12
}

/** So một ô nhập với đáp án. Ném lỗi có lời giải thích khi không đọc được thứ người học gõ. */
export function matches(typed: string, expected: string, tolerance?: number): boolean {
  const answer = parseExpression(expected)
  const attempt = parseExpression(typed)
  if (answer.variables.size === 0) {
    const target = answer.evaluate({})
    if (close(attempt.evaluate({}), target, tolerance)) return true
    const grouped = joinAllGroups(typed)
    return Math.abs(target) >= 1000 && grouped !== typed && close(parseExpression(grouped).evaluate({}), target, tolerance)
  }
  const names = [...answer.variables].sort()
  let compared = 0
  for (let i = 0; i < SAMPLES.length; i++) {
    const values = Object.fromEntries(names.map((name, k) => [name, SAMPLES[(i + 2 * k) % SAMPLES.length]!]))
    const target = answer.evaluate(values)
    // Ngoài miền xác định, ví dụ ln của số âm.
    if (!Number.isFinite(target)) continue
    if (!(Math.abs(attempt.evaluate(values) - target) <= 1e-6 * Math.max(1, Math.abs(target)))) return false
    compared += 1
  }
  return compared >= 2
}

/** Chấm một nhóm ô. `ordered` = false: tập giá trị, thứ tự không quan trọng. Trả về đúng sai của từng ô. */
export function gradeCells(typed: readonly string[], expected: readonly string[], ordered: boolean, tolerance?: number): boolean[] {
  if (ordered) return expected.map((cell, i) => matches(typed[i] ?? '', cell, tolerance))
  const remaining = [...expected]
  return typed.map((cell) => {
    const index = remaining.findIndex((target) => matches(cell, target, tolerance))
    if (index < 0) return false
    remaining.splice(index, 1)
    return true
  })
}

/** Giá trị gần đúng để hiện cạnh đáp án viết dạng biểu thức, null khi không cần. */
export function approximate(expected: string): string | null {
  const { evaluate, variables } = parseExpression(expected)
  if (variables.size > 0 || /^-?\d+(\.\d+)?$/.test(expected.trim())) return null
  return String(Number(evaluate({}).toPrecision(5)))
}
