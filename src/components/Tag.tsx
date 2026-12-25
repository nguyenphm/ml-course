import type { ReactNode } from 'react'
import type { Level } from '../lib/content/exercise'
import type { ProblemLevel } from '../lib/content/problemSet'

const TONE: Record<Level | ProblemLevel, string> = {
  dễ: 'text-good',
  vừa: 'text-warn',
  khó: 'text-bad',
  'cơ bản': 'text-good',
  'vận dụng': 'text-warn',
  'nâng cao': 'text-bad',
}

export const LevelTag = ({ level }: { level: Level | ProblemLevel }) => (
  <span className={`inline-block text-sm font-medium whitespace-nowrap first-letter:uppercase ${TONE[level]}`}>{level}</span>
)

/** Vòng rỗng khi chưa làm, dấu tích khi đã xong. */
export function DoneMark({ done, children }: { done: boolean; children?: ReactNode }) {
  return (
    <span
      className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 text-xs ${done ? 'border-good bg-good text-bg' : 'border-control'}`}
    >
      {done && (
        <svg viewBox="0 0 12 12" width={10} height={10} aria-hidden fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
          <path d="M2.5 6.5 5 9l4.5-6" />
        </svg>
      )}
      <span className="sr-only">{done ? 'Đã xong. ' : 'Chưa làm. '}</span>
      {children}
    </span>
  )
}
