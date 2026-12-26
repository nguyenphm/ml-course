import { Check, ChevronRight, X } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import type { Answer, Problem } from '../../lib/content/problemSet'
import { getDraft, saveDraft } from '../../lib/drafts'
import { approximate, gradeCells } from '../../lib/math/answer'
import { setProblemDone, useProgress } from '../../lib/progress'
import { LevelTag, DoneMark } from '../Tag'
import { InlineMarkdown } from '../lesson/InlineMarkdown'
import { CollapsibleSolution } from '../lesson/CollapsibleSolution'
import { LessonMarkdown } from '../lesson/LessonMarkdown'

/** `ok` chỉ có khi đã chấm được. `blank`: người học chưa điền, khác hẳn với điền sai. */
interface Verdict {
  ok?: boolean[]
  blank?: boolean
  error?: string
}
const isRight = ({ ok }: Verdict) => ok?.every(Boolean) === true

/** Câu trả lời đang gõ: mỗi đáp án một mảng ô, trắc nghiệm thì một ô chứa số thứ tự lựa chọn. */
type Typed = string[][]
const sizeOf = (answer: Answer) => (answer.kind === 'choice' ? 1 : answer.cells.flat().length)

function readTyped(key: string, answers: readonly Answer[]): Typed {
  let saved: unknown
  try {
    saved = JSON.parse(getDraft(key) ?? 'null')
  } catch {
    saved = null
  }
  return answers.map((answer, i) => {
    const cells: unknown = Array.isArray(saved) ? saved[i] : undefined
    return Array.from({ length: sizeOf(answer) }, (_, k) => (Array.isArray(cells) && typeof cells[k] === 'string' ? cells[k] : ''))
  })
}

function grade(answer: Answer, typed: readonly string[]): Verdict {
  if (answer.kind === 'choice') {
    return typed[0] === '' ? { blank: true, error: 'Bạn chưa chọn ý nào.' } : { ok: [typed[0] === String(answer.correct)] }
  }
  if (typed.some((cell) => cell.trim() === '')) return { blank: true, error: typed.length === 1 ? 'Ô này chưa điền.' : 'Còn ô chưa điền.' }
  try {
    return { ok: gradeCells(typed, answer.cells.flat(), answer.ordered, answer.tolerance) }
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) }
  }
}

function summarize(verdicts: readonly Verdict[], attempts: number): string {
  if (verdicts.every(isRight)) return 'Chính xác!'
  // Có ý đã chấm là sai thì nói điều đó trước, còn lại mới tới chuyện thiếu hay viết chưa đọc được.
  if (verdicts.some((verdict) => verdict.ok && !isRight(verdict))) {
    return attempts > 1 ? 'Chưa đúng. Thử xem gợi ý hoặc tính lại từng bước.' : 'Chưa đúng, thử lại nhé.'
  }
  if (verdicts.some(({ error, blank }) => error !== undefined && !blank)) return 'Chưa đọc được đáp án. Xem ghi chú dưới ô rồi viết lại.'
  return verdicts.every(({ blank }) => blank) ? 'Bạn chưa trả lời.' : 'Bạn chưa trả lời hết.'
}

export function ProblemCard({ setId, problem, number }: { setId: string; problem: Problem; number: number }) {
  const key = `${setId}/${problem.id}`
  const draftKey = `answer:${key}`
  const done = useProgress(({ problems }) => problems[key]) !== undefined
  const [typed, setTyped] = useState(() => readTyped(draftKey, problem.answers))
  const [verdicts, setVerdicts] = useState<Verdict[]>()
  const [attempts, setAttempts] = useState(0)
  const graded = problem.answers.length > 0

  const change = (answer: number, cell: number, value: string) => {
    const next = typed.map((cells, i) => (i === answer ? cells.map((old, k) => (k === cell ? value : old)) : cells))
    setTyped(next)
    setVerdicts(undefined)
    saveDraft(draftKey, JSON.stringify(next))
  }
  const check = (event: FormEvent) => {
    event.preventDefault()
    const results = problem.answers.map((answer, i) => grade(answer, typed[i]!))
    setVerdicts(results)
    if (results.some(({ ok }) => ok)) setAttempts(attempts + 1)
    if (results.every(isRight)) setProblemDone(key, true)
  }

  return (
    <section aria-labelledby={problem.id} className="border-t border-line pt-7">
      <div className="mb-3 flex items-start gap-3">
        <span className="flex h-7 items-center">
          <DoneMark done={done} />
        </span>
        <h2 id={problem.id} tabIndex={-1} className="flex-1 text-lg leading-7 font-semibold outline-none">
          Bài {number}. {problem.title}
        </h2>
        <span className="flex h-7 items-center">
          <LevelTag level={problem.level} />
        </span>
      </div>
      <LessonMarkdown slug={`problem-${setId}`} markdown={problem.statement} idPrefix={`${problem.id}-`} />

      {graded && (
        <form onSubmit={check} className="widget mt-5 space-y-4 rounded-md border border-line bg-surface p-4">
          {problem.answers.map((answer, i) => (
            <AnswerInput key={i} answer={answer} typed={typed[i]!} verdict={verdicts?.[i]} onChange={(cell, value) => change(i, cell, value)} />
          ))}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <button type="submit" className="btn btn-primary">
              Kiểm tra
            </button>
            <p aria-live="polite" className={`text-sm ${verdicts?.every(isRight) ? 'text-good' : 'text-bad'}`}>
              {verdicts && summarize(verdicts, attempts)}
            </p>
          </div>
        </form>
      )}

      <div className="mt-4 space-y-3">
        {problem.hints.map((hint, index) => (
          <details key={index} className="rounded-md border border-line">
            <summary className="flex min-h-11 items-center gap-2 px-4 text-[0.9375rem]">
              <ChevronRight size={17} className="chevron text-muted" aria-hidden /> Gợi ý {problem.hints.length > 1 ? index + 1 : ''}
            </summary>
            <div className="px-4 pb-4">
              <LessonMarkdown slug={`problem-${setId}`} markdown={hint} idPrefix={`${problem.id}-goi-y-${index}-`} />
            </div>
          </details>
        ))}
        <CollapsibleSolution title="Lời giải từng bước">
          <LessonMarkdown slug={`problem-${setId}`} markdown={problem.solution} idPrefix={`${problem.id}-loi-giai-`} />
        </CollapsibleSolution>
        {(!graded || done) && (
          <button type="button" className="btn" aria-pressed={done} onClick={() => setProblemDone(key, !done)}>
            {done ? 'Bỏ đánh dấu đã làm' : 'Mình đã tự làm và đối chiếu với lời giải'}
          </button>
        )}
      </div>
    </section>
  )
}

