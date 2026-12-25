import { SITE_URL } from '../site.ts'
import { attribute, splitBlocks } from './markdown.ts'

export interface NotebookPart {
  type: 'code' | 'markdown'
  source: string
  output?: string
}

/** Link và ảnh trong bài dùng đường dẫn của trang web; ra ngoài trang thì phải đổi thành địa chỉ đầy đủ. */
const absolute = (markdown: string): string =>
  markdown
    .replace(/\]\(#([\w-]+)\)/g, ']')
    .replace(/\]\(\/images\//g, `](${SITE_URL}images/`)
    .replace(/\]\(\/((?:lesson|playground|practice|problems|formulas|videos|notebook|glossary)[^)]*)?\)/g, (_, path = '') => `](${SITE_URL}#/${path})`)

/**
 * Đổi một bài học thành danh sách ô notebook: chữ thành ô Markdown, code Python thành ô code kèm kết quả.
 * Quiz, video và mô phỏng chỉ có nghĩa trên trang web nên được bỏ qua.
 */
export function lessonToCells(title: string, slug: string, markdown: string): NotebookPart[] {
  const cells: NotebookPart[] = [
    {
      type: 'markdown',
      source: `# ${title}\n\nNotebook này lấy từ bài học [${title}](${SITE_URL}#/lesson/${slug}). Bấm vào một ô code rồi nhấn Shift + Enter để chạy. Cứ sửa thoải mái, bài gốc không bị ảnh hưởng.`,
    },
  ]
  for (const segment of splitBlocks(markdown)) {
    if (segment.type === 'text') {
      cells.push({ type: 'markdown', source: absolute(segment.text) })
      continue
    }
    const { name, meta, content } = segment
    const last = cells.at(-1)
    if (name === 'python') {
      const heading = attribute(meta, 'title')
      cells.push({ type: 'code', source: heading ? `# ${heading}\n${content}` : content })
    } else if (name === 'output' && last?.type === 'code') last.output = content
    else if (name === 'solution') {
      const reference = attribute(meta, 'title') ?? 'Lời giải'
      cells.push({ type: 'markdown', source: `*${reference}: xem trong [bài học trên web](${SITE_URL}#/lesson/${slug}?muc=kiem-tra-hieu-bai).*` })
    } else if (!['quiz', 'video', 'visualizer', 'output'].includes(name)) {
      cells.push({ type: 'markdown', source: `\`\`\`${name}\n${content}\n\`\`\`` })
    }
  }
  return cells
}
