/*
  Lớp 5: mở bản đã build bằng Chromium và dùng thử như người học.
  Mỗi lần gọi testBuild kiểm tra một bản build: mở mọi trang. Với `full` thì mở ở cả hai cỡ màn hình, và dùng thử
  7 mô phỏng, các chức năng chung, phần chạy SQL và phần chạy Python thật. `only` giới hạn lại ở những trang và chức năng có
  tên chứa chuỗi đó, để chạy lại đúng chỗ vừa sửa.
*/
import { readFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { parseExercise, referenceCode } from '../../src/lib/content/exercise.ts'
import { parseProblemSet } from '../../src/lib/content/problemSet.ts'
import { questionsOf } from '../../src/lib/content/quiz.ts'
import { slugify } from '../../src/lib/text.ts'
import { buildIndex, readContent } from '../content-index.ts'
import { newPage, open, PYODIDE_HOST, readBlock, setCode, settle, VIEWPORTS, withSite } from './browser.mjs'

// Phần lớn thời gian là chờ trang tải chứ không phải tính toán, nên mở nhiều tab hơn số nhân CPU.
const WORKERS = availableParallelism() * 2
const json = (name) => JSON.parse(readFileSync(new URL(`../../src/data/${name}`, import.meta.url), 'utf8'))
const lessons = json('curriculum.json').modules.flatMap((module) => module.lessons)
const glossary = json('glossary.json')
const playlists = json('playlists.json')
const index = buildIndex()
const contentOf = (folder, id) => readContent(folder).find((file) => file.id === id).text
const visualizerIds = [...readFileSync(new URL('../../src/components/visualizers/registry.ts', import.meta.url), 'utf8').matchAll(/^ {4}id: '([\w-]+)'/gm)].map((match) => match[1])

// ---------------------------------------------------------------------------------------------
// Mở mọi trang.

const ROUTES = [
  ...['/', '/practice', '/practice?loai=toan', '/practice?loai=on-lai', '/notebook', '/videos', '/videos?loai=khoa-hoc', '/playground', '/glossary', '/resources'].map((path) => ({ path })),
  ...visualizerIds.map((id) => ({ path: `/playground?id=${id}` })),
  ...lessons.map((lesson) => ({ path: `/lesson/${lesson.slug}`, check: (page, stats) => checkLesson(page, lesson, stats) })),
  ...index.exercises.map(({ id }) => ({ path: `/practice/${id}`, check: checkExercise })),
  ...index.problemSets.map(({ id, count }) => ({ path: `/problems/${id}`, check: (page) => expectCount(page.locator('main form, main button[aria-pressed]'), count) })),
  ...index.formulaTopics.map(({ id, names }) => ({ path: `/formulas?chuong=${id}`, check: (page) => expectCount(page.locator('main article'), names.length) })),
  // Mở bài thành notebook: một bài nhập môn, một bài SQL, một bài có PyTorch, một dự án.
  ...['python-list-dict-chuoi', 'sql-gom-nhom', 'pytorch-va-training-loop', 'du-an-tong-ket'].map((slug) => ({ path: `/notebook?bai=${slug}`, check: checkNotebook })),
]
/** Trang mà link trong khóa học được phép trỏ tới, không kể phần sau dấu hỏi (check-content đã kiểm tra phần đó). */
const known = new Set([
  '/', '/practice', '/notebook', '/formulas', '/videos', '/playground', '/glossary', '/resources',
  ...lessons.map(({ slug }) => `/lesson/${slug}`),
  ...index.exercises.map(({ id }) => `/practice/${id}`),
  ...index.problemSets.map(({ id }) => `/problems/${id}`),
])

async function expectCount(locator, wanted) {
  const count = await locator.count()
  return count >= wanted ? [] : [`chỉ hiện ${count}/${wanted} mục`]
}

async function checkLesson(page, lesson, stats) {
  const problems = []
  const main = page.locator('main')
  const sections = await main.locator('.prose > h2').count()
  if (lesson.kind === undefined ? sections !== 6 : sections < 3) problems.push(`hiện ${sections} phần`)
  if ((await main.locator('section[aria-labelledby="tu-moi"] details').count()) === 0) problems.push('thiếu thẻ ôn từ mới')

  const shown = await main.locator('[data-visualizer]').evaluateAll((nodes) => nodes.map((node) => node.dataset.visualizer))
  if (shown.join() !== (lesson.visualizerId ?? '')) problems.push(`visualizer đang hiện: "${shown}", cần "${lesson.visualizerId ?? ''}"`)

  const images = main.locator('.prose img[src*="/images/"]')
  for (let i = 0; i < (await images.count()); i++) {
    await images.nth(i).scrollIntoViewIfNeeded()
    const loaded = await images.nth(i).evaluate((image) => image.decode().then(() => image.naturalWidth > 0, () => false))
    if (!loaded) problems.push(`ảnh không hiện: ${await images.nth(i).getAttribute('src')}`)
    stats['ảnh đã tải'] += 1
  }

  const quiz = main.getByRole('region', { name: 'Câu hỏi kiểm tra' })
  const questions = quiz.locator('ol > li')
  const count = await questions.count()
  if (count < 3) problems.push(`quiz chỉ có ${count} câu`)
  for (let i = 0; i < count; i++) {
    const options = questions.nth(i).getByRole('button')
    await options.first().click()
    if ((await questions.nth(i).locator('p.text-muted').count()) !== (await options.count())) problems.push(`câu ${i + 1} không hiện đủ giải thích`)
    stats['lượt trả lời quiz'] += 1
  }
  if (!/Bạn đúng \d+\/\d+ câu/.test(await quiz.innerText())) problems.push('quiz không chấm điểm')
  return problems
}

async function checkExercise(page) {
  await page.locator('.cm-content').waitFor()
  return expectCount(page.getByRole('button', { name: 'Chấm bài' }), 1)
}

async function checkNotebook(page) {
  await page.waitForURL(/id=bai-/)
  await page.locator('[data-cell]').first().waitFor()
  return expectCount(page.locator('[data-cell]'), 10)
}

// So với cỡ màn hình đã đặt, không so với window.innerWidth: khi giả lập điện thoại, trang bị tràn làm
// innerWidth giãn theo và phép so luôn ra 0.
const overflow = async (page) => (await page.evaluate(() => document.documentElement.scrollWidth)) - page.viewportSize().width

/** Khung cuộn mà bàn phím không tới được: không nhận focus và bên trong cũng không có gì nhận focus. Bỏ qua tràn từ 4px trở xuống như `ScrollArea`. */
const unreachable = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('main *')]
      .filter((node) => {
        const { overflowX, overflowY } = getComputedStyle(node)
        const scrolls = (/auto|scroll/.test(overflowX) && node.scrollWidth > node.clientWidth + 4) || (/auto|scroll/.test(overflowY) && node.scrollHeight > node.clientHeight + 4)
        return scrolls && node.tabIndex < 0 && !node.querySelector('a, button, input, textarea, [contenteditable="true"], [tabindex="0"]')
      })
      .map((node) => node.className),
  )

