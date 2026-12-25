import { lessonEntries } from './curriculum'
import { fold } from './text'

// Mỗi bài học, bài tập, bộ đề và chương công thức là một file Markdown, tải riêng khi cần. Định dạng: docs/content-format.md.
const files = {
  lessons: import.meta.glob<string>('../content/lessons/*.md', { query: '?raw', import: 'default' }),
  exercises: import.meta.glob<string>('../content/exercises/*.md', { query: '?raw', import: 'default' }),
  'problem-sets': import.meta.glob<string>('../content/problem-sets/*.md', { query: '?raw', import: 'default' }),
  formulas: import.meta.glob<string>('../content/formulas/*.md', { query: '?raw', import: 'default' }),
}
export type Folder = keyof typeof files

const loaderFor = (folder: Folder, id: string) => files[folder][`../content/${folder}/${id}.md`]

export const hasContent = (folder: Folder, id: string): boolean => loaderFor(folder, id) !== undefined

const cache = new Map<string, { promise: Promise<string>; failed: boolean }>()

/**
 * Nội dung một file. Lần tải hỏng cũng được nhớ: React dựng lại component mỗi khi promise lỗi, nên nếu quên đi
 * ngay thì trang sẽ tự tải lại liên tục. Muốn thử lại phải gọi forgetFailure.
 */
export function loadContent(folder: Folder, id: string): Promise<string> {
  const key = `${folder}/${id}`
  const cached = cache.get(key)
  if (cached) return cached.promise
  const load = loaderFor(folder, id)
  // File lưu bằng trình soạn thảo trên Windows có thể xuống dòng bằng CRLF.
  const promise = load ? load().then((text) => text.replaceAll('\r\n', '\n')) : Promise.reject(new Error(`Không có nội dung ${key}`))
  const entry = { promise, failed: false }
  cache.set(key, entry)
  promise.catch(() => {
    entry.failed = true
  })
  return promise
}

/** Quên lần tải hỏng để lần gọi sau thử lại. Chỉ gọi khi người học mở trang hoặc bấm nút thử lại. */
export function forgetFailure(folder: Folder, id: string) {
  const key = `${folder}/${id}`
  if (cache.get(key)?.failed) cache.delete(key)
}

let bodies: Promise<Map<string, string>> | undefined

/** Nội dung đã bỏ dấu của mọi bài học, dùng cho tìm kiếm toàn văn. */
export function loadSearchBodies(): Promise<Map<string, string>> {
  bodies ??= Promise.allSettled(
    lessonEntries
      .filter(({ lesson }) => hasContent('lessons', lesson.slug))
      .map(async ({ lesson }) => {
        forgetFailure('lessons', lesson.slug)
        return [lesson.slug, fold(await loadContent('lessons', lesson.slug))] as const
      }),
  ).then((results) => {
    if (results.some((result) => result.status === 'rejected')) bodies = undefined
    return new Map(results.flatMap((result) => (result.status === 'fulfilled' ? [result.value] : [])))
  })
  return bodies
}
