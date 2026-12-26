import type { Root } from 'mdast'
import { visit } from 'unist-util-visit'

/**
 * Đổi công thức trong dòng thành phần tử <inline-math>, để component InlineMath vẽ.
 * Dấu câu đứng ngay sau công thức được đưa vào trong công thức: trình duyệt cho phép xuống dòng giữa hai thứ đó, nên nếu
 * để nguyên thì thỉnh thoảng có dòng bắt đầu bằng dấu phẩy.
 */
export function remarkInlineMath() {
  return (tree: Root) =>
    visit(tree, 'inlineMath', (node, index, parent) => {
      const next = parent?.children[index! + 1]
      const tail = next?.type === 'text' ? /^[),.:;?!]+/.exec(next.value)?.[0] : undefined
      if (next?.type === 'text' && tail !== undefined) {
        // \mathclose để KaTeX không chèn khoảng trống trước dấu câu, ví dụ sau \log.
        node.value += `\\mathclose{\\text{${tail}}}`
        next.value = next.value.slice(tail.length)
      }
      node.data = { hName: 'inline-math', hProperties: { expression: node.value }, hChildren: [] }
    })
}
