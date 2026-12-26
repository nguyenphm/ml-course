/*
  Bấm Chạy ở mọi khối code trong bài học và sổ tay, rồi chấm lời giải mẫu của mọi bài tập, bằng Pyodide và SQLite thật
  trong Chromium. `npm run check` chạy bằng Python cài trên máy và SQLite trong Node; lệnh này trả lời câu còn lại: người
  học có thấy đúng kết quả đó không.

    npm run build
    npm run check:browser                       tất cả, mất vài phút, cần mạng
    npm run check:browser -- <id> ...           chỉ các bài học (slug), chương sổ tay hoặc bài tập nêu tên

  Mã thoát khác 0 khi có khối chạy lỗi hoặc ra kết quả khác bản ghi trong bài.
*/
import { fileURLToPath } from 'node:url'
import { parseExercise, referenceCode } from '../../src/lib/content/exercise.ts'
import { readContent } from '../content-index.ts'
import { newPage, open, readBlock, setCode, withSite } from './browser.mjs'

/** Khối có thể lệch ở vài dòng: hai cách chia cây hay ngang nhau thì sai số làm tròn quyết định, bài đã nói rõ. */
const MAY_DIFFER = new Set(['Công thức (4), (5), khớp với GradientBoostingRegressor'])
const TABS = 4
const FINISH = { timeout: 240_000 }
const named = new Set(process.argv.slice(2))
const chosen = ({ id }) => named.size === 0 || named.has(id)

const problems = []
const total = { blocks: 0, exercises: 0 }

const runLesson = (page, url, { id }) => runBlocks(page, url, id, `/lesson/${id}`)
const runTopic = (page, url, { id }) => runBlocks(page, url, id, `/formulas?chuong=${id}`)

async function runBlocks(page, url, id, path) {
  await open(page, url, path)
  // Lời giải được gập lại, phải mở ra thì mới bấm được nút bên trong.
  const count = await page.evaluate(() => {
    document.querySelectorAll('main details').forEach((details) => (details.open = true))
    const runnable = (figure) => [...figure.querySelectorAll('figcaption button')].some((button) => button.textContent.trim() === 'Chạy')
    const blocks = [...document.querySelectorAll('main figure')].filter(runnable)
    blocks.forEach((block, index) => (block.dataset.block = index))
    return blocks.length
  })
  for (let index = 0; index < count; index++) {
    const block = page.locator(`[data-block="${index}"]`)
    await block.getByRole('button', { name: 'Chạy', exact: true }).click()
    await block.getByRole('button', { name: 'Chạy lại' }).waitFor(FINISH)
    const { status, actual, expected, title } = await readBlock(block)
    total.blocks += 1
    // Khối trong sổ tay không ghi sẵn kết quả, nên chỉ cần chạy được.
    const ok = expected === '' ? /^(Kết quả|Đã chạy xong)/.test(status) : actual === expected || (MAY_DIFFER.has(title) && status === 'Kết quả')
    if (!ok) problems.push(`${id}, khối "${title}" (${status}):\n${actual}\n  thay vì\n${expected}`)
  }
}

async function gradeSolution(page, url, { id, text }) {
  const exercise = parseExercise(id, text)
  // Đổi phần sau dấu # thì trang không tải lại, nên Python đã khởi động được dùng tiếp cho bài sau.
  if (page.url().startsWith(url)) await page.evaluate((path) => (location.hash = path), `/practice/${id}`)
  else await open(page, url, `/practice/${id}`)
  await page.getByRole('heading', { level: 1, name: exercise.title, exact: true }).waitFor()
  await setCode(page.locator('.cm-content').first(), referenceCode(exercise))
  await page.getByRole('button', { name: 'Chấm bài' }).click()
  const verdict = page.locator('section[aria-label="Bài làm"]').getByText(/Đạt (cả )?\d+|Chưa chấm được|Chạy quá|Không tải được/).first()
  await verdict.waitFor(FINISH)
  total.exercises += 1
  const result = await verdict.innerText()
  if (!result.startsWith('Đạt cả')) problems.push(`bài tập ${id}: ${await page.locator('section[aria-label="Bài làm"]').innerText()}`)
}

const queue = [
  ...readContent('lessons').filter(chosen).map((file) => ({ file, action: runLesson })),
  ...readContent('formulas').filter(chosen).map((file) => ({ file, action: runTopic })),
  ...readContent('exercises').filter(chosen).map((file) => ({ file, action: gradeSolution })),
]
const outDir = fileURLToPath(new URL('../../dist', import.meta.url))
await withSite({ base: '/', outDir }, (browser, url) =>
  Promise.all(
    Array.from({ length: Math.min(TABS, queue.length) }, async () => {
      const errors = []
      const page = await newPage(browser, 'desktop', errors)
      for (let task = queue.shift(); task; task = queue.shift()) {
        try {
          await task.action(page, url, task.file)
        } catch (error) {
          errors.push(error.message)
        }
        problems.push(...errors.splice(0).map((error) => `${task.file.id}: ${error}`))
        console.log(`${task.file.id}: xong, còn ${queue.length}`)
      }
      await page.context().close()
    }),
  ),
)

for (const problem of problems) console.error(`\nLỖI ${problem}`)
console.log(`\n${total.blocks} khối code trong bài học và sổ tay, ${total.exercises} lời giải bài tập, ${problems.length} chỗ sai khác`)
process.exitCode = problems.length > 0 ? 1 : 0
