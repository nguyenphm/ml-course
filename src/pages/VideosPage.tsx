import { Check, ExternalLink, Play, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Dialog } from '../components/Dialog'
import { VideoPlayer, VideoThumbnail, WatchedButton, videoFacts, youtubeUrl } from '../components/lesson/VideoEmbed'
import { Choices } from '../components/visualizers/kit/controls'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useFilter } from '../hooks/useFilter'
import { lessonVideos, playlists, videoCount, type Playlist } from '../lib/catalog'
import { minutesOf, type VideoData } from '../lib/content/video'
import { modules, moduleColor, splitTitle } from '../lib/curriculum'
import { useProgress } from '../lib/progress'

type Language = 'all' | 'vi' | 'en'
type PlayableVideo = VideoData & { youtubeId: string }
type Playing = { video: PlayableVideo } | { playlist: Playlist }

/** Thứ tự và tên các nhóm khóa học, khớp với "topic" trong playlists.json. */
const TOPICS = [
  { id: 'python', title: 'Python và công cụ' },
  { id: 'sql', title: 'SQL và cơ sở dữ liệu' },
  { id: 'thuat-toan', title: 'Thuật toán' },
  { id: 'toan', title: 'Toán' },
  { id: 'ml', title: 'Machine learning' },
  { id: 'deep-learning', title: 'Deep learning' },
  { id: 'llm', title: 'Transformer và LLM' },
  { id: 'mle', title: 'Đưa mô hình ra dùng thật' },
]

const videos = lessonVideos.flatMap((lesson) => lesson.videos)
const hours = Math.round(videos.reduce((sum, video) => sum + (minutesOf(video) ?? 0), 0) / 60)
const youtubeOnly = videos.filter(({ youtubeId }) => youtubeId === undefined).length
const playlistFacts = (item: Playlist) => videoFacts({ ...item, length: `${item.videos} video${item.hours ? `, khoảng ${item.hours} giờ` : ''}` })
const playlistUrl = ({ id }: Playlist) => `https://www.youtube.com/playlist?list=${id}`

export function VideosPage() {
  useDocumentTitle('Thư viện video')
  const [view, setView] = useFilter('loai', ['bai-hoc', 'khoa-hoc'])
  const [language, setLanguage] = useFilter<Language>('ngon-ngu', ['all', 'vi', 'en'])
  const [playing, setPlaying] = useState<Playing>()

  return (
    <div className="mx-auto max-w-[68rem] px-4 pt-8 pb-24 sm:px-8 sm:pt-12">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Thư viện video</h1>
      <p className="mt-4 max-w-[43rem] font-serif text-xl leading-relaxed text-muted">
        {videoCount} video chọn riêng cho từng bài học, khoảng {hours} giờ, và {playlists.length} khóa học trọn bộ. Bấm là xem ngay trên trang này, trừ {youtubeOnly} bài
        giảng mà chủ kênh chỉ cho xem trên YouTube. Video tiếng Anh thường có phụ đề, bật dịch tự động trong nút bánh răng của trình phát.
      </p>
      <div className="mt-7">
        <Choices
          label="Loại video"
          hideLabel
          options={[
            { id: 'bai-hoc', label: `Theo bài học (${videoCount})` },
            { id: 'khoa-hoc', label: `Khóa học trọn bộ (${playlists.length})` },
          ]}
          value={view}
          onChange={setView}
        />
      </div>
      <div className="mt-5">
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
      {view === 'bai-hoc' ? <LessonVideos language={language} onPlay={setPlaying} /> : <Playlists language={language} onPlay={setPlaying} />}

      <Dialog
        open={playing !== undefined}
        onClose={() => setPlaying(undefined)}
        label={playing ? ('video' in playing ? playing.video : playing.playlist).title : 'Video'}
        className="m-auto w-[min(64rem,calc(100vw-1rem))] rounded-lg border border-line bg-bg shadow-2xl"
      >
        {playing && <Player playing={playing} onClose={() => setPlaying(undefined)} />}
      </Dialog>
    </div>
  )
}

function Player({ playing, onClose }: { playing: Playing; onClose: () => void }) {
  const isVideo = 'video' in playing
  const { title } = isVideo ? playing.video : playing.playlist
  return (
    <>
      <div className="aspect-video bg-raised">
        <VideoPlayer title={title} {...(isVideo ? { youtubeId: playing.video.youtubeId } : { playlistId: playing.playlist.id })} />
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
        <div className="min-w-0 flex-1 basis-64">
          <p className="font-medium">{title}</p>
          <p className="text-sm text-muted">{isVideo ? videoFacts(playing.video) : `${playlistFacts(playing.playlist)}. Chuyển bài bằng nút danh sách trên trình phát.`}</p>
        </div>
        {isVideo ? (
          <WatchedButton youtubeId={playing.video.youtubeId} />
        ) : (
          <a href={playlistUrl(playing.playlist)} target="_blank" rel="noreferrer" className="link inline-flex min-h-10 items-center gap-1.5 text-sm">
            Mở trên YouTube <ExternalLink size={14} aria-hidden />
          </a>
        )}
        <button type="button" className="btn" onClick={onClose}>
          <X size={16} aria-hidden /> Đóng
        </button>
      </div>
    </>
  )
}

