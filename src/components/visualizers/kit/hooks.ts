import { useCallback, useEffect, useRef, useState } from 'react'
import { useTheme, type Theme } from '../../../lib/theme'

const COLOR_NAMES = ['bg', 'surface', 'raised', 'line', 'control', 'text', 'muted', 'accent', 'good', 'bad', 's1', 's2', 's3', 's4'] as const
export type ColorName = (typeof COLOR_NAMES)[number]
export type Colors = Record<ColorName, string>
const colorCache = new Map<Theme, Colors>()

/** Màu của theme đang dùng, cho Canvas. SVG và HTML thì dùng thẳng biến CSS. */
export function useColors(): Colors {
  const theme = useTheme()
  let colors = colorCache.get(theme)
  if (!colors) {
    const style = getComputedStyle(document.documentElement)
    colors = Object.fromEntries(COLOR_NAMES.map((name) => [name, style.getPropertyValue(`--${name}`).trim()])) as Colors
    colorCache.set(theme, colors)
  }
  return colors
}

export const hexToRgb = (hex: string): [number, number, number] => {
  const value = parseInt(hex.slice(1), 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}

export const prefersReducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Chiều rộng hiện tại của phần tử, 0 trước lần đo đầu tiên. */
export function useWidth<T extends Element>(): [ref: (node: T | null) => void, width: number] {
  const [width, setWidth] = useState(0)
  const observer = useRef<ResizeObserver>(undefined)
  const ref = useCallback((node: T | null) => {
    observer.current?.disconnect()
    if (!node) return
    setWidth(node.getBoundingClientRect().width)
    observer.current = new ResizeObserver(([entry]) => entry && setWidth(entry.contentRect.width))
    observer.current.observe(node)
  }, [])
  return [ref, width]
}

/** Gọi `onFrame` mỗi khung hình khi `active`, kèm số giây đã trôi qua (tối đa 0,1 để không nhảy khi đổi tab). */
export function useAnimationFrame(active: boolean, onFrame: (seconds: number) => void) {
  const latest = useRef(onFrame)
  useEffect(() => {
    latest.current = onFrame
  })
  useEffect(() => {
    if (!active) return
    let previous = performance.now()
    let id = requestAnimationFrame(function tick(now) {
      latest.current(Math.min(0.1, Math.max(0, now - previous) / 1000))
      previous = now
      id = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(id)
  }, [active])
}

/** Đưa `target` tới giá trị mới một cách mượt mà. Có thể bị ngắt giữa chừng và đi tiếp từ vị trí hiện tại. */
export function useTween(target: number, milliseconds = 260): number {
  const [value, setValue] = useState(target)
  const current = useRef(target)
  useEffect(() => {
    const from = current.current
    if (from === target) return
    const duration = prefersReducedMotion() ? 0 : milliseconds
    const start = performance.now()
    let id = requestAnimationFrame(function tick(now) {
      const t = duration === 0 ? 1 : Math.min(1, Math.max(0, now - start) / duration)
      current.current = t === 1 ? target : from + (target - from) * (1 - (1 - t) ** 3)
      setValue(current.current)
      if (t < 1) id = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(id)
  }, [target, milliseconds])
  return value
}
