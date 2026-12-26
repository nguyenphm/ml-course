import type { DownloadProgress } from '../run/protocol'

/** CDN nén file .wasm còn khoảng 36% kích thước thật; các gói .whl vốn là file nén sẵn nên không nhỏ đi. */
const WASM_RATIO = 0.36
const REPORT_EVERY_MS = 150

async function read(body: ReadableStream<Uint8Array<ArrayBuffer>>, onBytes: (count: number) => void): Promise<Uint8Array<ArrayBuffer>[]> {
  const chunks: Uint8Array<ArrayBuffer>[] = []
  const reader = body.getReader()
  for (let { done, value } = await reader.read(); !done && value; { done, value } = await reader.read()) {
    onBytes(value.byteLength)
    chunks.push(value)
  }
  return chunks
}

/**
 * Thay `fetch` của worker bằng bản có đếm byte cho các file nằm dưới `base`, vì Pyodide không báo đã tải tới đâu.
 * File khác đi qua như cũ.
 */
export function countDownloads(base: string, onProgress: (progress: DownloadProgress) => void) {
  const original = self.fetch.bind(self)
  let loaded = 0
  let total = 0
  let reported = 0
  /** Tăng sau mỗi lần đếm lại, để một file của lượt trước về muộn không cộng nhầm vào lượt này. */
  let round = 0
  const report = () => {
    const now = performance.now()
    if (loaded < total && now - reported < REPORT_EVERY_MS) return
    reported = now
    onProgress({ loaded, total })
  }

  /** Đếm một file theo số byte thật sự đi qua mạng, ghi trong Content-Length. */
  const track = (url: string, response: Response) => {
    const size = Number(response.headers.get('content-length')) || 0
    const ratio = url.endsWith('.wasm') ? WASM_RATIO : 1
    const started = round
    let counted = 0
    const reach = (next: number) => {
      if (started !== round) return
      loaded += next - counted
      counted = next
      report()
    }
    total += size
    return { add: (bytes: number) => reach(Math.min(size, counted + bytes * ratio)), finish: () => reach(size) }
  }

  self.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : input, self.location.href).href
    const { integrity, ...rest } = init ?? {}
    // crypto.subtle chỉ có trên https và localhost. Thiếu nó thì để trình duyệt tự kiểm tra gói, chấp nhận không đếm được.
    if (!url.startsWith(base) || (integrity && !crypto.subtle)) return original(input, init)
    const response = await original(input, rest)
    if (!response.ok || !response.body) return response
    const file = track(url, response)
    if (!integrity) {
      // Đọc một bản sao để đếm; bản chính trả nguyên cho Pyodide, vừa tải vừa biên dịch được.
      read(response.clone().body!, file.add).then(file.finish, () => {})
      return response
    }
    // Đưa `integrity` cho trình duyệt thì nó chỉ trả lời sau khi đã tải xong cả gói, nên phải tự đọc rồi tự kiểm tra mã băm.
    const bytes = await new Blob(await read(response.body, file.add)).arrayBuffer()
    file.finish()
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
    if (`sha256-${btoa(String.fromCharCode(...digest))}` !== integrity) throw new TypeError(`Gói tải về không khớp mã kiểm tra: ${url}`)
    return new Response(bytes, { headers: response.headers })
  }

  return {
    /** Bắt đầu đếm lại cho một lần chạy mới. */
    reset: () => {
      loaded = total = reported = 0
      round += 1
    },
  }
}