/** Mở các trang ở một cỡ màn hình, chia cho nhiều tab chạy song song. */
async function visitRoutes(browser, url, name, routes, fail, stats) {
  const queue = [...routes]
  await Promise.all(
    Array.from({ length: WORKERS }, async () => {
      const errors = []
      const page = await newPage(browser, name, errors)
      for (let route = queue.shift(); route; route = queue.shift()) {
        const problems = []
        try {
          await open(page, url, route.path)
          // Mở hết mục gập lại, để lời giải và kết quả mong đợi cũng được đo độ rộng.
          await page.evaluate(() => document.querySelectorAll('main details').forEach((details) => (details.open = true)))
          if (route.check) problems.push(...(await route.check(page, stats)))
          if ((await page.locator('main :is(.katex-error, [role=alert])').count()) > 0) problems.push('có khối nội dung báo lỗi')
          const extra = await overflow(page)
          if (extra > 2) problems.push(`tràn ngang ${extra}px`)
          const hidden = await unreachable(page)
          if (hidden.length > 0) problems.push(`${hidden.length} khung cuộn không tới được bằng bàn phím, ví dụ class "${hidden[0]}"`)
          const links = await page.locator('a[href^="#/"]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href').slice(1)))
          stats['link kiểm tra trên trang'] += links.length
          for (const link of new Set(links)) if (!known.has(link.split('?')[0])) problems.push(`link hỏng: ${link}`)
        } catch (error) {
          problems.push(error.message)
        }
        for (const problem of [...problems, ...errors.splice(0)]) fail(`${name} ${route.path}: ${problem}`)
        stats['lượt mở trang'] += 1
      }
      await page.context().close()
    }),
  )
}

