/*
  Lập chỉ mục cho src/content lúc build: danh sách bài tập, bộ đề, công thức và video, nhưng không kèm
  nội dung. Nhờ vậy trang danh sách và ô tìm kiếm không phải tải mọi file Markdown.
*/
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'
import { parseExerciseMeta, type ExerciseMeta } from '../src/lib/content/exercise.ts'
import { parseFormulaTopic, type FormulaTopicMeta } from '../src/lib/content/formulas.ts'
import { parseFrontMatter, splitBlocks } from '../src/lib/content/markdown.ts'
import { parseProblemSet, type ProblemSetMeta } from '../src/lib/content/problemSet.ts'
import { parseVideo, type VideoData } from '../src/lib/content/video.ts'

export const CONTENT_DIR = fileURLToPath(new URL('../src/content/', import.meta.url))

export interface ContentIndex {
  exercises: ExerciseMeta[]
  problemSets: ProblemSetMeta[]
  formulaTopics: FormulaTopicMeta[]
  /** Video theo slug bài học, đúng thứ tự xuất hiện trong bài. */
  videos: Record<string, VideoData[]>
}

/** Tên (bỏ đuôi .md) và nội dung của mọi file trong một thư mục con của src/content. */
export function readContent(folder: string): { id: string; path: string; text: string }[] {
  const directory = join(CONTENT_DIR, folder)
  if (!existsSync(directory)) return []
  return readdirSync(directory)
    .filter((name) => name.endsWith('.md'))
    .sort()
    .map((name) => ({ id: name.slice(0, -3), path: join(directory, name), text: readFileSync(join(directory, name), 'utf8').replaceAll('\r\n', '\n') }))
}

/** Thêm tên file vào thông báo lỗi, để biết phải sửa ở đâu. */
function read<T>(folder: string, parse: (id: string, text: string) => T): T[] {
  return readContent(folder).map(({ id, path, text }) => {
    try {
      return parse(id, text)
    } catch (error) {
      throw new Error(`${path}: ${error instanceof Error ? error.message : String(error)}`)
    }
  })
}

const videosIn = (markdown: string): VideoData[] =>
  splitBlocks(markdown).flatMap((segment) => (segment.type === 'block' && segment.name === 'video' ? [parseVideo(segment.content)] : []))

export function buildIndex(): ContentIndex {
  return {
    exercises: read('exercises', (id, text) => parseExerciseMeta(id, parseFrontMatter(text).data)),
    problemSets: read('problem-sets', (id, text) => {
      const { problems: _problems, ...meta } = parseProblemSet(id, text)
      return meta
    }),
    formulaTopics: read('formulas', (id, text) => {
      const { groups: _groups, ...meta } = parseFormulaTopic(id, text)
      return meta
    }),
    videos: Object.fromEntries(read('lessons', (id, text) => [id, videosIn(text)] as const).filter(([, videos]) => videos.length > 0)),
  }
}

/** Vài con số cho trang chủ, tách riêng để trang chủ không phải tải cả chỉ mục. */
export interface ContentCounts {
  exercises: number
  problems: number
  formulas: number
  videos: number
  /** Thời gian tự làm ngoài bài học, ước lượng bằng phút: bài tập code, bài toán và bốn dự án. */
  practiceMinutes: number
}

const PROBLEM_MINUTES = 10
/** Bốn dự án: giá thuê nhà (2.8), ảnh thú cưng (3.13), trợ lý tài liệu (4.14) và dự án tổng kết (5.5), mỗi dự án khoảng 12 giờ. */
const PROJECT_MINUTES = 4 * 12 * 60

function countsOf({ exercises, problemSets, formulaTopics, videos }: ContentIndex): ContentCounts {
  const problems = problemSets.reduce((sum, { count }) => sum + count, 0)
  return {
    exercises: exercises.length,
    problems,
    formulas: formulaTopics.reduce((sum, { names }) => sum + names.length, 0),
    videos: Object.values(videos).flat().length,
    practiceMinutes: exercises.reduce((sum, { minutes }) => sum + minutes, 0) + problems * PROBLEM_MINUTES + PROJECT_MINUTES,
  }
}

const INDEX = 'virtual:content-index'
const COUNTS = 'virtual:content-counts'

export function contentIndex(): Plugin {
  return {
    name: 'content-index',
    resolveId: (id) => (id === INDEX || id === COUNTS ? `\0${id}` : undefined),
    load(id) {
      if (id !== `\0${INDEX}` && id !== `\0${COUNTS}`) return undefined
      for (const folder of ['exercises', 'problem-sets', 'formulas', 'lessons']) {
        for (const { path } of readContent(folder)) this.addWatchFile(path)
      }
      const index = buildIndex()
      return `export default ${JSON.stringify(id === `\0${INDEX}` ? index : countsOf(index))}`
    },
  }
}
