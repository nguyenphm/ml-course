/*
  Chạy SQL và đổi kết quả thành thứ hiện được. Dùng chung cho worker trong trình duyệt và script kiểm tra nội dung,
  nên kết quả ghi trong bài học luôn đúng với kết quả người học thấy.
*/
import type { Database, SqlJs, SqlValue, Statement } from 'sql.js'
import type { CodeError, TableData } from '../run/protocol.ts'
import { explain, type Schema } from './errorHelp.ts'
import { lineAt, statementsOf, verbOf, withoutEmptyStatements } from './tokens.ts'

/** Số hàng gửi về trang để hiện. */
const ROWS_SHOWN = 100
/** Quên điều kiện nối bảng là ra hàng chục triệu hàng, nên chỉ đếm tới đây. */
const ROWS_COUNTED = 1_000_000

/**
 * sql.js tự thêm một bộ hàm cũ mà SQLite không có, như MEDIAN và STDEV, và đổi LOG từ cơ số 10 sang cơ số e. Tắt đi để
 * câu chạy được ở đây cũng chạy được, ra cùng kết quả, ở mọi nơi khác có SQLite.
 */
export const SQLJS_OPTIONS = { useOldExtensionFunctions: false }

export type SqlOutput = { type: 'table'; table: TableData } | { type: 'output'; text: string }

/** Lỗi trong câu SQL của người học, kèm số dòng và lời giải thích. */
export class SqlError extends Error {
  readonly detail: CodeError
  constructor(detail: CodeError) {
    super(detail.text)
    this.detail = detail
  }
}

/** Mở một bản sao riêng của cơ sở dữ liệu: sửa xóa gì trong đó cũng không ảnh hưởng tới lần chạy sau. */
export function open(SQL: SqlJs, bytes: Uint8Array): Database {
  const db = new SQL.Database(bytes)
  // SQLite mặc định không kiểm tra khóa ngoại. PostgreSQL và MySQL thì luôn kiểm tra, nên ở đây cũng bật lên.
  db.run('PRAGMA foreign_keys = ON')
  return db
}

/** Tên cột của từng bảng, để gợi ý khi người học gõ nhầm. */
function schemaOf(db: Database): Schema {
  const rows = db.exec("SELECT m.name, c.name FROM sqlite_schema AS m JOIN pragma_table_info(m.name) AS c WHERE m.type IN ('table', 'view') AND m.name NOT LIKE 'sqlite%' ORDER BY m.rowid, c.cid")
  const schema: Schema = {}
  for (const [table, column] of rows[0]?.values ?? []) (schema[String(table)] ??= []).push(String(column))
  return schema
}

/** Viết một giá trị giống cách SQLite viết: số thực luôn có dấu chấm, tối đa 15 chữ số có nghĩa. */
export function show(value: SqlValue): string {
  if (value === null) return 'NULL'
  if (value instanceof Uint8Array) return `<${value.length} byte>`
  if (typeof value !== 'number') return String(value)
  const text = String(Number(value.toPrecision(15)))
  return /^-?\d+$/.test(text) ? `${text}.0` : text
}

export interface ResultSet {
  columns: string[]
  rows: SqlValue[][]
  /** Đếm được bao nhiêu hàng, có thể nhiều hơn `rows`. */
  count: number
}

/** Bảng để hiện ra màn hình. Cột chỉ toàn số và NULL thì canh phải. */
export function toTable({ columns, rows, count }: ResultSet): TableData {
  const numeric = columns.map((_, i) => rows.some((row) => row[i] !== null) && rows.every((row) => row[i] === null || typeof row[i] === 'number' || typeof row[i] === 'bigint'))
  return { columns, rows: rows.map((row) => row.map((value) => (value === null ? null : show(value)))), shape: [count, columns.length], numeric }
}

function readRows(statement: Statement, limit: number, counted: number): ResultSet {
  const columns = statement.getColumnNames()
  const rows: SqlValue[][] = []
  let count = 0
  while (count < counted && statement.step()) {
    // BigInt cho số nguyên để phân biệt được 3 với 3.0.
    if (count < limit) rows.push(statement.get(null, { useBigInt: true }))
    count += 1
  }
  return { columns, rows, count }
}

