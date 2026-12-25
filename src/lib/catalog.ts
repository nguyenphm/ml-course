import index from 'virtual:content-index'
import rawPlaylists from '../data/playlists.json'
import rawPractice from '../data/practice.json'
import type { ExerciseMeta } from './content/exercise'
import type { ProblemSetMeta } from './content/problemSet'
import type { VideoData } from './content/video'
import { findLesson, lessonEntries, type LessonEntry } from './curriculum'

/** Thứ tự chủ đề, thứ tự bài tập trong chủ đề và thứ tự chương của sổ tay công thức. */
const practice: { tracks: { id: string; title: string; description: string; exercises: string[] }[]; formulas: string[] } = rawPractice

export interface Track {
  id: string
  title: string
  description: string
  exercises: ExerciseMeta[]
}

const exerciseById = new Map(index.exercises.map((exercise) => [exercise.id, exercise]))
export const findExercise = (id: string | undefined): ExerciseMeta | undefined => (id === undefined ? undefined : exerciseById.get(id))

/** Chủ đề bài tập code, thứ tự bài trong mỗi chủ đề đi từ dễ tới khó. */
export const tracks: Track[] = practice.tracks.map(({ exercises, ...track }) => ({
  ...track,
  exercises: exercises.flatMap((id) => exerciseById.get(id) ?? []),
}))
export const exercises: ExerciseMeta[] = tracks.flatMap((track) => track.exercises)

const lessonOrder = (slug: string) => findLesson(slug)?.index ?? Infinity
export const problemSets: ProblemSetMeta[] = [...index.problemSets].sort((a, b) => lessonOrder(a.lesson) - lessonOrder(b.lesson))
export const findProblemSet = (id: string | undefined): ProblemSetMeta | undefined => problemSets.find((set) => set.id === id)
export const problemCount = problemSets.reduce((sum, set) => sum + set.count, 0)

export const exercisesOf = (slug: string): ExerciseMeta[] => exercises.filter((exercise) => exercise.lesson === slug)
export const problemSetsOf = (slug: string): ProblemSetMeta[] => problemSets.filter((set) => set.lesson === slug)

const TOPIC_ORDER = practice.formulas
export const formulaTopics = [...index.formulaTopics].sort((a, b) => TOPIC_ORDER.indexOf(a.id) - TOPIC_ORDER.indexOf(b.id))

export interface LessonVideos {
  entry: LessonEntry
  videos: VideoData[]
}
export const lessonVideos: LessonVideos[] = lessonEntries.flatMap((entry) => {
  const videos = index.videos[entry.lesson.slug]
  return videos ? [{ entry, videos }] : []
})
export const videoCount = lessonVideos.reduce((sum, { videos }) => sum + videos.length, 0)

/** Khóa học trọn bộ trên YouTube. Chỉ thêm ID đã được oEmbed của YouTube xác nhận, như với video lẻ. */
export interface Playlist {
  id: string
  topic: string
  title: string
  source: string
  lang: 'vi' | 'en'
  videos: number
  /** Tổng số giờ, làm tròn. Bỏ trống khi không đếm được hết. */
  hours?: number
  /** ID của video dùng làm ảnh bìa. */
  cover: string
  description: string
}
export const playlists = rawPlaylists as Playlist[]