// ---------------------------------------------------------------------------------------------
// 7 mô phỏng.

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
  await open(page, url, `/playground?id=${id}`)
  const section = page.locator(`[data-visualizer="${id}"]`)
  const expect = async (what, action) => {
    stats['thao tác trên mô phỏng'] += 1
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
    stats['thao tác trên mô phỏng'] += 1
    const bad = /NaN|undefined|Infinity|gặp lỗi/.exec(await section.innerText())
    if (bad) problems.push(`hiện "${bad[0]}" sau khi bấm nút ${i + 1}`)
  }
  const extra = await overflow(page)
  if (extra > 2) problems.push(`tràn ngang ${extra}px`)
  return problems
}

// ---------------------------------------------------------------------------------------------
// Các chức năng không cần Python. Mỗi việc chạy trong một trình duyệt trống.

const assert = (condition, message) => {
  if (!condition) throw new Error(message)
}

const FEATURES = {
  'tìm kiếm bằng Ctrl+K, gõ không dấu': async (page, url) => {
    await open(page, url, '/')
    await page.keyboard.press('Control+k')
    await page.keyboard.type('dao ham')
    await page.getByRole('listbox').getByRole('option').first().waitFor()
    await page.keyboard.press('Enter')
    await page.waitForURL(/#\/lesson\//)
  },
  'đánh dấu đã học xong và ghi chú còn nguyên sau khi tải lại': async (page, url) => {
    await open(page, url, `/lesson/${lessons[0].slug}`)
    const note = page.getByRole('textbox', { name: 'Ghi chú của bạn' })
    await page.getByRole('button', { name: 'Đánh dấu đã học xong' }).click()
    await note.fill('ghi chú thử')
    await page.waitForFunction(() => localStorage.getItem('ml-course:progress')?.includes('ghi chú thử'))
    await page.reload()
    await settle(page)
    await page.getByRole('button', { name: /Đã học xong/ }).waitFor()
    assert((await note.inputValue()) === 'ghi chú thử', 'mất ghi chú')
  },
  'xuất tiến độ ra JSON': async (page, url) => {
    await open(page, url, `/lesson/${lessons[0].slug}`)
    await page.getByRole('button', { name: 'Đánh dấu đã học xong' }).click()
    await page.getByRole('button', { name: /Dữ liệu học tập/ }).click()
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('dialog[open] .btn-primary').click()])
    const data = JSON.parse(readFileSync(await download.path(), 'utf8'))
    assert(data.app === 'ml-course' && JSON.stringify(data).includes(lessons[0].slug), 'file xuất thiếu dữ liệu')
  },
  'đổi theme và giữ sau khi tải lại': async (page, url) => {
    await open(page, url, '/')
    await page.getByRole('button', { name: 'Chuyển sang giao diện sáng' }).click()
    await page.reload()
    assert((await page.locator('html').getAttribute('data-theme')) === 'light', 'theme không được lưu')
  },
  'link tới một mục trong bài': async (page, url) => {
    await open(page, url, `/lesson/${lessons[0].slug}?muc=kiem-tra-hieu-bai`)
    await page.waitForFunction(() => Math.abs(document.getElementById('kiem-tra-hieu-bai')?.getBoundingClientRect().top ?? 1e9) < 300)
  },
  'địa chỉ không tồn tại hiện trang báo lỗi, không trắng trang': async (page, url) => {
    for (const path of ['/lesson/khong-co-bai-nay', '/practice/khong-co', '/problems/khong-co', '/khong-co-trang-nay']) {
      await open(page, url, path)
      await page.getByRole('main').getByRole('link').first().waitFor()
    }
  },
  'sửa code trong bài, tải lại vẫn còn, rồi khôi phục': async (page, url) => {
    await open(page, url, '/lesson/python-bien-va-kieu-du-lieu')
    const block = page.locator('figure', { has: page.getByRole('button', { name: 'Chạy', exact: true }) }).first()
    await block.getByRole('button', { name: 'Sửa', exact: true }).click()
    await setCode(block.locator('.cm-content'), 'print("mình đã sửa")')
    await block.getByText('bạn đã sửa').waitFor()
    await page.waitForFunction(() => JSON.stringify(localStorage).includes('mình đã sửa'))
    await page.reload()
    await settle(page)
    await block.getByText('mình đã sửa').waitFor()
    await block.getByRole('button', { name: 'Khôi phục' }).click()
    await block.getByText('mình đã sửa').waitFor({ state: 'detached' })
    await block.getByRole('button', { name: 'Hoàn tác' }).click()
    await block.getByText('mình đã sửa').waitFor()
  },
  'bài toán: báo sai, báo đúng, nhớ bài đã làm': async (page, url) => {
    const { id } = index.problemSets[0]
    const { problems } = parseProblemSet(id, contentOf('problem-sets', id))
    const problem = problems.find(({ answers }) => answers.length > 0 && answers.every(({ kind }) => kind === 'cells'))
    await open(page, url, `/problems/${id}`)
    const card = page.locator(`section[aria-labelledby="${problem.id}"]`)
    const inputs = card.locator('form input[type=text]')
    const cells = problem.answers.flatMap(({ cells: rows }) => rows.flat())
    for (let i = 0; i < cells.length; i++) await inputs.nth(i).fill('123456')
    await card.getByRole('button', { name: 'Kiểm tra' }).click()
    await card.getByText('Chưa đúng').waitFor()
    for (let i = 0; i < cells.length; i++) await inputs.nth(i).fill(cells[i])
    await card.getByRole('button', { name: 'Kiểm tra' }).click()
    await card.getByText('Chính xác!').waitFor()
    await page.reload()
    await settle(page)
    await card.getByRole('button', { name: 'Bỏ đánh dấu đã làm' }).waitFor()
  },
  'câu quiz trả lời sai được giữ lại để ôn, trả lời đúng thì bỏ ra': async (page, url) => {
    const [{ slug }] = lessons
    const [[, question]] = questionsOf(contentOf('lessons', slug))
    const correct = question.options.findIndex((option) => option.correct)
    const count = page.getByRole('button', { name: /^Câu cần ôn lại/ })
    await open(page, url, `/lesson/${slug}`)
    // Các lựa chọn hiện theo thứ tự ngẫu nhiên, data-choice là vị trí trong file.
    await page.getByRole('region', { name: 'Câu hỏi kiểm tra' }).locator('ol > li').first().locator(`[data-choice="${correct === 0 ? 1 : 0}"]`).click()
    await open(page, url, '/')
    await page.getByRole('link', { name: 'Ôn lại 1 câu từng làm sai' }).click()
    await count.filter({ hasText: '(1)' }).waitFor()
    await page.getByRole('main').locator('section li').first().locator(`[data-choice="${correct}"]`).click()
    await count.filter({ hasText: '(0)' }).waitFor()
    await page.getByLabel('Đáp án đúng').waitFor()
  },
  'bộ lọc còn nguyên khi bấm Back và khi tải lại trang': async (page, url) => {
    const pressed = (name) => page.getByRole('button', { name, exact: true, pressed: true })
    await open(page, url, '/practice')
    await page.getByRole('button', { name: 'Khó', exact: true }).click()
    await page.getByRole('checkbox', { name: 'Chỉ hiện bài chưa giải' }).check()
    await page.getByRole('main').locator('section li a').first().click()
    await page.waitForURL(/#\/practice\/[a-z]/)
    await page.goBack()
    await pressed('Khó').waitFor()
    assert(await page.getByRole('checkbox', { name: 'Chỉ hiện bài chưa giải' }).isChecked(), 'mất lựa chọn chỉ hiện bài chưa giải')
    await open(page, url, '/videos')
    await page.getByRole('button', { name: 'Tiếng Việt', exact: true }).click()
    await page.getByRole('button', { name: '3', exact: true }).click()
    await page.reload()
    await settle(page)
    await pressed('Tiếng Việt').waitFor()
    await pressed('3').waitFor()
  },
  'tra thuật ngữ bằng tiếng Việt không dấu': async (page, url) => {
    await open(page, url, '/glossary')
    await page.getByRole('searchbox', { name: 'Tìm thuật ngữ' }).fill('hoc vet')
    await page.locator('dt', { hasText: 'overfitting' }).waitFor()
    assert((await page.locator('dt').count()) < glossary.length / 4, 'ô tìm không lọc danh sách')
  },
  'tìm công thức rồi nhảy tới đúng thẻ': async (page, url) => {
    const { id, names } = index.formulaTopics.at(-1)
    await open(page, url, '/formulas')
    await page.getByRole('searchbox', { name: 'Tìm công thức' }).fill(names[0])
    await page.getByRole('main').getByRole('link', { name: names[0], exact: true }).click()
    await page.waitForURL((address) => address.href.includes(`chuong=${id}&muc=${slugify(names[0])}`))
    await page.locator(`article[id="${slugify(names[0])}"]`).waitFor()
  },
  'mở video và khóa học ngay trên trang': async (page, url) => {
    const player = page.locator('dialog[open] iframe')
    await open(page, url, '/videos')
    await page.locator('main li button').first().click()
    const [slug] = Object.keys(index.videos).filter((name) => name === lessons[0].slug)
    const first = index.videos[slug].find(({ youtubeId }) => youtubeId)
    assert((await player.getAttribute('src')).includes(first.youtubeId), 'trình phát mở nhầm video')
    await page.getByRole('button', { name: 'Đóng', exact: true }).click()
    await player.waitFor({ state: 'detached' })
    await page.getByRole('button', { name: /Khóa học trọn bộ/ }).click()
    await page.locator('main li button').first().click()
    const source = await player.getAttribute('src')
    assert(playlists.some(({ id }) => source.includes(`list=${id}`)), `trình phát không mở danh sách phát: ${source}`)
  },
  'notebook tự lưu và tải về được dưới dạng .ipynb': async (page, url) => {
    await open(page, url, '/notebook')
    await page.getByRole('button', { name: /Notebook trống/ }).click()
    await setCode(page.locator('[data-cell] .cm-content').first(), 'x = 1')
    await page.waitForFunction(() => localStorage.getItem('ml-course:notebooks')?.includes('x = 1'))
    await page.reload()
    await page.locator('[data-cell]', { hasText: 'x = 1' }).waitFor()
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Tải .ipynb' }).click()])
    const { nbformat, cells } = JSON.parse(readFileSync(await download.path(), 'utf8'))
    assert(nbformat === 4 && cells[0].source.join('') === 'x = 1', 'file .ipynb sai nội dung')
  },
}