interface ViewProps {
  language: Language
  onPlay: (playing: Playing) => void
}

const MODULES: readonly [string, ...string[]] = ['all', ...modules.map(({ id }) => String(id))]
const MODULE_CHOICES = MODULES.map((id) => ({ id, label: id === 'all' ? 'Tất cả' : id }))

function LessonVideos({ language, onPlay }: ViewProps) {
  const [chosen, setChosen] = useFilter('module', MODULES)
  const watched = useProgress().watched
  return (
    <>
      <div className="mt-4">
        <Choices label="Module" options={MODULE_CHOICES} value={chosen} onChange={setChosen} />
      </div>
      <div className="mt-10 space-y-14">
        {modules
          .filter(({ id }) => chosen === 'all' || chosen === String(id))
          .map((module) => {
            const groups = lessonVideos
              .filter(({ entry }) => entry.module.id === module.id)
              .map(({ entry, videos }) => ({ entry, videos: videos.filter((video) => language === 'all' || video.lang === language) }))
              .filter(({ videos }) => videos.length > 0)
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
                            onPlay={onPlay}
                          />
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            )
          })}
      </div>
    </>
  )
}

function Playlists({ language, onPlay }: ViewProps) {
  return (
    <>
      <p className="mt-6 max-w-[43rem] text-[0.9375rem] text-muted">
        Khi muốn học theo một thầy từ đầu tới cuối, chọn một khóa rồi theo cho xong. Học song song nhiều khóa cùng chủ đề thường chỉ thấy mình bận hơn.
      </p>
      <div className="mt-8 space-y-14">
        {TOPICS.map((topic) => {
          const items = playlists.filter((item) => item.topic === topic.id && (language === 'all' || item.lang === language))
          if (items.length === 0) return null
          return (
            <section key={topic.id} aria-labelledby={`topic-${topic.id}`}>
              <h2 id={`topic-${topic.id}`} className="border-b-2 border-line pb-2 text-xl font-semibold">
                {topic.title}
              </h2>
              <ul className="mt-5 grid gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((playlist) => (
                  <li key={playlist.id} className="text-sm">
                    <button type="button" className="block w-full text-left hover:text-accent" onClick={() => onPlay({ playlist })}>
                      <Cover youtubeId={playlist.cover} corner={`${playlist.videos} video`} icon={<Play size={18} className="ml-0.5 fill-current" aria-hidden />} />
                      <span className="mt-2 block font-medium">{playlist.title}</span>
                    </button>
                    <p className="text-muted">{playlistFacts(playlist)}</p>
                    <p className="mt-1">{playlist.description}</p>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </>
  )
}

interface CoverProps {
  youtubeId?: string
  /** Chữ ở góc dưới bên phải: độ dài video hoặc số video. */
  corner?: string
  watched?: boolean
  icon: ReactNode
}

function Cover({ youtubeId, corner, watched = false, icon }: CoverProps) {
  return (
    <span className="relative flex aspect-video items-center justify-center overflow-hidden rounded-md bg-raised">
      {youtubeId && <VideoThumbnail youtubeId={youtubeId} />}
      <span className="relative flex size-11 items-center justify-center rounded-full bg-accent text-on-accent shadow-lg">{icon}</span>
      {corner && <span className="absolute right-1.5 bottom-1.5 rounded bg-black/80 px-1.5 text-xs text-white tabular-nums">{corner}</span>}
      {watched && (
        <span className="absolute top-1.5 left-1.5 flex items-center gap-1 rounded bg-black/80 px-1.5 text-xs text-white">
          <Check size={12} aria-hidden /> Đã xem
        </span>
      )}
    </span>
  )
}

function VideoCard({ video, watched, onPlay }: { video: VideoData; watched: boolean; onPlay: ViewProps['onPlay'] }) {
  const { title, youtubeId, note, length } = video
  const text = <span className="mt-2 block font-medium">{title}</span>
  return (
    <li className="text-sm">
      {youtubeId ? (
        <button type="button" className="block w-full text-left hover:text-accent" onClick={() => onPlay({ video: { ...video, youtubeId } })}>
          <Cover youtubeId={youtubeId} corner={length} watched={watched} icon={<Play size={18} className="ml-0.5 fill-current" aria-hidden />} />
          {text}
        </button>
      ) : (
        <a href={youtubeUrl(video)} target="_blank" rel="noreferrer" className="block hover:text-accent">
          <Cover corner={length} icon={<ExternalLink size={18} aria-hidden />} />
          {text}
        </a>
      )}
      <p className="text-muted">{videoFacts({ ...video, length: undefined })}</p>
      {note && <p className="mt-1">{note}</p>}
    </li>
  )
}
