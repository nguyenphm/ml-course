import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import initSqlJs from 'sql.js'
import type { CellOutput } from '../run/output.ts'
import { DATABASE_FILE } from './database.ts'
import { open, run, runBlock, show, SqlError, SQLJS_OPTIONS, type ResultSet } from './engine.ts'
import { casesOf, judge, type SqlTask } from './judge.ts'
import { readOutputs, writeOutputs } from './text.ts'
import { closest, isOrdered, lineAt, statementsOf, verbOf, withoutEmptyStatements } from './tokens.ts'

const SQL = await initSqlJs(SQLJS_OPTIONS)
const bytes = new Uint8Array(readFileSync(new URL(`../../../public/${DATABASE_FILE}`, import.meta.url)))

/** Chạy trên cơ sở dữ liệu mẫu và gom mọi kết quả lại. */
function resultsOf(code: string, prelude = ''): CellOutput[] {
  const outputs: CellOutput[] = []
  runBlock(SQL, bytes, code, prelude, (output) => outputs.push(output.type === 'table' ? output : { type: 'text', text: output.text }))
  return outputs
}

function errorOf(code: string) {
  try {
    resultsOf(code)
  } catch (error) {
    if (error instanceof SqlError) return error.detail
    throw error
  }
  throw new Error(`Câu này đáng lẽ phải lỗi: ${code}`)
}

test('tách câu lệnh, bỏ qua dấu nằm trong chuỗi và ghi chú', () => {
  const sql = "SELECT 'a;b', \"c;d\" -- ghi chú; vẫn thế\n;\nUPDATE mon SET gia = 1 /* ; */"
  assert.deepEqual(statementsOf(sql).map(verbOf), ['SELECT', 'UPDATE'])
  assert.equal(verbOf(statementsOf('WITH a AS (SELECT 1) DELETE FROM b')[0]!), 'DELETE')
  assert.equal(withoutEmptyStatements(';;SELECT 1;;SELECT 2'), '  SELECT 1; SELECT 2')
  assert.equal(lineAt('a\nb\nc', 4), 3)
})

test('ORDER BY chỉ tính khi nằm ngoài cùng', () => {
  assert.ok(isOrdered('SELECT 1; SELECT ten FROM mon ORDER BY ten LIMIT 2'))
  assert.ok(!isOrdered('SELECT ten, RANK() OVER (ORDER BY gia) FROM mon'))
  assert.ok(!isOrdered('SELECT * FROM (SELECT ten FROM mon ORDER BY gia)'))
  assert.ok(!isOrdered("SELECT 'ORDER BY' -- ORDER BY ten"))
})

test('đoán tên gần giống, kể cả khi viết có dấu', () => {
  assert.equal(closest('khach hang', ['mon', 'khach_hang']), 'khach_hang')
  assert.equal(closest('Đơn hàng', ['mon', 'don_hang']), 'don_hang')
  assert.equal(closest('khach', ['mon', 'khach_hang']), 'khach_hang')
  assert.equal(closest('don', ['mon', 'don_hang', 'chi_tiet_don']), undefined)
  assert.equal(closest('nhan_vien', ['mon', 'don_hang']), undefined)
})

test('viết giá trị giống SQLite', () => {
  assert.deepEqual([3n, 3, 0.1 + 0.2, 1e21, null, 'chữ'].map(show), ['3', '3.0', '0.3', '1e+21', 'NULL', 'chữ'])
})

test('không có hàm nào mà SQLite thật không có', () => {
  assert.equal(writeOutputs(resultsOf('SELECT LOG(100) AS log')), 'log\n---\n2.0\n(1 hàng)')
  for (const name of ['MEDIAN', 'STDEV', 'VARIANCE']) assert.match(errorOf(`SELECT ${name}(gia) FROM mon`).help ?? '', /không có sẵn/, name)
})

