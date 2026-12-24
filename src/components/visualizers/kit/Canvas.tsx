import { useLayoutEffect, useRef, type ComponentProps } from 'react'
import { useColors, useWidth, type Colors } from './hooks'

export interface Frame {
  context: CanvasRenderingContext2D
  /** Kích thước theo CSS pixel; tỉ lệ devicePixelRatio đã được áp dụng sẵn. */
  width: number
  height: number
  colors: Colors
}

interface CanvasProps extends ComponentProps<'canvas'> {
  /** Vẽ lại mỗi khi hàm này, kích thước hoặc theme thay đổi. Nên bọc bằng useCallback. */
  draw: (frame: Frame) => void
  /** Rộng / cao. */
  aspect: number
}

export function Canvas({ draw, aspect, className = '', ...props }: CanvasProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [box, width] = useWidth<HTMLDivElement>()
  const colors = useColors()
  const height = Math.round(width / aspect)

  useLayoutEffect(() => {
    const element = canvas.current
    const context = element?.getContext('2d')
    if (!element || !context || width === 0) return
    const ratio = window.devicePixelRatio || 1
    const pixelWidth = Math.round(width * ratio)
    const pixelHeight = Math.round(height * ratio)
    if (element.width !== pixelWidth || element.height !== pixelHeight) {
      element.width = pixelWidth
      element.height = pixelHeight
    }
    context.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0)
    context.clearRect(0, 0, width, height)
    draw({ context, width, height, colors })
  }, [draw, width, height, colors])

  return (
    <div ref={box} style={{ aspectRatio: aspect }}>
      <canvas ref={canvas} className={`block size-full ${className}`} {...props} />
    </div>
  )
}
