import { Check, ChevronRight, Lightbulb, X } from 'lucide-react'
import { helpFor } from '../../lib/python/errorHelp'
import type { CaseResult, JudgeResult, PythonError } from '../../lib/python'
import { ScrollArea } from '../ScrollArea'

export function JudgePanel({ result }: { result: JudgeResult }) {
  const passed = result.cases.filter((item) => item.ok).length
  const total = result.cases.length
  const solved = !result.error && total > 0 && passed === total
  const firstFailure = result.cases.findIndex((item) => !item.ok)
  return (
    <div className="space-y-3 border-t border-line p-4 text-sm">
      <p aria-live="polite" className={`text-base font-medium ${solved ? 'text-good' : 'text-bad'}`}>
        {solved ? `Đạt cả ${total} test. Bài này xong rồi!` : result.error ? 'Chưa chấm được' : `Đạt ${passed}/${total} test`}
      </p>
      {result.error && <ErrorLine error={result.error} />}
      {result.stdout !== '' && (
        <div>
          <p className="mb-1 text-muted">Bài làm in ra</p>
          <Value>{result.stdout}</Value>
        </div>
      )}
      <ul className="space-y-2">
        {result.cases.map((item, index) => (
          // Mở sẵn test sai đầu tiên, vì đó là thứ cần đọc ngay.
          <CaseRow key={`${index}-${item.ok}`} number={index + 1} item={item} open={index === firstFailure} />
        ))}
      </ul>
    </div>
  )
}

function CaseRow({ number, item, open }: { number: number; item: CaseResult; open: boolean }) {
  return (
    <li>
      <details open={open} className={`rounded-md border ${item.ok ? 'border-line' : 'border-bad'}`}>
        <summary className="flex min-h-10 items-center gap-2 px-3">
          {item.ok ? <Check size={16} className="shrink-0 text-good" aria-label="Đạt" /> : <X size={16} className="shrink-0 text-bad" aria-label="Chưa đạt" />}
          <span className="shrink-0">Test {number}</span>
          <code className="min-w-0 flex-1 truncate font-mono text-[0.8125rem] text-muted">{item.hidden && item.ok ? 'test ẩn' : item.call}</code>
          <ChevronRight size={15} className="chevron shrink-0 text-muted" aria-hidden />
        </summary>
        <dl className="space-y-2.5 border-t border-line px-3 py-3">
          <Field name="Gọi">{item.call}</Field>
          {item.expected !== null && <Field name="Cần có">{item.expected}</Field>}
          {item.actual !== null && <Field name="Bài làm cho ra">{item.actual}</Field>}
          {item.stdout !== '' && <Field name="In ra trong lúc chạy">{item.stdout}</Field>}
          {item.error && <ErrorLine error={item.error} />}
          {item.note && <p>{item.note}</p>}
        </dl>
      </details>
    </li>
  )
}

const Field = ({ name, children }: { name: string; children: string }) => (
  <div>
    <dt className="mb-1 text-muted">{name}</dt>
    <dd>
      <Value>{children}</Value>
    </dd>
  </div>
)

const Value = ({ children }: { children: string }) => (
  <ScrollArea label="Giá trị" className="code max-h-60 overflow-auto rounded bg-raised px-3 py-2 text-[0.8125rem]">
    <pre>{children}</pre>
  </ScrollArea>
)

function ErrorLine({ error }: { error: PythonError }) {
  const help = helpFor(error.text)
  return (
    <div className="space-y-2">
      <Value>{error.line === null ? error.text : `Dòng ${error.line}: ${error.text}`}</Value>
      {help && (
        <p className="flex gap-2">
          <Lightbulb size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden /> {help}
        </p>
      )}
    </div>
  )
}