test('mỗi khối chạy trên một bản sao mới, trừ khi có phần chạy trước', () => {
  assert.deepEqual(resultsOf('DELETE FROM danh_gia; SELECT COUNT(*) AS n FROM danh_gia'), [
    { type: 'text', text: 'Đã xóa 855 hàng.\n' },
    { type: 'table', table: { columns: ['n'], rows: [['0']], shape: [1, 1], numeric: [true] } },
  ])
  const [counted] = resultsOf('SELECT COUNT(*) AS n FROM danh_gia')
  assert.deepEqual(counted?.type === 'table' && counted.table.rows, [['855']])
  const [table] = resultsOf('SELECT x FROM t', 'CREATE TABLE t (x TEXT); INSERT INTO t VALUES (1)')
  assert.deepEqual(table?.type === 'table' && table.table.rows, [['1']])
})

test('câu lệnh không trả về bảng thì báo đã làm gì', () => {
  const lines = resultsOf(
    "BEGIN; INSERT INTO mon VALUES (90, 'a', 'trà', 1000, NULL), (91, 'b', 'trà', 1000, NULL); UPDATE mon SET gia = 2000 WHERE ma_mon >= 90; ROLLBACK;" +
      'CREATE TABLE IF NOT EXISTS t (x TEXT); CREATE INDEX i ON t (x); DROP TABLE t',
  )
  assert.deepEqual(lines.map((line) => line.type === 'text' && line.text.trim()), [
    'Đã mở transaction.',
    'Đã thêm 2 hàng.',
    'Đã sửa 2 hàng.',
    'Đã hủy transaction, dữ liệu trở lại như lúc BEGIN.',
    'Đã tạo bảng t.',
    'Đã tạo chỉ mục i.',
    'Đã xóa bảng t.',
  ])
})

test('kết quả quá dài thì chỉ giữ một phần nhưng vẫn đếm đủ', () => {
  const db = open(SQL, bytes)
  const results: ResultSet[] = []
  const keep = (result: ResultSet | string) => typeof result !== 'string' && results.push(result)
  run(db, 'SELECT ma_don FROM don_hang', keep, 5)
  run(db, 'SELECT 1 FROM don_hang, don_hang', keep, 5, 1000)
  db.close()
  assert.deepEqual(results.map(({ rows, count }) => [rows.length, count]), [[5, 5946], [5, 1000]])
})

test('lỗi có số dòng và lời giải thích', () => {
  const cases: [code: string, line: number, help: RegExp][] = [
    ['SELECT ten\nFORM mon', 2, /FROM thay vì FORM/],
    ['SELECT ten, gai\nFROM mon', 1, /định viết gia\?/],
    ['SELECT 1;\nSELECT ten,\nFROM mon', 3, /Thừa dấu phẩy ngay trước FROM/],
    ['SELECT ten FROM khach', 1, /khach_hang\?/],
    ['SELECT gia\nFROM don_hang', 1, /nằm ở bảng mon/],
    ['SELECT ten FROM mon\nORDER BY gia\nWHERE gia > 1', 3, /WHERE phải viết trước ORDER BY/],
    ['SELECT loai, COUNT(*) FROM mon\nWHERE COUNT(*) > 3 GROUP BY loai', 2, /dùng HAVING/],
    ['SELECT AVG(COUNT(*)) FROM mon GROUP BY loai', 1, /không lồng vào nhau được/],
    ['SELECT loai, COUNT(*) FROM mon GROUP loai', 1, /Thiếu BY sau GROUP/],
    ["SELECT * FROM mon WHERE loai = 'trà", 1, /không có dấu nháy đóng/],
    ['SELECT * FROM mon WHERE loai = trà', 1, /dấu nháy đơn: 'trà'/],
    ['SELECT ten FROM mon JOIN khach_hang ON 1 = 1', 1, /không biết lấy ở đâu/],
    ["INSERT INTO chi_tiet_don VALUES (1, 999, 1, 1000)", 1, /không tồn tại/],
    ["SELECT DATE_TRUNC('month', thoi_gian) FROM don_hang", 1, /start of month/],
    ['CREATE TABLE t (a INTEGER PRIMARY KEY, b);\nINSERT INTO t SELECT ma_mon, gia FROM mon\nON CONFLICT (a) DO UPDATE SET b = excluded.b', 3, /WHERE true/],
  ]
  for (const [code, line, help] of cases) {
    const error = errorOf(code)
    assert.equal(error.line, line, code)
    assert.match(error.help ?? '', help, code)
  }
})

