import { Link } from 'react-router-dom'
import type { TocItem } from '../../hooks/useSections'

/** Link dùng ?muc=<id> vì HashRouter đã chiếm phần sau dấu #; useSections lo việc cuộn. */
export function TableOfContents({ items, activeId }: { items: TocItem[]; activeId?: string }) {
  return (
    <ul className="text-sm">
      {items.map((item) => (
        <li key={item.id}>
          <Link
            to={{ search: `?muc=${item.id}` }}
            aria-current={item.id === activeId ? 'location' : undefined}
            className={`block border-l-2 py-1.5 leading-snug ${item.level === 3 ? 'pl-7' : 'pl-4'} ${
              item.id === activeId ? 'border-accent text-text' : 'border-line text-muted hover:text-text'
            }`}
          >
            {item.text}
          </Link>
        </li>
      ))}
    </ul>
  )
}
