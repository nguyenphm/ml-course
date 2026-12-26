import Markdown, { type Components } from 'react-markdown'
import remarkMath from 'remark-math'
import { InlineMath } from './InlineMath'
import { remarkInlineMath } from './remarkInlineMath'

const components = {
  p: ({ children }) => <>{children}</>,
  code: ({ children }) => <code className="rounded bg-raised px-1 font-mono text-[0.875em]">{children}</code>,
  'inline-math': InlineMath,
} as Components

/** Markdown một dòng (chữ đậm, code, công thức $...$) cho câu hỏi và chú thích. */
export function InlineMarkdown({ children }: { children: string }) {
  return (
    <Markdown remarkPlugins={[remarkMath, remarkInlineMath]} components={components}>
      {children}
    </Markdown>
  )
}
