/*
  Lớp 5: mở bản đã build bằng Chromium và dùng thử như người học.
  Mỗi lần gọi testBuild kiểm tra một bản build: mọi route ở hai cỡ màn hình, 7 visualizer và các chức năng chung.
*/
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { preview } from 'vite'

const VIEWPORTS = {
  desktop: { viewport: { width: 1440, height: 900 }, theme: 'dark' },
  mobile: { viewport: { width: 390, height: 844 }, theme: 'light', isMobile: true, hasTouch: true },
}
const WORKERS = 4
const PYODIDE_HOST = 'cdn.jsdelivr.net'
const curriculum = JSON.parse(readFileSync(new URL('../../src/data/curriculum.json', import.meta.url), 'utf8'))
export const lessons = curriculum.modules.flatMap((module) => module.lessons)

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

async function newPage(browser, name, errors) {
  const { theme, ...options } = VIEWPORTS[name]
  const context = await browser.newContext({ ...options, acceptDownloads: true })
  // about:blank, trang dùng để buộc tải lại giữa hai route, không có localStorage.
  await context.addInitScript((value) => {
    if (location.protocol === 'http:') localStorage.getItem('ml-course:theme') ?? localStorage.setItem('ml-course:theme', value)
  }, theme)
  const page = await context.newPage()
  page.setDefaultTimeout(15_000)
  watch(page, errors)
  return page
}

// So với cỡ màn hình đã đặt, không so với window.innerWidth: khi giả lập điện thoại, trang bị tràn làm
// innerWidth giãn theo và phép so luôn ra 0.
const overflow = async (page) => (await page.evaluate(() => document.documentElement.scrollWidth)) - page.viewportSize().width

/** Khung cuộn mà bàn phím không tới được: không nhận focus và bên trong cũng không có gì nhận focus. */
const unreachable = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('main *')]
      .filter((node) => {
        const { overflowX, overflowY } = getComputedStyle(node)
        const scrolls = (/auto|scroll/.test(overflowX) && node.scrollWidth > node.clientWidth) || (/auto|scroll/.test(overflowY) && node.scrollHeight > node.clientHeight)
        return scrolls && node.tabIndex < 0 && !node.querySelector('a, button, input, textarea, [tabindex="0"]')
      })
      .map((node) => node.className),
  )

/** Chờ mọi phần tải trễ (nội dung bài, visualizer, font) hiện xong. */
async function settle(page) {
  await page.locator('h1').waitFor()
  await page.waitForFunction(() => !/Đang tải(…| bài học| mô phỏng)/.test(document.querySelector('main')?.innerText ?? ''))
  // Chờ thêm một khung hình để trang phản ứng với font vừa tải.
  await page.evaluate(() => document.fonts.ready.then(() => new Promise((done) => requestAnimationFrame(() => setTimeout(done)))))
}

async function checkLesson(page, lesson, stats) {
  const problems = []
  const main = page.locator('main')
  // Mở hết mục gập lại, để lời giải và kết quả mong đợi cũng được đo độ rộng.
  await page.evaluate(() => document.querySelectorAll('main details').forEach((details) => (details.open = true)))
  if ((await main.locator('.prose > h2').count()) !== 6) problems.push('không hiện đủ 6 phần')
  if ((await main.locator('.katex').count()) === 0) problems.push('không có công thức nào được vẽ')
  if ((await main.locator('.katex-error, [role=alert]').count()) > 0) problems.push('có khối nội dung báo lỗi')

  const shown = await main.locator('[data-visualizer]').evaluateAll((nodes) => nodes.map((node) => node.dataset.visualizer))
  if (shown.join() !== (lesson.visualizerId ?? '')) problems.push(`visualizer đang hiện: "${shown}", cần "${lesson.visualizerId ?? ''}"`)

  const images = main.locator('.prose img')
  for (let i = 0; i < (await images.count()); i++) {
    await images.nth(i).scrollIntoViewIfNeeded()
    const loaded = await images.nth(i).evaluate((image) => image.decode().then(() => image.naturalWidth > 0, () => false))
    if (!loaded) problems.push(`ảnh không hiện: ${await images.nth(i).getAttribute('src')}`)
    stats.images += 1
  }

  const questions = main.getByRole('region', { name: 'Câu hỏi kiểm tra' }).locator('ol > li')
  const count = await questions.count()
  if (count < 3) problems.push(`quiz chỉ có ${count} câu`)
  for (let i = 0; i < count; i++) {
    const options = questions.nth(i).getByRole('button')
    await options.first().click()
    if ((await questions.nth(i).locator('p.text-muted').count()) !== (await options.count())) problems.push(`câu ${i + 1} không hiện đủ giải thích`)
    stats.questions += 1
  }
  if (!/Bạn đúng \d+\/\d+ câu/.test(await main.getByRole('region', { name: 'Câu hỏi kiểm tra' }).innerText())) problems.push('quiz không chấm điểm')
  return problems
}

