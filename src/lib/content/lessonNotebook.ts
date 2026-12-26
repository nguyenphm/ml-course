import type { Cell } from '../ipynb.ts'
import { SITE_URL } from '../site.ts'
import { attribute, hasFlag, splitBlocks } from './markdown.ts'

export type NotebookPart = Omit<Cell, 'id'>

/** Notebook chỉ chạy Python, nên câu SQL trong bài được gọi qua hàm này. `tiep` có nghĩa giống từ `tiep` ở khối SQL trên web. */
const SQL_HELPER = `# Chạy ô này trước. Nó mở dữ liệu và tạo hàm sql() để các ô bên dưới dùng.
# Muốn xem có những bảng nào: sql("SELECT name, sql FROM sqlite_master")
import sqlite3

import pandas as pd


def sql(cau_lenh, tiep=False):
    """Chạy một hoặc nhiều câu lệnh. tiep=True: giữ những gì ô trước đã sửa."""
    global ket_noi
    if not tiep:
        # Một bản sao trong bộ nhớ, để sửa xóa thoải mái mà file gốc còn nguyên.
        ket_noi = sqlite3.connect(":memory:", isolation_level=None)
        sqlite3.connect("data/quan-ca-phe.db").backup(ket_noi)
        ket_noi.execute("PRAGMA foreign_keys = ON")
    dang_doc = ""
    for doan in (cau_lenh + "\\n;").split(";")[:-1]:
        dang_doc += doan + ";"
        if not sqlite3.complete_statement(dang_doc):
            continue        # dấu chấm phẩy này nằm trong chuỗi hoặc ghi chú
        ket_qua = ket_noi.execute(dang_doc)
        dang_doc = ""
        if ket_qua.description:
            cot = [ten for ten, *_ in ket_qua.description]
            display(pd.DataFrame(ket_qua.fetchall(), columns=cot, dtype=object))
        elif ket_qua.rowcount >= 0:
            print(ket_qua.rowcount, "hàng đã thay đổi")`

/** Câu lệnh có dấu \ thì phải là chuỗi r""", nếu không Python hiểu dấu đó theo nghĩa khác. */
const sqlCall = (code: string, continued: boolean) => `sql(${code.includes('\\') ? 'r' : ''}"""\n${code}\n"""${continued ? ', tiep=True' : ''})`

const markdownPart = (source: string): NotebookPart => ({ type: 'markdown', source, outputs: [] })

/** Link và ảnh trong bài dùng đường dẫn của trang web; ra ngoài trang thì phải đổi thành địa chỉ đầy đủ. */
const absolute = (markdown: string): string =>
  markdown
    .replace(/\]\(#([\w-]+)\)/g, ']')
    .replace(/\]\(\/images\//g, `](${SITE_URL}images/`)
    .replace(/\]\(\/((?:lesson|playground|practice|problems|formulas|videos|notebook|glossary|resources)[^)]*)?\)/g, (_, path = '') => `](${SITE_URL}#/${path})`)

/**
 * Đổi một bài học thành danh sách ô notebook: chữ thành ô Markdown, code Python và SQL thành ô code kèm kết quả.
 * Quiz, video và mô phỏng chỉ dùng được trên trang web nên được bỏ qua.
 */
export function lessonToCells(title: string, slug: string, markdown: string): NotebookPart[] {
  const cells = [
    markdownPart(
      `# ${title}\n\nNotebook này lấy từ bài học [${title}](${SITE_URL}#/lesson/${slug}) trên web. Chỗ nào trong bài bảo bấm **Chạy** thì ở đây bạn bấm vào ô code rồi nhấn Shift + Enter, chỗ nào bảo bấm **Sửa** thì sửa thẳng trong ô. Cứ sửa thoải mái, bài gốc không bị ảnh hưởng.`,
    ),
  ]
  const segments = splitBlocks(markdown)
  if (segments.some((segment) => segment.type === 'block' && segment.name === 'sql')) {
    cells.push({ type: 'code', source: SQL_HELPER, outputs: [] })
  }
  segments.forEach((segment, index) => {
    if (segment.type === 'text') return void cells.push(markdownPart(absolute(segment.text)))
    const { name, meta, content } = segment
    const heading = attribute(meta, 'title')
    if (name === 'solution') {
      cells.push(markdownPart(`*${heading ?? 'Lời giải'}: xem trong [bài học trên web](${SITE_URL}#/lesson/${slug}?muc=kiem-tra-hieu-bai).*`))
    }
    if (['solution', 'quiz', 'video', 'visualizer', 'schema', 'output'].includes(name)) return
    const next = segments[index + 1]
    const output = next?.type === 'block' && next.name === 'output' ? next.content : undefined
    // Đoạn trích từ file của dự án, hoặc code minh họa không có kết quả, tách riêng ra thì không chạy được.
    // Khối cố ý viết sai cũng vậy, vì nó làm dừng việc chạy cả notebook.
    const isSql = name === 'sql'
    const runs = (isSql || name === 'python') && attribute(meta, 'file') === undefined && (output !== undefined || !hasFlag(meta, 'no-run')) && !hasFlag(meta, 'loi')
    if (!runs) return void cells.push(markdownPart(`${heading ? `${heading}\n\n` : ''}\`\`\`${name}\n${content}\n\`\`\``))
    cells.push({
      type: 'code',
      source: `${heading ? `# ${heading}\n` : ''}${isSql ? sqlCall(content, hasFlag(meta, 'tiep')) : content}`,
      outputs: output === undefined ? [] : [{ type: 'text', text: `${output}\n` }],
    })
  })
  return cells
}
