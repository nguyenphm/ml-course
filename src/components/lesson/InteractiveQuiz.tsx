import { Check, RotateCcw, X } from 'lucide-react'
import { useId } from 'react'
import { setQuiz, useProgress } from '../../lib/progress'
import { InlineMarkdown } from './InlineMarkdown'

export interface QuizOption {
  text: string
  /** Vì sao lựa chọn này đúng hoặc sai. */
  explanation: string
  correct?: boolean
}

export interface QuizQuestion {
  id: string
  prompt: string
  options: QuizOption[]
}

interface InteractiveQuizProps {
  /** Khóa lưu điểm, duy nhất trong toàn khóa: "<slug>/<quizId>". */
  storageKey: string
  questions: QuizQuestion[]
}

export function InteractiveQuiz({ storageKey, questions }: InteractiveQuizProps) {
  const name = useId()
  const record = useProgress().quizzes[storageKey]
  // Bỏ qua đáp án đã lưu của câu hỏi hoặc lựa chọn không còn tồn tại sau khi nội dung được sửa.
  const answers = Object.fromEntries(
    questions.flatMap((question) => {
      const choice = record?.answers[question.id]
      return choice !== undefined && question.options[choice] ? [[question.id, choice]] : []
    }),
  )

  const scoreOf = (chosen: Record<string, number>) =>
    questions.filter((question) => {
      const choice = chosen[question.id]
      return choice !== undefined && question.options[choice]?.correct
    }).length

  const total = questions.length
  const answered = Object.keys(answers).length
  // Điểm cũ chỉ so sánh được khi số câu hỏi không đổi.
  const best = record && record.total === total ? record.best : null

  const choose = (questionId: string, choice: number) => {
    const next = { ...answers, [questionId]: choice }
    const finished = Object.keys(next).length === total
    setQuiz(storageKey, { answers: next, total, best: finished ? Math.max(best ?? 0, scoreOf(next)) : best })
  }

  return (
    <section aria-label="Câu hỏi kiểm tra" className="widget font-sans text-base">
      <ol className="space-y-10">
        {questions.map((question, number) => {
          const chosen = answers[question.id]
          const revealed = chosen !== undefined
          return (
            <li key={question.id}>
              <p id={`${name}-${question.id}`} className="font-medium">
                Câu {number + 1}. <InlineMarkdown>{question.prompt}</InlineMarkdown>
              </p>
              <div role="group" aria-labelledby={`${name}-${question.id}`} className="mt-3 space-y-2">
                {question.options.map((option, choice) => {
                  const picked = chosen === choice
                  const tone = !revealed
                    ? 'border-control'
                    : option.correct
                      ? 'border-good'
                      : picked
                        ? 'border-bad'
                        : 'border-line'
                  return (
                    <div key={choice} className={`rounded-md border ${tone}`}>
                      <button
                        type="button"
                        aria-pressed={picked}
                        // Không dùng disabled: nút vừa bấm sẽ mất focus của người dùng bàn phím.
                        aria-disabled={revealed}
                        onClick={() => !revealed && choose(question.id, choice)}
                        className={`flex min-h-12 w-full items-start gap-3 rounded-md px-4 py-3 text-left transition-colors duration-150 ${revealed ? 'cursor-default!' : 'hover:bg-raised'}`}
                      >
                        <span className="flex h-6 w-5 shrink-0 items-center justify-center text-muted">
                          {!revealed ? (
                            String.fromCharCode(65 + choice)
                          ) : option.correct ? (
                            <Check size={18} className="text-good" aria-label="Đáp án đúng" />
                          ) : (
                            <X size={18} className={picked ? 'text-bad' : ''} aria-label="Đáp án sai" />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <InlineMarkdown>{option.text}</InlineMarkdown>
                          {picked && <span className="text-muted"> (bạn chọn)</span>}
                        </span>
                      </button>
                      {revealed && (
                        <p className="pr-4 pb-3.5 pl-12 text-[0.9375rem] text-muted">
                          <InlineMarkdown>{option.explanation}</InlineMarkdown>
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            </li>
          )
        })}
      </ol>
      <div className="mt-6 flex min-h-10 flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-sm">
        <p aria-live="polite">
          {answered < total ? `Đã trả lời ${answered}/${total} câu.` : `Bạn đúng ${scoreOf(answers)}/${total} câu.`}
          {best !== null && <span className="text-muted"> Điểm cao nhất: {best}/{total}.</span>}
        </p>
        {answered > 0 && (
          <button type="button" className="btn" onClick={() => setQuiz(storageKey, { answers: {}, total, best })}>
            <RotateCcw size={15} aria-hidden /> Làm lại
          </button>
        )}
      </div>
    </section>
  )
}
