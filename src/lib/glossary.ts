import glossary from '../data/glossary.json'

export interface Term {
  term: string
  /** Tên tiếng Việt, nếu có tên quen dùng. */
  vi?: string
  meaning: string
  /** Slug của bài học giảng kỹ từ này. */
  lesson: string
}

export const terms: Term[] = glossary