async function drawerOnMobile(page, url) {
  await open(page, url, '/')
  const lesson = page.locator('dialog[open] a[href^="#/lesson/"]').first()
  const closed = () => page.waitForFunction(() => !document.querySelector('dialog[open]'))
  await page.getByRole('button', { name: 'Mở menu' }).click()
  await lesson.click()
  await page.waitForURL(/#\/lesson\//)
  await closed()
  // Bấm vào chính bài đang mở thì địa chỉ không đổi, nhưng drawer vẫn phải đóng.
  await page.getByRole('button', { name: 'Mở menu' }).click()
  await lesson.click()
  await closed()
}

/** Chữ trong hình rất nhỏ ở 390px, nên phải mở lớn được ít nhất tới cỡ thật. Mạng chậm, bấm trước khi hình về cũng phải mở. */
async function enlargeFigure(page, url) {
  const { slug } = lessons.find((lesson) => contentOf('lessons', lesson.slug).includes('](/images/'))
  await page.route('**/images/**', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    await route.continue()
  })
  await open(page, url, `/lesson/${slug}`)
  await page.getByRole('button', { name: 'Phóng to hình' }).first().click()
  const image = page.locator('dialog[open] img')
  await image.waitFor()
  const { shown, natural } = await image.evaluate(async (node) => {
    await node.decode()
    return { shown: node.getBoundingClientRect().width, natural: node.naturalWidth }
  })
  assert(shown >= natural - 1, `hình phóng to rộng ${shown}px, cỡ thật là ${natural}px`)
  await page.getByRole('button', { name: 'Đóng', exact: true }).click()
  await image.waitFor({ state: 'detached' })
}

