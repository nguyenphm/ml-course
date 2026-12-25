import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLesson } from '../../hooks/useContent'
import { questionsOf } from '../../lib/content/quiz'
import { lessonEntries, moduleColor, splitTitle, type LessonEntry } from '../../lib/curriculum'
import { setMissed, useProgress } from '../../lib/progress'
import { ContentBoundary } from '../ContentBoundary'
import { QuestionCard } from '../lesson/InteractiveQuiz'

/** Các câu quiz từng trả lời sai, xếp theo bài học. Trả lời đúng thì câu đó ra khỏi danh sách. */
export function ReviewList() {
  const { missed } = useProgress()
  // Giữ danh sách lúc mở trang, để câu vừa trả lời đúng còn ở lại cho người học đọc giải thích.
  const [keys] = useState(() => Object.keys(missed))
  const groups = lessonEntries
    .map((entry) => ({ entry, keys: keys.filter((key) => key.startsWith(`${entry.lesson.slug}/`)) }))
    .filter((group) => group.keys.length > 0)

  if (groups.length === 0) {
    return (
      <p className="mt-10 max-w-[43rem] text-muted">
        Chưa có câu nào cần ôn. Mỗi bài học có một phần kiểm tra ở cuối; câu nào bạn trả lời sai sẽ được giữ lại ở đây.
      </p>
    )
  }
  return (
    <div className="mt-8 max-w-[43rem]">
      <p className="text-[0.9375rem] text-muted">
        Đây là những câu trắc nghiệm bạn từng trả lời sai. Để vài ngày rồi làm lại thì nhớ lâu hơn là làm lại ngay. Trả lời đúng thì câu đó
        ra khỏi danh sách.
      </p>
      <div className="mt-8 space-y-12">
        {groups.map((group) => (
          <LessonReview key={group.entry.lesson.slug} {...group} />
        ))}
      </div>
    </div>
  )
}

function LessonReview({ entry: { lesson, module }, keys }: { entry: LessonEntry; keys: string[] }) {
  return (
    <section aria-labelledby={`review-${lesson.slug}`}>
      <h2 id={`review-${lesson.slug}`} className="border-b-2 pb-2 text-xl font-semibold" style={{ borderColor: moduleColor(module.id) }}>
        <Link to={`/lesson/${lesson.slug}`} className="hover:underline">
          Bài {lesson.id} {splitTitle(lesson.title).main}
        </Link>
      </h2>
      <ContentBoundary folder="lessons" id={lesson.slug}>
        <Questions slug={lesson.slug} keys={keys} />
      </ContentBoundary>
    </section>
  )
}

function Questions({ slug, keys }: { slug: string; keys: string[] }) {
  const markdown = useLesson(slug)
  const questions = useMemo(() => questionsOf(markdown), [markdown])
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const shown = keys.map((key) => ({ key, question: questions.get(key.slice(slug.length + 1)) }))

  // Câu hỏi đã bị bỏ khỏi bài học thì không còn gì để ôn.
  useEffect(() => {
    for (const { key, question } of shown) if (!question) setMissed(key, false)
  }, [shown])

  return (
    <ul className="mt-5 space-y-10">
      {shown.map(
        ({ key, question }) =>
          question && (
            <li key={key}>
              <QuestionCard
                question={question}
                chosen={answers[key]}
                onChoose={(choice) => {
                  setAnswers({ ...answers, [key]: choice })
                  setMissed(key, !question.options[choice]?.correct)
                }}
              />
            </li>
          ),
      )}
    </ul>
  )
}