const DONE: Record<string, (target: string) => string> = {
  'CREATE TABLE': (name) => `Đã tạo bảng ${name}.`,
  'CREATE INDEX': (name) => `Đã tạo chỉ mục ${name}.`,
  'CREATE VIEW': (name) => `Đã tạo view ${name}.`,
  'DROP TABLE': (name) => `Đã xóa bảng ${name}.`,
  'DROP INDEX': (name) => `Đã xóa chỉ mục ${name}.`,
  'DROP VIEW': (name) => `Đã xóa view ${name}.`,
  'ALTER TABLE': (name) => `Đã đổi cấu trúc bảng ${name}.`,
}
const CHANGED: Record<string, string> = { INSERT: 'thêm', REPLACE: 'thêm', UPDATE: 'sửa', DELETE: 'xóa' }
const TRANSACTION: Record<string, string> = { BEGIN: 'Đã mở transaction.', COMMIT: 'Đã lưu transaction.', END: 'Đã lưu transaction.', ROLLBACK: 'Đã hủy transaction, dữ liệu trở lại như lúc BEGIN.' }

/** Câu báo cho lệnh không trả về bảng nào. */
function report(db: Database, statement: string): string {
  const tokens = statementsOf(statement)[0] ?? []
  const verb = verbOf(tokens)
  if (verb in CHANGED) return `Đã ${CHANGED[verb]} ${db.getRowsModified()} hàng.`
  if (verb in TRANSACTION) return TRANSACTION[verb]!
  const words = tokens.map(({ text }) => text)
  const kind = words.findIndex((word) => /^(?:table|index|view)$/i.test(word))
  const rest = words.slice(kind + 1)
  const name = /^if$/i.test(rest[0] ?? '') ? rest.slice(/^not$/i.test(rest[1] ?? '') ? 3 : 2) : rest
  return DONE[`${verb} ${words[kind]?.toUpperCase()}`]?.(name[0] ?? '') ?? 'Đã chạy xong.'
}

/**
 * Chạy lần lượt từng câu lệnh trong `code`. Gặp lỗi thì ném SqlError; kết quả của các câu trước đó đã được gửi đi rồi.
 * `limit`: giữ lại bao nhiêu hàng của mỗi bảng kết quả.
 */
export function run(db: Database, code: string, onResult: (result: ResultSet | string) => void, limit = ROWS_SHOWN, counted = ROWS_COUNTED) {
  const sql = withoutEmptyStatements(code)
  const statements = db.iterateStatements(sql)
  let start = 0
  try {
    for (;;) {
      start = sql.length - statements.getRemainingSQL().length
      const { value: statement, done } = statements.next()
      if (done) return
      if (statement.getColumnNames().length > 0) onResult(readRows(statement, limit, counted))
      else {
        statement.step()
        onResult(report(db, statement.getSQL()))
      }
    }
  } catch (error) {
    const text = error instanceof Error ? error.message : String(error)
    const prepare = (piece: string): string | undefined => {
      try {
        db.prepare(piece).free()
        return undefined
      } catch (problem) {
        return problem instanceof Error ? problem.message : String(problem)
      }
    }
    const { position, help } = explain({ message: text, sql: sql.slice(start), schema: schemaOf(db), prepare })
    throw new SqlError({ text, line: lineAt(sql, start + position), ...(help && { help }) })
  }
}

/** Chạy một khối SQL của bài học trên bản sao mới của cơ sở dữ liệu. `prelude`: các khối phía trên, chạy trước và không hiện gì. */
export function runBlock(SQL: SqlJs, bytes: Uint8Array, code: string, prelude: string, onOutput: (output: SqlOutput) => void) {
  const db = open(SQL, bytes)
  try {
    try {
      run(db, prelude, () => {})
    } catch (error) {
      if (!(error instanceof SqlError)) throw error
      throw new SqlError({ text: error.message, line: null, help: 'Khối này chạy tiếp từ các khối phía trên, và một khối phía trên bị lỗi. Sửa khối đó trước, hoặc bấm Khôi phục ở đó.' })
    }
    run(db, code, (result) => onOutput(typeof result === 'string' ? { type: 'output', text: `${result}\n` } : { type: 'table', table: toTable(result) }))
  } finally {
    db.close()
  }
}
