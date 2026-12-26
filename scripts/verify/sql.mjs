/*
  Chạy SQL của bài học và chấm lời giải của bài tập SQL bằng đúng bộ máy mà trang web dùng (src/lib/sql), chỉ khác là chạy
  trong Node chứ không trong Web Worker.
*/
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import initSqlJs from 'sql.js'
import { appendOutput } from '../../src/lib/run/output.ts'
import { DATABASE_FILE } from '../../src/lib/sql/database.ts'
import { runBlock, SqlError, SQLJS_OPTIONS, toTable } from '../../src/lib/sql/engine.ts'
import { casesOf, compare, judge, resultOf } from '../../src/lib/sql/judge.ts'
import { readOutputs, writeOutputs } from '../../src/lib/sql/text.ts'
import { isOrdered, tokensOf } from '../../src/lib/sql/tokens.ts'

const SQL = await initSqlJs(SQLJS_OPTIONS)
const bytes = new Uint8Array(readFileSync(join(fileURLToPath(new URL('../../public', import.meta.url)), DATABASE_FILE)))
export const databaseInfo = JSON.parse(readFileSync(fileURLToPath(new URL('../../src/data/database.json', import.meta.url)), 'utf8'))
const tableNames = databaseInfo.map(({ name }) => name)

/** Bảng dài hơn mức này làm bài khó đọc, nên người viết phải thêm LIMIT. */
const MAX_ROWS = 20
/** Số hàng của "kết quả cần ra" ở đề bài. */
const EXPECTED_ROWS = 8

/** Chạy một khối trong bài học. Trả về kết quả viết bằng chữ và lỗi (nếu có). */
export function runLessonBlock(code, prelude) {
  let outputs = []
  let error
  const add = (event) => (outputs = appendOutput(outputs, event))
  try {
    runBlock(SQL, bytes, code, prelude, add)
  } catch (problem) {
    if (!(problem instanceof SqlError)) throw problem
    error = problem.detail
    add({ type: 'error', error })
  }
  const text = writeOutputs(outputs)
  const problems = []
  if (writeOutputs(readOutputs(text)) !== text) problems.push('trang web đọc lại kết quả này không ra đúng như cũ')
  if (outputs.some((output) => output.type === 'table' && output.table.rows.length > MAX_ROWS)) problems.push(`kết quả dài quá ${MAX_ROWS} hàng, thêm LIMIT`)
  const repeated = outputs.some(({ type, table }) => type === 'table' && table.rows.length > 2 && new Set(table.rows.map((row) => JSON.stringify(row))).size === 1)
  if (repeated) problems.push('mọi hàng của kết quả giống hệt nhau, xem lại câu lệnh')
  if (error && !error.help) problems.push(`lỗi "${error.text}" chưa có lời giải thích tiếng Việt`)
  return { text, error, problems }
}

/** Kiểm tra trọn một bài tập SQL. Trả về các chỗ sai và nội dung đúng của khối `output`. */
export function checkSqlExercise(exercise) {
  const { task, tables, starter } = exercise
  const problems = []
  const cases = casesOf(task.tests)
  if (cases.length < 2) problems.push('cần ít nhất hai bộ dữ liệu, để viết cứng đáp án không qua được')
  const ordered = isOrdered(task.check ?? task.reference)

  let results
  try {
    results = cases.map((item) => resultOf(SQL, bytes, task, item.setup, task.reference))
    if (results.some((result) => !result)) return { problems: [...problems, 'câu tham khảo không trả về bảng nào'] }
    // SQLite không hứa thứ tự các hàng khi không có ORDER BY. Đọc bảng theo chiều ngược lại mà kết quả đổi thì đề chưa chặt.
    cases.forEach((item, index) => {
      const reversed = resultOf(SQL, bytes, task, item.setup, task.reference, (db) => db.run('PRAGMA reverse_unordered_selects = ON'))
      if (!compare(results[index], reversed, ordered).ok) problems.push(`test "${item.label}": có nhiều kết quả cùng hợp lệ, cần nói rõ thứ tự hoặc cách chọn khi bằng nhau`)
    })
  } catch (error) {
    if (!(error instanceof SqlError)) throw error
    return { problems: [...problems, `câu tham khảo hoặc phần chuẩn bị bị lỗi: ${error.message} (dòng ${error.detail.line})`] }
  }
  const [first] = results
  if (first.count === 0) problems.push('kết quả trên dữ liệu đầu tiên không có hàng nào')
  if (first.count > 5000) problems.push(`kết quả có tới ${first.count} hàng`)
  if (new Set(results.map(({ rows }) => writeOutputs([{ type: 'table', table: toTable({ columns: first.columns, rows, count: rows.length }) }]))).size === 1) problems.push('mọi test đều ra cùng một kết quả')
  for (const name of first.columns) if (!/^[a-z][a-z0-9_]*$/.test(name)) problems.push(`cột "${name}" của câu tham khảo cần một cái tên gọn, đặt bằng AS`)

  const passes = (code) => {
    const { error, cases: graded } = judge(SQL, bytes, task, code)
    return !error && graded.every((item) => item.ok)
  }
  if (!passes(task.reference)) problems.push('lời giải không đạt mọi test')
  if (passes(starter)) problems.push('khung cho sẵn đã đạt mọi test')
  for (const { note, code } of task.mistakes) {
    try {
      cases.forEach((item) => resultOf(SQL, bytes, task, item.setup, code))
    } catch (error) {
      problems.push(`cách làm sai "${note}" không chạy được: ${error.message}`)
      continue
    }
    if (passes(code)) problems.push(`cách làm sai "${note}" lại đạt mọi test`)
  }

  const words = tokensOf(`${task.reference};${task.check ?? ''}`).map(({ text }) => text.toLowerCase())
  const used = tableNames.filter((name) => words.includes(name))
  if (used.toSorted().join() !== tables.toSorted().join()) problems.push(`"tables" đang ghi ${tables.join(', ') || 'trống'}, câu tham khảo dùng ${used.join(', ') || 'không bảng nào của quán'}`)

  const expected = writeOutputs([{ type: 'table', table: toTable({ ...first, rows: first.rows.slice(0, EXPECTED_ROWS) }) }])
  return { problems, expected }
}

/** Tên các bảng không có trong cơ sở dữ liệu mẫu. */
export const unknownTables = (names) => names.filter((name) => !tableNames.includes(name))