/** Mở mọi route ở một cỡ màn hình, chia cho vài tab chạy song song. */
async function visitRoutes(browser, url, name, visualizerIds, report) {
  const queue = [
    { path: '/' },
    { path: '/playground' },
    ...visualizerIds.map((id) => ({ path: `/playground?id=${id}` })),
    ...lessons.map((lesson) => ({ path: `/lesson/${lesson.slug}`, lesson })),
  ]
  const known = new Set(['/', '/playground', ...lessons.map(({ slug }) => `/lesson/${slug}`)])
  await Promise.all(
    Array.from({ length: WORKERS }, async () => {
      const errors = []
      const page = await newPage(browser, name, errors)
      for (let route = queue.shift(); route; route = queue.shift()) {
        const problems = []
        try {
          await page.goto('about:blank')
          await page.goto(`${url}#${route.path}`)
          await settle(page)
          if (route.lesson) problems.push(...(await checkLesson(page, route.lesson, report.stats)))
          const extra = await overflow(page)
          if (extra > 2) problems.push(`tràn ngang ${extra}px`)
          const hidden = await unreachable(page)
          if (hidden.length > 0) problems.push(`${hidden.length} khung cuộn không tới được bằng bàn phím, ví dụ class "${hidden[0]}"`)
          const links = await page.locator('a[href^="#/"]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href').slice(1)))
          report.stats.links += links.length
          for (const link of new Set(links)) if (!known.has(link.split('?')[0])) problems.push(`link hỏng: ${link}`)
        } catch (error) {
          problems.push(error.message)
        }
        for (const problem of [...problems, ...errors.splice(0)]) report.fail(`${name} ${route.path}: ${problem}`)
        report.stats.visits += 1
      }
      await page.context().close()
    }),
  )
}

/** Mọi thứ người học nhìn thấy trong visualizer: chữ, giá trị ô nhập, SVG và điểm ảnh của canvas. */
const snapshot = (section) =>
  section.evaluate((node) =>
    JSON.stringify([
      node.innerText,
      [...node.querySelectorAll('input')].map((input) => (input.type === 'checkbox' ? input.checked : input.value)),
      [...node.querySelectorAll('button')].map((button) => button.getAttribute('aria-pressed')),
      [...node.querySelectorAll('svg')].map((svg) => svg.outerHTML),
      [...node.querySelectorAll('canvas')].map((canvas) => canvas.toDataURL()),
    ]),
  )

async function changes(section, what, action, problems) {
  const before = await snapshot(section)
  await action()
  const deadline = Date.now() + 3000
  while ((await snapshot(section)) === before) {
    if (Date.now() > deadline) return void problems.push(`${what}: không có gì thay đổi`)
    await section.page().waitForTimeout(40)
  }
}

const button = (section, name) => section.getByRole('button', { name })
const drag = async (page, locator, dx, dy) => {
  await locator.scrollIntoViewIfNeeded()
  const box = await locator.boundingBox()
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + dx, y + dy, { steps: 5 })
  await page.mouse.up()
}

/** Thao tác đặc trưng của từng visualizer: nút Play, kéo và bấm thẳng vào hình. */
const SCENARIOS = {
  'linear-transform': async ({ page, section, expect }) => {
    await expect('Phát', () => button(section, 'Phát').click())
    await expect('kéo vector î', () => drag(page, section.locator('svg circle[r="26"]').first(), -50, -40))
  },
  'probability-mle-map': async ({ section, expect }) => {
    await expect('lấy thêm dữ liệu', () => button(section, /điểm dữ liệu/).last().click())
  },
  'optimizer-arena': async ({ section, expect }) => {
    await expect('Một bước', () => button(section, 'Một bước').click())
    await expect('Chạy', () => section.locator('.btn-primary').click())
    await section.page().waitForTimeout(300)
    await expect('bấm vào bề mặt loss', () => section.locator('canvas').last().click({ position: { x: 60, y: 60 } }))
  },
  'decision-boundary': async ({ section, expect }) => {
    const field = section.getByRole('application')
    await expect('bấm để thêm điểm', () => field.click({ position: { x: 40, y: 40 } }))
    await expect('chuột phải để thêm điểm lớp kia', () => field.click({ button: 'right', position: { x: 80, y: 60 } }))
    await expect('thêm điểm bằng bàn phím', async () => {
      await field.press('ArrowRight')
      await field.press('2')
    })
  },
  'backprop-stepper': async ({ section, expect }) => {
    for (const name of ['Forward step', 'Backward step']) {
      const next = button(section, name)
      for (let i = 0; i < 40 && (await next.isEnabled()); i++) await expect(name, () => next.click())
    }
    await expect('Cập nhật trọng số', () => button(section, /Cập nhật trọng số/).click())
  },
  'self-attention': async ({ section, expect }) => {
    const tokens = section.getByRole('group', { name: 'Chọn token đang hỏi' }).getByRole('button')
    await expect('chọn token đầu', () => tokens.first().click())
    await expect('chọn token cuối', () => tokens.last().click())
  },
  'serving-memory': async ({ section, expect }) => {
    await expect('preset 70B', () => button(section, /70B/).click())
    if (!/OOM/.test(await section.innerText())) throw new Error('Llama 3 70B phải báo OOM trên GPU 24 GiB')
  },
}

