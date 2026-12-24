import katex from 'katex'
import { useMemo } from 'react'

/** Công thức sinh ra lúc chạy, cuộn ngang trong khung của nó khi quá dài. */
export function Tex({ children }: { children: string }) {
  const html = useMemo(() => katex.renderToString(children, { displayMode: true, throwOnError: false }), [children])
  return <div className="math-scroll" dangerouslySetInnerHTML={{ __html: html }} />
}
