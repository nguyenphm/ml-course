/*
  Kiểm tra các bài trong src/content/lessons/: đủ 6 phần, quiz, công thức KaTeX, link nội bộ
  và chạy thật các khối Python.

    node scripts/check-lessons.mjs                  mọi bài đã có nội dung
    node scripts/check-lessons.mjs <slug> ...       chỉ các bài nêu tên
    node scripts/check-lessons.mjs --write <slug>   ghi output thật vào các khối `output`
    node scripts/check-lessons.mjs --static         không chạy Python
    node scripts/check-lessons.mjs --all-python     chạy thêm các khối `no-run` có output (cần PyTorch, XGBoost,
                                                    MLflow, ONNX Runtime; mất nhiều phút)
    node scripts/check-lessons.mjs --json           thêm một dòng JSON số liệu ở cuối, cho verify-all.mjs

  Đặt PYTHON=/đường/dẫn/python để chọn môi trường có NumPy, pandas và scikit-learn.
*/
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import katex from 'katex'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import remarkParse from 'remark-parse'
import { unified } from 'unified'
import { visit } from 'unist-util-visit'

const DIR = new URL('../src/content/lessons/', import.meta.url).pathname
const PUBLIC = new URL('../public/', import.meta.url).pathname
const PYTHON = process.env.PYTHON ?? 'python3'
const MIN_WORDS = 1000
const MAX_CODE_COLUMNS = 76
const SECTIONS = [
  'Trực giác',
  'Nền tảng toán học',
  'Trực quan hóa và video',
  'Code thực hành',
  'Bẫy thường gặp trong production',
  'Kiểm tra hiểu bài',
]
const PLACEHOLDER = /TODO|TBD|Coming soon|Lorem ipsum|placeholder|add more here|tự hoàn thiện/i
const LETTER_WITH_MARK = /[\u00c0-\u024f\u1e00-\u1eff]/

const args = process.argv.slice(2)
const write = args.includes('--write')
const runsPython = !args.includes('--static')
const allPython = args.includes('--all-python')
const named = args.filter((arg) => !arg.startsWith('--'))
const curriculum = JSON.parse(readFileSync(new URL('../src/data/curriculum.json', import.meta.url), 'utf8'))
const allSlugs = curriculum.modules.flatMap((module) => module.lessons.map((lesson) => lesson.slug))
const slugs = named.length > 0 ? named : readdirSync(DIR).map((file) => file.replace(/\.md$/, ''))

const parser = unified().use(remarkParse).use(remarkGfm).use(remarkMath)
const workDir = mkdtempSync(join(tmpdir(), 'lesson-'))
const total = { lessons: slugs.length, words: 0, formulas: 0, ran: 0, skipped: 0, questions: 0 }
let failures = 0

function checkFormula(expression, displayMode, fail) {
  total.formulas += 1
  if (LETTER_WITH_MARK.test(expression)) fail(`chữ có dấu trong công thức: ${expression}`)
  try {
    katex.renderToString(expression, { throwOnError: true, displayMode, strict: 'error' })
  } catch (error) {
    fail(`KaTeX: ${error.message}`)
  }
}

function checkQuiz(json, fail, onMarkdown) {
  let questions
  try {
    questions = JSON.parse(json)
  } catch (error) {
    return fail(`quiz không phải JSON hợp lệ: ${error.message}`)
  }
  total.questions += questions.length
  if (questions.length < 3) fail('quiz có ít hơn 3 câu')
  for (const { id, prompt, options } of questions) {
    if (options.filter((option) => option.correct === true).length !== 1) fail(`câu "${id}" cần đúng 1 đáp án đúng`)
    if (options.some((option) => !option.explanation)) fail(`câu "${id}" thiếu giải thích`)
    for (const text of [prompt, ...options.flatMap((option) => [option.text, option.explanation])]) onMarkdown(text)
  }
}

