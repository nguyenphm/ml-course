import { ExternalLink, Play } from 'lucide-react'
import { useState, useSyncExternalStore } from 'react'

interface VideoEmbedProps {
  title: string
  /** Kênh hoặc khóa học, ví dụ "3Blue1Brown". */
  source?: string
  /** Chỉ điền ID đã được oEmbed của YouTube xác nhận (xem CLAUDE.md). */
  youtubeId?: string
  /** Từ khóa cho link tìm kiếm, dùng khi chưa có ID hoặc khi offline. */
  searchQuery: string
}

const subscribeOnline = (notify: () => void) => {
  window.addEventListener('online', notify)
  window.addEventListener('offline', notify)
  return () => {
    window.removeEventListener('online', notify)
    window.removeEventListener('offline', notify)
  }
}

const searchUrl = (query: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`

export function VideoEmbed({ title, source, youtubeId, searchQuery }: VideoEmbedProps) {
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine)
  const [playing, setPlaying] = useState(false)
  const validId = youtubeId !== undefined && /^[\w-]{11}$/.test(youtubeId)

  return (
    <figure className="widget overflow-hidden rounded-md border border-line bg-surface font-sans">
      {validId && online && (
        <div className="aspect-video">
          {playing ? (
            <iframe
              className="size-full"
              src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1`}
              title={title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            // Chỉ tải trình phát của YouTube khi người học bấm xem.
            <button
              type="button"
              className="group flex size-full items-center justify-center bg-raised"
              onClick={() => setPlaying(true)}
              aria-label={`Phát video: ${title}`}
            >
              <span className="flex size-16 items-center justify-center rounded-full bg-accent text-on-accent transition-transform duration-150 ease-out group-active:scale-95">
                <Play size={26} className="ml-1 fill-current" aria-hidden />
              </span>
            </button>
          )}
        </div>
      )}
      <figcaption className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 text-sm">
        <span className="min-w-0">
          <span className="block font-medium">{title}</span>
          {source && <span className="block text-muted">{source}</span>}
          {validId && !online && <span className="block text-muted">Bạn đang offline nên chưa phát được video.</span>}
        </span>
        <a className="link inline-flex min-h-10 items-center gap-1.5" href={searchUrl(searchQuery)} target="_blank" rel="noreferrer">
          Tìm trên YouTube <ExternalLink size={14} aria-hidden />
        </a>
      </figcaption>
    </figure>
  )
}
