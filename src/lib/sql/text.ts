/*
  Kết quả SQL viết bằng chữ, để lưu trong file bài học và đọc lại thành bảng. Script kiểm tra ghi ra, trang web đọc vào,
  nên hai chiều phải khớp nhau; sql.test.ts kiểm tra điều đó.
*/
import type { CellOutput } from '../run/output.ts'
import type { TableData } from '../run/protocol.ts'

/** Bảng viết bằng chữ, các cột thẳng hàng, dòng cuối là số hàng. */
function tableText({ columns, rows, shape, numeric = [] }: TableData): string {
  const lines = [columns, ...rows.map((row) => row.map((cell) => cell ?? 'NULL'))]
  const widths = columns.map((_, i) => Math.max(...lines.map((line) => line[i]!.length)))
  const write = (line: string[]) => line.map((cell, i) => (numeric[i] ? cell.padStart(widths[i]!) : cell.padEnd(widths[i]!))).join(' | ').trimEnd()
  const [head, ...body] = lines.map(write)
  const hidden = shape[0] - rows.length
  return [head!, widths.map((width) => '-'.repeat(width)).join('-+-'), ...body, `(${shape[0]} hàng${hidden > 0 ? `, đang hiện ${rows.length} hàng đầu` : ''})`].join('\n')
}

const ERROR = 'Lỗi'

/** Mọi kết quả của một lần chạy, mỗi bảng cách nhau một dòng trống. */
export function writeOutputs(outputs: readonly CellOutput[]): string {
  return outputs
    .map((output) => {
      if (output.type === 'table') return tableText(output.table)
      if (output.type === 'error') return `${ERROR}${output.line ? ` ở dòng ${output.line}` : ''}: ${output.text}`
      return output.type === 'text' ? output.text.trimEnd() : ''
    })
    .join('\n\n')
}

const isRule = (line: string | undefined): boolean => line !== undefined && /^-+(?:-\+-+)*$/.test(line)
const COUNT = /^\((\d+) hàng.*\)$/
const IS_NUMBER = /^-?\d[\d.]*(?:e[+-]?\d+)?$/

/** Đọc một bảng từ dòng tên cột, dòng kẻ và các hàng. */
function readTable(head: string, rule: string, body: string[], count: number): TableData {
  // Cắt theo vị trí các dấu + ở dòng kẻ, vì giá trị có thể chứa cả dấu |.
  const starts = [0, ...[...rule.matchAll(/\+/g)].map((plus) => plus.index + 2)]
  const widths = rule.split('-+-').map((dashes) => dashes.length)
  const grid = [head, ...body].map((line) => starts.map((start, k) => line.slice(start, start + widths[k]!)))
  const [columns = [], ...rows] = grid.map((cells) => cells.map((cell) => cell.trim()))
  // Số thì canh phải. Chữ mà trông như số, ví dụ tháng '01', thì canh trái.
  const isNumeric = (k: number) =>
    rows.some((row) => row[k] !== 'NULL') && rows.every((row) => row[k] === 'NULL' || IS_NUMBER.test(row[k]!)) && grid.every((cells) => cells[k]!.length === widths[k] && !cells[k]!.endsWith(' '))
  return {
    columns,
    rows: rows.map((row) => row.map((cell) => (cell === 'NULL' ? null : cell))),
    shape: [count, columns.length],
    numeric: columns.map((_, k) => isNumeric(k)),
  }
}

/** Đọc lại những gì `writeOutputs` đã viết. */
export function readOutputs(text: string): CellOutput[] {
  const lines = text.split('\n')
  const outputs: CellOutput[] = []
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!
    if (line.trim() === '') continue
    if (isRule(lines[i + 1])) {
      const end = lines.findIndex((other, at) => at > i + 1 && COUNT.test(other))
      if (end < 0) throw new Error(`Bảng kết quả thiếu dòng "(n hàng)" ở cuối: ${line}`)
      outputs.push({ type: 'table', table: readTable(line, lines[i + 1]!, lines.slice(i + 2, end), Number(COUNT.exec(lines[end]!)![1])) })
      i = end
      continue
    }
    const [, at, message] = /^Lỗi(?: ở dòng (\d+))?: (.*)$/.exec(line) ?? []
    const last = outputs.at(-1)
    if (message !== undefined) outputs.push({ type: 'error', text: message, line: at === undefined ? null : Number(at) })
    else if (last?.type === 'text') last.text += `${line}\n`
    else outputs.push({ type: 'text', text: `${line}\n` })
  }
  return outputs
}
