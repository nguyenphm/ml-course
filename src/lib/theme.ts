import { useSyncExternalStore } from 'react'

export type Theme = 'dark' | 'light'

// index.html đọc cùng key này trước khi React chạy.
const KEY = 'ml-course:theme'
const PAGE_COLOR: Record<Theme, string> = { dark: '#1b1a2b', light: '#fbfbfd' }
const listeners = new Set<() => void>()

const current = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', PAGE_COLOR[theme])
  listeners.forEach((notify) => notify())
}

export function setTheme(theme: Theme) {
  apply(theme)
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    // Trình duyệt chặn lưu trữ: theme vẫn đổi cho lần truy cập này.
  }
}

window.addEventListener('storage', (event) => {
  if (event.key === KEY) apply(event.newValue === 'light' ? 'light' : 'dark')
})

export const useTheme = (): Theme =>
  useSyncExternalStore((notify) => {
    listeners.add(notify)
    return () => listeners.delete(notify)
  }, current)
