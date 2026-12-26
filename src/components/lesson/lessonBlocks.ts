import type { Code, Heading, Root } from 'mdast'
import { SKIP, visit } from 'unist-util-visit'
import { attribute, hasFlag, namesIn } from '../../lib/content/markdown'
import { quizId } from '../../lib/content/quiz'
import { slugify } from '../../lib/text'

/*
  Bài học là Markdown. Các khối tương tác viết bằng fenced code block với tên riêng
  (visualizer, schema, video, quiz, solution, output); plugin này đổi chúng thành node <lesson-block>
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
      /** Khối cố ý viết sai để người học xem thông báo lỗi. */
      broken?: boolean
    }
  | { kind: 'math'; expression: string }
  | { kind: 'visualizer'; id: string }
  | { kind: 'schema'; tables: string[] }
  | { kind: 'video'; json: string }
  | { kind: 'quiz'; id: string; json: string }
  | { kind: 'solution'; title?: string; markdown: string }

/** Các ngôn ngữ chạy được ngay trên trang. Khối nào cũng có thể kèm một khối `output` ở ngay dưới. */
const RUNNABLE = ['python', 'sql']

function toBlock(node: Code, expectedOutput: string | undefined): LessonBlock {
  const meta = node.meta ?? ''
  const title = attribute(meta, 'title')
  switch (node.lang) {
    case 'visualizer':
      return { kind: 'visualizer', id: node.value.trim() }
    case 'schema':
      return { kind: 'schema', tables: namesIn(node.value) }
    case 'video':
      return { kind: 'video', json: node.value }
    case 'quiz':
      return { kind: 'quiz', id: quizId(meta), json: node.value }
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
        broken: hasFlag(meta, 'loi') || undefined,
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

    // Khối có từ "tiep" chạy tiếp từ các khối cùng ngôn ngữ ở phía trên, lùi tới khối gần nhất không có từ đó.
    const chains = new Map<string, string[]>()
    visit(tree, (node, index, parent) => {
      if (parent === undefined || index === undefined) return
      let block: LessonBlock
      if (node.type === 'math') {
        block = { kind: 'math', expression: node.value }
      } else if (node.type === 'code') {
        const next = parent.children[index + 1]
        const language = node.lang ?? ''
        const output = RUNNABLE.includes(language) && next?.type === 'code' && next.lang === 'output' ? next : undefined
        if (output) parent.children.splice(index + 1, 1)
        block = toBlock(node, output?.value)
        if (RUNNABLE.includes(language) && block.kind === 'code' && block.runnable) {
          const above = hasFlag(node.meta, 'tiep') ? (chains.get(language) ?? []) : []
          if (hasFlag(node.meta, 'tiep')) block.prelude = above
          // Khối cố ý viết sai thì khối sau không chạy tiếp từ nó được.
          if (!block.broken) chains.set(language, [...above, node.value])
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