interface AnswerInputProps {
  answer: Answer
  typed: readonly string[]
  verdict: Verdict | undefined
  onChange: (cell: number, value: string) => void
}

function AnswerInput({ answer, typed, verdict, onChange }: AnswerInputProps) {
  const id = useId()
  if (answer.kind === 'choice') {
    return (
      <fieldset>
        <legend className="mb-2 text-[0.9375rem]">
          <InlineMarkdown>{answer.label}</InlineMarkdown>
        </legend>
        <div className="flex flex-col gap-1.5">
          {answer.options.map((option, index) => {
            const picked = typed[0] === String(index)
            const tone = verdict?.ok && picked ? (verdict.ok[0] ? 'border-good' : 'border-bad') : 'border-control'
            return (
              <label key={index} className={`flex min-h-10 cursor-pointer items-center gap-3 rounded-md border px-3 py-2 text-[0.9375rem] ${tone}`}>
                <input type="radio" name={id} className="size-4 shrink-0 accent-accent" checked={picked} onChange={() => onChange(0, String(index))} />
                <span>
                  <InlineMarkdown>{option}</InlineMarkdown>
                </span>
              </label>
            )
          })}
        </div>
        {verdict?.error && <p className="mt-2 text-sm text-bad">{verdict.error}</p>}
      </fieldset>
    )
  }

  const columns = answer.cells[0]!.length
  const single = answer.cells.length === 1 && columns === 1
  const graded = verdict?.ok
  return (
    <div role="group" aria-labelledby={`${id}-label`} className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <span id={`${id}-label`} className="text-[0.9375rem]">
        <InlineMarkdown>{answer.label}</InlineMarkdown>
        {answer.ordered ? ' =' : ':'}
      </span>
      <div
        className={`grid gap-1.5 ${single || !answer.ordered ? '' : 'border-x-2 border-control px-2'}`}
        style={{ gridTemplateColumns: `repeat(${columns}, ${single ? 'minmax(0, 14rem)' : 'minmax(0, 6rem)'})` }}
      >
        {typed.map((cell, k) => (
          <span key={k} className="relative">
            <input
              type="text"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              aria-label={single ? 'Đáp án' : answer.ordered ? `Hàng ${Math.floor(k / columns) + 1}, cột ${(k % columns) + 1}` : `Giá trị ${k + 1}`}
              aria-invalid={(graded ? !graded[k] : verdict && !(verdict.blank && cell.trim() !== '')) || undefined}
              value={cell}
              onChange={(event) => onChange(k, event.target.value)}
              className={`field ${graded ? `pr-7 ${graded[k] ? 'border-good' : 'border-bad'}` : ''}`}
            />
            {graded && (
              <span className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
                {graded[k] ? <Check size={15} className="text-good" aria-hidden /> : <X size={15} className="text-bad" aria-hidden />}
              </span>
            )}
          </span>
        ))}
      </div>
      {verdict?.error && <p className="w-full text-sm text-bad">{verdict.error}</p>}
      {verdict && isRight(verdict) && single && <Approximation expected={answer.cells[0]![0]!} />}
    </div>
  )
}

/** Sau khi làm đúng, hiện thêm giá trị thập phân của đáp án viết dạng căn, phân số hay số mũ. */
function Approximation({ expected }: { expected: string }) {
  const value = approximate(expected)
  return value === null ? null : <span className="text-sm text-muted tabular-nums">≈ {value}</span>
}
