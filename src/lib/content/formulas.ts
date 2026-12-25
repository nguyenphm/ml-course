import { parseFrontMatter, required, splitBlocks, toMarkdown } from './markdown.ts'

export interface FormulaTopicMeta {
  id: string
  title: string
  description: string
  /** Tên mọi công thức, để tìm kiếm mà không phải tải nội dung. */
  names: string[]
}

export interface FormulaCard {
  name: string
  body: string
}

export interface FormulaTopic extends FormulaTopicMeta {
  groups: { title: string; cards: FormulaCard[] }[]
}

/** Sổ tay công thức: "## Nhóm", rồi mỗi công thức một mục "### Tên". */
export function parseFormulaTopic(id: string, text: string): FormulaTopic {
  const { data, body } = parseFrontMatter(text)
  const groups: FormulaTopic['groups'] = []
  // Ghép lại rồi tách theo tiêu đề; khối code trong sổ tay không chứa dòng bắt đầu bằng "##".
  for (const part of splitBlocks(body).map(toMarkdown).join('\n\n').split(/^(?=#{2,3} )/m)) {
    const [, marks, title] = /^(#{2,3}) (.*\S)\s*$/m.exec(part) ?? []
    if (marks === undefined || title === undefined) throw new Error(`Chữ nằm ngoài mọi mục: ${part.slice(0, 60)}`)
    if (marks === '##') groups.push({ title, cards: [] })
    else if (groups.length === 0) throw new Error(`Công thức "${title}" chưa thuộc nhóm nào.`)
    else groups.at(-1)!.cards.push({ name: title, body: part.slice(part.indexOf('\n') + 1).trim() })
  }
  return {
    id,
    title: required(data, 'title'),
    description: required(data, 'description'),
    names: groups.flatMap((group) => group.cards.map((card) => card.name)),
    groups,
  }
}
