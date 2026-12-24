import { lessonEntries, type LessonEntry } from './curriculum'
import { fold } from './text'

export interface SearchHit {
  entry: LessonEntry
  /** Khái niệm hoặc tag khớp với từ khóa, để người học biết vì sao bài này xuất hiện. */
  matched: string[]
  inBody: boolean
}

const WEIGHT = { title: 10, concept: 6, tag: 5, description: 3, module: 2, body: 1 }

const index = lessonEntries.map((entry) => ({
  entry,
  title: `${entry.lesson.id} ${fold(entry.lesson.title)}`,
  concepts: entry.lesson.concepts.map((text) => ({ text, folded: fold(text) })),
  tags: entry.lesson.tags.map((text) => ({ text, folded: fold(text).replaceAll('-', ' ') })),
  description: fold(entry.lesson.description),
  module: fold(entry.module.title),
}))

/** Mọi từ trong truy vấn đều phải xuất hiện ở ít nhất một trường của bài. */
export function search(query: string, bodies: ReadonlyMap<string, string>): SearchHit[] {
  const phrase = fold(query).replaceAll('-', ' ').trim()
  const words = phrase.split(/\s+/).filter(Boolean)
  if (words.length === 0) return []

  const hits: (SearchHit & { score: number })[] = []
  for (const item of index) {
    const body = bodies.get(item.entry.lesson.slug) ?? ''
    let score = item.title.includes(phrase) ? WEIGHT.title : 0
    let onlyBody = false
    let missing = false
    for (const word of words) {
      const best = Math.max(
        item.title.includes(word) ? WEIGHT.title : 0,
        item.concepts.some((c) => c.folded.includes(word)) ? WEIGHT.concept : 0,
        item.tags.some((t) => t.folded.includes(word)) ? WEIGHT.tag : 0,
        item.description.includes(word) ? WEIGHT.description : 0,
        item.module.includes(word) ? WEIGHT.module : 0,
        body.includes(word) ? WEIGHT.body : 0,
      )
      if (best === 0) {
        missing = true
        break
      }
      onlyBody ||= best === WEIGHT.body
      score += best
    }
    if (missing) continue
    const matched = [...item.concepts, ...item.tags].filter((c) => c.folded.includes(phrase)).map((c) => c.text)
    if (matched.length > 0) score += WEIGHT.concept
    hits.push({ entry: item.entry, matched: matched.slice(0, 3), inBody: onlyBody, score })
  }
  return hits.sort((a, b) => b.score - a.score || a.entry.index - b.entry.index)
}
