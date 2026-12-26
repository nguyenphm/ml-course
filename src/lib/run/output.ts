import type { CodeError, TableData } from './protocol'
import type { RunEvent } from './runner'

export type CellOutput =
  | { type: 'text'; text: string }
  | { type: 'table'; table: TableData }
  /** Notebook mở lại từ bộ nhớ thì hình không còn `png`, vì hình quá nặng để lưu. */
  | { type: 'figure'; png?: string }
  | ({ type: 'error' } & Partial<CodeError> & Pick<CodeError, 'text'>)

/** Thêm một sự kiện vào danh sách kết quả; các đoạn chữ liền nhau được nối làm một. */
export function appendOutput(outputs: CellOutput[], event: RunEvent): CellOutput[] {
  switch (event.type) {
    case 'output': {
      const last = outputs.at(-1)
      if (last?.type === 'text') return [...outputs.slice(0, -1), { type: 'text', text: last.text + event.text }]
      return [...outputs, { type: 'text', text: event.text }]
    }
    case 'table':
      return [...outputs, { type: 'table', table: event.table }]
    case 'figure':
      return [...outputs, { type: 'figure', png: event.png }]
    case 'error':
      return [...outputs, { type: 'error', ...event.error }]
    default:
      return outputs
  }
}
