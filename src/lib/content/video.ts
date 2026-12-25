export interface VideoData {
  title: string
  /** Kênh hoặc khóa học, ví dụ "3Blue1Brown". */
  source?: string
  /** Chỉ điền ID đã được oEmbed của YouTube xác nhận (xem CLAUDE.md). */
  youtubeId?: string
  /** Từ khóa cho link tìm kiếm, dùng khi chưa có ID hoặc khi offline. */
  searchQuery: string
  /** Độ dài dạng "9:52" hoặc "1:02:30". */
  length?: string
  /** Ngôn ngữ nói trong video. */
  lang?: 'vi' | 'en'
  /** Xem video này để hiểu điều gì. */
  note?: string
}

/** Ném lỗi có mô tả nếu video viết sai, để người soạn thấy ngay trên trang. */
export function parseVideo(json: string): VideoData {
  const video: unknown = JSON.parse(json)
  if (typeof video !== 'object' || video === null) throw new Error('Video phải là một object.')
  const { title, searchQuery, youtubeId, length, lang } = video as Record<string, unknown>
  if (typeof title !== 'string' || typeof searchQuery !== 'string') throw new Error('Video cần "title" và "searchQuery".')
  if (youtubeId !== undefined && !/^[\w-]{11}$/.test(String(youtubeId))) throw new Error('"youtubeId" phải có đúng 11 ký tự.')
  if (length !== undefined && !/^(\d+:)?\d{1,2}:\d{2}$/.test(String(length))) throw new Error('"length" viết dạng "9:52" hoặc "1:02:30".')
  if (lang !== undefined && lang !== 'vi' && lang !== 'en') throw new Error('"lang" là "vi" hoặc "en".')
  return video as VideoData
}

/** Số phút, làm tròn lên. */
export const minutesOf = ({ length }: VideoData): number | undefined => {
  if (length === undefined) return undefined
  const seconds = length.split(':').reduce((total, part) => total * 60 + Number(part), 0)
  return Math.max(1, Math.round(seconds / 60))
}
