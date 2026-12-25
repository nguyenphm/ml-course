import { attribute, splitBlocks } from './markdown.ts'

export interface QuizOption {
  text: string
  /** Vì sao lựa chọn này đúng hoặc sai. */
  explanation: string
  correct?: boolean
}

export interface QuizQuestion {
  id: string
  prompt: string
  options: QuizOption[]
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null

/** Ném lỗi có mô tả nếu quiz viết sai, để người soạn thấy ngay trên trang. */
export function parseQuiz(json: string): QuizQuestion[] {
  const questions: unknown = JSON.parse(json)
  if (!Array.isArray(questions) || questions.length === 0) throw new Error('Quiz phải là một mảng câu hỏi.')
  const ids = new Set<string>()
  for (const question of questions as unknown[]) {
    if (!isObject(question) || typeof question.id !== 'string' || typeof question.prompt !== 'string') {
      throw new Error('Mỗi câu hỏi cần "id" và "prompt".')
    }
    const { id, options } = question
    if (ids.has(id)) throw new Error(`Id câu hỏi "${id}" bị trùng.`)
    ids.add(id)
    if (!Array.isArray(options) || options.length < 2) throw new Error(`Câu "${id}" cần ít nhất 2 lựa chọn.`)
    const complete = options.every(
      (option: unknown) => isObject(option) && typeof option.text === 'string' && typeof option.explanation === 'string',
    )
    if (!complete) throw new Error(`Mỗi lựa chọn của câu "${id}" cần "text" và "explanation".`)
    if (options.filter((option) => option.correct === true).length !== 1) {
      throw new Error(`Câu "${id}" cần đúng 1 lựa chọn có "correct": true.`)
    }
  }
  return questions as QuizQuestion[]
}

/** Id của một quiz, lấy từ phần sau tên khối. */
export const quizId = (meta: string): string => attribute(meta, 'id') ?? 'quiz'

/** Mọi câu hỏi trong một bài học, khóa là "<quizId>/<questionId>". */
export const questionsOf = (markdown: string): Map<string, QuizQuestion> =>
  new Map(
    splitBlocks(markdown).flatMap((segment) =>
      segment.type === 'block' && segment.name === 'quiz'
        ? parseQuiz(segment.content).map((question) => [`${quizId(segment.meta)}/${question.id}`, question] as const)
        : [],
    ),
  )
