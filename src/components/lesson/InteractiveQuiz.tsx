import { Check, RotateCcw, X } from 'lucide-react'
import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { shuffledOrder, type QuizQuestion } from '../../lib/content/quiz'
import { setMissed, setQuiz, useProgress } from '../../lib/progress'
import { InlineMarkdown } from './InlineMarkdown'

interface InteractiveQuizProps {
  /** Khóa lưu điểm, duy nhất trong toàn khóa: "<slug>/<quizId>". */
  storageKey: string
  questions: QuizQuestion[]
}

export function InteractiveQuiz({ storageKey, questions }: InteractiveQuizProps) {
  const record = useProgress(({ quizzes }) => quizzes[storageKey])
  const [round, setRound] = useState(0)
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

  const choose = (question: QuizQuestion, choice: number) => {
    const next = { ...answers, [question.id]: choice }
    const finished = Object.keys(next).length === total
    setQuiz(storageKey, { answers: next, total, best: finished ? Math.max(best ?? 0, scoreOf(next)) : best })
    setMissed(`${storageKey}/${question.id}`, !question.options[choice]?.correct)
  }

  const restart = () => {
    setQuiz(storageKey, { answers: {}, total, best })
    setRound(round + 1)
  }

  return (
    <section aria-label="Câu hỏi kiểm tra" className="widget font-sans text-base">
      <ol className="space-y-10">
        {questions.map((question, index) => (
          <li key={question.id}>
            <QuestionCard
              // Làm lại thì tạo thẻ mới, để các lựa chọn được xáo lại.
              key={round}
              label={`Câu ${index + 1}.`}
              question={question}
              chosen={answers[question.id]}
              onChoose={(choice) => choose(question, choice)}
            />
          </li>
        ))}
      </ol>
      <div className="mt-6 flex min-h-10 flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-sm">
        <p aria-live="polite">
          {answered < total ? `Đã trả lời ${answered}/${total} câu.` : `Bạn đúng ${scoreOf(answers)}/${total} câu.`}
          {best !== null && <span className="text-muted"> Điểm cao nhất: {best}/{total}.</span>}
          {answered === total && scoreOf(answers) < total && (
            <>
              {' '}
              Câu sai được giữ ở trang{' '}
              <Link to="/practice?loai=on-lai" className="link">
                Luyện tập
              </Link>{' '}
              để bạn làm lại sau vài ngày.
            </>
          )}
        </p>
        {answered > 0 && (
          <button type="button" className="btn" onClick={restart}>
            <RotateCcw size={15} aria-hidden /> Làm lại
          </button>
        )}
      </div>
    </section>
  )
}

interface QuestionCardProps {
  label?: string
  question: QuizQuestion
  /** Vị trí trong file của lựa chọn đã bấm; bỏ trống khi chưa trả lời. */
  chosen: number | undefined
  onChoose: (choice: number) => void
}

/**
 * Một câu trắc nghiệm. Bấm một lựa chọn thì hiện đáp án và giải thích của mọi lựa chọn.
 * Thứ tự hiện được xáo mỗi lần mở để người học nhớ nội dung thay vì nhớ vị trí; điểm vẫn lưu theo vị trí trong file.
 */
export function QuestionCard({ label, question, chosen, onChoose }: QuestionCardProps) {
  const id = useId()
  const [order] = useState(() => shuffledOrder(question.options.length))
  const revealed = chosen !== undefined
  return (
    <>
      <p id={id} className="font-medium">
        {label} <InlineMarkdown>{question.prompt}</InlineMarkdown>
      </p>
      <div role="group" aria-labelledby={id} className="mt-3 space-y-2">
        {order.map((choice, position) => {
          const option = question.options[choice]
          if (!option) return null
          const picked = chosen === choice
          const tone = !revealed ? 'border-control' : option.correct ? 'border-good' : picked ? 'border-bad' : 'border-line'
          return (
            <div key={choice} className={`rounded-md border ${tone}`}>
              <button
                type="button"
                data-choice={choice}
                aria-pressed={picked}
                // Không dùng disabled: nút vừa bấm sẽ mất focus của người dùng bàn phím.
                aria-disabled={revealed}
                onClick={() => !revealed && onChoose(choice)}
                className={`flex min-h-12 w-full items-start gap-3 rounded-md px-4 py-3 text-left transition-colors duration-150 ${revealed ? 'cursor-default!' : 'hover:bg-raised'}`}
              >
                <span className="flex h-6 w-5 shrink-0 items-center justify-center text-muted">
                  {!revealed ? (
                    String.fromCharCode(65 + position)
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
    </>
  )
}