/** Nút Mục lục nổi trên trang: ẩn lúc đọc xuống để không che chữ, hiện lại khi cuộn lên, bấm một mục thì nhảy tới đó. */
async function sectionsButton(page, url) {
  for (const path of [`/lesson/${lessons[0].slug}`, `/problems/${index.problemSets[0].id}`]) {
    await open(page, url, path)
    const button = page.getByRole('button', { name: 'Mục lục', exact: true })
    const scrollThen = async (pixels, opacity) => {
      await page.evaluate((y) => window.scrollBy(0, y), pixels)
      await page.waitForFunction(([node, wanted]) => getComputedStyle(node).opacity === wanted, [await button.elementHandle(), opacity])
    }
    await scrollThen(800, '0')
    await scrollThen(-200, '1')
    await button.click()
    await page.locator('dialog[open] nav a').last().click()
    await page.waitForURL(/muc=/)
    await page.waitForFunction(() => !document.querySelector('dialog[open]'))
  }
}

// ---------------------------------------------------------------------------------------------
// Chạy code trong bài. SQLite nằm sẵn trong trang; Python thì lần chạy đầu phải tải Pyodide nên chờ lâu hơn.

const FIRST_RUN = { timeout: 180_000 }
const runButton = { name: 'Chạy', exact: true }

