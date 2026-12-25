/*
  Tạo notebooks/<slug>.ipynb cho mọi bài học, để nút "Mở trong Google Colab" mở được file từ GitHub.

    npm run notebooks                ghi lại các file sau khi sửa bài học
    npm run notebooks -- --check     không ghi, chỉ báo những file đã cũ
*/
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { lessonToCells } from '../src/lib/content/lessonNotebook.ts'
import { lessonEntries, splitTitle } from '../src/lib/curriculum.ts'
import { toIpynb } from '../src/lib/ipynb.ts'

const LESSONS = fileURLToPath(new URL('../src/content/lessons', import.meta.url))
const NOTEBOOKS = fileURLToPath(new URL('../notebooks', import.meta.url))
const check = process.argv.includes('--check')
const read = (path) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n')

mkdirSync(NOTEBOOKS, { recursive: true })
const stale = []
for (const { lesson } of lessonEntries) {
  const { main } = splitTitle(lesson.title)
  const cells = lessonToCells(main, lesson.slug, read(join(LESSONS, `${lesson.slug}.md`)))
  const next = `${JSON.stringify(toIpynb(cells), null, 1)}\n`
  const path = join(NOTEBOOKS, `${lesson.slug}.ipynb`)
  if (existsSync(path) && read(path) === next) continue
  stale.push(lesson.slug)
  if (!check) writeFileSync(path, next)
}
const wanted = new Set(lessonEntries.map(({ lesson }) => `${lesson.slug}.ipynb`))
for (const name of readdirSync(NOTEBOOKS)) {
  if (wanted.has(name)) continue
  stale.push(name)
  if (!check) rmSync(join(NOTEBOOKS, name))
}

if (check && stale.length > 0) {
  console.error(`Notebook đã cũ, chạy "npm run notebooks" rồi commit: ${stale.join(', ')}`)
  process.exitCode = 1
} else console.log(check ? `${wanted.size} notebook khớp với bài học` : `đã ghi ${stale.length} trong ${wanted.size} notebook`)