async function exerciseVisualizer(page, url, id, stats) {
  const problems = []
  await page.goto('about:blank')
  await page.goto(`${url}#/playground?id=${id}`)
  await settle(page)
  const section = page.locator(`[data-visualizer="${id}"]`)
  const expect = async (what, action) => {
    stats.actions += 1
    await changes(section, what, action, problems)
  }
  await SCENARIOS[id]({ page, section, expect })

  // Slider phản ứng ở cả hai đầu của khoảng giá trị.
  const sliders = section.locator('input[type=range]')
  for (let i = 0; i < (await sliders.count()); i++) {
    const slider = sliders.nth(i)
    const atMax = await slider.evaluate((input) => input.value === input.max)
    await expect(`slider ${i + 1}`, () => slider.press(atMax ? 'Home' : 'End'))
    await expect(`slider ${i + 1}`, () => slider.press(atMax ? 'End' : 'Home'))
  }
  const toggles = section.locator('input[type=checkbox]')
  for (let i = 0; i < (await toggles.count()); i++) {
    await expect(`checkbox ${i + 1}`, () => toggles.nth(i).click())
    await toggles.nth(i).click()
  }
  // Bấm lần lượt mọi nút: tìm crash và số vô nghĩa, không đòi trạng thái phải đổi (ví dụ nút đang được chọn).
  const buttons = section.locator('button')
  for (let i = 0; i < (await buttons.count()); i++) {
    if (!(await buttons.nth(i).isEnabled())) continue
    await buttons.nth(i).click()
    stats.actions += 1
    const bad = /NaN|undefined|Infinity|gặp lỗi/.exec(await section.innerText())
    if (bad) problems.push(`hiện "${bad[0]}" sau khi bấm nút ${i + 1}`)
  }
  const extra = await overflow(page)
  if (extra > 2) problems.push(`tràn ngang ${extra}px`)
  return problems
}

/** Tìm kiếm, theme, drawer, lưu tiến độ, ghi chú, xuất JSON, link tới một mục và trang 404. */
const FEATURES = {
  'tìm kiếm bằng Ctrl+K, gõ không dấu': async (page, url) => {
    await page.goto(url)
    await settle(page)
    await page.keyboard.press('Control+k')
    await page.keyboard.type('dao ham')
    await page.getByRole('listbox').getByRole('option').first().waitFor()
    await page.keyboard.press('Enter')
    await page.waitForURL(/#\/lesson\//)
  },
  'đánh dấu đã học xong và ghi chú còn nguyên sau khi tải lại': async (page, url) => {
    await page.goto(`${url}#/lesson/${lessons[0].slug}`)
    await settle(page)
    await page.getByRole('button', { name: 'Đánh dấu đã học xong' }).click()
    await page.locator('textarea').fill('ghi chú thử')
    await page.waitForFunction(() => localStorage.getItem('ml-course:progress')?.includes('ghi chú thử'))
    await page.reload()
    await settle(page)
    await page.getByRole('button', { name: /Đã học xong/ }).waitFor()
    if ((await page.locator('textarea').inputValue()) !== 'ghi chú thử') throw new Error('mất ghi chú')
  },
  'xuất tiến độ ra JSON': async (page, url) => {
    await page.goto(`${url}#/lesson/${lessons[0].slug}`)
    await settle(page)
    await page.getByRole('button', { name: 'Đánh dấu đã học xong' }).click()
    await page.getByRole('button', { name: /Dữ liệu học tập/ }).click()
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('dialog[open] .btn-primary').click()])
    const data = JSON.parse(readFileSync(await download.path(), 'utf8'))
    if (data.app !== 'ml-course' || !data.completed[lessons[0].slug]) throw new Error('file xuất thiếu dữ liệu')
  },
  'đổi theme và giữ sau khi tải lại': async (page, url) => {
    await page.goto(url)
    await settle(page)
    await page.getByRole('button', { name: 'Chuyển sang giao diện sáng' }).click()
    await page.reload()
    if ((await page.locator('html').getAttribute('data-theme')) !== 'light') throw new Error('theme không được lưu')
  },
  'link tới một mục trong bài': async (page, url) => {
    await page.goto(`${url}#/lesson/${lessons[0].slug}?muc=kiem-tra-hieu-bai`)
    await settle(page)
    await page.waitForFunction(() => Math.abs(document.getElementById('kiem-tra-hieu-bai')?.getBoundingClientRect().top ?? 1e9) < 300)
  },
  'địa chỉ không tồn tại hiện trang báo lỗi, không trắng trang': async (page, url) => {
    await page.goto(`${url}#/lesson/khong-co-bai-nay`)
    await page.locator('h1').waitFor()
  },
}