/** Khối chạy được đầu tiên trong số các khối đưa vào. Phải đánh dấu lại, vì bấm Chạy xong thì nút đổi tên. */
async function firstRunnable(page, blocks = page.locator('figure')) {
  await blocks.filter({ has: page.getByRole('button', runButton) }).first().evaluate((node) => (node.id = 'khoi-dang-thu'))
  return page.locator('#khoi-dang-thu')
}

/** Chặn file cần tải: nút Chạy phải nói rõ là không tải được, và mở sẵn kết quả mong đợi. */
const runOffline = (address, slug, message) => async (page, url) => {
  await page.context().route(address, (route) => route.abort())
  await open(page, url, `/lesson/${slug}`)
  const block = await firstRunnable(page)
  await block.getByRole('button', runButton).click()
  await block.getByText(message).waitFor()
  assert(await block.locator('details').evaluate((details) => details.open), 'không mở kết quả mong đợi')
}

/** Chạy khối đầu tiên trong số các khối đưa vào rồi so với kết quả ghi trong bài. */
async function runBlock(page, url, slug, blocks) {
  await open(page, url, `/lesson/${slug}`)
  const block = await firstRunnable(page, blocks)
  await block.getByRole('button', runButton).click()
  await block.getByText('Kết quả', { exact: true }).waitFor(FIRST_RUN)
  const { actual, expected } = await readBlock(block)
  assert(actual !== '' && actual === expected, `kết quả khác bản trong bài:\n${actual}\nthay vì\n${expected}`)
}

/** Bài tập: khung cho sẵn thì trượt, lời giải thì đạt, code chạy mãi thì bị dừng. */
async function gradeExercise(page, url, track, endless) {
  const { id } = index.exercises.find((exercise) => exercise.track === track)
  await open(page, url, `/practice/${id}`)
  const editor = page.locator('.cm-content').first()
  await page.getByRole('button', { name: 'Chấm bài' }).click()
  await page.getByText(/Đạt \d+\/\d+ test|Chưa chấm được/).waitFor(FIRST_RUN)
  await setCode(editor, referenceCode(parseExercise(id, contentOf('exercises', id))))
  await editor.press('Control+Enter')
  await page.getByText(/Đạt cả \d+ test/).waitFor({ timeout: 30_000 })
  await setCode(editor, endless)
  await editor.press('Control+Enter')
  await page.getByText(/Chạy quá 15 giây/).waitFor({ timeout: 60_000 })
}

