import katex from 'katex'
import { useMemo } from 'react'

/** Công thức nằm trong dòng chữ. Viết sai LaTeX thì KaTeX hiện mã nguồn màu đỏ, phần còn lại của trang vẫn đọc được. */
export function InlineMath({ expression }: { expression: string }) {
  const html = useMemo(() => katex.renderToString(expression, { throwOnError: false }), [expression])
  return <span dangerouslySetInnerHTML={{ __html: html }} />
}
