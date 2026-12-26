/*
  Đọc phần khung của các file nội dung: front matter và các khối ```tên. Dùng chung cho trang web,
  plugin lập chỉ mục lúc build và script kiểm tra, nên không phụ thuộc vào trình duyệt.
*/
export interface Source {
  data: Record<string, string>
  body: string
}

/** Front matter tối giản: mỗi dòng "khóa: giá trị", không cần YAML đầy đủ. */
export function parseFrontMatter(text: string): Source {
  const match = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(text)
  if (!match) return { data: {}, body: text }
  const data: Record<string, string> = {}
  for (const line of match[1]!.split(/\r?\n/)) {
    const [, key, value] = /^([\w-]+):\s*(.*)$/.exec(line) ?? []
    if (key !== undefined) data[key] = value!.trim()
  }
  return { data, body: text.slice(match[0].length) }
}

export type Segment = { type: 'text'; text: string } | { type: 'block'; name: string; meta: string; content: string }

/** Tách Markdown thành phần chữ và các khối code ở cấp ngoài cùng, theo đúng luật đóng khối của CommonMark. */
export function splitBlocks(markdown: string): Segment[] {
  const segments: Segment[] = []
  let text: string[] = []
  let open: { fence: string; name: string; meta: string; lines: string[] } | undefined
  const flush = () => {
    if (text.some((line) => line.trim() !== '')) segments.push({ type: 'text', text: text.join('\n').trim() })
    text = []
  }
  for (const line of markdown.split(/\r?\n/)) {
    if (open) {
      const close = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(line)?.[1]
      if (close && close[0] === open.fence[0] && close.length >= open.fence.length) {
        segments.push({ type: 'block', name: open.name, meta: open.meta, content: open.lines.join('\n') })
        open = undefined
      } else open.lines.push(line)
      continue
    }
    const [, fence, info] = /^ {0,3}(`{3,}|~{3,})([^`]*)$/.exec(line) ?? []
    if (fence === undefined) {
      text.push(line)
      continue
    }
    flush()
    const [name = '', ...meta] = info!.trim().split(/\s+/)
    open = { fence, name, meta: meta.join(' '), lines: [] }
  }
  if (open) throw new Error(`Khối "${open.name}" chưa được đóng.`)
  flush()
  return segments
}

/** Ghép lại một khối thành Markdown, với hàng rào đủ dài để chứa được khối bên trong. */
export function toMarkdown(segment: Segment): string {
  if (segment.type === 'text') return segment.text
  const longest = Math.max(2, ...[...segment.content.matchAll(/^\s*(`{3,})/gm)].map((match) => match[1]!.length))
  const fence = '`'.repeat(longest + 1)
  return `${fence}${segment.name}${segment.meta && ` ${segment.meta}`}\n${segment.content}\n${fence}`
}

export const attribute = (meta: string, name: string): string | undefined =>
  new RegExp(`(?:^|\\s)${name}="([^"]*)"`).exec(meta)?.[1]

/** Từ đứng riêng trong phần sau tên khối, ví dụ "no-run". */
export const hasFlag = (meta: string | null | undefined, flag: string): boolean => (meta ?? '').split(/\s+/).includes(flag)

/** Danh sách tên ngăn nhau bằng dấu phẩy. */
export const namesIn = (text: string): string[] => text.split(',').flatMap((name) => name.trim() || [])

export function required(data: Record<string, string>, key: string): string {
  const value = data[key]
  if (value === undefined || value === '') throw new Error(`Thiếu "${key}" ở phần đầu file.`)
  return value
}