const SQL_FEATURES = {
  'chạy khối SQL trong bài, ra đúng bảng đã ghi': (page, url) => runBlock(page, url, 'sql-gom-nhom', page.locator('figure')),
  'chạy khối SQL tiếp nối: các khối phía trên được chạy lại trước': (page, url) =>
    runBlock(page, url, 'sql-tao-bang-va-chi-muc', page.locator('figure', { hasText: 'chạy tiếp từ khối phía trên', hasNotText: 'cố ý viết sai' })),
  'gõ sai SQL: chỉ đúng dòng sai và gợi ý tên cột gần giống': async (page, url) => {
    await open(page, url, '/lesson/co-so-du-lieu-va-select')
    const block = await firstRunnable(page)
    await block.getByRole('button', { name: 'Sửa', exact: true }).click()
    await setCode(block.locator('.cm-content'), 'SELECT ten,\n  gai\nFROM mon')
    await block.locator('.cm-content').press('Control+Enter')
    await block.getByText(/ở dòng 2\..*định viết gia\?/).waitFor()
  },
  'chấm bài tập SQL: khung cho sẵn thì trượt, lời giải thì đạt, câu chạy mãi thì bị dừng': (page, url) =>
    gradeExercise(page, url, 'sql', 'WITH RECURSIVE dem(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM dem) SELECT MAX(n) FROM dem'),
  'chạy câu mẫu SQL ngay trong sổ tay': async (page, url) => {
    await open(page, url, '/formulas?chuong=sql')
    const block = await firstRunnable(page)
    await block.getByRole('button', runButton).click()
    await block.locator('table tbody tr').first().waitFor()
  },
}

const PYTHON_FEATURES = {
  'chạy khối code trong bài, ra đúng kết quả đã ghi': (page, url) => runBlock(page, url, 'python-list-dict-chuoi', page.locator('figure')),
  'chạy khối tiếp nối: các khối phía trên được chạy lại trước, dữ liệu tải từ trang': (page, url) =>
    runBlock(page, url, 'du-an-du-lieu-bang', page.locator('figure', { hasText: 'chạy tiếp từ khối phía trên' })),
  'chạy khối có input(): đọc các dòng gõ sẵn': (page, url) => runBlock(page, url, 'python-bien-va-kieu-du-lieu', page.locator('figure', { hasText: 'input(' })),
  'chấm bài tập: khung trống thì trượt, lời giải thì đạt, vòng lặp vô tận thì bị dừng': (page, url) => gradeExercise(page, url, 'thuat-toan', 'while True:\n    pass'),
  'notebook của bài SQL: mở dữ liệu rồi chạy câu lệnh bằng Python': async (page, url) => {
    await open(page, url, '/notebook?bai=sql-gom-nhom')
    await page.waitForURL(/id=bai-/)
    for (const cell of [0, 1]) await page.getByRole('button', { name: /^Chạy ô/ }).nth(cell).click()
    await page.locator('[data-cell] table tbody tr').first().waitFor(FIRST_RUN)
  },
  'notebook: giữ biến giữa các ô, giải thích lỗi, vẽ hình': async (page, url) => {
    await open(page, url, '/notebook')
    await page.getByRole('button', { name: /Làm quen với notebook/ }).click()
    await page.getByRole('button', { name: 'Chạy tất cả' }).click()
    // Notebook mẫu có một ô cố tình sai: "Chạy tất cả" dừng ở đó và giải thích lỗi.
    await page.getByText(/TypeError ở dòng/).waitFor(FIRST_RUN)
    await page.getByRole('button', { name: /^Chạy ô/ }).last().click()
    await page.locator('img[alt="Hình do đoạn code vẽ ra"]').waitFor(FIRST_RUN)
  },
  'notebook: file đã thêm vẫn còn sau khi dừng một ô': async (page, url) => {
    await open(page, url, '/notebook')
    await page.getByRole('button', { name: /Notebook trống/ }).click()
    await page.getByLabel('File đưa vào notebook').setInputFiles({ name: 'diem thi.csv', mimeType: 'text/csv', buffer: Buffer.from('an,9') })
    await page.getByText(/Đã có file diem_thi\.csv/).waitFor(FIRST_RUN)
    const editor = page.locator('.cm-content').first()
    await setCode(editor, 'while True:\n    pass')
    await editor.press('Control+Enter')
    await page.getByText('Đang chạy…').waitFor()
    await page.getByRole('button', { name: 'Dừng ô 1' }).click()
    await page.getByText(/Python vừa khởi động lại/).waitFor()
    await setCode(editor, 'print(open("diem_thi.csv").read())')
    await editor.press('Control+Enter')
    await page.locator('[data-cell] pre').getByText('an,9').waitFor(FIRST_RUN)
  },
}

