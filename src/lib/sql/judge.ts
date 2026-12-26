/*
  Chấm bài tập SQL: chạy bài làm và câu tham khảo trên cùng dữ liệu rồi so hai bảng kết quả. Mỗi test là một bộ dữ liệu khác,
  nên viết cứng đáp án vào câu lệnh thì không qua được.
*/
import type { Database, SqlJs, SqlValue } from 'sql.js'
import { exact } from '../number.ts'
import type { CaseResult, JudgeResult, TableData } from '../run/protocol.ts'
import { open, run, show, SqlError, toTable, type ResultSet } from './engine.ts'
import { isOrdered } from './tokens.ts'

/** Phần của bài tập mà bộ chấm cần, đọc từ file nội dung. */
export interface SqlTask {
  /** SQL chuẩn bị chung cho mọi test, ví dụ tạo thêm bảng. */
  setup: string
  /** Các test, mỗi test bắt đầu bằng một dòng "-- test: mô tả" hoặc "-- test ẩn: mô tả", bên dưới là SQL đổi dữ liệu. */
  tests: string
  /** Câu tham khảo. */
  reference: string
  /** Bài yêu cầu sửa dữ liệu thì so kết quả của câu SELECT này sau khi chạy bài làm. */
  check?: string
  /** Những cách làm sai hay gặp. Bài làm cho ra đúng kết quả của một cách sai thì được chỉ thẳng ra chỗ sai. */
  mistakes: { note: string; code: string }[]
}

export interface SqlCase {
  label: string
  hidden: boolean
  setup: string
}

export function casesOf(tests: string): SqlCase[] {
  const cases: SqlCase[] = []
  for (const line of tests.split('\n')) {
    const [, hidden, label] = /^-- test( ẩn)?: (.+)$/.exec(line) ?? []
    if (label !== undefined) cases.push({ label: label.trim(), hidden: hidden !== undefined, setup: '' })
    else if (cases.length > 0) cases.at(-1)!.setup += `${line}\n`
    else if (line.trim() !== '') throw new Error('Khối tests phải bắt đầu bằng một dòng "-- test: mô tả".')
  }
  if (cases.length === 0) throw new Error('Khối tests cần ít nhất một dòng "-- test: mô tả".')
  return cases
}

/** Giữ lại bao nhiêu hàng để so. Bài tập không bài nào cần nhiều hơn. */
const ROWS_KEPT = 20_000
/** Kết quả bị sai dài thì chỉ hiện một đoạn quanh hàng sai đầu tiên. */
const ROWS_AROUND = 12
const TOLERANCE = 1e-6

/** Bảng kết quả cuối cùng mà một đoạn SQL trả về, trên dữ liệu của một test. */
export function resultOf(SQL: SqlJs, bytes: Uint8Array, task: Pick<SqlTask, 'setup' | 'check'>, setup: string, code: string, prepare?: (db: Database) => void): ResultSet | undefined {
  const db = open(SQL, bytes)
  try {
    run(db, `${task.setup}\n;\n${setup}`, () => {})
    prepare?.(db)
    let last: ResultSet | undefined
    const keep = (result: ResultSet | string) => {
      if (typeof result !== 'string') last = result
    }
    run(db, code, keep, ROWS_KEPT)
    if (task.check !== undefined) run(db, task.check, keep, ROWS_KEPT)
    return last
  } finally {
    db.close()
  }
}

const isNumber = (value: SqlValue): value is number | bigint => typeof value === 'number' || typeof value === 'bigint'

function sameValue(a: SqlValue, b: SqlValue): boolean {
  if (isNumber(a) && isNumber(b)) return Math.abs(Number(a) - Number(b)) <= TOLERANCE * Math.max(1, Math.abs(Number(a)))
  if (a instanceof Uint8Array && b instanceof Uint8Array) return a.length === b.length && a.every((byte, i) => byte === b[i])
  return a === b
}
const sameRow = (a: SqlValue[], b: SqlValue[]): boolean => a.length === b.length && a.every((value, i) => sameValue(value, b[i]!))

/** Khóa để tìm nhanh một hàng ở bảng bên kia. Số thực được làm tròn, vì hai cách tính đúng có thể lệch nhau ở chữ số cuối. */
const keyOf = (row: SqlValue[]): string => JSON.stringify(row.map((value) => (isNumber(value) ? Number(Number(value).toPrecision(9)) : show(value) + typeof value)))

/** Các hàng của `rows` không có mặt trong `others`, tính cả số lần lặp lại. */
function missingFrom(rows: SqlValue[][], others: SqlValue[][]): number[] {
  const left = new Map<string, number>()
  for (const row of others) left.set(keyOf(row), (left.get(keyOf(row)) ?? 0) + 1)
  return rows.flatMap((row, index) => {
    const count = left.get(keyOf(row)) ?? 0
    left.set(keyOf(row), count - 1)
    return count > 0 ? [] : [index]
  })
}

