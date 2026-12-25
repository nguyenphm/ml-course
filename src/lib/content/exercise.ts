import { exampleFrom } from './examples.ts'
import { parseFrontMatter, required, splitBlocks, toMarkdown } from './markdown.ts'

export type Level = 'dễ' | 'vừa' | 'khó'
export const LEVELS: readonly Level[] = ['dễ', 'vừa', 'khó']

export interface ExerciseMeta {
  id: string
  title: string
  level: Level
  /** Chủ đề, khớp với `tracks` trong src/data/practice.json. */
  track: string
  /** Bài học nên xem trước khi làm. */
  lesson: string
  minutes: number
  /** Bài gốc tương tự ở nơi khác, để làm thêm. */
  source?: { name: string; url: string }
}

export interface Exercise extends ExerciseMeta {
  statement: string
  /** Vài lần gọi hàm, dưới mỗi lần là dòng `# → kết quả`. Rỗng khi đề đã tự nêu ví dụ. */
  example: string
  starter: string
  tests: string
  hints: string[]
  solution: string
}

export function parseExerciseMeta(id: string, data: Record<string, string>): ExerciseMeta {
  const level = required(data, 'level') as Level
  if (!LEVELS.includes(level)) throw new Error(`level phải là một trong: ${LEVELS.join(', ')}.`)
  const minutes = Number(required(data, 'minutes'))
  if (!Number.isInteger(minutes) || minutes <= 0) throw new Error('minutes phải là số nguyên dương.')
  const [, name, url] = /^(.*\S)\s*<(https:\/\/[^>]+)>$/.exec(data.source ?? '') ?? []
  if (data.source && !url) throw new Error('source viết dạng: Tên bài <https://...>')
  return {
    id,
    title: required(data, 'title'),
    level,
    track: required(data, 'track'),
    lesson: required(data, 'lesson'),
    minutes,
    ...(url && { source: { name: name!, url } }),
  }
}

/**
 * Bài tập code: front matter, đề bài, rồi các khối `example` (không có thì lấy từ bộ test), `starter` (khung cho sẵn),
 * `tests` (gọi case(...), xem src/lib/python/harness.py), `hint` (0 hoặc nhiều) và `solution`.
 */
export function parseExercise(id: string, text: string): Exercise {
  const { data, body } = parseFrontMatter(text)
  const statement: string[] = []
  const hints: string[] = []
  let example: string | undefined
  let starter: string | undefined
  let tests: string | undefined
  let solution: string | undefined
  for (const segment of splitBlocks(body)) {
    const name = segment.type === 'block' ? segment.name : ''
    if (segment.type === 'block' && name === 'example') example = segment.content
    else if (segment.type === 'block' && name === 'starter') starter = segment.content
    else if (segment.type === 'block' && name === 'tests') tests = segment.content
    else if (segment.type === 'block' && name === 'hint') hints.push(segment.content)
    else if (segment.type === 'block' && name === 'solution') solution = segment.content
    else statement.push(toMarkdown(segment))
  }
  if (starter === undefined || tests === undefined || solution === undefined) {
    throw new Error('Bài tập cần đủ ba khối starter, tests và solution.')
  }
  const question = statement.join('\n\n')
  return { ...parseExerciseMeta(id, data), statement: question, example: example ?? exampleFrom(starter, tests, question), starter, tests, hints, solution }
}

/** Code tham khảo: khối python đầu tiên trong lời giải. */
export const referenceCode = (exercise: Exercise): string | undefined =>
  splitBlocks(exercise.solution).flatMap((segment) =>
    segment.type === 'block' && segment.name === 'python' ? [segment.content] : [],
  )[0]
