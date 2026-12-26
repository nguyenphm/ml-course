/*
  Kiểm tra mọi nội dung trong src/content và src/data: cấu trúc bài học, quiz, công thức KaTeX, link nội bộ,
  bài tập, bộ đề, sổ tay công thức, thuật ngữ; chạy thật các khối Python và SQL, chấm lời giải của bài tập code.

    node scripts/check-content.mjs                  mọi nội dung
    node scripts/check-content.mjs <id> ...         chỉ các file nêu tên (slug bài, id bài tập, bộ đề, chương)
    node scripts/check-content.mjs --write <id>     ghi output thật vào các khối `output`
    node scripts/check-content.mjs --static         không chạy Python
    node scripts/check-content.mjs --all-python     chạy thêm các khối `no-run` có output (cần PyTorch, XGBoost,
                                                    MLflow, ONNX Runtime; mất nhiều phút)
    node scripts/check-content.mjs --json           thêm một dòng JSON số liệu ở cuối, cho verify-all.mjs

  Đặt PYTHON=/đường/dẫn/python để chọn môi trường có NumPy, pandas, scikit-learn (docs/content-format.md).
*/
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { availableParallelism, tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import katex from 'katex'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import remarkParse from 'remark-parse'
import { unified } from 'unified'
import { visit } from 'unist-util-visit'
import { attribute, hasFlag, namesIn } from '../src/lib/content/markdown.ts'
import { parseExercise, referenceCode } from '../src/lib/content/exercise.ts'
import { parseFormulaTopic } from '../src/lib/content/formulas.ts'
import { parseProblemSet } from '../src/lib/content/problemSet.ts'
import { parseQuiz } from '../src/lib/content/quiz.ts'
import { parseVideo } from '../src/lib/content/video.ts'
import { gradeCells } from '../src/lib/math/answer.ts'
import { slugify } from '../src/lib/text.ts'
import { readContent } from './content-index.ts'
import { checkSqlExercise, runLessonBlock, unknownTables } from './verify/sql.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const PUBLIC = join(ROOT, 'public')
const PYTHON = process.env.PYTHON ?? (process.platform === 'win32' ? 'python' : 'python3')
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
const named = new Set(args.filter((arg) => !arg.startsWith('--')))
const chosen = ({ id }) => named.size === 0 || named.has(id)

const json = (path) => JSON.parse(readFileSync(join(ROOT, 'src/data', path), 'utf8'))
const curriculum = json('curriculum.json')
const lessons = new Map(curriculum.modules.flatMap((module) => module.lessons.map((lesson) => [lesson.slug, lesson])))
const practice = json('practice.json')
const glossary = json('glossary.json')
const termAnchors = glossary.map(({ term }) => slugify(term))
const files = Object.fromEntries(['lessons', 'exercises', 'problem-sets', 'formulas'].map((folder) => [folder, readContent(folder)]))
const visualizers = [...readFileSync(join(ROOT, 'src/components/visualizers/registry.ts'), 'utf8').matchAll(/^ {4}id: '([\w-]+)'/gm)].map((match) => match[1])

const parser = unified().use(remarkParse).use(remarkGfm).use(remarkMath)
const total = { lessons: 0, words: 0, formulas: 0, ran: 0, sql: 0, skipped: 0, questions: 0, exercises: 0, problems: 0, cards: 0, links: 0, videos: 0 }
let failures = 0
const failer = (name) => (message) => {
  failures += 1
  console.error(`FAIL ${name}: ${message}`)
}

/** Đọc một file bằng bộ đọc của trang web; viết sai cấu trúc thì báo lỗi và trả về undefined. */
function attempt(name, action) {
  try {
    return action()
  } catch (error) {
    failer(name)(error.message)
    return undefined
  }
}

// ---------------------------------------------------------------------------------------------
// Link nội bộ: mỗi trang nhận tham số nào, và tham số đó phải trỏ tới thứ có thật.

const topics = new Map(files.formulas.flatMap(({ id, path, text }) => {
  const topic = attempt(path, () => parseFormulaTopic(id, text))
  return topic ? [[id, topic]] : []
}))
const headingsOf = new Map()
function headings(slug) {
  if (!headingsOf.has(slug)) {
    const ids = new Set(['tu-moi', 'luyen-tap'])
    const file = files.lessons.find(({ id }) => id === slug)
    if (file) {
      visit(parser.parse(file.text), 'heading', (heading) => {
        let text = ''
        visit(heading, (node) => {
          if (node.type === 'text' || node.type === 'inlineCode') text += node.value
        })
        ids.add(slugify(text))
      })
    }
    headingsOf.set(slug, ids)
  }
  return headingsOf.get(slug)
}
const has = (folder, id) => files[folder].some((file) => file.id === id)

function linkWorks(url) {
  const [path, query = ''] = url.split('?')
  const params = new URLSearchParams(query)
  const allowed = (names) => [...params.keys()].every((key) => names.includes(key))
  const [, page = '', id] = /^\/([\w-]*)(?:\/([\w-]+))?$/.exec(path) ?? []
  switch (page) {
    case 'lesson':
      return lessons.has(id) && allowed(['muc']) && (!params.has('muc') || headings(id).has(params.get('muc')))
    case 'practice':
      return id === undefined ? allowed(['loai']) : has('exercises', id) && query === ''
    case 'problems':
      return has('problem-sets', id) && query === ''
    case 'playground':
      return id === undefined && allowed(['id']) && (!params.has('id') || visualizers.includes(params.get('id')))
    case 'formulas': {
      const topic = topics.get(params.get('chuong'))
      return id === undefined && allowed(['chuong', 'muc']) && (query === '' || (topic && (!params.has('muc') || topic.names.some((name) => slugify(name) === params.get('muc')))))
    }
    case 'notebook':
      return id === undefined && allowed(['bai']) && (!params.has('bai') || lessons.has(params.get('bai')))
    case 'videos':
      return id === undefined && ['', 'loai=khoa-hoc'].includes(query)
    case 'glossary':
      return id === undefined && allowed(['muc']) && (query === '' || termAnchors.includes(params.get('muc')))
    case '':
    case 'resources':
      return id === undefined && query === ''
    default:
      return false
  }
}

// ---------------------------------------------------------------------------------------------
// Những quy tắc chung cho mọi đoạn Markdown.

function checkFormula(expression, displayMode, fail) {
  total.formulas += 1
  if (LETTER_WITH_MARK.test(expression)) fail(`chữ có dấu trong công thức: ${expression}`)
  // KaTeX sinh thẻ msub sai cấu trúc MathML khi chỉ số dưới là một toán tử như \max, làm trình đọc màn hình đọc sai.
  if (/_\{?\\(?:max|min|sup|inf)\b/.test(expression)) fail(`viết _{\\mathrm{max}} thay cho _{\\max}: ${expression}`)
  try {
    katex.renderToString(expression, { throwOnError: true, displayMode, strict: 'error' })
  } catch (error) {
    fail(`KaTeX: ${error.message}`)
  }
}

const countWords = (text) => text.split(/\s+/).filter((word) => /\p{L}/u.test(word)).length

function checkCodeWidth(code, fail) {
  for (const line of code.split('\n')) {
    if ([...line].length > MAX_CODE_COLUMNS) fail(`dòng code dài quá ${MAX_CODE_COLUMNS} ký tự: ${line.trim()}`)
  }
}

/** Kiểm tra chữ, công thức, link và ảnh; trả về số từ. `onCode` nhận từng khối code. */
function checkMarkdown(markdown, fail, onCode = () => {}, onHeading = () => {}) {
  let words = 0
  if (PLACEHOLDER.test(markdown)) fail(`còn chuỗi "${PLACEHOLDER.exec(markdown)[0]}"`)
  visit(parser.parse(markdown), (node, index, parent) => {
    if (node.type === 'text') words += countWords(node.value)
    if (node.type === 'heading') onHeading(node)
    if (node.type === 'inlineMath') checkFormula(node.value, false, fail)
    if (node.type === 'math') checkFormula(node.value, true, fail)
    if (node.type === 'link' && node.url.startsWith('/')) {
      total.links += 1
      if (!linkWorks(node.url)) fail(`link sai: ${node.url}`)
    }
    if (node.type === 'link' && node.url.startsWith('http:')) fail(`link ngoài phải dùng https: ${node.url}`)
    if (node.type === 'image' && node.url.startsWith('/') && !existsSync(join(PUBLIC, node.url))) fail(`thiếu ảnh ${node.url}`)
    // Trang và notebook tách bài theo từng khối và từng mục, nên thụt khối vào danh sách hay đặt định nghĩa ở mục khác thì hiện sai.
    if (node.type === 'definition' || node.type === 'footnoteDefinition') fail(`viết link ngay tại chỗ, không dùng [${node.identifier}]:`)
    if (node.type === 'code' && parent.type !== 'root') fail(`khối \`${node.lang ?? 'code'}\` phải đứng sát lề trái, không nằm trong danh sách hay trích dẫn`)
    if (node.type === 'code') onCode(node, parent.children[index + 1])
  })
  return words
}

/** Đề bài, gợi ý, lời giải: chữ và công thức như trong bài học, code không vượt bề ngang. */
const checkText = (markdown, fail) => checkMarkdown(markdown, fail, (node) => ['python', 'sql'].includes(node.lang) && checkCodeWidth(node.value, fail))

// ---------------------------------------------------------------------------------------------
// Chạy Python: vài tiến trình cùng lúc, mỗi khối một tiến trình để không phụ thuộc nhau.

const workDir = mkdtempSync(join(tmpdir(), 'content-'))
// Code trong bài đọc "data/ten-file.csv", trình duyệt lấy các file đó từ public/data.
if (existsSync(join(PUBLIC, 'data'))) symlinkSync(join(PUBLIC, 'data'), join(workDir, 'data'), 'junction')
const env = { ...process.env, MPLBACKEND: 'AGG', OMP_NUM_THREADS: '1', OPENBLAS_NUM_THREADS: '1', PYTHONIOENCODING: 'utf-8', PYTHONDONTWRITEBYTECODE: '1' }

function python(script, parameters, input = '') {
  return new Promise((resolve) => {
    const child = spawn(PYTHON, [join(ROOT, 'scripts/verify', script), ...parameters], { cwd: workDir, env })
    let stdout = ''
    let stderr = ''
    child.stdout.setEncoding('utf8').on('data', (data) => (stdout += data))
    child.stderr.setEncoding('utf8').on('data', (data) => (stderr += data))
    child.on('error', (error) => resolve({ ok: false, stdout, stderr: error.message }))
    child.on('close', (code) => resolve({ ok: code === 0, stdout, stderr }))
    child.stdin.on('error', () => {})
    child.stdin.end(input)
  })
}

const jobs = []
async function runJobs() {
  await Promise.all(
    Array.from({ length: Math.min(4, availableParallelism()) }, async () => {
      for (let job = jobs.shift(); job; job = jobs.shift()) await job()
    }),
  )
}

/** Khối code cùng output ngay sau nó, đúng như viết trong file Markdown. */
const withOutput = (node, output) =>
  ['```' + [node.lang, node.meta].filter(Boolean).join(' '), node.value, '```', '', '```output', ...(output ? [output] : []), ''].join('\n')

let snippetNumber = 0
/** Chạy một khối và so với output trong bài. MLflow và PyTorch ghi log vào stderr, nên khối `no-run` được phép. */
async function runSnippet({ code, prelude, meta, expected, noRun }, fail, onOutput) {
  const file = join(workDir, `snippet-${(snippetNumber += 1)}.py`)
  writeFileSync(file, code)
  if (prelude) writeFileSync(`${file}.prelude`, prelude)
  const stdin = attribute(meta, 'stdin')
  const { ok, stdout, stderr } = await python('run_snippet.py', [file, prelude ? `${file}.prelude` : '', ...(stdin === undefined ? [] : stdin.split('|'))])
  total.ran += 1
  if (!ok) return fail(`khối ${meta} lỗi:\n${stderr}`)
  if (stderr && !noRun) fail(`khối ${meta} in cảnh báo:\n${stderr}`)
  const actual = stdout.replaceAll('\r\n', '\n').trimEnd()
  if (actual === expected) return
  if (write) onOutput(actual)
  else fail(`output của khối ${meta} khác lần chạy thật:\n${actual}`)
}

/** Chạy một khối SQL trên bản sao mới của dữ liệu mẫu, đúng như khi người học bấm Chạy. */
function runSqlBlock({ code, prelude, meta, expected, broken }, fail, onOutput) {
  const { text: actual, error, problems } = runLessonBlock(code, prelude)
  total.sql += 1
  for (const problem of problems) fail(`khối SQL ${meta}: ${problem}`)
  if (error && !broken) return fail(`khối SQL ${meta} lỗi: ${error.text} (dòng ${error.line})\n${code}`)
  if (!error && broken) return fail(`khối SQL ${meta} ghi "loi" nhưng chạy không lỗi`)
  if (actual === expected) return
  if (write) onOutput(actual)
  else fail(`output của khối SQL ${meta} khác lần chạy thật:\n${actual}`)
}

// ---------------------------------------------------------------------------------------------
// Bài học.

/** Độ dài của một lựa chọn như người đọc nhìn thấy: công thức tính gọn vì mã LaTeX dài hơn hình hiện ra nhiều. */
const seenLength = ({ text }) => text.replace(/\$[^$]*\$/g, 'công thức').length

function checkQuiz(source, fail, onMarkdown) {
  const questions = attempt('quiz', () => parseQuiz(source))
  if (!questions) return
  total.questions += questions.length
  if (questions.length < 3) fail('quiz có ít hơn 3 câu')
  for (const { id, prompt, options } of questions) {
    if (options.some((option) => option.explanation === '')) fail(`câu "${id}" thiếu giải thích`)
    const right = seenLength(options.find((option) => option.correct))
    const wrong = Math.max(...options.filter((option) => !option.correct).map(seenLength))
    if (right > 1.3 * wrong && right > wrong + 10) fail(`câu "${id}": đáp án đúng dài hơn hẳn các lựa chọn còn lại, nhìn độ dài là đoán ra`)
    for (const text of [prompt, ...options.flatMap((option) => [option.text, option.explanation])]) onMarkdown(text)
  }
}

function checkLesson({ id: slug, path, text }) {
  const fail = failer(slug)
  const lesson = lessons.get(slug)
  if (!lesson) return fail('slug không có trong curriculum.json')
  const sections = []
  const kinds = new Set()
  const outputs = []
  // Khối ghi "tiep" chạy tiếp từ các khối cùng ngôn ngữ ở phía trên.
  let chains = { python: [], sql: [] }

  const onCode = (node, next) => {
    kinds.add(node.lang)
    const source = attribute(node.meta ?? '', 'file')
    // Code trích từ một file có thật trong repo thì phải giống hệt file đó, không để hai bản lệch nhau.
    if (source && !(existsSync(join(ROOT, source)) && readFileSync(join(ROOT, source), 'utf8').replaceAll('\r\n', '\n').includes(node.value))) {
      fail(`đoạn trích khác với ${source}`)
    }
    if (node.lang === 'quiz') checkQuiz(node.value, fail, read)
    if (node.lang === 'solution') read(node.value)
    if (node.lang === 'video') {
      total.videos += 1
      attempt(slug, () => parseVideo(node.value))
    }
    if (node.lang === 'visualizer' && !visualizers.includes(node.value.trim())) fail(`không có visualizer "${node.value}"`)
    if (node.lang === 'schema') for (const name of unknownTables(namesIn(node.value))) fail(`khối schema: không có bảng "${name}"`)
    if (node.lang !== 'python' && node.lang !== 'sql') return
    checkCodeWidth(node.value, fail)
    const meta = node.meta ?? ''
    const hasOutput = next?.type === 'code' && next.lang === 'output'
    const noRun = hasFlag(meta, 'no-run')
    const continues = hasFlag(meta, 'tiep')
    const chain = chains[node.lang]
    if (continues && (noRun || chain.length === 0)) fail(`khối "${meta}" ghi "tiep" nhưng phía trên không có khối nào để chạy tiếp`)
    const above = continues ? chain : []
    const broken = hasFlag(meta, 'loi')
    if (!noRun && !broken) chains[node.lang] = [...above, node.value]
    if (node.lang === 'sql') {
      if (noRun) return
      if (!hasOutput) return fail(`khối SQL "${meta}" thiếu output`)
      return runSqlBlock({ code: node.value, prelude: above.join('\n;\n'), meta, expected: next.value, broken }, fail, (actual) =>
        outputs.push({ before: withOutput(node, next.value), after: withOutput(node, actual) }),
      )
    }
    const prelude = above.join('\n\n')
    if (!runsPython) return
    if (noRun && !(allPython && hasOutput)) {
      total.skipped += 1
      return
    }
    if (!hasOutput) return fail(`khối "${meta}" thiếu output`)
    jobs.push(() =>
      runSnippet({ code: node.value, prelude, meta, expected: next.value, noRun }, fail, (actual) =>
        outputs.push({ before: withOutput(node, next.value), after: withOutput(node, actual) }),
      ),
    )
  }
  const read = (markdown) => {
    // Lời giải được vẽ riêng trên trang, nên khối trong đó không nối với khối của bài.
    const outside = chains
    chains = { python: [], sql: [] }
    words += checkMarkdown(markdown, fail, onCode)
    chains = outside
  }
  let words = 0
  words += checkMarkdown(text.replaceAll('\r\n', '\n'), fail, onCode, (heading) => {
    if (heading.depth === 1) fail('không viết tiêu đề h1 trong bài')
    if (heading.depth === 2) sections.push(heading.children.map((child) => child.value).join(''))
  })

  if (lesson.kind === undefined) {
    if (sections.join('|') !== SECTIONS.join('|')) fail(`6 phần không đúng: ${sections.join(' | ')}`)
    if (!kinds.has('solution')) fail('thiếu khối solution')
  } else if (sections.length < 3 || sections.at(-1) !== SECTIONS.at(-1)) fail(`cần ít nhất 3 phần, phần cuối là "${SECTIONS.at(-1)}": ${sections.join(' | ')}`)
  for (const kind of ['video', 'quiz']) if (!kinds.has(kind)) fail(`thiếu khối ${kind}`)
  if (!kinds.has('python') && !kinds.has('sql')) fail('thiếu khối code chạy được')
  if (Boolean(lesson.visualizerId) !== kinds.has('visualizer')) fail('visualizer trong bài không khớp visualizerId của curriculum.json')
  if (words < MIN_WORDS) fail(`mới có ${words} từ`)
  total.lessons += 1
  total.words += words
  console.log(`${slug}: ${words} từ`)

  return () => {
    if (outputs.length === 0) return
    let updated = readFileSync(path, 'utf8').replaceAll('\r\n', '\n')
    for (const { before, after } of outputs) {
      if (!updated.includes(before)) fail(`không tìm được chỗ ghi output:\n${before.slice(0, 200)}`)
      updated = updated.replace(before, () => after)
    }
    writeFileSync(path, updated)
  }
}

// ---------------------------------------------------------------------------------------------
// Bài tập, bộ đề, sổ tay công thức và các file dữ liệu.

function checkExercises(selected) {
  const toJudge = []
  for (const { id, path, text } of selected) {
    const fail = failer(id)
    const exercise = attempt(id, () => parseExercise(id, text))
    if (!exercise) continue
    total.exercises += 1
    const { statement, hints, solution, starter, lesson, track } = exercise
    if (!lessons.has(lesson)) fail(`không có bài học "${lesson}"`)
    const listed = practice.tracks.filter((item) => item.exercises.includes(id))
    if (listed.length !== 1 || listed[0].id !== track) fail(`phải nằm trong đúng một chủ đề của practice.json, là "${track}"`)
    for (const part of [statement, ...hints, solution]) checkText(part, fail)
    checkCodeWidth(starter, fail)
    if (exercise.language === 'sql') {
      const { problems, expected } = checkSqlExercise(exercise)
      problems.forEach(fail)
      if (expected === undefined || expected === exercise.expected) continue
      if (write) writeFileSync(path, text.replace(/^```output\n[\s\S]*?^```$/m, () => `\`\`\`output\n${expected}\n\`\`\``))
      else fail(`khối output khác kết quả thật của lời giải:\n${expected}`)
      continue
    }
    const { example, tests } = exercise
    if (example === '' && !/ví dụ|→/i.test(statement)) fail('đề chưa có ví dụ: thêm khối `example`')
    const reference = referenceCode(exercise)
    if (!reference) fail('lời giải thiếu khối python')
    else toJudge.push({ id, reference, starter, tests, example })
  }
  if (!runsPython || toJudge.length === 0) return
  // Chia thành vài phần chấm song song; mỗi tiến trình chỉ phải nạp thư viện một lần.
  const parts = Math.min(4, availableParallelism(), toJudge.length)
  for (let part = 0; part < parts; part++) {
    jobs.push(async () => {
      const { ok, stdout, stderr } = await python('judge.py', [], JSON.stringify(toJudge.filter((_, index) => index % parts === part)))
      if (!ok) return failer('judge.py')(stderr)
      for (const problem of JSON.parse(stdout.trim().split('\n').at(-1))) failer('bài tập')(problem)
    })
  }
}

function checkProblemSet({ id, text }) {
  const fail = failer(id)
  const set = attempt(id, () => parseProblemSet(id, text))
  if (!set) return
  if (!lessons.has(set.lesson)) fail(`không có bài học "${set.lesson}"`)
  const ids = new Set()
  for (const problem of set.problems) {
    total.problems += 1
    if (ids.has(problem.id)) fail(`id bài "${problem.id}" bị trùng`)
    ids.add(problem.id)
    for (const part of [problem.statement, ...problem.hints, problem.solution]) checkText(part, fail)
    for (const answer of problem.answers) {
      for (const label of [answer.label, ...(answer.options ?? [])]) checkText(label, fail)
      for (const option of answer.options ?? []) {
        if (!/[\p{L}\p{N}]/u.test(option.replace(/\$[^$]*\$/g, ''))) fail(`bài "${problem.id}": lựa chọn "${option}" không có chữ nào cho trình đọc màn hình`)
      }
      if (answer.kind !== 'cells') continue
      const cells = answer.cells.flat()
      // Đáp án phải tự chấm đúng chính nó, nếu không thì gõ y hệt cũng bị báo sai.
      const graded = attempt(`${id}/${problem.id}`, () => gradeCells(cells, cells, answer.ordered, answer.tolerance))
      if (graded && !graded.every(Boolean)) fail(`bài "${problem.id}": đáp án "${cells.join('; ')}" không tự khớp`)
    }
  }
}

/** Code trong sổ tay không kèm output, nhưng người học bấm Chạy được nên phải chạy không lỗi. */
function checkCardCode(name, node, fail) {
  if (node.lang !== 'python' && node.lang !== 'sql') return
  checkCodeWidth(node.value, fail)
  if (node.lang === 'sql') {
    total.sql += 1
    const { error, problems } = runLessonBlock(node.value, '')
    if (error) fail(`"${name}": SQL lỗi: ${error.text} (dòng ${error.line})`)
    for (const problem of problems) fail(`"${name}": ${problem}`)
  } else if (runsPython) {
    jobs.push(async () => {
      const file = join(workDir, `card-${(snippetNumber += 1)}.py`)
      writeFileSync(file, node.value)
      const { ok, stderr } = await python('run_snippet.py', [file, ''])
      total.ran += 1
      if (!ok || stderr) fail(`"${name}": code Python lỗi hoặc in cảnh báo:\n${stderr}`)
    })
  }
}

function checkFormulas({ id }) {
  const fail = failer(id)
  const topic = topics.get(id)
  if (!topic) return
  if (practice.formulas.filter((name) => name === id).length !== 1) fail('chương chưa có trong "formulas" của practice.json')
  const anchors = topic.names.map(slugify)
  anchors.forEach((anchor, index) => anchors.indexOf(anchor) !== index && fail(`tên công thức trùng: ${topic.names[index]}`))
  for (const { cards } of topic.groups) {
    for (const { name, body } of cards) {
      total.cards += 1
      if (countWords(body.replace(/^```[\s\S]*?^```$/gm, '')) < 6) fail(`công thức "${name}" thiếu lời giải thích`)
      checkMarkdown(body, fail, (node) => checkCardCode(name, node, fail))
    }
  }
}

function checkData() {
  const fail = failer('src/data')
  const order = [...lessons.keys()]
  order.forEach((slug, index) => {
    if (!has('lessons', slug)) fail(`thiếu nội dung cho bài ${slug}`)
    for (const before of lessons.get(slug).prerequisites) {
      if (!order.slice(0, index).includes(before)) fail(`${slug}: bài cần học trước "${before}" không có hoặc nằm sau`)
    }
  })
  curriculum.modules.forEach((module) =>
    module.lessons.forEach(({ id, slug }, index) => id !== `${module.id}.${index + 1}` && fail(`bài ${slug} phải có số ${module.id}.${index + 1}, đang là ${id}`)),
  )
  if (order.length !== curriculum.modules.flatMap((module) => module.lessons).length) fail('có slug bị trùng')
  for (const { id, exercises } of practice.tracks) for (const name of exercises) if (!has('exercises', name)) fail(`chủ đề ${id}: không có bài tập "${name}"`)
  for (const id of practice.formulas) if (!has('formulas', id)) fail(`không có chương công thức "${id}"`)

  glossary.forEach(({ term, meaning, lesson }, index) => {
    if (termAnchors.indexOf(termAnchors[index]) !== index) fail(`thuật ngữ trùng: ${term}`)
    if (!lessons.has(lesson)) fail(`thuật ngữ "${term}": không có bài "${lesson}"`)
    if (countWords(meaning) < 6) fail(`thuật ngữ "${term}" thiếu lời giải thích`)
  })
  for (const slug of order) if (!glossary.some(({ lesson }) => lesson === slug)) fail(`${slug}: chưa có thuật ngữ nào`)
  const playlists = json('playlists.json')
  if (new Set(playlists.map(({ id }) => id)).size !== playlists.length) fail('playlists.json: có khóa học bị trùng')
  for (const { id, title, lang, videos, cover } of playlists) {
    if (!/^PL[\w-]+$/.test(id) || !/^[\w-]{11}$/.test(cover) || !['vi', 'en'].includes(lang) || !(videos > 0)) fail(`playlists.json: khóa "${title}" thiếu hoặc sai trường`)
  }
  const links = json('resources.json').flatMap(({ items }) => items)
  if (new Set(links.map(({ url }) => url)).size !== links.length) fail('resources.json: có link bị trùng')
  for (const { url } of links) if (!url.startsWith('https://')) fail(`link phải là https: ${url}`)
}

const known = Object.values(files).flat()
for (const name of named) if (!known.some(({ id }) => id === name)) failer('tham số')(`không có nội dung nào tên "${name}"`)

const saves = files.lessons.filter(chosen).map(checkLesson)
checkExercises(files.exercises.filter(chosen))
files['problem-sets'].filter(chosen).forEach(checkProblemSet)
files.formulas.filter(chosen).forEach(checkFormulas)
if (named.size === 0) checkData()
await runJobs()
saves.forEach((save) => save?.())

rmSync(workDir, { recursive: true, force: true })
console.log(
  `${total.lessons} bài học, ${total.exercises} bài tập code, ${total.problems} bài toán, ${total.cards} thẻ công thức, ${total.formulas} biểu thức KaTeX, ` +
    `${total.questions} câu quiz, ${total.ran} khối Python và ${total.sql} khối SQL đã chạy, ${total.skipped} khối no-run bỏ qua, ${failures} lỗi`,
)
if (args.includes('--json')) console.log(JSON.stringify({ ...total, failures }))
process.exitCode = failures > 0 ? 1 : 0
