import type { Root } from 'mdast'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import remarkParse from 'remark-parse'
import { unified } from 'unified'
import { splitBlocks } from '../../lib/content/markdown'
import { remarkLessonBlocks } from './lessonBlocks'
import { remarkInlineMath } from './remarkInlineMath'

const reader = unified().use(remarkParse).use(remarkGfm).use(remarkMath).use(remarkInlineMath).use(remarkLessonBlocks)

/** Nhường lượt cho trình duyệt. Không dùng setTimeout vì tab nằm sau bị giới hạn mỗi giây một lượt. */
const pause = () =>
  new Promise<void>((resolve) => {
    const { port1, port2 } = new MessageChannel()
    port1.onmessage = () => {
      port1.close()
      resolve()
    }
    port2.postMessage(null)
  })

/**
 * Đọc Markdown của một bài học, từng mục một. Đọc cả bài dài trong một lượt thì điện thoại yếu đứng hình khá lâu, còn nghỉ
 * giữa các mục thì người học vẫn cuộn và bấm được.
 */
export async function readLesson(_slug: string, markdown: string): Promise<Root> {
  const lesson: Root = { type: 'root', children: [] }
  for (const segment of splitBlocks(markdown)) {
    if (segment.type === 'block') {
      lesson.children.push({ type: 'code', lang: segment.name || null, meta: segment.meta || null, value: segment.content })
      continue
    }
    for (const part of segment.text.split(/^(?=#{2,3} )/m)) {
      lesson.children.push(...reader.parse(part).children)
      await pause()
    }
  }
  return (await reader.run(lesson)) as Root
}
