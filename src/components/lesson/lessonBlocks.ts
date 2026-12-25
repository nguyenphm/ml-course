import type { Code, Heading, Root } from 'mdast'
import { SKIP, visit } from 'unist-util-visit'
import { attribute, hasFlag } from '../../lib/content/markdown'
import { slugify } from '../../lib/text'
import type { QuizQuestion } from './InteractiveQuiz'

/*
  Bài học là Markdown. Các khối tương tác viết bằng fenced code block với tên riêng
  (visualizer, video, quiz, solution, output); plugin này đổi chúng thành node <lesson-block>
  để LessonMarkdown vẽ bằng component tương ứng. Mô tả đầy đủ: docs/content-format.md.
*/
export type LessonBlock =
  | {
      kind: 'code'
      code: string
      language: string
      title?: string
      expectedOutput?: string
      runnable: boolean
      stdin?: string
      /** Code của các khối phía trên mà khối này chạy tiếp, theo thứ tự. */
      prelude?: string[]
    }
  | { kind: 'math'; expression: string }
  | { kind: 'visualizer'; id: string }
  | { kind: 'video'; json: string }
  | { kind: 'quiz'; id: string; json: string }
  | { kind: 'solution'; title?: string; markdown: string }

function toBlock(node: Code, expectedOutput: string | undefined): LessonBlock {
  const meta = node.meta ?? ''
  const title = attribute(meta, 'title')
  switch (node.lang) {
    case 'visualizer':
      return { kind: 'visualizer', id: node.value.trim() }
    case 'video':
      return { kind: 'video', json: node.value }
    case 'quiz':
      return { kind: 'quiz', id: attribute(meta, 'id') ?? 'quiz', json: node.value }
    case 'solution':
      return { kind: 'solution', title, markdown: node.value }
    default:
      return {
        kind: 'code',
        code: node.value,
        language: node.lang ?? 'text',
        title,
        expectedOutput,
        runnable: !hasFlag(meta, 'no-run'),
        // Các dòng trả lời cho input() viết liền nhau, ngăn bằng dấu |.
        stdin: attribute(meta, 'stdin')?.replaceAll('|', '\n'),
      }
  }
}

function headingText(heading: Heading): string {
  let text = ''
  visit(heading, (node) => {
    if (node.type === 'text' || node.type === 'inlineCode') text += node.value
  })
  return text
}

export function remarkLessonBlocks({ idPrefix = '' }: { idPrefix?: string } = {}) {
  return (tree: Root) => {
    const seen = new Map<string, number>()
    visit(tree, 'heading', (heading) => {
      const base = idPrefix + slugify(headingText(heading))
      const count = (seen.get(base) ?? 0) + 1
      seen.set(base, count)
      heading.data = { ...heading.data, hProperties: { id: count === 1 ? base : `${base}-${count}` } }
    })

    // Khối Python có từ "tiep" dùng lại biến của các khối phía trên, lùi tới khối gần nhất không có từ đó.
    let chain: string[] = []
    visit(tree, (node, index, parent) => {
      if (parent === undefined || index === undefined) return
      let block: LessonBlock
      if (node.type === 'math') {
        block = { kind: 'math', expression: node.value }
      } else if (node.type === 'code') {
        const next = parent.children[index + 1]
        const output = node.lang === 'python' && next?.type === 'code' && next.lang === 'output' ? next : undefined
        if (output) parent.children.splice(index + 1, 1)
        block = toBlock(node, output?.value)
        if (node.lang === 'python' && block.kind === 'code' && block.runnable) {
          if (hasFlag(node.meta, 'tiep')) block.prelude = chain
          else chain = []
          chain = [...chain, node.value]
        }
      } else {
        return
      }
      // Kiểu node riêng: mdast-util-to-hast dựng nó thành phần tử có tên hName.
      parent.children[index] = {
        type: 'lessonBlock',
        children: [],
        data: { hName: 'lesson-block', hProperties: { block: JSON.stringify(block) } },
      } as never
      return [SKIP, index + 1]
    })
  }
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null

/** Ném lỗi có mô tả nếu quiz viết sai, để người soạn thấy ngay trên trang. */
export function parseQuiz(json: string): QuizQuestion[] {
  const questions: unknown = JSON.parse(json)
  if (!Array.isArray(questions) || questions.length === 0) throw new Error('Quiz phải là một mảng câu hỏi.')
  const ids = new Set<string>()
  for (const question of questions as unknown[]) {
    if (!isObject(question) || typeof question.id !== 'string' || typeof question.prompt !== 'string') {
      throw new Error('Mỗi câu hỏi cần "id" và "prompt".')
    }
    const { id, options } = question
    if (ids.has(id)) throw new Error(`Id câu hỏi "${id}" bị trùng.`)
    ids.add(id)
    if (!Array.isArray(options) || options.length < 2) throw new Error(`Câu "${id}" cần ít nhất 2 lựa chọn.`)
    const complete = options.every(
      (option: unknown) => isObject(option) && typeof option.text === 'string' && typeof option.explanation === 'string',
    )
    if (!complete) throw new Error(`Mỗi lựa chọn của câu "${id}" cần "text" và "explanation".`)
    if (options.filter((option) => option.correct === true).length !== 1) {
      throw new Error(`Câu "${id}" cần đúng 1 lựa chọn có "correct": true.`)
    }
  }
  return questions as QuizQuestion[]
}
