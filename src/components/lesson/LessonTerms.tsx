import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { terms } from '../../lib/glossary'

/** Từ mới của bài. Phần nghĩa gập sẵn để người học thử tự nhớ lại trước khi mở ra so. */
export function LessonTerms({ slug }: { slug: string }) {
  return (
    <section aria-labelledby="tu-moi" className="mt-14">
      <h2 id="tu-moi" className="text-2xl font-semibold tracking-tight">
        Từ mới trong bài
      </h2>
      <p className="mt-2 text-[0.9375rem] text-muted">
        Thử tự giải thích từng từ bằng lời của bạn rồi mở ra so. Quên từ ở bài khác thì tra trong{' '}
        <Link to="/glossary" className="link">
          trang thuật ngữ
        </Link>
        .
      </p>
      <ul className="mt-4 border-b border-line">
        {terms
          .filter(({ lesson }) => lesson === slug)
          .map(({ term, vi, meaning }) => (
            <li key={term} className="border-t border-line">
              <details>
                <summary className="flex min-h-11 items-center gap-2 py-2">
                  <ChevronRight size={17} className="chevron shrink-0 text-muted" aria-hidden />
                  <span>
                    <span lang="en" className="font-medium">
                      {term}
                    </span>
                    {vi && <span className="text-muted">, {vi}</span>}
                  </span>
                </summary>
                <p className="pb-4 pl-[1.5625rem] font-serif text-[1.0625rem] leading-relaxed">{meaning}</p>
              </details>
            </li>
          ))}
      </ul>
    </section>
  )
}
