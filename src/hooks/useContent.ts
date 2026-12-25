import { use } from 'react'
import { loadContent, type Folder } from '../lib/contentFiles'

const parsed = new WeakMap<Promise<string>, Promise<unknown>>()

/** Nội dung một file đã qua bộ đọc riêng của nó. Treo component cho tới khi tải xong; lỗi thì ErrorBoundary bắt. */
export function useContent<T>(folder: Folder, id: string, parse: (id: string, text: string) => T): T {
  const source = loadContent(folder, id)
  let result = parsed.get(source) as Promise<T> | undefined
  if (!result) {
    result = source.then((text) => parse(id, text))
    parsed.set(source, result)
  }
  return use(result)
}
