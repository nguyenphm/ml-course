import { Check, ExternalLink, Play, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Dialog } from '../components/Dialog'
import { VideoPlayer, VideoThumbnail, WatchedButton, videoFacts, youtubeUrl } from '../components/lesson/VideoEmbed'
import { Choices } from '../components/visualizers/kit/controls'
import playlists from '../data/playlists.json'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { lessonVideos, videoCount } from '../lib/catalog'
import { minutesOf, type VideoData } from '../lib/content/video'
import { modules, moduleColor, splitTitle } from '../lib/curriculum'
import { useProgress } from '../lib/progress'

interface Playlist {
  title: string
  source: string
  url: string
  lang: string
  description: string
  videos?: number
}

export function VideosPage() {
  useDocumentTitle('Thư viện video')
  const [language, setLanguage] = useState<'all' | 'vi' | 'en'>('all')
  const [playing, setPlaying] = useState<VideoData & { youtubeId: string }>()
  const watched = useProgress().watched
  const all = lessonVideos.flatMap(({ videos }) => videos)
  const hours = Math.round(all.reduce((sum, video) => sum + (minutesOf(video) ?? 0), 0) / 60)

  return (
    <div className="mx-auto max-w-[68rem] px-4 pt-8 pb-24 sm:px-8 sm:pt-12">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Thư viện video</h1>
      <p className="mt-4 max-w-[43rem] font-serif text-xl leading-relaxed text-muted">
        {videoCount} video đã chọn cho từng bài học, khoảng {hours} giờ, cộng thêm {playlists.length} khóa học đầy đủ. Video tiếng Anh có phụ đề; bật tự động dịch
        trong nút bánh răng của trình phát.
      </p>
      <div className="mt-7">
        <Choices
          label="Ngôn ngữ"
          options={[
            { id: 'all', label: 'Tất cả' },
            { id: 'vi', label: 'Tiếng Việt' },
            { id: 'en', label: 'Tiếng Anh' },
          ]}
          value={language}
          onChange={setLanguage}
        />
      </div>

      <div className="mt-10 space-y-14">
        {modules.map((module) => {
          const groups = lessonVideos
            .filter(({ entry }) => entry.module.id === module.id)
            .map(({ entry, videos }) => ({ entry, videos: videos.filter((video) => language === 'all' || video.lang === language) }))
            .filter(({ videos }) => videos.length > 0)
          if (groups.length === 0) return null
          return (
            <section key={module.id} aria-labelledby={`videos-${module.id}`}>
              <h2 id={`videos-${module.id}`} className="border-b-2 pb-2 text-xl font-semibold" style={{ borderColor: moduleColor(module.id) }}>
                {module.id}. {module.title}
              </h2>
              <div className="mt-5 space-y-9">
                {groups.map(({ entry: { lesson }, videos }) => (
                  <div key={lesson.slug}>
                    <h3 className="mb-3 text-[0.9375rem]">
                      <Link to={`/lesson/${lesson.slug}`} className="link">
                        {lesson.id} {splitTitle(lesson.title).main}
                      </Link>
                    </h3>
                    <ul className="grid gap-x-5 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
                      {videos.map((video) => (
                        <VideoCard
                          key={video.youtubeId ?? video.title}
                          video={video}
                          watched={video.youtubeId !== undefined && watched[video.youtubeId] !== undefined}
                          onPlay={setPlaying}
                        />
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )
        })}
        <Playlists items={(playlists as Playlist[]).filter((item) => language === 'all' || item.lang === language)} />
      </div>

      <Dialog
        open={playing !== undefined}
        onClose={() => setPlaying(undefined)}
        label={playing?.title ?? 'Video'}
        className="m-auto w-[min(64rem,calc(100vw-1rem))] rounded-lg border border-line bg-bg shadow-2xl"
      >
        {playing && (
          <>
            <div className="aspect-video bg-raised">
              <VideoPlayer youtubeId={playing.youtubeId} title={playing.title} />
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
              <div className="min-w-0 flex-1 basis-64">
                <p className="font-medium">{playing.title}</p>
                <p className="text-sm text-muted">{videoFacts(playing)}</p>
              </div>
              <WatchedButton youtubeId={playing.youtubeId} />
              <button type="button" className="btn" onClick={() => setPlaying(undefined)}>
                <X size={16} aria-hidden /> Đóng
              </button>
            </div>
          </>
        )}
      </Dialog>
    </div>
  )
}

interface VideoCardProps {
  video: VideoData
  watched: boolean
  onPlay: (video: VideoData & { youtubeId: string }) => void
}

function VideoCard({ video, watched, onPlay }: VideoCardProps) {
  const { title, youtubeId, note, length } = video
  const cover = (
    <span className="relative flex aspect-video items-center justify-center overflow-hidden rounded-md bg-raised">
      {youtubeId && <VideoThumbnail youtubeId={youtubeId} />}
      <span className="relative flex size-11 items-center justify-center rounded-full bg-accent text-on-accent shadow-lg">
        {youtubeId ? <Play size={18} className="ml-0.5 fill-current" aria-hidden /> : <ExternalLink size={18} aria-hidden />}
      </span>
      {length && <span className="absolute right-1.5 bottom-1.5 rounded bg-black/80 px-1.5 text-xs text-white tabular-nums">{length}</span>}
      {watched && (
        <span className="absolute top-1.5 left-1.5 flex items-center gap-1 rounded bg-black/80 px-1.5 text-xs text-white">
          <Check size={12} aria-hidden /> Đã xem
        </span>
      )}
    </span>
  )
  const text = <span className="mt-2 block font-medium">{title}</span>
  return (
    <li className="text-sm">
      {youtubeId ? (
        <button type="button" className="block w-full text-left hover:text-accent" onClick={() => onPlay({ ...video, youtubeId })}>
          {cover}
          {text}
        </button>
      ) : (
        <a href={youtubeUrl(video)} target="_blank" rel="noreferrer" className="block hover:text-accent">
          {cover}
          {text}
        </a>
      )}
      <p className="text-muted">{videoFacts({ ...video, length: undefined })}</p>
      {note && <p className="mt-1">{note}</p>}
    </li>
  )
}

function Playlists({ items }: { items: Playlist[] }) {
  if (items.length === 0) return null
  return (
    <section aria-labelledby="playlists">
      <h2 id="playlists" className="border-b-2 border-line pb-2 text-xl font-semibold">
        Khóa học video đầy đủ
      </h2>
      <p className="mt-2 text-[0.9375rem] text-muted">Muốn học theo một khóa liền mạch thì chọn một trong số này, đừng học song song nhiều khóa.</p>
      <ul className="mt-4 grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <li key={item.url} className="rounded-md border border-line px-4 py-3.5">
            <a href={item.url} target="_blank" rel="noreferrer" className="link inline-flex items-center gap-1.5 font-medium">
              {item.title} <ExternalLink size={14} aria-hidden />
            </a>
            <p className="text-sm text-muted">
              {item.source}, {item.lang === 'vi' ? 'tiếng Việt' : 'tiếng Anh'}
              {item.videos && `, ${item.videos} video`}
            </p>
            <p className="mt-1.5 text-[0.9375rem]">{item.description}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
