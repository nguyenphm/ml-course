import type { CellOutput } from './python/output'
import { createStore, isRecord } from './store'

export interface Cell {
  id: string
  type: 'code' | 'markdown'
  source: string
  outputs: CellOutput[]
}

export interface Notebook {
  id: string
  title: string
  updatedAt: string
  cells: Cell[]
}

export type Notebooks = Record<string, Notebook>

const isCell = (value: unknown): value is Cell =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  (value.type === 'code' || value.type === 'markdown') &&
  typeof value.source === 'string' &&
  Array.isArray(value.outputs)

const isNotebook = (value: unknown): value is Notebook =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.title === 'string' &&
  typeof value.updatedAt === 'string' &&
  Array.isArray(value.cells) &&
  value.cells.every(isCell)

export const parseNotebooks = (value: unknown): Notebooks | null =>
  isRecord(value) && Object.values(value).every(isNotebook) ? (value as Notebooks) : null

const store = createStore<Notebooks>('ml-course:notebooks', {}, parseNotebooks)

export const useNotebooks = store.use
export const getNotebooks = store.get
export const replaceNotebooks = (incoming: Notebooks) => store.set(incoming)

/** Trùng id thì giữ bản sửa gần đây hơn. */
export function mergeNotebooks(incoming: Notebooks) {
  const merged = { ...store.get() }
  for (const [id, theirs] of Object.entries(incoming)) {
    const mine = merged[id]
    if (!mine || Date.parse(theirs.updatedAt) > Date.parse(mine.updatedAt)) merged[id] = theirs
  }
  store.set(merged)
}

export const newId = (): string => Math.random().toString(36).slice(2, 10)
export const newCell = (type: Cell['type'], source = ''): Cell => ({ id: newId(), type, source, outputs: [] })

/** Phần kết quả đủ nhẹ để lưu cùng notebook. */
const SAVED_TEXT = 4000
const lighten = (outputs: CellOutput[]): CellOutput[] =>
  outputs
    // Hình quá nặng cho localStorage; mở lại notebook thì chạy lại ô để có hình.
    .filter((output) => output.type !== 'figure')
    .map((output) => ('text' in output ? { ...output, text: output.text.slice(0, SAVED_TEXT) } : output))

export function saveNotebook(notebook: Notebook) {
  store.set({
    ...store.get(),
    [notebook.id]: {
      ...notebook,
      updatedAt: new Date().toISOString(),
      cells: notebook.cells.map((cell) => ({ ...cell, outputs: lighten(cell.outputs) })),
    },
  })
}

export function deleteNotebook(id: string) {
  const { [id]: _removed, ...rest } = store.get()
  store.set(rest)
}

// ---------------------------------------------------------------------------------------------
// Đọc và ghi định dạng .ipynb (nbformat 4), để mở được bằng Jupyter, VS Code và Google Colab.

const splitLines = (text: string): string[] => text.split(/(?<=\n)/)
const joinLines = (value: unknown): string => (Array.isArray(value) ? value.join('') : typeof value === 'string' ? value : '')

export function toIpynb(cells: readonly Pick<Cell, 'type' | 'source' | 'outputs'>[]): object {
  return {
    nbformat: 4,
    nbformat_minor: 5,
    metadata: {
      kernelspec: { display_name: 'Python 3', language: 'python', name: 'python3' },
      language_info: { name: 'python' },
    },
    cells: cells.map((cell, index) => {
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