/** Chạy một khối và trả về stdout, hoặc undefined nếu Python báo lỗi. MLflow và PyTorch ghi log vào stderr, nên khối `no-run` được phép. */
function runPython(code, fail, allowStderr) {
  const file = join(workDir, 'snippet.py')
  writeFileSync(file, code)
  const result = spawnSync(PYTHON, [file], { cwd: workDir, encoding: 'utf8', env: { ...process.env, MPLBACKEND: 'AGG' } })
  total.ran += 1
  if (result.status !== 0) {
    fail(`Python lỗi:\n${result.error?.message ?? result.stderr}`)
    return undefined
  }
  if (result.stderr && !allowStderr) fail(`Python in cảnh báo:\n${result.stderr}`)
  return result.stdout.trimEnd()
}

for (const slug of slugs) {
  const path = join(DIR, `${slug}.md`)
  let source = readFileSync(path, 'utf8')
  const fail = (message) => {
    failures += 1
    console.error(`FAIL ${slug}: ${message}`)
  }
  if (!allSlugs.includes(slug)) fail('slug không có trong curriculum.json')
  if (PLACEHOLDER.test(source)) fail(`còn chuỗi "${PLACEHOLDER.exec(source)[0]}"`)

  const sections = []
  const kinds = new Set()
  let words = 0

  const check = (markdown, top) => {
    const tree = parser.parse(markdown)
    visit(tree, (node, index, parent) => {
      if (node.type === 'text') words += node.value.split(/\s+/).filter((word) => /\p{L}/u.test(word)).length
      if (node.type === 'heading' && top && node.depth === 2) sections.push(node.children.map((c) => c.value).join(''))
      if (node.type === 'inlineMath') checkFormula(node.value, false, fail)
      if (node.type === 'math') checkFormula(node.value, true, fail)
      if (node.type === 'link' && node.url.startsWith('/')) {
        const target = /^\/lesson\/([\w-]+)$/.exec(node.url)?.[1]
        if (target ? !allSlugs.includes(target) : !/^\/playground(\?id=[\w-]+)?$/.test(node.url)) fail(`link sai: ${node.url}`)
      }
      if (node.type === 'image' && node.url.startsWith('/') && !existsSync(join(PUBLIC, node.url))) fail(`thiếu ảnh ${node.url}`)
      if (node.type !== 'code') return
      kinds.add(node.lang)
      if (node.lang === 'quiz') checkQuiz(node.value, fail, (text) => check(text, false))
      if (node.lang === 'solution') check(node.value, false)
      if (node.lang !== 'python') return
      for (const line of node.value.split('\n')) {
        if ([...line].length > MAX_CODE_COLUMNS) fail(`dòng code dài quá ${MAX_CODE_COLUMNS} ký tự: ${line.trim()}`)
      }
      if (!runsPython) return
      const next = parent.children[index + 1]
      const hasOutput = next?.type === 'code' && next.lang === 'output'
      const noRun = /(^|\s)no-run(\s|$)/.test(node.meta ?? '')
      if (noRun && !(allPython && hasOutput)) {
        total.skipped += 1
        return
      }
      if (!hasOutput) return fail(`khối "${node.meta}" thiếu output`)
      const actual = runPython(node.value, fail, noRun)
      if (actual === undefined || actual === next.value) return
      if (!write) return fail(`output của khối ${node.meta} khác lần chạy thật:\n${actual}`)
      const before = '```python ' + node.meta + '\n' + node.value + '\n```\n\n```output\n'
      if (!source.includes(before)) return fail(`không tìm được chỗ ghi output của khối ${node.meta}`)
      source = source.replace(before + (next.value && next.value + '\n'), () => before + actual + '\n')
    })
  }
  check(source, true)

  if (sections.join('|') !== SECTIONS.join('|')) fail(`6 phần không đúng: ${sections.join(' | ')}`)
  for (const kind of ['video', 'quiz', 'solution']) if (!kinds.has(kind)) fail(`thiếu khối ${kind}`)
  if (words < MIN_WORDS) fail(`mới có ${words} từ`)
  if (write) writeFileSync(path, source)
  total.words += words
  console.log(`${slug}: ${words} từ`)
}

rmSync(workDir, { recursive: true, force: true })
console.log(
  `${slugs.length} bài, ${total.formulas} công thức, ${total.ran} khối Python đã chạy, ${total.skipped} khối no-run bỏ qua, ` +
    `${total.questions} câu quiz, ${failures} lỗi`,
)
if (args.includes('--json')) console.log(JSON.stringify({ ...total, failures }))
process.exitCode = failures > 0 ? 1 : 0
