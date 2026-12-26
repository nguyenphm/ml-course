import { useSyncExternalStore } from 'react'

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const failed = new Set<string>()
const failureListeners = new Set<() => void>()

function report(key: string, ok: boolean) {
  if (failed.has(key) === !ok) return
  if (ok) failed.delete(key)
  else failed.add(key)
  failureListeners.forEach((notify) => notify())
}

const subscribeFailures = (notify: () => void) => {
  failureListeners.add(notify)
  return () => {
    failureListeners.delete(notify)
  }
}
/** true khi lần lưu gần nhất của bất kỳ kho nào thất bại (chế độ riêng tư, hết dung lượng). */
export const useSaveFailed = (): boolean => useSyncExternalStore(subscribeFailures, () => failed.size > 0)

export interface Store<T> {
  get: () => T
  set: (next: T) => void
  /** Cả kho, hoặc một phần của nó. Lấy một phần thì component chỉ dựng lại khi phần đó đổi. */
  use: <P = T>(part?: (state: T) => P) => P
}

/**
 * Trạng thái nằm trong localStorage, đồng bộ giữa các tab. `parse` trả về null khi dữ liệu sai cấu trúc;
 * bản không đọc được được giữ lại ở khóa phụ, vì lần lưu kế tiếp sẽ ghi đè khóa chính.
 */
export function createStore<T>(key: string, empty: T, parse: (value: unknown) => T | null): Store<T> {
  const load = (raw: string | null): T => {
    if (raw === null) return empty
    try {
      const parsed = parse(JSON.parse(raw))
      if (parsed !== null) return parsed
    } catch {
      // Xử lý chung với trường hợp sai cấu trúc ở dưới.
    }
    try {
      localStorage.setItem(`${key}:unreadable`, raw)
    } catch {
      // Không còn chỗ để sao lưu.
    }
    return empty
  }
  const read = (): string | null => {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  }

  let state = load(read())
  const listeners = new Set<() => void>()
  const emit = () => listeners.forEach((notify) => notify())

  window.addEventListener('storage', (event) => {
    if (event.key !== key && event.key !== null) return
    state = load(event.key === null ? null : event.newValue)
    emit()
  })

  const subscribe = (notify: () => void) => {
    listeners.add(notify)
    return () => {
      listeners.delete(notify)
    }
  }

  return {
    get: () => state,
    set: (next) => {
      state = next
      try {
        localStorage.setItem(key, JSON.stringify(next))
        report(key, true)
      } catch {
        report(key, false)
      }
      emit()
    },
    use: (part) => useSyncExternalStore(subscribe, () => (part ? part(state) : (state as never))),
  }
}