test('kết quả viết ra chữ rồi đọc lại vẫn như cũ', () => {
  const outputs: CellOutput[] = [
    { type: 'text', text: 'Đã mở transaction.\nĐã sửa 1 hàng.\n' },
    // Chữ trông như số, giá trị có dấu |, ô trống, cột chỉ toàn NULL.
    { type: 'table', table: { columns: ['thang', 'n', 'ghi_chu'], rows: [['01', '12', 'a | b'], ['02', null, ''], ['03', '-1.5', null]], shape: [30, 3], numeric: [false, true, false] } },
    { type: 'table', table: { columns: ['x'], rows: [], shape: [0, 1], numeric: [false] } },
    { type: 'error', text: 'no such column: gai', line: 2 },
  ]
  assert.deepEqual(readOutputs(writeOutputs(outputs)), outputs)
})

const task: SqlTask = {
  setup: '',
  tests: "-- test: dữ liệu của quán\n-- test ẩn: thêm một món trà rẻ\nINSERT INTO mon VALUES (99, 'Trà đá', 'trà', 5000, 0);",
  reference: "SELECT ten, gia FROM mon WHERE loai = 'trà' ORDER BY gia, ten",
  mistakes: [{ note: 'Bài làm đang xếp giảm dần.', code: "SELECT ten, gia FROM mon WHERE loai = 'trà' ORDER BY gia DESC, ten" }],
}

test('chấm bài: đúng, sai, và chỉ ra chỗ sai', () => {
  assert.deepEqual(casesOf(task.tests).map(({ label, hidden }) => [label, hidden]), [['dữ liệu của quán', false], ['thêm một món trà rẻ', true]])
  const notes = (code: string) => judge(SQL, bytes, task, code).cases.map((item) => (item.ok ? 'đạt' : item.note))
  assert.deepEqual(notes(task.reference), ['đạt', 'đạt'])
  // Đổi thứ tự cột, viết hoa tên cột, gia là số thực: vẫn là cùng một bảng.
  assert.deepEqual(notes("SELECT gia * 1.0 AS GIA, ten FROM mon WHERE loai = 'trà' ORDER BY gia, ten"), ['đạt', 'đạt'])
  assert.match(notes(task.mistakes[0]!.code)[0]!, /thứ tự.*giảm dần/)
  assert.match(notes('SELECT ten, gia FROM mon')[0]!, /có 5 hàng, bài làm ra 17 hàng/)
  assert.match(notes('SELECT ten FROM mon')[0]!, /cần 2 cột \(ten, gia\)/)
  assert.match(notes("SELECT ten, gia AS tien FROM mon WHERE loai = 'trà' ORDER BY gia, ten")[0]!, /chỉ còn tên cột: đề cần gia/)
  assert.match(notes("UPDATE mon SET gia = 1")[0]!, /chưa có câu SELECT/)
  // Viết cứng đáp án chỉ qua được test đầu.
  const first = resultsOf(task.reference)[0]
  const rows = first?.type === 'table' ? first.table.rows : []
  assert.deepEqual(notes(`SELECT column1 AS ten, column2 AS gia FROM (VALUES ${rows.map(([ten, gia]) => `('${ten}', ${gia})`).join(', ')})`)[0], 'đạt')
  assert.match(notes(`SELECT column1 AS ten, column2 AS gia FROM (VALUES ${rows.map(([ten, gia]) => `('${ten}', ${gia})`).join(', ')})`)[1]!, /có 6 hàng/)
})

test('chấm bài: lỗi giống nhau ở mọi test chỉ báo một lần, bài sửa dữ liệu chấm bằng check', () => {
  const { error, cases } = judge(SQL, bytes, task, 'SELECT tn FROM mon')
  assert.match(error?.help ?? '', /định viết ten/)
  assert.deepEqual(cases, [])
  const update: SqlTask = { ...task, reference: "UPDATE mon SET gia = gia + 1000 WHERE loai = 'trà'", check: 'SELECT ten, gia FROM mon', mistakes: [] }
  assert.ok(judge(SQL, bytes, update, "UPDATE mon SET gia = 1000 + gia WHERE loai = 'trà'").cases.every((item) => item.ok))
  assert.ok(judge(SQL, bytes, update, 'UPDATE mon SET gia = gia + 1000').cases.every((item) => !item.ok))
})
