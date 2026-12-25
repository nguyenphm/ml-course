import { parseFrontMatter, required, splitBlocks, toMarkdown, type Segment } from './markdown.ts'

export type ProblemLevel = 'cơ bản' | 'vận dụng' | 'nâng cao'
const LEVELS: Record<string, ProblemLevel> = { 'co-ban': 'cơ bản', 'van-dung': 'vận dụng', 'nang-cao': 'nâng cao' }

/**
 * Một dòng của khối `answer`:
 *   $x$ = 3/4                     một số hoặc biểu thức theo x, y, t...
 *   $\mathbf{v}$ = (1; -2; 3)     vector, mỗi phần tử một ô nhập
 *   $\mathbf{A}$ = [1, 2; 3, 4]   ma trận, các hàng cách nhau bằng dấu chấm phẩy
 *   Eigenvalue = {1; 3}           tập giá trị, không xét thứ tự
 *   Kết luận = chọn: Đúng | *Sai  trắc nghiệm, dấu * trước đáp án đúng
 * Thêm " ~ 0.01" ở cuối để đổi sai số cho phép.
 */
export type Answer =
  | { kind: 'cells'; label: string; cells: string[][]; ordered: boolean; tolerance?: number }
  | { kind: 'choice'; label: string; options: string[]; correct: number }

export interface Problem {
  id: string
  title: string
  level: ProblemLevel
  statement: string
  /** Rỗng: bài chứng minh hoặc giải thích, người học tự đối chiếu với lời giải. */
  answers: Answer[]
  hints: string[]
  solution: string
}

export interface ProblemSetMeta {
  id: string
  title: string
  description: string
  lesson: string
  count: number
}

export interface ProblemSet extends ProblemSetMeta {
  problems: Problem[]
}

export function parseAnswer(line: string): Answer {
  // Dấu "=" đầu tiên nằm ngoài công thức $...$ ngăn nhãn với đáp án.
  const [, label, raw] = /^((?:[^$=]|\$[^$]*\$)+?)\s*=\s+(.*)$/.exec(line.trim()) ?? []
  if (label === undefined || raw === undefined) throw new Error(`Dòng đáp án phải có dạng "nhãn = giá trị": ${line}`)
  if (raw.startsWith('chọn:')) {
    const options = raw.slice(5).split(' | ').map((option) => option.trim())
    const correct = options.findIndex((option) => option.startsWith('*'))
    if (options.length < 2 || options.filter((option) => option.startsWith('*')).length !== 1) {
      throw new Error(`Cần ít nhất 2 lựa chọn và đúng 1 lựa chọn có dấu *: ${line}`)
    }
    return { kind: 'choice', label, correct, options: options.map((option) => option.replace(/^\*/, '')) }
  }
  const [, value = '', tolerance] = /^(.*?)(?:\s+~\s+([\d.]+))?$/.exec(raw) ?? []
  const split = (text: string, separator: string) => text.split(separator).map((part) => part.trim())
  const inside = value.slice(1, -1)
  const [cells, ordered] =
    value.startsWith('(') && value.endsWith(')') && value.includes(';')
      ? [split(inside, ';').map((cell) => [cell]), true]
      : value.startsWith('[') && value.endsWith(']')
        ? [split(inside, ';').map((row) => split(row, ',')), true]
        : value.startsWith('{') && value.endsWith('}')
          ? [[split(inside, ';')], false]
          : [[[value]], true]
  if (cells.flat().some((cell) => cell === '')) throw new Error(`Đáp án có ô trống: ${line}`)
  return { kind: 'cells', label, cells, ordered, ...(tolerance && { tolerance: Number(tolerance) }) }
}

const HEADING = /^## (.*\S)\s*\{#([\w-]+)(?:\s+([\w-]+))?\}\s*$/

export function parseProblemSet(id: string, text: string): ProblemSet {
  const { data, body } = parseFrontMatter(text)
  // Tách từng bài trước, vì khối code trong lời giải có thể chứa dòng bắt đầu bằng "##".
  const problems: Problem[] = []
  let current: { id: string; title: string; level: ProblemLevel; segments: Segment[] } | undefined
  const close = () => {
    if (!current) return
    const { segments, ...head } = current
    const blocks = (name: string) => segments.flatMap((s) => (s.type === 'block' && s.name === name ? [s.content] : []))
    const [solution] = blocks('solution')
    if (solution === undefined) throw new Error(`Bài "${head.id}" thiếu khối solution.`)
    problems.push({
      ...head,
      statement: segments.filter((s) => s.type === 'text' || !['answer', 'hint', 'solution'].includes(s.name)).map(toMarkdown).join('\n\n'),
      answers: blocks('answer').flatMap((block) => block.split('\n').filter((line) => line.trim() !== '').map(parseAnswer)),
      hints: blocks('hint'),
      solution,
    })
  }
  for (const segment of splitBlocks(body)) {
    if (segment.type === 'block') {
      if (!current) throw new Error('Khối đầu tiên phải nằm sau một tiêu đề "## Tên bài {#id}".')
      current.segments.push(segment)
      continue
    }
    for (const part of segment.text.split(/^(?=## )/m)) {
      const [first = '', ...rest] = part.split('\n')
      const [, title, problemId, level = 'co-ban'] = HEADING.exec(first) ?? []
      if (first.startsWith('## ')) {
        if (title === undefined || problemId === undefined || !LEVELS[level]) throw new Error(`Tiêu đề phải có dạng "## Tên bài {#id co-ban|van-dung|nang-cao}": ${first}`)
        close()
        current = { id: problemId, title, level: LEVELS[level], segments: [] }
        if (rest.join('').trim() !== '') current.segments.push({ type: 'text', text: rest.join('\n').trim() })
      } else if (current) current.segments.push({ type: 'text', text: part.trim() })
      else throw new Error(`Chữ nằm trước bài đầu tiên: ${first}`)
    }
  }
  close()
  return {
    id,
    title: required(data, 'title'),
    description: required(data, 'description'),
    lesson: required(data, 'lesson'),
    count: problems.length,
    problems,
  }
}
