import { ExternalLink } from 'lucide-react'
import resources from '../data/resources.json'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

interface Resource {
  title: string
  url: string
  /** Ai làm ra, và viết bằng tiếng gì. */
  by: string
  lang: string
  /** Dùng để làm gì, nên mở lúc nào. */
  use: string
}

interface ResourceGroup {
  id: string
  title: string
  description: string
  items: Resource[]
}

export function ResourcesPage() {
  useDocumentTitle('Nguồn học thêm')
  const groups = resources as ResourceGroup[]
  return (
    <div className="mx-auto max-w-[62rem] px-4 pt-8 pb-24 sm:px-8 sm:pt-12">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Nguồn học thêm</h1>
      <p className="mt-4 max-w-[43rem] font-serif text-xl leading-relaxed text-muted">
        Trang luyện code, đề bài tập của các trường, sách và khóa học miễn phí đáng dùng nhất, kèm lời khuyên nên mở lúc nào.
      </p>
      <div className="mt-10 space-y-12">
        {groups.map((group) => (
          <section key={group.id} aria-labelledby={`resources-${group.id}`}>
            <h2 id={`resources-${group.id}`} className="border-b-2 border-line pb-2 text-xl font-semibold">
              {group.title}
            </h2>
            <p className="mt-2 text-[0.9375rem] text-muted">{group.description}</p>
            <ul className="mt-2 divide-y divide-line">
              {group.items.map((item) => (
                <li key={item.url} className="grid gap-x-8 gap-y-1 py-3.5 sm:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
                  <div>
                    <a href={item.url} target="_blank" rel="noreferrer" className="link inline-flex items-center gap-1.5 font-medium">
                      {item.title} <ExternalLink size={13} className="shrink-0" aria-hidden />
                    </a>
                    <p className="text-sm text-muted">
                      {item.by}, {item.lang === 'vi' ? 'tiếng Việt' : 'tiếng Anh'}
                    </p>
                  </div>
                  <p className="text-[0.9375rem]">{item.use}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
