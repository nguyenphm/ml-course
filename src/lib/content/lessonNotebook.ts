import type { Cell } from '../ipynb.ts'
import { SITE_URL } from '../site.ts'
import { attribute, hasFlag, splitBlocks } from './markdown.ts'

export type NotebookPart = Omit<Cell, 'id'>
const markdownPart = (source: string): NotebookPart => ({ type: 'markdown', source, outputs: [] })

/** Link và ảnh trong bài dùng đường dẫn của trang web; ra ngoài trang thì phải đổi thành địa chỉ đầy đủ. */
const absolute = (markdown: string): string =>
  markdown
    .replace(/\]\(#([\w-]+)\)/g, ']')
    .replace(/\]\(\/images\//g, `](${SITE_URL}images/`)
    .replace(/\]\(\/((?:lesson|playground|practice|problems|formulas|videos|notebook|glossary|resources)[^)]*)?\)/g, (_, path = '') => `](${SITE_URL}#/${path})`)

/**
 * Đổi một bài học thành danh sách ô notebook: chữ thành ô Markdown, code Python thành ô code kèm kết quả.
 * Quiz, video và mô phỏng chỉ dùng được trên trang web nên được bỏ qua.
 */
export function lessonToCells(title: string, slug: string, markdown: string): NotebookPart[] {
  const cells = [
    markdownPart(
      `# ${title}\n\nNotebook này lấy từ bài học [${title}](${SITE_URL}#/lesson/${slug}) trên web. Chỗ nào trong bài bảo bấm **Chạy** thì ở đây bạn bấm vào ô code rồi nhấn Shift + Enter, chỗ nào bảo bấm **Sửa** thì sửa thẳng trong ô. Cứ sửa thoải mái, bài gốc không bị ảnh hưởng.`,
    ),
  ]
  const segments = splitBlocks(markdown)
  segments.forEach((segment, index) => {
    if (segment.type === 'text') return void cells.push(markdownPart(absolute(segment.text)))
    const { name, meta, content } = segment
    const heading = attribute(meta, 'title')
    if (name === 'solution') {
      cells.push(markdownPart(`*${heading ?? 'Lời giải'}: xem trong [bài học trên web](${SITE_URL}#/lesson/${slug}?muc=kiem-tra-hieu-bai).*`))
    }
    if (['solution', 'quiz', 'video', 'visualizer', 'output'].includes(name)) return
    const next = segments[index + 1]
    const output = next?.type === 'block' && next.name === 'output' ? next.content : undefined
    // Đoạn trích từ file của dự án, hoặc code minh họa không có kết quả, tách riêng ra thì không chạy được.
    const runs = name === 'python' && attribute(meta, 'file') === undefined && (output !== undefined || !hasFlag(meta, 'no-run'))
    if (!runs) return void cells.push(markdownPart(`${heading ? `${heading}\n\n` : ''}\`\`\`${name}\n${content}\n\`\`\``))
    cells.push({
      type: 'code',
      source: heading ? `# ${heading}\n${content}` : content,
      outputs: output === undefined ? [] : [{ type: 'text', text: `${output}\n` }],
    })
  })
  return cells
}
