/*
  Ô notebook và định dạng .ipynb (nbformat 4), để mở được bằng Jupyter, VS Code và Google Colab.
  Không dùng gì của trình duyệt, vì scripts/make-notebooks.mjs cũng gọi tới.
*/
import type { CellOutput } from './run/output.ts'
import type { TableData } from './run/protocol.ts'
import { SITE_URL } from './site.ts'

export interface Cell {
  id: string
  type: 'code' | 'markdown'
  source: string
  outputs: CellOutput[]
}

/** Kết quả dài hơn mức này được cắt bớt khi lưu, cho vừa localStorage. */
export const SAVED_TEXT = 4000

export const newId = (): string => Math.random().toString(36).slice(2, 10)
export const newCell = (type: Cell['type'], source = ''): Cell => ({ id: newId(), type, source, outputs: [] })

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const splitLines = (text: string): string[] => text.split(/(?<=\n)/)
const joinLines = (value: unknown): string => (Array.isArray(value) ? value.join('') : typeof value === 'string' ? value : '')

const SETUP = '# Chỉ cần khi chạy ngoài trang web'
/** Gói mà code có thể import nhưng Colab không cài sẵn. */
const PACKAGES: Record<string, string> = { mlflow: 'mlflow', onnxruntime: 'onnx onnxruntime onnxscript', fastapi: 'fastapi' }

/** Trang web tự nạp file dữ liệu của khóa học. Ở Colab và Jupyter thì cần một ô tải file về trước. */
function setupCell(code: string): string | undefined {
  if (code.includes(SETUP)) return undefined
  const files = [...new Set([...code.matchAll(/["'](data\/[\w-]+\.(?:csv|db))["']/g)].map((match) => match[1]!))]
  const packages = Object.entries(PACKAGES).flatMap(([name, install]) => (new RegExp(`^\\s*(?:import|from) ${name}\\b`, 'm').test(code) ? [install] : []))
  if (files.length + packages.length === 0) return undefined
  return [
    `${SETUP}.`,
    ...(packages.length > 0 ? [`%pip install -q ${packages.join(' ')}`] : []),
    ...(files.length > 0
      ? [
          'from pathlib import Path',
          'from urllib.request import urlretrieve',
          '',
          `for file in ${JSON.stringify(files).replaceAll('","', '", "')}:`,
          '    if not Path(file).exists():',
          '        Path("data").mkdir(exist_ok=True)',
          `        urlretrieve(f"${SITE_URL}{file}", file)`,
        ]
      : []),
  ].join('\n')
}

/** Bảng viết bằng chữ, các cột thẳng hàng như khi Python in ra. */
function tableText({ columns, index, rows, shape }: TableData): string {
  const body = rows.map((row) => row.map((cell) => cell ?? 'NULL'))
  const lines = index ? [['', ...columns], ...body.map((row, i) => [index[i]!, ...row])] : [columns, ...body]
  const widths = lines[0]!.map((_, column) => Math.max(...lines.map((line) => line[column]!.length)))
  const text = lines.map((line) => line.map((cell, column) => cell.padStart(widths[column]!)).join('  '))
  return [...text, '', `[${shape[0]} hàng × ${shape[1]} cột]`].join('\n')
}

/** Một kết quả theo nbformat. Hình đã bị bỏ lúc lưu notebook thì không còn gì để ghi. */
function toOutput(output: CellOutput): object[] {
  const display = (data: Record<string, unknown>) => [{ output_type: 'display_data', data, metadata: {} }]
  switch (output.type) {
    case 'text':
      return [{ output_type: 'stream', name: 'stdout', text: splitLines(output.text) }]
    case 'error':
      return [{ output_type: 'stream', name: 'stderr', text: splitLines(output.text) }]
    case 'table':
      return display({ 'text/plain': splitLines(tableText(output.table)) })
    case 'figure':
      return output.png === undefined ? [] : display({ 'image/png': output.png, 'text/plain': ['<Figure>'] })
  }
}

export function toIpynb(cells: readonly Pick<Cell, 'type' | 'source' | 'outputs'>[]): object {
  const setup = setupCell(cells.flatMap(({ type, source }) => (type === 'code' ? [source] : [])).join('\n'))
  // Ô chuẩn bị nằm ngay sau phần giới thiệu ở đầu notebook.
  const at = cells[0]?.type === 'markdown' ? 1 : 0
  const all = setup === undefined ? cells : [...cells.slice(0, at), { type: 'code' as const, source: setup, outputs: [] }, ...cells.slice(at)]
  return {
    nbformat: 4,
    nbformat_minor: 5,
    metadata: {
      kernelspec: { display_name: 'Python 3', language: 'python', name: 'python3' },
      language_info: { name: 'python' },
    },
    cells: all.map((cell, index) => {
      const base = { id: `o-${index + 1}`, metadata: {}, source: splitLines(cell.source) }
      if (cell.type === 'markdown') return { cell_type: 'markdown', ...base }
      return { cell_type: 'code', ...base, execution_count: null, outputs: cell.outputs.flatMap(toOutput) }
    }),
  }
}

/** Ném lỗi có lời giải thích nếu không phải notebook. Kết quả dạng HTML trong file bị bỏ qua vì có thể chứa mã lạ. */
export function fromIpynb(text: string): Cell[] {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('File này không phải notebook: nội dung không phải JSON.')
  }
  if (!isRecord(data) || !Array.isArray(data.cells)) throw new Error('File này không có danh sách ô (cells) của một notebook.')
  return data.cells.filter(isRecord).map((cell) => {
    const source = joinLines(cell.source)
    if (cell.cell_type !== 'code') return newCell('markdown', source)
    return { ...newCell('code', source), outputs: Array.isArray(cell.outputs) ? readOutputs(cell.outputs.filter(isRecord)) : [] }
  })
}

/** Chỉ đọc phần chữ. Hình không vừa bộ nhớ của trình duyệt nên chỉ giữ chỗ, để nhắc người học chạy lại ô. */
function readOutputs(raw: Record<string, unknown>[]): CellOutput[] {
  const outputs: CellOutput[] = []
  for (const { text, data } of raw) {
    if (isRecord(data) && 'image/png' in data) {
      outputs.push({ type: 'figure' })
      continue
    }
    const plain = joinLines(text) || (isRecord(data) ? joinLines(data['text/plain']) : '')
    if (plain === '') continue
    const last = outputs.at(-1)
    const joined = last?.type === 'text' ? `${last.text}\n${plain}` : plain
    if (last?.type === 'text') outputs.pop()
    outputs.push({ type: 'text', text: joined.slice(0, SAVED_TEXT) })
  }
  return outputs
}
