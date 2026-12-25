import { Check, ExternalLink, Eye, Play } from 'lucide-react'
import { useState, useSyncExternalStore } from 'react'
import type { VideoData } from '../../lib/content/video'
import { setWatched, useProgress } from '../../lib/progress'

const subscribeOnline = (notify: () => void) => {
  window.addEventListener('online', notify)
  window.addEventListener('offline', notify)
  return () => {
    window.removeEventListener('online', notify)
    window.removeEventListener('offline', notify)
  }
}
const useOnline = () => useSyncExternalStore(subscribeOnline, () => navigator.onLine)

export const youtubeUrl = ({ youtubeId, searchQuery }: Pick<VideoData, 'youtubeId' | 'searchQuery'>) =>
  youtubeId
    ? `https://www.youtube.com/watch?v=${youtubeId}`
    : `https://www.youtube.com/results?search_query=${encodeURIComponent(searchQuery)}`

const LANGUAGES = { vi: 'tiếng Việt', en: 'tiếng Anh' }

/** "3Blue1Brown, 9:52, tiếng Anh" */
export const videoFacts = ({ source, length, lang }: Pick<VideoData, 'source' | 'length' | 'lang'>): string =>
  [source, length, lang && LANGUAGES[lang]].filter(Boolean).join(', ')

/** Ảnh bìa của video. Ảnh không tải được thì để trống, nút phát vẫn nằm đúng chỗ. */
export function VideoThumbnail({ youtubeId, className = '' }: { youtubeId: string; className?: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return null
  return (
    <img
      src={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`}
      alt=""
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      className={`absolute inset-0 size-full object-cover ${className}`}
      onError={() => setFailed(true)}
    />
  )
}

type PlayerProps = { title: string } & ({ youtubeId: string } | { playlistId: string })

export function VideoPlayer({ title, ...target }: PlayerProps) {
  const path = 'playlistId' in target ? `videoseries?list=${target.playlistId}&` : `${target.youtubeId}?`
  return (
    <iframe
      className="size-full"
      src={`https://www.youtube-nocookie.com/embed/${path}autoplay=1&hl=vi&cc_load_policy=1&cc_lang_pref=vi`}
      title={title}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
    />
  )
}

export function WatchedButton({ youtubeId, className = '' }: { youtubeId: string; className?: string }) {
  const watched = useProgress(({ watched }) => watched[youtubeId]) !== undefined
  return (
    <button type="button" className={`btn ${className}`} aria-pressed={watched} onClick={() => setWatched(youtubeId, !watched)}>
      {watched ? <Check size={15} className="text-good" aria-hidden /> : <Eye size={15} aria-hidden />}
      {watched ? 'Đã xem' : 'Đánh dấu đã xem'}
    </button>
  )
}

export function VideoEmbed(video: VideoData) {
  const { title, youtubeId, note } = video
  const online = useOnline()
  const [playing, setPlaying] = useState(false)

  return (
    <figure className="widget overflow-hidden rounded-md border border-line bg-surface font-sans">
      {youtubeId !== undefined && online && (
        <div className="relative aspect-video bg-raised">
          {playing ? (
            <VideoPlayer youtubeId={youtubeId} title={title} />
          ) : (
            // Trình phát của YouTube nặng, nên chỉ tải khi người học bấm xem.
            <button
              type="button"
              className="group absolute inset-0 flex size-full items-center justify-center"
              onClick={() => setPlaying(true)}
              aria-label={`Phát video: ${title}`}
            >
              <VideoThumbnail youtubeId={youtubeId} />
              <span className="relative flex size-16 items-center justify-center rounded-full bg-accent text-on-accent shadow-lg transition-transform duration-150 ease-out group-active:scale-95 pointer-fine:group-hover:scale-105">
                <Play size={26} className="ml-1 fill-current" aria-hidden />
              </span>
            </button>
          )}
        </div>
      )}
      <figcaption className="space-y-3 px-4 py-3.5 text-sm">
        <div>
          <p className="text-base font-medium">{title}</p>
          <p className="text-muted">{videoFacts(video)}</p>
          {note && <p className="mt-1.5">{note}</p>}
          {youtubeId !== undefined && !online && <p className="mt-1.5 text-muted">Bạn đang offline nên chưa phát được video.</p>}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {youtubeId !== undefined && <WatchedButton youtubeId={youtubeId} />}
          <a className="link inline-flex min-h-10 items-center gap-1.5" href={youtubeUrl(video)} target="_blank" rel="noreferrer">
            {youtubeId ? 'Mở trên YouTube' : 'Tìm trên YouTube'} <ExternalLink size={14} aria-hidden />
          </a>
        </div>
      </figcaption>
    </figure>
  )
}
