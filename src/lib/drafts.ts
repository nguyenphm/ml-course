import { useCallback, useEffect, useRef, useState } from 'react'
import { createStore, isRecord } from './store'

/** Code và đáp án người học đang viết dở, tách khỏi tiến độ vì thay đổi theo từng phím gõ. */
export type Drafts = Record<string, string>

export const parseDrafts = (value: unknown): Drafts | null =>
  isRecord(value) && Object.values(value).every((text) => typeof text === 'string') ? (value as Drafts) : null

const store = createStore<Drafts>('ml-course:drafts', {}, parseDrafts)

export const getDraft = (key: string): string | undefined => store.get()[key]
export const useDrafts = store.use
/** Bản trên máy này được giữ khi hai bên cùng có. */
export const mergeDrafts = (incoming: Drafts) => store.set({ ...incoming, ...store.get() })
export const replaceDrafts = (incoming: Drafts) => store.set(incoming)

export function saveDraft(key: string, text: string | undefined) {
  const { [key]: previous, ...rest } = store.get()
  if (previous === text) return
  store.set(text === undefined ? rest : { ...rest, [key]: text })
}

const SAVE_DELAY_MS = 400

/**
 * Bản nháp của một khối, lưu sau khi ngừng gõ một chút. Bằng với `original` thì không lưu gì.
 * Trả về [nội dung đang có, hàm đổi nội dung, đã khác bản gốc hay chưa].
 */
export function useDraft(key: string, original: string): [text: string, change: (text: string) => void, changed: boolean] {
  const [text, setText] = useState(() => store.get()[key] ?? original)
  const pending = useRef<{ timer: ReturnType<typeof setTimeout>; save: () => void }>(undefined)

  const change = useCallback(
    (next: string) => {
      setText(next)
      clearTimeout(pending.current?.timer)
      const save = () => {
        pending.current = undefined
        saveDraft(key, next === original ? undefined : next)
      }
      pending.current = { timer: setTimeout(save, SAVE_DELAY_MS), save }
    },
    [key, original],
  )

  // Rời trang hoặc chuyển bài ngay sau khi gõ thì vẫn phải kịp lưu.
  useEffect(() => {
    const flush = () => {
      clearTimeout(pending.current?.timer)
      pending.current?.save()
    }
    window.addEventListener('pagehide', flush)
    return () => {
      window.removeEventListener('pagehide', flush)
      flush()
    }
  }, [])

  return [text, change, text !== original]
}

/** Mã băm ngắn của bản gốc: nội dung bài được sửa thì bản nháp cũ không còn bị gắn nhầm vào khối mới. */
export function hash(text: string): string {
  let value = 5381
  for (let i = 0; i < text.length; i++) value = ((value * 33) ^ text.charCodeAt(i)) >>> 0
  return value.toString(36)
}
