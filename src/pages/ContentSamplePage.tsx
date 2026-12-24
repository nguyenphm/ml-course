import { useRef } from 'react'
import { LessonMarkdown } from '../components/lesson/LessonMarkdown'
import sample from '../content/sample.md?raw'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useSections } from '../hooks/useSections'

export function ContentSamplePage() {
  const article = useRef<HTMLElement>(null)
  useSections(article, 'sample')
  useDocumentTitle('Mẫu nội dung')
  return (
    <article ref={article} className="mx-auto max-w-[43rem] px-4 pt-12 pb-20 xl:px-0">
      <h1 className="mb-8 text-3xl font-semibold tracking-tight">Mẫu nội dung bài học</h1>
      <LessonMarkdown slug="dev-sample" markdown={sample} />
    </article>
  )
}
