/*
  Phần dùng chung khi mở bản đã build bằng Chromium: dựng server, mở trang, ghi lỗi, chờ trang tải xong.
*/
import { chromium } from 'playwright'
import { preview } from 'vite'

export const PYODIDE_HOST = 'cdn.jsdelivr.net'
export const VIEWPORTS = {
  desktop: { viewport: { width: 1440, height: 900 }, theme: 'dark' },
  mobile: { viewport: { width: 390, height: 844 }, theme: 'light', isMobile: true, hasTouch: true },
}

/** Phục vụ một bản build, mở trình duyệt, chạy `action(browser, url)` rồi dọn dẹp. */
export async function withSite({ base, outDir }, action) {
  const server = await preview({ base, logLevel: 'silent', build: { outDir }, preview: { port: 0, host: '127.0.0.1' } })
  const browser = await chromium.launch()
  try {
    return await action(browser, `http://127.0.0.1:${server.httpServer.address().port}${base}`)
  } finally {
    await browser.close()
    await server.close()
  }
}

/** Ghi lại mọi lỗi mà trang gây ra, kể cả file tĩnh không tải được. */
function watch(page, errors) {
  page.on('console', (message) => message.type() === 'error' && errors.push(`console.error: ${message.text()}`))
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
  page.on('response', (response) => response.status() >= 400 && errors.push(`HTTP ${response.status()}: ${response.url()}`))
  page.on('requestfailed', (request) => {
    // Rời trang khi một file đang tải thì trình duyệt tự hủy, đó không phải lỗi.
    if (request.failure()?.errorText !== 'net::ERR_ABORTED') errors.push(`tải hỏng: ${request.url()}`)
  })
}

const THUMBNAIL = '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360"><rect width="480" height="360" fill="#456"/></svg>'

export async function newPage(browser, name, errors) {
  const { theme, ...options } = VIEWPORTS[name]
  const context = await browser.newContext({ ...options, acceptDownloads: true })
  // about:blank, trang dùng để buộc tải lại giữa hai route, không có localStorage.
  await context.addInitScript((value) => {
    if (location.protocol === 'http:' && localStorage.getItem('ml-course:theme') === null) localStorage.setItem('ml-course:theme', value)
  }, theme)
  // Ảnh bìa và trình phát của YouTube được thay bằng bản giả: lớp 4 đã hỏi YouTube về từng video, còn ở đây
  // chỉ kiểm tra trang của khóa học.
  await context.route('https://i.ytimg.com/**', (route) => route.fulfill({ contentType: 'image/svg+xml', body: THUMBNAIL }))
  await context.route('https://www.youtube-nocookie.com/**', (route) => route.fulfill({ contentType: 'text/html', body: '<title>video</title>' }))
  const page = await context.newPage()
  page.setDefaultTimeout(15_000)
  watch(page, errors)
  return page
}

/** Chờ mọi phần tải trễ (nội dung, mô phỏng, trình soạn code, font) hiện xong. */
export async function settle(page) {
  await page.locator('h1, [data-cell]').first().waitFor()
  await page.waitForFunction(() => !/^Đang (tải|tạo notebook)/m.test(document.querySelector('main')?.innerText ?? ''))
  // Chờ thêm một khung hình để trang phản ứng với font vừa tải.
  await page.evaluate(() => document.fonts.ready.then(() => new Promise((done) => requestAnimationFrame(() => setTimeout(done)))))
}

/** Mở một route từ đầu, không giữ gì của trang trước ngoài localStorage. */
export async function open(page, url, path) {
  await page.goto('about:blank')
  await page.goto(`${url}#${path}`)
  await settle(page)
}

/** Đọc một khối code: trạng thái, kết quả vừa chạy và kết quả ghi trong bài. Bảng được đọc theo từng hàng. */
export const readBlock = (block) =>
  block.evaluate((node) => {
    const read = (root) =>
      [...(root?.querySelectorAll('pre, tr, p.text-xs') ?? [])]
        .map((item) => (item.matches('tr') ? `${[...item.cells].map((cell) => cell.textContent).join(' | ')}\n` : item.textContent))
        .join('')
        .trimEnd()
    const text = (selector) => node.querySelector(selector)?.textContent ?? ''
    return { title: text('figcaption > span'), status: text('p[aria-live]'), actual: read(node.querySelector('p[aria-live] + div')), expected: read(node.querySelector('details')) }
  })

/** Thay toàn bộ code trong một khung soạn bằng cách dán, nhanh hơn gõ và không bị tự thụt dòng. */
export async function setCode(editor, code) {
  await editor.click()
  await editor.press('ControlOrMeta+a')
  await editor.evaluate((node, text) => {
    const clipboardData = new DataTransfer()
    clipboardData.setData('text/plain', text)
    node.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }))
  }, code)
}
