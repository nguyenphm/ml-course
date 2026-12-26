import { SAVED_TEXT, type Cell } from './ipynb'
import type { CellOutput } from './python/output'
import { createStore, isRecord } from './store'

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

/** Phần kết quả đủ nhẹ để lưu cùng notebook. */
const lighten = (outputs: CellOutput[]): CellOutput[] =>
  outputs.map((output) => {
    // Hình quá nặng cho localStorage, chỉ giữ lại chỗ của nó để nhắc người học chạy lại ô.
    if (output.type === 'figure') return { type: 'figure' }
    return 'text' in output ? { ...output, text: output.text.slice(0, SAVED_TEXT) } : output
  })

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
