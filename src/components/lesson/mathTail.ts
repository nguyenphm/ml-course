import type { Root } from 'mdast'
import { visit } from 'unist-util-visit'

/**
 * Đưa dấu câu đứng ngay sau công thức vào trong công thức. Trình duyệt cho phép xuống dòng giữa hai thứ đó, nên nếu để
 * nguyên thì thỉnh thoảng có dòng bắt đầu bằng dấu phẩy.
 */
export function remarkMathTail() {
  return (tree: Root) =>
    visit(tree, 'inlineMath', (node, index, parent) => {
      const next = parent?.children[index! + 1]
      const tail = next?.type === 'text' ? /^[),.:;?!]+/.exec(next.value)?.[0] : undefined
      if (next?.type !== 'text' || tail === undefined) return
      // \mathclose để KaTeX không chèn khoảng trống trước dấu câu, ví dụ sau \log.
      node.value += `\\mathclose{\\text{${tail}}}`
      node.data = { ...node.data, hChildren: [{ type: 'text', value: node.value }] }
      next.value = next.value.slice(tail.length)
    })
}
