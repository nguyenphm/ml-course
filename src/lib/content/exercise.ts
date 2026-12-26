import { casesOf, type SqlTask } from '../sql/judge.ts'
import { exampleFrom } from './examples.ts'
import { attribute, namesIn, parseFrontMatter, required, splitBlocks, toMarkdown } from './markdown.ts'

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
  language: 'python' | 'sql'
  /** Bài gốc tương tự ở nơi khác, để làm thêm. */
  source?: { name: string; url: string }
}

interface ExerciseBase extends ExerciseMeta {
  statement: string
  starter: string
  hints: string[]
  solution: string
}

export interface PythonExercise extends ExerciseBase {
  language: 'python'
  /** Vài lần gọi hàm, dưới mỗi lần là dòng `# → kết quả`. Rỗng khi đề đã tự nêu ví dụ. */
  example: string
  tests: string
}

export interface SqlExercise extends ExerciseBase {
  language: 'sql'
  /** Các bảng của cơ sở dữ liệu mẫu mà bài dùng tới, để hiện mô tả cạnh đề bài. */
  tables: string[]
  /** Kết quả đúng trên dữ liệu của test đầu tiên, do `npm run check -- --write` ghi vào khối `output`. */
  expected: string
  task: SqlTask
}

export type Exercise = PythonExercise | SqlExercise

export function parseExerciseMeta(id: string, data: Record<string, string>): ExerciseMeta {
  const level = required(data, 'level') as Level
  if (!LEVELS.includes(level)) throw new Error(`level phải là một trong: ${LEVELS.join(', ')}.`)
  const minutes = Number(required(data, 'minutes'))
  if (!Number.isInteger(minutes) || minutes <= 0) throw new Error('minutes phải là số nguyên dương.')
  const language = data.language ?? 'python'
  if (language !== 'python' && language !== 'sql') throw new Error('language phải là python hoặc sql.')
  const [, name, url] = /^(.*\S)\s*<(https:\/\/[^>]+)>$/.exec(data.source ?? '') ?? []
  if (data.source && !url) throw new Error('source viết dạng: Tên bài <https://...>')
  return {
    id,
    title: required(data, 'title'),
    level,
    track: required(data, 'track'),
    lesson: required(data, 'lesson'),
    minutes,
    language,
    ...(url && { source: { name: name!, url } }),
  }
}

/** Khối đầu tiên viết bằng ngôn ngữ của bài, trong lời giải. */
const firstCode = (solution: string, language: string): string | undefined =>
  splitBlocks(solution).flatMap((segment) => (segment.type === 'block' && segment.name === language ? [segment.content] : []))[0]

/** Các khối có thể nằm sau đề bài. Khối khác, ví dụ `python` hay `sql` minh họa, thuộc về đề bài. */
const PARTS = { python: ['example', 'starter', 'tests', 'solution'], sql: ['output', 'starter', 'setup', 'tests', 'check', 'solution'] } as const

/**
 * Bài tập code: front matter, đề bài, rồi các khối riêng. Bài Python có `example` (không có thì lấy từ bộ test), `starter`
 * (khung cho sẵn), `tests` (gọi case(...), xem src/lib/python/harness.py), `hint` (0 hoặc nhiều) và `solution`.
 * Bài SQL thì `tests` là các bộ dữ liệu để chấm, thêm `setup`, `check`, `mistake` và `output`; xem src/lib/sql/judge.ts.
 */
export function parseExercise(id: string, text: string): Exercise {
  const { data, body } = parseFrontMatter(text)
  const meta = parseExerciseMeta(id, data)
  const statement: string[] = []
  const hints: string[] = []
  const mistakes: SqlTask['mistakes'] = []
  const parts: Record<string, string> = {}
  const own: readonly string[] = PARTS[meta.language]
  for (const segment of splitBlocks(body)) {
    if (segment.type === 'block' && own.includes(segment.name)) parts[segment.name] = segment.content
    else if (segment.type === 'block' && segment.name === 'hint') hints.push(segment.content)
    else if (segment.type === 'block' && segment.name === 'mistake') {
      const note = attribute(segment.meta, 'note')
      if (!note) throw new Error('Khối mistake cần note="lời giải thích".')
      mistakes.push({ note, code: segment.content })
    } else statement.push(toMarkdown(segment))
  }
  const { starter, tests, solution } = parts
  if (starter === undefined || tests === undefined || solution === undefined) {
    throw new Error('Bài tập cần đủ ba khối starter, tests và solution.')
  }
  const question = statement.join('\n\n')
  const base = { statement: question, starter, hints, solution }
  if (meta.language === 'python') return { ...meta, language: 'python', ...base, tests, example: parts.example ?? exampleFrom(starter, tests, question) }

  casesOf(tests)
  const reference = firstCode(solution, 'sql')
  if (reference === undefined) throw new Error('Lời giải của bài SQL phải có một khối sql.')
  const { setup = '', check, output = '' } = parts
  return { ...meta, language: 'sql', ...base, tables: namesIn(data.tables ?? ''), expected: output, task: { setup, tests, reference, mistakes, ...(check !== undefined && { check }) } }
}

/** Code tham khảo: khối python đầu tiên trong lời giải. */
export const referenceCode = (exercise: Exercise): string | undefined => firstCode(exercise.solution, exercise.language)
