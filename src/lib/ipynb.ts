/*
  Ô notebook và định dạng .ipynb (nbformat 4), để mở được bằng Jupyter, VS Code và Google Colab.
  Không dùng gì của trình duyệt, vì scripts/make-notebooks.mjs cũng gọi tới.
*/
import type { CellOutput } from './python/output.ts'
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
  const files = [...new Set([...code.matchAll(/["'](data\/[\w-]+\.csv)["']/g)].map((match) => match[1]!))]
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
      const text = cell.outputs.flatMap((output) => (output.type === 'text' || output.type === 'error' ? [output.text] : [])).join('')
      return {
        cell_type: 'code',
        ...base,
        execution_count: null,
        outputs: text === '' ? [] : [{ output_type: 'stream', name: 'stdout', text: splitLines(text) }],
      }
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
    const outputs = Array.isArray(cell.outputs) ? cell.outputs.filter(isRecord) : []
    const plain = outputs
      .map((output) => joinLines(output.text) || (isRecord(output.data) ? joinLines(output.data['text/plain']) : ''))
      .filter((part) => part !== '')
      .join('\n')
    return { ...newCell('code', source), outputs: plain === '' ? [] : [{ type: 'text', text: plain.slice(0, SAVED_TEXT) }] }
  })
}
