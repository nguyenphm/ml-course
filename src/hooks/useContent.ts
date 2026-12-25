import { use } from 'react'
import { loadContent, type Folder } from '../lib/contentFiles'

const parsed = new WeakMap<Promise<string>, Promise<unknown>>()

/**
 * Nội dung một file đã qua bộ đọc của thư mục chứa nó. Kết quả được nhớ theo file, nên mỗi thư mục chỉ dùng một bộ đọc.
 * Treo component cho tới khi tải xong; lỗi thì ErrorBoundary bắt.
 */
export function useContent<T>(folder: Folder, id: string, parse: (id: string, text: string) => T): T {
  const source = loadContent(folder, id)
  let result = parsed.get(source) as Promise<T> | undefined
  if (!result) {
    result = source.then((text) => parse(id, text))
    parsed.set(source, result)
  }
  return use(result)
}

const asIs = (_id: string, text: string) => text
/** Markdown của một bài học. */
export const useLesson = (slug: string): string => useContent('lessons', slug, asIs)
