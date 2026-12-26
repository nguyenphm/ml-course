import { Maximize2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Dialog } from '../Dialog'
import { ScrollArea } from '../ScrollArea'

/** Hình trong bài. Trên điện thoại chữ trong hình rất nhỏ, nên bấm vào thì mở toàn màn hình ở cỡ thật và kéo để xem. */
export function Figure({ src, alt }: { src: string; alt: string }) {
  const image = useRef<HTMLImageElement>(null)
  /** Cỡ thật của hình khi đang mở lớn, tính bằng pixel. */
  const [size, setSize] = useState<{ width: number; height: number }>()
  const close = () => setSize(undefined)
  const enlarge = async () => {
    const node = image.current
    if (!node) return
    // Mạng chậm thì có khi bấm lúc hình chưa về, mà phải có hình mới biết cỡ thật.
    if (!node.naturalWidth) await node.decode().catch(() => {})
    if (node.naturalWidth) setSize({ width: node.naturalWidth, height: node.naturalHeight })
  }

  return (
    <>
      {/* Bấm vào hình chỉ là lối tắt của nút bên dưới, nên hình vẫn là hình với trình đọc màn hình. */}
      <img ref={image} src={src} alt={alt} loading="lazy" className="cursor-zoom-in" onClick={enlarge} />
      <button type="button" className="ml-auto flex min-h-10 items-center gap-1.5 font-sans text-sm text-muted hover:text-text" onClick={enlarge}>
        <Maximize2 size={14} aria-hidden /> Phóng to hình
      </button>
      {createPortal(
        <Dialog open={size !== undefined} onClose={close} label="Hình phóng to" className="h-dvh max-h-none w-screen max-w-none bg-bg">
          {size && (
            // Sự kiện của portal vẫn nổi lên theo cây React: bấm đúp ở đây không được mở chế độ sửa của ô chữ trong notebook.
            <div className="flex h-full flex-col" onDoubleClick={(event) => event.stopPropagation()}>
              <div className="flex items-center justify-between gap-4 border-b border-line py-1.5 pr-2 pl-5 text-sm text-muted">
                <p className="xl:invisible">Kéo để xem các phía của hình.</p>
                <button type="button" className="btn btn-icon" aria-label="Đóng" onClick={close}>
                  <X size={20} aria-hidden />
                </button>
              </div>
              <ScrollArea label="Hình" className="flex min-h-0 flex-1 overflow-auto p-3">
                <img
                  src={src}
                  alt={alt}
                  // Không nhỏ hơn cỡ thật. Màn hình rộng thì phóng tới khi chạm mép ngang hoặc mép dọc.
                  style={{ width: `max(${size.width}px, min(100%, (100dvh - 5rem) * ${size.width / size.height}))` }}
                  className="m-auto max-w-none shrink-0"
                />
              </ScrollArea>
            </div>
          )}
        </Dialog>,
        document.body,
      )}
    </>
  )
}
