import raw from '../data/curriculum.json' with { type: 'json' }

export interface Lesson {
  id: string
  slug: string
  title: string
  description: string
  estimatedMinutes: number
  prerequisites: string[]
  visualizerId?: string
  /** Tên chặng trong module. Các bài liền nhau có cùng tên được xếp chung một nhóm. */
  group?: string
  /** Bài nhập môn và bài dự án không theo khuôn 6 phần của bài lý thuyết. */
  kind?: 'intro' | 'project'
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
export const modules = raw.modules as Module[]

export const lessonEntries: LessonEntry[] = modules
  .flatMap((module) => module.lessons.map((lesson) => ({ lesson, module })))
  .map((entry, index) => ({ ...entry, index }))

const bySlug = new Map(lessonEntries.map((entry) => [entry.lesson.slug, entry]))

export const findLesson = (slug: string | undefined): LessonEntry | undefined =>
  slug === undefined ? undefined : bySlug.get(slug)

const mainSlugs = new Set<string>()

function addToMainPath(lesson: Lesson) {
  if (mainSlugs.has(lesson.slug)) return
  mainSlugs.add(lesson.slug)
  for (const { lesson: before } of lesson.prerequisites.map(findLesson).filter((entry) => entry !== undefined)) addToMainPath(before)
}

for (const { lesson } of lessonEntries) {
  if (!lesson.group?.startsWith('Chuyên đề')) addToMainPath(lesson)
}

/**
 * Bài đào sâu: nằm trong một chặng "Chuyên đề" và không bài nào của lộ trình chính đòi học trước nó.
 * Bỏ qua các bài này thì vẫn học tiếp và làm đủ các dự án được.
 */
export const isExtra = (lesson: Lesson): boolean => !mainSlugs.has(lesson.slug)

export const mainEntries = lessonEntries.filter(({ lesson }) => !isExtra(lesson))

export interface LessonGroup {
  title: string | undefined
  lessons: Lesson[]
}

/** Các chặng của một module, theo đúng thứ tự bài. */
export function lessonGroups(module: Module): LessonGroup[] {
  const groups: LessonGroup[] = []
  for (const lesson of module.lessons) {
    const last = groups.at(-1)
    if (last && last.title === lesson.group) last.lessons.push(lesson)
    else groups.push({ title: lesson.group, lessons: [lesson] })
  }
  return groups
}

const minutesOf = (entries: LessonEntry[]) => entries.reduce((sum, { lesson }) => sum + lesson.estimatedMinutes, 0)

export const totalMinutes = minutesOf(lessonEntries)
export const mainMinutes = minutesOf(mainEntries)

/** Tách "Tên tiếng Việt (English term)" để hiển thị hai phần với độ nhấn khác nhau. */
export function splitTitle(title: string): { main: string; term?: string } {
  const match = /^(.*\S)\s*\(([^()]+)\)$/.exec(title)
  return match ? { main: match[1]!, term: match[2] } : { main: title }
}

/** Màu theo vị trí trong lộ trình; khai báo trong src/styles/index.css. */
export const moduleColor = (moduleId: number): string => `var(--m${moduleId})`
