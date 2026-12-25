import { visualizers } from '../components/visualizers/registry'
import glossary from '../data/glossary.json'
import { exercises, formulaTopics, lessonVideos, playlists, problemSets } from './catalog'
import { lessonEntries, moduleColor, splitTitle } from './curriculum'
import { fold, slugify } from './text'

export interface Term {
  term: string
  vi?: string
  meaning: string
  lesson?: string
}
export const terms = glossary as Term[]

type Kind = 'Bài học' | 'Thuật ngữ' | 'Công thức' | 'Bài tập code' | 'Bài tập toán' | 'Video' | 'Mô phỏng'

export interface SearchHit {
  key: string
  kind: Kind
  title: string
  /** Vì sao kết quả này xuất hiện, hoặc nó thuộc về đâu. */
  detail: string
  to: string
  /** Số bài học, tô màu theo module. */
  badge?: { text: string; color: string }
}

interface Field {
  /** Đã bỏ dấu và viết thường. */
  text: string
  weight: number
}

interface Item extends Omit<SearchHit, 'detail'> {
  detail: string
  fields: Field[]
  /** Khái niệm và tag: khớp cái nào thì hiện cái đó làm lý do. */
  labels?: { text: string; folded: string }[]
  slug?: string
}

const BODY_WEIGHT = 1
const label = (text: string) => ({ text, folded: fold(text).replaceAll('-', ' ') })

const items: Item[] = [
  ...lessonEntries.map(({ lesson, module }): Item => {
    const labels = [...lesson.concepts, ...lesson.tags].map(label)
    return {
      key: `lesson/${lesson.slug}`,
      kind: 'Bài học',
      title: splitTitle(lesson.title).main,
      detail: module.title,
      to: `/lesson/${lesson.slug}`,
      badge: { text: lesson.id, color: moduleColor(module.id) },
      labels,
      slug: lesson.slug,
      fields: [
        { text: `${lesson.id} ${fold(lesson.title)}`, weight: 10 },
        { text: labels.map(({ folded }) => folded).join(' | '), weight: 6 },
        { text: fold(lesson.description), weight: 3 },
        { text: fold(module.title), weight: 2 },
      ],
    }
  }),
  ...terms.map(({ term, vi, meaning }): Item => ({
    key: `term/${term}`,
    kind: 'Thuật ngữ',
    title: vi ? `${term} (${vi})` : term,
    detail: meaning,
    to: `/glossary?muc=${slugify(term)}`,
    fields: [
      { text: fold(`${term} ${vi ?? ''}`), weight: 9 },
      { text: fold(meaning), weight: 1 },
    ],
  })),
  ...formulaTopics.flatMap((topic) =>
    topic.names.map((name): Item => ({
      key: `formula/${topic.id}/${name}`,
      kind: 'Công thức',
      title: name,
      detail: topic.title,
      to: `/formulas?chuong=${topic.id}&muc=${slugify(name)}`,
      fields: [
        { text: fold(name), weight: 8 },
        { text: fold(topic.title), weight: 1 },
      ],
    })),
  ),
  ...exercises.map(({ id, title, level, lesson }): Item => {
    const entry = lessonEntries.find((item) => item.lesson.slug === lesson)
    return {
      key: `exercise/${id}`,
      kind: 'Bài tập code',
      title,
      detail: entry ? `Mức ${level}, theo bài ${entry.lesson.id}` : `Mức ${level}`,
      to: `/practice/${id}`,
      fields: [
        { text: fold(title), weight: 7 },
        { text: entry ? fold(entry.lesson.title) : '', weight: 1 },
      ],
    }
  }),
  ...problemSets.map(({ id, title, description, count }): Item => ({
    key: `problems/${id}`,
    kind: 'Bài tập toán',
    title,
    detail: `${count} bài. ${description}`,
    to: `/problems/${id}`,
    fields: [
      { text: fold(title), weight: 7 },
      { text: fold(description), weight: 3 },
    ],
  })),
  ...visualizers.map(({ id, title, description }): Item => ({
    key: `visualizer/${id}`,
    kind: 'Mô phỏng',
    title,
    detail: description,
    to: `/playground?id=${id}`,
    fields: [
      { text: fold(title), weight: 7 },
      { text: fold(description), weight: 2 },
    ],
  })),
  ...lessonVideos.flatMap(({ entry, videos }) =>
    videos.map(({ title, source, youtubeId }): Item => ({
      key: `video/${entry.lesson.slug}/${youtubeId ?? title}`,
      kind: 'Video',
      title,
      detail: `${source ?? 'YouTube'}, trong bài ${entry.lesson.id}`,
      to: `/lesson/${entry.lesson.slug}`,
      fields: [
        { text: fold(title), weight: 5 },
        { text: fold(source ?? ''), weight: 3 },
      ],
    })),
  ),
  ...playlists.map(({ id, title, source, videos, description }): Item => ({
    key: `playlist/${id}`,
    kind: 'Video',
    title,
    detail: `Khóa trọn bộ của ${source}, ${videos} video`,
    to: '/videos?loai=khoa-hoc',
    fields: [
      { text: fold(`${title} khóa học`), weight: 5 },
      { text: fold(`${source} ${description}`), weight: 2 },
    ],
  })),
]

const LIMIT = 40

/** Mọi từ trong truy vấn đều phải xuất hiện ở ít nhất một trường của mục đó. */
export function search(query: string, bodies: ReadonlyMap<string, string>): SearchHit[] {
  const phrase = fold(query).replaceAll('-', ' ').trim()
  const words = phrase.split(/\s+/).filter(Boolean)
  if (words.length === 0) return []

  const hits: (SearchHit & { score: number; order: number })[] = []
  items.forEach((item, order) => {
    const body = item.slug === undefined ? '' : (bodies.get(item.slug) ?? '')
    let score = 0
    let onlyBody = false
    for (const word of words) {
      const best = Math.max(0, ...item.fields.map(({ text, weight }) => (text.includes(word) ? weight : 0)), body.includes(word) ? BODY_WEIGHT : 0)
      if (best === 0) return
      onlyBody ||= item.slug !== undefined && best === BODY_WEIGHT
      score += best
    }
    // Cả cụm đi liền nhau thì đáng tin hơn các từ nằm rải rác.
    score += Math.max(0, ...item.fields.map(({ text, weight }) => (text.includes(phrase) ? weight : 0)))
    const matched = item.labels?.filter(({ folded }) => folded.includes(phrase)).slice(0, 3) ?? []
    const { key, kind, title, to, badge } = item
    const detail = matched.length > 0 ? `Có: ${matched.map(({ text }) => text).join(', ')}` : onlyBody ? 'Có trong nội dung bài' : item.detail
    hits.push({ key, kind, title, to, badge, detail, score, order })
  })
  return hits.sort((a, b) => b.score - a.score || a.order - b.order).slice(0, LIMIT)
}
