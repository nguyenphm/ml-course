import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'

interface CollapsibleSolutionProps {
  title?: string
  children: ReactNode
}

export function CollapsibleSolution({ title = 'Xem lời giải', children }: CollapsibleSolutionProps) {
  return (
    <details className="rounded-md border border-line">
      <summary className="flex min-h-12 items-center gap-2 px-4 font-sans text-base font-medium">
        <ChevronRight size={18} className="chevron text-muted" aria-hidden /> {title}
      </summary>
      <div className="px-4 pt-1 pb-5">{children}</div>
    </details>
  )
}
