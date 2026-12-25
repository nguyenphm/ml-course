import Markdown from 'react-markdown'
import rehypeKatex from 'rehype-katex'
import remarkMath from 'remark-math'
import { remarkMathTail } from './mathTail'

/** Markdown một dòng (chữ đậm, code, công thức $...$) cho câu hỏi và chú thích. */
export function InlineMarkdown({ children }: { children: string }) {
  return (
    <Markdown
      remarkPlugins={[remarkMath, remarkMathTail]}
      rehypePlugins={[rehypeKatex]}
      components={{
        p: ({ children }) => <>{children}</>,
        code: ({ children }) => <code className="rounded bg-raised px-1 font-mono text-[0.875em]">{children}</code>,
      }}
    >
      {children}
    </Markdown>
  )
}
