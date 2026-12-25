import { fold } from './text'
import { lessonEntries } from './curriculum'

// Mỗi bài là một file src/content/lessons/<slug>.md, tải riêng khi cần. Định dạng: docs/content-format.md.
const files = import.meta.glob<string>('../content/lessons/*.md', { query: '?raw', import: 'default' })

const loaderFor = (slug: string) => files[`../content/lessons/${slug}.md`]

export const hasContent = (slug: string): boolean => loaderFor(slug) !== undefined

const cache = new Map<string, Promise<string>>()

export function loadContent(slug: string): Promise<string> {
  const cached = cache.get(slug)
  if (cached) return cached
  const loader = loaderFor(slug)
  if (!loader) return Promise.reject(new Error(`Không có nội dung cho bài "${slug}"`))
  const pending = loader()
  cache.set(slug, pending)
  // Lỗi mạng tạm thời không nên bị nhớ lại mãi.
  pending.catch(() => cache.delete(slug))
  return pending
}

let bodies: Promise<Map<string, string>> | undefined

/** Nội dung đã bỏ dấu của mọi bài, dùng cho tìm kiếm toàn văn. */
export function loadSearchBodies(): Promise<Map<string, string>> {
  bodies ??= Promise.allSettled(
    lessonEntries
      .filter(({ lesson }) => hasContent(lesson.slug))
      .map(async ({ lesson }) => [lesson.slug, fold(await loadContent(lesson.slug))] as const),
  ).then((results) => {
    if (results.some((result) => result.status === 'rejected')) bodies = undefined
    return new Map(results.flatMap((result) => (result.status === 'fulfilled' ? [result.value] : [])))
  })
  return bodies
}