/** Bảng thu gọn quanh hàng sai đầu tiên, có số thứ tự hàng và các hàng sai được đánh dấu. */
function excerpt(result: ResultSet, wrong: number[]): TableData {
  const from = Math.min(Math.max(0, (wrong[0] ?? 0) - 2), Math.max(0, result.rows.length - ROWS_AROUND))
  const { rows, ...table } = toTable({ ...result, rows: result.rows.slice(from, from + ROWS_AROUND) })
  return { ...table, rows, index: rows.map((_, i) => String(from + i + 1)), marked: wrong.filter((index) => index >= from && index < from + ROWS_AROUND).map((index) => index - from) }
}

export interface Comparison {
  ok: boolean
  note: string | null
  expected: TableData
  actual: TableData
}

const names = (columns: string[]): string => columns.join(', ')

/** So hai bảng. `ordered`: đề có yêu cầu thứ tự các hàng. */
export function compare(expected: ResultSet, actual: ResultSet, ordered: boolean): Comparison {
  const wanted = expected.columns.map((name) => name.toLowerCase())
  const given = actual.columns.map((name) => name.toLowerCase())
  const fail = (note: string, missing: number[] = [], extra: number[] = []): Comparison => ({ ok: false, note, expected: excerpt(expected, missing), actual: excerpt(actual, extra) })
  if (wanted.length !== given.length) return fail(`Đề cần ${wanted.length} cột (${names(expected.columns)}), bài làm đang có ${given.length} cột (${names(actual.columns)}).`)
  // Đủ các cột mà khác thứ tự thì vẫn là cùng một bảng.
  const order = wanted.map((name) => given.indexOf(name))
  const named = order.every((place) => place >= 0) && new Set(order).size === order.length
  const rows = named ? actual.rows.map((row) => order.map((place) => row[place]!)) : actual.rows
  const missing = missingFrom(expected.rows, rows)
  const extra = missingFrom(rows, expected.rows)
  if (missing.length + extra.length > 0) {
    if (actual.count !== expected.count) return fail(`Kết quả đúng có ${exact(expected.count)} hàng, bài làm ra ${exact(actual.count)} hàng.`, missing, extra)
    return fail(`Đủ ${exact(expected.count)} hàng nhưng ${missing.length === expected.count ? 'chưa hàng nào đúng' : `có ${exact(missing.length)} hàng sai`}.`, missing, extra)
  }
  if (!named) {
    const wrong = expected.columns.flatMap((name, i) => (given[i] === wanted[i] ? [] : [`${name} (đang là ${actual.columns[i]})`]))
    return fail(`Số liệu đúng rồi, chỉ còn tên cột: đề cần ${wrong.join(', ')}. Đặt tên cột bằng AS.`)
  }
  const swapped = ordered ? expected.rows.flatMap((row, index) => (sameRow(row, rows[index]!) ? [] : [index])) : []
  if (swapped.length > 0) return fail('Đủ các hàng nhưng chưa đúng thứ tự đề yêu cầu. Xem lại ORDER BY.', swapped, swapped)
  return { ok: true, note: null, expected: excerpt(expected, []), actual: excerpt(actual, []) }
}

function judgeCase(SQL: SqlJs, bytes: Uint8Array, task: SqlTask, { label, hidden, setup }: SqlCase, code: string): CaseResult {
  const started = performance.now()
  const done = (result: Partial<CaseResult>): CaseResult => ({
    ok: false, hidden, call: label, expected: null, actual: null, error: null, note: null, stdout: '', ...result, ms: performance.now() - started,
  })
  const ordered = isOrdered(task.check ?? task.reference)
  const expected = resultOf(SQL, bytes, task, setup, task.reference)
  if (!expected) throw new Error('Câu tham khảo không trả về bảng nào.')
  let actual: ResultSet | undefined
  try {
    actual = resultOf(SQL, bytes, task, setup, code)
  } catch (error) {
    if (!(error instanceof SqlError)) throw error
    return done({ error: error.detail })
  }
  if (!actual) return done({ expected: excerpt(expected, []), note: 'Bài làm chưa có câu SELECT nào nên không có bảng kết quả để chấm.' })
  const { ok, note, ...tables } = compare(expected, actual, ordered)
  if (ok) return done({ ok, ...tables })
  const known = task.mistakes.find((mistake) => {
    const result = resultOf(SQL, bytes, task, setup, mistake.code)
    return result !== undefined && compare(result, actual, ordered).ok
  })
  return done({ note: known ? `${note} ${known.note}` : note, ...tables })
}

/** Chấm bài làm trên mọi test. Bài làm lỗi giống nhau ở mọi test (thường là sai ngữ pháp) thì chỉ báo lỗi một lần. */
export function judge(SQL: SqlJs, bytes: Uint8Array, task: SqlTask, code: string): JudgeResult {
  const cases = casesOf(task.tests).map((item) => judgeCase(SQL, bytes, task, item, code))
  const error = cases[0]?.error ?? null
  if (error && cases.every((item) => item.error?.text === error.text)) return { error, stdout: '', cases: [] }
  return { error: null, stdout: '', cases }
}
