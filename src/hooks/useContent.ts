import { use } from 'react'
import { loadContent, type Folder } from '../lib/contentFiles'
import { loadMathFonts } from '../lib/mathFonts'

type Parse<T> = (id: string, text: string) => T | Promise<T>

const parsed = new WeakMap<Promise<string>, Map<Parse<unknown>, Promise<unknown>>>()

/**
 * Nội dung một file đã qua bộ đọc `parse`. Kết quả được nhớ theo file và bộ đọc, nên `parse` phải là hàm khai báo ngoài
 * component. Treo component cho tới khi tải xong; lỗi thì ErrorBoundary bắt.
 */
export function useContent<T>(folder: Folder, id: string, parse: Parse<T>): T {
  const source = loadContent(folder, id)
  let results = parsed.get(source)
  if (!results) {
    results = new Map()
    parsed.set(source, results)
  }
  let result = results.get(parse) as Promise<T> | undefined
  if (!result) {
    result = source.then((text) => {
      loadMathFonts(text)
      return parse(id, text)
    })
    results.set(parse, result)
  }
  return use(result)
}

const asIs = (_id: string, text: string) => text
/** Markdown của một bài học, để lấy riêng phần câu hỏi. Trang bài học dùng readLesson. */
export const useLesson = (slug: string): string => useContent('lessons', slug, asIs)
