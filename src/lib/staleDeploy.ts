const KEY = 'ml-course:reloaded-at'
const COOLDOWN_MS = 60_000

/**
 * Mỗi lần deploy, tên file JS đổi. Tab đang mở từ trước vẫn đòi file cũ và nhận 404, nên tự tải lại trang một lần
 * để lấy bản mới. Có giới hạn thời gian để không lặp vô hạn khi lỗi do nguyên nhân khác.
 */
export function reloadOnStaleDeploy() {
  window.addEventListener('vite:preloadError', (event) => {
    if (!navigator.onLine) return
    try {
      if (Date.now() - Number(sessionStorage.getItem(KEY) ?? 0) < COOLDOWN_MS) return
      sessionStorage.setItem(KEY, String(Date.now()))
    } catch {
      // Không nhớ được lần tải lại trước thì đừng tự tải lại.
      return
    }
    event.preventDefault()
    location.reload()
  })
}