async function drawerOnMobile(page, url) {
  await page.goto(url)
  await settle(page)
  await page.getByRole('button', { name: 'Mở lộ trình khóa học' }).click()
  await page.locator('dialog[open] a[href^="#/lesson/"]').first().click()
  await page.waitForURL(/#\/lesson\//)
  await page.waitForFunction(() => !document.querySelector('dialog[open]'))
}

/** Bấm nút Chạy. `blocked`: chặn CDN để xem phần dự phòng khi offline. */
async function runPython(browser, url, blocked) {
  const page = await newPage(browser, 'desktop', [])
  try {
    if (blocked) await page.context().route(`https://${PYODIDE_HOST}/**`, (route) => route.abort())
    await page.goto(`${url}#/lesson/numpy-va-vectorization`)
    await settle(page)
    const block = page.locator('figure', { has: page.getByRole('button', { name: 'Chạy', exact: true }) }).first()
    const expected = await block.locator('details pre').textContent()
    await block.getByRole('button', { name: 'Chạy', exact: true }).click()
    const status = page.getByText(/Kết quả chạy trong trình duyệt|Không tải được Python|Python báo lỗi/).first()
    await status.waitFor({ timeout: 180_000 })
    const figure = page.locator('figure', { has: status }).first()
    return {
      status: await status.innerText(),
      matches: (await figure.locator('p[aria-live] + * pre').textContent()).trimEnd() === expected.trimEnd(),
      fallbackOpen: await figure.locator('details').evaluate((details) => details.open),
    }
  } finally {
    await page.context().close()
  }
}

export async function testBuild({ outDir, base, visualizerIds, full }) {
  const failures = []
  const report = {
    fail: (message) => failures.push(`[${base}] ${message}`),
    stats: { visits: 0, links: 0, images: 0, questions: 0, actions: 0, visualizers: 0, features: 0 },
  }
  const server = await preview({ base, logLevel: 'silent', build: { outDir }, preview: { port: 0, host: '127.0.0.1' } })
  const url = `http://127.0.0.1:${server.httpServer.address().port}${base}`
  const browser = await chromium.launch()
  let pyodide
  try {
    for (const name of Object.keys(VIEWPORTS)) await visitRoutes(browser, url, name, visualizerIds, report)

    if (full) {
      const attempt = async (viewport, label, action) => {
        const errors = []
        const page = await newPage(browser, viewport, errors)
        try {
          errors.push(...((await action(page)) ?? []))
        } catch (error) {
          errors.push(error.message)
        }
        await page.context().close()
        for (const error of errors) report.fail(`${viewport} ${label}: ${error}`)
      }
      for (const viewport of Object.keys(VIEWPORTS)) {
        await Promise.all(
          visualizerIds.map(async (id) => {
            await attempt(viewport, `visualizer ${id}`, (page) => exerciseVisualizer(page, url, id, report.stats))
            report.stats.visualizers += 1
          }),
        )
      }
      for (const [label, action] of Object.entries(FEATURES)) {
        await attempt('desktop', label, (page) => action(page, url))
        report.stats.features += 1
      }
      await attempt('mobile', 'drawer trên mobile', (page) => drawerOnMobile(page, url))
      report.stats.features += 1

      const offline = await runPython(browser, url, true)
      if (!/Không tải được/.test(offline.status) || !offline.fallbackOpen) report.fail('nút Chạy khi không có mạng: không mở kết quả mong đợi')
      report.stats.features += 1

      const online = await runPython(browser, url, false)
      // Không có mạng tới CDN thì chưa kết luận được gì, nên ghi "chưa kiểm tra" chứ không ghi đạt.
      if (/Không tải được/.test(online.status)) pyodide = `chưa kiểm tra được: máy chạy hậu kiểm không tới được ${PYODIDE_HOST}`
      else if (!online.matches) report.fail(`nút Chạy: "${online.status}", output khác kết quả mong đợi`)
      else pyodide = 'đạt: output trong trình duyệt khớp kết quả mong đợi'
    }
  } finally {
    await browser.close()
    await server.close()
  }
  return { failures, stats: report.stats, pyodide }
}
