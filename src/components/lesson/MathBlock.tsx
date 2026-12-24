import katex from 'katex'
import { useMemo } from 'react'
import { ScrollArea } from '../ScrollArea'

interface MathBlockProps {
  /** Nguồn LaTeX, không kèm dấu $$. */
  expression: string
  /** Mô tả bằng lời, đặt ngay dưới công thức. */
  caption?: string
}

export function MathBlock({ expression, caption }: MathBlockProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(expression, { displayMode: true, throwOnError: true })
    } catch {
      return null
    }
  }, [expression])

  return (
    <figure>
      {html === null ? (
        <div className="rounded-md border border-bad p-4 font-sans text-sm">
          <p>Công thức này có lỗi cú pháp LaTeX nên đang hiện mã nguồn:</p>
          <pre className="code mt-2 overflow-x-auto">{expression}</pre>
        </div>
      ) : (
        <ScrollArea label="Công thức" className="math-scroll" dangerouslySetInnerHTML={{ __html: html }} />
      )}
      {caption && <figcaption className="mt-2 text-center font-sans text-sm text-muted">{caption}</figcaption>}
    </figure>
  )
}
