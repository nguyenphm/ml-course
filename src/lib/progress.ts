import { lessonEntries, mainEntries, type LessonEntry, type Module } from './curriculum'
import { createStore, isRecord } from './store'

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
  /** "<slug>/<quizId>/<câu hỏi>" -> thời điểm trả lời sai. Trả lời lại đúng thì câu đó được bỏ ra. */
  missed: Record<string, string>
  /** slug -> ghi chú. */
  notes: Record<string, string>
  /** Id bài tập code -> thời điểm đạt mọi test lần đầu. */
  solved: Record<string, string>
  /** "<bộ đề>/<bài toán>" -> thời điểm làm đúng, hoặc tự đánh dấu với bài chứng minh. */
  problems: Record<string, string>
  /** Id YouTube -> thời điểm đánh dấu đã xem. */
  watched: Record<string, string>
  /** slug -> id của mục đang đọc dở. */
  places: Record<string, string>
}

const EMPTY: Progress = { completed: {}, quizzes: {}, missed: {}, notes: {}, solved: {}, problems: {}, watched: {}, places: {} }

const isCount = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0
const isDate = (value: unknown): value is string => typeof value === 'string' && !Number.isNaN(Date.parse(value))
const isText = (value: unknown): value is string => typeof value === 'string'

function isQuizRecord(value: unknown): value is QuizRecord {
  return (
    isRecord(value) &&
    isRecord(value.answers) &&
    Object.values(value.answers).every(isCount) &&
    isCount(value.total) &&
    (value.best === null || (isCount(value.best) && value.best <= value.total))
  )
}

const FIELDS: { [K in keyof Progress]: (value: unknown) => boolean } = {
  completed: isDate,
  quizzes: isQuizRecord,
  missed: isDate,
  notes: isText,
  solved: isDate,
  problems: isDate,
  watched: isDate,
  places: isText,
}
/** Các phần có từ phiên bản đầu. File xuất từ bản cũ thiếu những phần còn lại, lúc đó coi như rỗng. */
const REQUIRED: readonly (keyof Progress)[] = ['completed', 'quizzes', 'notes']

/** Trả về null nếu dữ liệu không đúng cấu trúc, thay vì nhận một phần rồi làm hỏng tiến độ. */
export function parseProgress(value: unknown): Progress | null {
  if (!isRecord(value)) return null
  const result: Record<string, unknown> = {}
  for (const [field, isValid] of Object.entries(FIELDS) as [keyof Progress, (value: unknown) => boolean][]) {
    const part = value[field]
    if (part === undefined && !REQUIRED.includes(field)) result[field] = {}
    else if (isRecord(part) && Object.values(part).every(isValid)) result[field] = part
    else return null
  }
  return result as unknown as Progress
}

const store = createStore('ml-course:progress', EMPTY, parseProgress)

export const useProgress = store.use

function without<T>(record: Record<string, T>, key: string): Record<string, T> {
  const { [key]: _removed, ...rest } = record
  return rest
}

/** Đặt hoặc bỏ mốc thời gian của một mục. */
function mark(field: 'completed' | 'missed' | 'solved' | 'problems' | 'watched', key: string, on: boolean) {
  const state = store.get()
  if (on === (state[field][key] !== undefined)) return
  store.set({ ...state, [field]: on ? { ...state[field], [key]: new Date().toISOString() } : without(state[field], key) })
}

export const setCompleted = (slug: string, done: boolean) => mark('completed', slug, done)
/** `question` là "<slug>/<quizId>/<câu hỏi>". */
export const setMissed = (question: string, missed: boolean) => mark('missed', question, missed)
export const setSolved = (exerciseId: string) => mark('solved', exerciseId, true)
export const setProblemDone = (key: string, done: boolean) => mark('problems', key, done)
export const setWatched = (youtubeId: string, watched: boolean) => mark('watched', youtubeId, watched)

export function setNote(slug: string, note: string) {
  const state = store.get()
  store.set({ ...state, notes: note === '' ? without(state.notes, slug) : { ...state.notes, [slug]: note } })
}

export function setQuiz(key: string, record: QuizRecord) {
  const state = store.get()
  store.set({ ...state, quizzes: { ...state.quizzes, [key]: record } })
}

export function setPlace(slug: string, section: string | undefined) {
  const state = store.get()
  if (state.places[slug] === section) return
  store.set({ ...state, places: section === undefined ? without(state.places, slug) : { ...state.places, [slug]: section } })
}

export function countCompleted(progress: Pick<Progress, 'completed'>, module?: Module): number {
  const lessons = module ? module.lessons : lessonEntries.map((entry) => entry.lesson)
  return lessons.filter((lesson) => progress.completed[lesson.slug] !== undefined).length
}

/** Bài học tiếp theo nên mở: bài chưa xong đầu tiên của lộ trình chính, hết rồi mới tới các bài đào sâu. */
export const nextLesson = (progress: Pick<Progress, 'completed'>): LessonEntry | undefined => {
  const unfinished = ({ lesson }: LessonEntry) => progress.completed[lesson.slug] === undefined
  return mainEntries.find(unfinished) ?? lessonEntries.find(unfinished)
}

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

export const replaceProgress = (incoming: Progress) => store.set(incoming)

/** Mốc sớm hơn được giữ, vì đó là lần đầu làm xong. */
function earliest(mine: Record<string, string>, theirs: Record<string, string>): Record<string, string> {
  const result = { ...mine }
  for (const [key, date] of Object.entries(theirs)) {
    const existing = result[key]
    if (existing === undefined || Date.parse(date) < Date.parse(existing)) result[key] = date
  }
  return result
}

/** Gộp mà không làm mất dữ liệu: mốc sớm hơn, điểm cao hơn, ghi chú khác nhau thì giữ cả hai. */
export function mergeProgress(incoming: Progress) {
  const state = store.get()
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

  store.set({
    completed: earliest(state.completed, incoming.completed),
    quizzes,
    missed: earliest(state.missed, incoming.missed),
    notes,
    solved: earliest(state.solved, incoming.solved),
    problems: earliest(state.problems, incoming.problems),
    watched: earliest(state.watched, incoming.watched),
    places: { ...incoming.places, ...state.places },
  })
}
