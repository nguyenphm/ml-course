import { useSyncExternalStore } from 'react'
import { lessonEntries, type LessonEntry, type Module } from './curriculum'

export interface QuizRecord {
  /** Đáp án của lượt làm gần nhất: id câu hỏi -> vị trí lựa chọn. */
  answers: Record<string, number>
  /** Điểm cao nhất của các lượt đã làm xong; null khi chưa xong lượt nào. */
  best: number | null
  total: number
}

export interface Progress {
  /** slug -> thời điểm hoàn thành (ISO 8601). */
  completed: Record<string, string>
  /** Khóa: "<slug>/<quizId>". */
  quizzes: Record<string, QuizRecord>
  /** slug -> ghi chú. */
  notes: Record<string, string>
}

export interface ProgressFile extends Progress {
  app: 'ml-course'
  version: 1
  exportedAt: string
}

const KEY = 'ml-course:progress'
const EMPTY: Progress = { completed: {}, quizzes: {}, notes: {} }

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isCount = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0

function isQuizRecord(value: unknown): value is QuizRecord {
  return (
    isRecord(value) &&
    isRecord(value.answers) &&
    Object.values(value.answers).every(isCount) &&
    isCount(value.total) &&
    (value.best === null || (isCount(value.best) && value.best <= value.total))
  )
}

/** Trả về null nếu dữ liệu không đúng cấu trúc, thay vì nhận một phần rồi làm hỏng tiến độ. */
function parseProgress(value: unknown): Progress | null {
  if (!isRecord(value)) return null
  const { completed, quizzes, notes } = value
  if (!isRecord(completed) || !isRecord(quizzes) || !isRecord(notes)) return null
  const datesOk = Object.values(completed).every((d) => typeof d === 'string' && !Number.isNaN(Date.parse(d)))
  const notesOk = Object.values(notes).every((n) => typeof n === 'string')
  if (!datesOk || !notesOk || !Object.values(quizzes).every(isQuizRecord)) return null
  return { completed, quizzes, notes } as Progress
}

function load(raw: string | null): Progress {
  if (raw === null) return EMPTY
  let parsed: Progress | null = null
  try {
    parsed = parseProgress(JSON.parse(raw))
  } catch {
    // Xử lý chung với trường hợp sai cấu trúc ở dưới.
  }
  if (parsed) return parsed
  // Giữ lại bản không đọc được, vì lần lưu kế tiếp sẽ ghi đè key chính.
  try {
    localStorage.setItem(`${KEY}:unreadable`, raw)
  } catch {
    // Không còn chỗ để sao lưu.
  }
  return EMPTY
}

function readStorage(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

let state = load(readStorage())
let saveFailed = false
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((notify) => notify())

function update(next: Progress) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
    saveFailed = false
  } catch {
    saveFailed = true
  }
  emit()
}

window.addEventListener('storage', (event) => {
  if (event.key !== KEY && event.key !== null) return
  state = load(event.key === null ? null : event.newValue)
  emit()
})

function subscribe(notify: () => void) {
  listeners.add(notify)
  return () => {
    listeners.delete(notify)
  }
}

export const useProgress = (): Progress => useSyncExternalStore(subscribe, () => state)
/** true khi lần lưu gần nhất thất bại (chế độ riêng tư, hết dung lượng). */
export const useSaveFailed = (): boolean => useSyncExternalStore(subscribe, () => saveFailed)

function without<T>(record: Record<string, T>, key: string): Record<string, T> {
  const { [key]: _removed, ...rest } = record
  return rest
}

export function setCompleted(slug: string, done: boolean) {
  update({
    ...state,
    completed: done
      ? { ...state.completed, [slug]: new Date().toISOString() }
      : without(state.completed, slug),
  })
}

export function setNote(slug: string, note: string) {
  update({ ...state, notes: note === '' ? without(state.notes, slug) : { ...state.notes, [slug]: note } })
}

export function setQuiz(key: string, record: QuizRecord) {
  update({ ...state, quizzes: { ...state.quizzes, [key]: record } })
}

export function countCompleted(progress: Progress, module?: Module): number {
  const lessons = module ? module.lessons : lessonEntries.map((entry) => entry.lesson)
  return lessons.filter((lesson) => progress.completed[lesson.slug] !== undefined).length
}

/** Bài học tiếp theo nên mở: bài chưa xong đầu tiên theo thứ tự khóa học. */
export const nextLesson = (progress: Progress): LessonEntry | undefined =>
  lessonEntries.find((entry) => progress.completed[entry.lesson.slug] === undefined)

/** Tổng điểm cao nhất của các quiz đã làm xong trong một bài. */
export function quizScore(progress: Progress, slug: string): { best: number; total: number } | null {
  let best = 0
  let total = 0
  for (const [key, record] of Object.entries(progress.quizzes)) {
    if (!key.startsWith(`${slug}/`) || record.best === null) continue
    best += record.best
    total += record.total
  }
  return total === 0 ? null : { best, total }
}

export const toFile = (progress: Progress): ProgressFile => ({
  app: 'ml-course',
  version: 1,
  exportedAt: new Date().toISOString(),
  ...progress,
})

export function parseFile(text: string): Progress | null {
  try {
    const value: unknown = JSON.parse(text)
    if (!isRecord(value) || value.app !== 'ml-course' || value.version !== 1) return null
    return parseProgress(value)
  } catch {
    return null
  }
}

export const replaceProgress = (incoming: Progress) => update(incoming)

/** Gộp mà không làm mất dữ liệu: ngày hoàn thành sớm hơn, điểm cao hơn, ghi chú khác nhau thì giữ cả hai. */
export function mergeProgress(incoming: Progress) {
  const completed = { ...state.completed }
  for (const [slug, date] of Object.entries(incoming.completed)) {
    const mine = completed[slug]
    if (mine === undefined || Date.parse(date) < Date.parse(mine)) completed[slug] = date
  }

  const quizzes = { ...state.quizzes }
  for (const [key, theirs] of Object.entries(incoming.quizzes)) {
    const mine = quizzes[key]
    if (mine === undefined || (theirs.best ?? -1) > (mine.best ?? -1)) quizzes[key] = theirs
  }

  const notes = { ...state.notes }
  for (const [slug, theirs] of Object.entries(incoming.notes)) {
    const mine = notes[slug]
    if (mine === undefined || theirs.includes(mine)) notes[slug] = theirs
    else if (!mine.includes(theirs)) notes[slug] = `${mine}\n\n${theirs}`
  }

  update({ completed, quizzes, notes })
}