/** Hỏi thẳng CDN, vì trang chỉ biết là tải hỏng chứ không biết vì sao. */
const hasPyodide = () => fetch(`https://${PYODIDE_HOST}/pyodide/`, { method: 'HEAD', signal: AbortSignal.timeout(15_000) }).then(() => true, () => false)

export async function testBuild({ base, outDir, full, only = '' }) {
  const failures = []
  const fail = (message) => failures.push(`[${base}] ${message}`)
  const stats = { 'lượt mở trang': 0, 'link kiểm tra trên trang': 0, 'lượt trả lời quiz': 0, 'ảnh đã tải': 0 }
  const wanted = (name) => name.includes(only)
  const routes = ROUTES.filter(({ path }) => wanted(path))
  await withSite({ base, outDir }, async (browser, url) => {
    for (const name of full ? Object.keys(VIEWPORTS) : ['desktop']) await visitRoutes(browser, url, name, routes, fail, stats)
    if (!full) return

    const tests = { 'mô phỏng': 0, 'thao tác trên mô phỏng': 0, 'chức năng dùng thử': 0, 'chức năng cần Python thật': 0 }
    /** Chạy một việc trong tab riêng; lỗi của trang và lỗi của việc đó đều bị ghi lại. */
    const attempt = async (group, viewport, label, action, { ignoreErrors = false } = {}) => {
      if (!wanted(label)) return
      tests[group] += 1
      const errors = []
      const page = await newPage(browser, viewport, ignoreErrors ? [] : errors)
      try {
        errors.push(...((await action(page, url)) ?? []))
      } catch (error) {
        errors.push(error.message)
      }
      await page.context().close()
      for (const error of errors) fail(`${viewport} ${label}: ${error}`)
    }

    for (const viewport of Object.keys(VIEWPORTS)) {
      await Promise.all(visualizerIds.map((id) => attempt('mô phỏng', viewport, `mô phỏng ${id}`, (page) => exerciseVisualizer(page, url, id, tests))))
    }
    const feature = (...task) => attempt('chức năng dùng thử', ...task)
    await Promise.all([
      ...Object.entries({ ...FEATURES, ...SQL_FEATURES }).map(([label, action]) => feature('desktop', label, action)),
      feature('mobile', 'drawer trên mobile', drawerOnMobile),
      feature('mobile', 'phóng to hình trên mobile', enlargeFigure),
      feature('mobile', 'nút Mục lục trên mobile', sectionsButton),
      // Chặn mạng thì trang phải báo lỗi tải file, nên không tính các lỗi đó.
      feature('desktop', 'nút Chạy khi không tải được Python', runOffline(`https://${PYODIDE_HOST}/**`, 'numpy-va-vectorization', /Không tải được Python/), { ignoreErrors: true }),
      feature('desktop', 'nút Chạy khi không tải được dữ liệu của bài SQL', runOffline('**/*.db', 'sql-gom-nhom', /Không tải được SQLite/), { ignoreErrors: true }),
    ])
    if (await hasPyodide()) {
      await Promise.all(Object.entries(PYTHON_FEATURES).map(([label, action]) => attempt('chức năng cần Python thật', 'desktop', label, action)))
    } else tests['chức năng cần Python thật'] = `chưa kiểm tra được: máy này không tới được ${PYODIDE_HOST}`
    Object.assign(stats, tests)
  })
  return { failures, stats }
}
