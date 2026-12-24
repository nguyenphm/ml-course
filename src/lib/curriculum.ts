import raw from '../data/curriculum.json'

export interface Lesson {
  id: string
  slug: string
  title: string
  description: string
  estimatedMinutes: number
  prerequisites: string[]
  visualizerId?: string
  tags: string[]
  concepts: string[]
}

export interface Module {
  id: number
  title: string
  description: string
  lessons: Lesson[]
}

export interface LessonEntry {
  lesson: Lesson
  module: Module
  /** Vị trí trong toàn khóa, bắt đầu từ 0. */
  index: number
}

export const courseTitle: string = raw.title
export const modules: Module[] = raw.modules

export const lessonEntries: LessonEntry[] = modules
  .flatMap((module) => module.lessons.map((lesson) => ({ lesson, module })))
  .map((entry, index) => ({ ...entry, index }))

const bySlug = new Map(lessonEntries.map((entry) => [entry.lesson.slug, entry]))

export const findLesson = (slug: string | undefined): LessonEntry | undefined =>
  slug === undefined ? undefined : bySlug.get(slug)

export const totalMinutes = lessonEntries.reduce((sum, { lesson }) => sum + lesson.estimatedMinutes, 0)

/** Tách "Tên tiếng Việt (English term)" để hiển thị hai phần với độ nhấn khác nhau. */
export function splitTitle(title: string): { main: string; term?: string } {
  const match = /^(.*\S)\s*\(([^()]+)\)$/.exec(title)
  return match ? { main: match[1]!, term: match[2] } : { main: title }
}

/** Màu theo vị trí trong lộ trình; khai báo trong src/styles/index.css. */
export const moduleColor = (moduleId: number): string => `var(--m${moduleId})`
