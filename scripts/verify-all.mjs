/*
  Hậu kiểm 5 lớp cho toàn khóa học. Chạy: npm run verify

    PYTHON=/đường/dẫn/python npm run verify     Python có NumPy, pandas, scikit-learn (docs/content-format.md)
    NODE_USE_ENV_PROXY=1 npm run verify         khi mạng phải đi qua proxy, để lớp 4 gọi được YouTube
    npm run verify -- --layer 2 --layer 4       chỉ chạy vài lớp, không ghi báo cáo

  Mã thoát khác 0 khi có lớp không đạt. Khi chạy đủ 5 lớp, phần số liệu trong VERIFICATION_REPORT.md được ghi lại.
*/
import { spawn } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import remarkParse from 'remark-parse'
import { unified } from 'unified'
import { visit } from 'unist-util-visit'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const LESSON_DIR = join(ROOT, 'src/content/lessons')
const REPORT = join(ROOT, 'VERIFICATION_REPORT.md')
const PYTHON = process.env.PYTHON ?? 'python3'
const BUILDS = [
  { base: '/', outDir: join(ROOT, 'node_modules/.verify/root') },
  { base: '/ml-course/', outDir: join(ROOT, 'node_modules/.verify/subpath') },
]

const curriculum = JSON.parse(readFileSync(join(ROOT, 'src/data/curriculum.json'), 'utf8'))
const lessons = curriculum.modules.flatMap((module) => module.lessons)
const slugs = lessons.map((lesson) => lesson.slug)
const files = readdirSync(LESSON_DIR).map((file) => file.replace(/\.md$/, ''))
const visualizerIds = [...readFileSync(join(ROOT, 'src/components/visualizers/registry.ts'), 'utf8').matchAll(/^ {4}id: '([\w-]+)'/gm)].map((match) => match[1])
const parser = unified().use(remarkParse).use(remarkGfm).use(remarkMath)

/** Chạy một lệnh và trả về output; không ném lỗi khi lệnh thất bại. */
function run(command, args, { input = '', env = {} } = {}) {
  return new Promise((resolve) => {
    const child = spawn(command, args, { cwd: ROOT, env: { ...process.env, ...env } })
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', (data) => (stdout += data))
    child.stderr.on('data', (data) => (stderr += data))
    child.on('error', (error) => resolve({ ok: false, stdout, stderr: error.message }))
    child.on('close', (code) => resolve({ ok: code === 0, stdout, stderr }))
    child.stdin.on('error', () => {})
    child.stdin.end(input)
  })
}

const walk = (dir) => readdirSync(dir, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => join(entry.parentPath, entry.name))

/** Mọi node trong các bài, kể cả bên trong lời giải và quiz. */
function visitLessons(onNode) {
  for (const slug of files) {
    const read = (markdown, inSolution) =>
      visit(parser.parse(markdown), (node, index, parent) => {
        onNode(slug, node, { index, parent, inSolution })
        if (node.type !== 'code') return
        if (node.lang === 'solution') read(node.value, true)
        if (node.lang === 'quiz') {
          for (const { prompt, options } of JSON.parse(node.value)) {
            for (const text of [prompt, ...options.flatMap((option) => [option.text, option.explanation])]) read(text, inSolution)
          }
        }
      })
    read(readFileSync(join(LESSON_DIR, `${slug}.md`), 'utf8'), false)
  }
}

/** Kiểm tra mỗi bài trong một tiến trình check-lessons, vài bài cùng lúc, rồi cộng số liệu. */
async function checkLessons(args, fail) {
  const queue = [...files]
  const total = {}
  // Nhiều tiến trình cùng chạy nên mỗi tiến trình chỉ dùng một luồng tính toán.
  const env = { PYTHON, OMP_NUM_THREADS: '1', OPENBLAS_NUM_THREADS: '1' }
  await Promise.all(
    Array.from({ length: Math.min(4, availableParallelism()) }, async () => {
      for (let slug = queue.shift(); slug; slug = queue.shift()) {
        const { stdout, stderr } = await run('node', ['scripts/check-lessons.mjs', '--json', ...args, slug], { env })
        const line = stdout.trim().split('\n').at(-1)
        if (!line?.startsWith('{')) {
          fail(`check-lessons dừng giữa chừng ở bài ${slug}:\n${stderr}`)
          continue
        }
        const counts = JSON.parse(line)
        for (const [key, value] of Object.entries(counts)) total[key] = (total[key] ?? 0) + value
        if (counts.failures > 0) fail(stderr.trim())
      }
    }),
  )
  return total
}

async function layer1(fail) {
  const typecheck = await run('npx', ['tsc', '--noEmit'])
  if (!typecheck.ok) fail(`tsc:\n${typecheck.stdout}`)
  let checked = 0
  // Lần lượt, vì Vite không cho hai lệnh build của cùng một dự án chạy song song.
  for (const { base, outDir } of BUILDS) {
    const env = { VITE_BASE_PATH: base === '/' ? '' : base }
    const build = await run('npm', ['run', 'build', '--', '--outDir', outDir, '--emptyOutDir'], { env })
    if (!build.ok) {
      fail(`build với base ${base}:\n${build.stdout}${build.stderr}`)
      continue
    }
    for (const path of walk(outDir)) {
      const type = /\.(html|css|js)$/.exec(path)?.[1]
      if (!type) continue
      const text = readFileSync(path, 'utf8')
      // HTML và CSS: mọi địa chỉ tuyệt đối phải nằm dưới base và trỏ tới file có thật.
      const urls =
        type === 'html' ? [...text.matchAll(/(?:src|href)="(\/[^"]*)"/g)] : type === 'css' ? [...text.matchAll(/url\(["']?(\/[^"')]*)/g)] : []
      for (const [, url] of urls) {
        checked += 1
        if (!url.startsWith(base) || !existsSync(join(outDir, url.slice(base.length)))) fail(`base ${base}: ${url} trong ${path.slice(outDir.length)} bị gãy`)
      }
      // JS: chuỗi viết cứng "/assets/..." sẽ gãy khi site không nằm ở gốc tên miền.
      if (type === 'js' && base !== '/') {
        const hard = /["'`]\/(?:assets|images)\/[\w.-]+["'`]/.exec(text)
        if (hard) fail(`base ${base}: đường dẫn viết cứng ${hard[0]} trong ${path.slice(outDir.length)}`)
      }
    }
  }
  return { 'lỗi TypeScript': typecheck.ok ? 0 : 'có', 'bản build': BUILDS.length, 'địa chỉ file tĩnh trong HTML và CSS': checked }
}

async function layer2(fail) {
  for (const slug of slugs) if (!files.includes(slug)) fail(`thiếu nội dung cho bài ${slug}`)
  const total = await checkLessons(['--static'], fail)
  return {
    'bài học': `${files.length}/${slugs.length}`,
    'từ': total.words,
    'công thức KaTeX': total.formulas,
    'câu quiz': total.questions,
  }
}

async function layer3(fail) {
  const numpy = await run(PYTHON, ['-c', 'import numpy, pandas, scipy, sklearn, matplotlib'])
  if (!numpy.ok) {
    fail(`${PYTHON} thiếu NumPy, pandas, SciPy, scikit-learn hoặc matplotlib. Xem docs/content-format.md rồi đặt biến PYTHON.\n${numpy.stderr}`)
    return {}
  }
  const snippets = []
  visitLessons((slug, node) => {
    if (node.type === 'code' && node.lang === 'python') snippets.push({ name: `${slug} (${node.meta})`, code: node.value })
  })
  const [compiled, formulas, unit, total] = await Promise.all([
    run(PYTHON, ['scripts/verify/compile.py'], { input: JSON.stringify(snippets) }),
    run(PYTHON, ['scripts/verify/formulas.py']),
    run('npm', ['test']),
    checkLessons([], fail),
  ])
  if (!compiled.ok) fail(`compile.py:\n${compiled.stderr}`)
  else for (const error of JSON.parse(compiled.stdout)) fail(`SyntaxError: ${error}`)
  if (!unit.ok) fail(`npm test:\n${unit.stdout}`)
  let checks = []
  try {
    checks = JSON.parse(formulas.stdout)
  } catch {
    fail(`formulas.py:\n${formulas.stderr}`)
  }
  for (const { formula, check, error, ok } of checks) if (!ok) fail(`${formula}: ${check}, sai lệch ${error}`)
  const passed = Number(/^# pass (\d+)/m.exec(unit.stdout)?.[1] ?? /ℹ pass (\d+)/.exec(unit.stdout)?.[1] ?? 0)
  return {
    'khối Python qua kiểm tra cú pháp': snippets.length,
    'khối đã chạy và khớp output': total.ran,
    'khối `no-run` không chạy trong lệnh này': total.skipped,
    'phép đối soát của 6 công thức': `${checks.filter((check) => check.ok).length}/${checks.length}`,
    'test phần tính toán của visualizer': passed,
  }
}

async function layer4(fail) {
  const { slugify } = await import('../src/lib/text.ts')
  const headings = new Map(files.map((slug) => [slug, new Set()]))
  const links = []
  const videos = []
  visitLessons((slug, node, { inSolution }) => {
    if (node.type === 'heading') {
      let text = ''
      visit(node, (child) => {
        if (child.type === 'text' || child.type === 'inlineCode') text += child.value
      })
      headings.get(slug).add((inSolution ? 'loi-giai-' : '') + slugify(text))
    }
    if (node.type === 'link' && /^[/#]/.test(node.url)) links.push({ slug, url: node.url })
    if (node.type === 'code' && node.lang === 'video') videos.push({ slug, ...JSON.parse(node.value) })
    if (node.type === 'code' && node.lang === 'visualizer' && !visualizerIds.includes(node.value.trim())) fail(`${slug}: không có visualizer "${node.value}"`)
  })

  for (const { slug, url } of links) {
    const [path, query = ''] = url.split('?')
    const target = /^\/lesson\/([\w-]+)$/.exec(path)?.[1]
    const ok = url.startsWith('#')
      ? headings.get(slug).has(url.slice(1))
      : target
        ? files.includes(target) && (!query || headings.get(target).has(query.replace(/^muc=/, '')))
        : path === '/' || (path === '/playground' && (!query || visualizerIds.includes(query.replace(/^id=/, ''))))
    if (!ok) fail(`${slug}: link hỏng ${url}`)
  }
  slugs.forEach((slug, index) => {
    const { prerequisites, visualizerId } = lessons[index]
    if (slugs.indexOf(slug) !== index) fail(`slug trùng: ${slug}`)
    for (const before of prerequisites) if (!slugs.slice(0, index).includes(before)) fail(`${slug}: bài cần học trước "${before}" không tồn tại hoặc nằm sau`)
    if (visualizerId && !visualizerIds.includes(visualizerId)) fail(`${slug}: visualizerId "${visualizerId}" không tồn tại`)
  })

  let confirmed = 0
  let unreachable = 0
  const withId = videos.filter((video) => video.youtubeId)
  await Promise.all(
    withId.map(async ({ slug, youtubeId }) => {
      const watch = encodeURIComponent(`https://www.youtube.com/watch?v=${youtubeId}`)
      const status = await fetch(`https://www.youtube.com/oembed?url=${watch}&format=json`).then((response) => response.status, () => 0)
      if (status === 200) confirmed += 1
      // Không có mạng hoặc YouTube tạm từ chối thì chưa kết luận được gì về ID.
      else if (status === 0 || status === 429 || status >= 500) unreachable += 1
      else fail(`${slug}: YouTube ID ${youtubeId} không nhúng được (HTTP ${status}); xóa ID để dùng searchQuery`)
    }),
  )
  for (const { slug, searchQuery } of videos) if (!searchQuery?.trim()) fail(`${slug}: video thiếu searchQuery`)
  return {
    'link nội bộ trong bài': links.length,
    'video': videos.length,
    'YouTube ID đã xác nhận': `${confirmed}/${withId.length}`,
    ...(unreachable > 0 && { 'YouTube ID chưa kiểm tra được vì không kết nối được YouTube': unreachable }),
    'video dùng link tìm kiếm': videos.length - withId.length,
  }
}

async function layer5(fail) {
  const { testBuild } = await import('./verify/e2e.mjs')
  for (const { base, outDir } of BUILDS) if (!existsSync(join(outDir, 'index.html'))) return void fail(`chưa có bản build ${base}, chạy lớp 1 trước`)
  const total = {}
  // Bản subpath là bản được deploy, nên phần dùng thử chi tiết chạy trên bản đó.
  const results = await Promise.all(BUILDS.map(({ base, outDir }) => testBuild({ base, outDir, visualizerIds, full: base !== '/' })))
  for (const { failures, stats } of results) {
    for (const failure of failures) fail(failure)
    for (const [key, value] of Object.entries(stats)) total[key] = (total[key] ?? 0) + value
  }
  const { pyodide } = results.at(-1)
  return {
    'route': 2 + visualizerIds.length + lessons.length,
    'lượt mở trang (2 bản build, 2 cỡ màn hình)': total.visits,
    'link kiểm tra trên trang': total.links,
    'lượt trả lời quiz': total.questions,
    'ảnh đã tải': total.images,
    'visualizer (desktop + mobile)': total.visualizers,
    'thao tác trên visualizer': total.actions,
    'chức năng chung': total.features,
    'nút Chạy với Pyodide thật': pyodide,
  }
}

const LAYERS = [
  ['Build, type safety, GitHub Pages', layer1],
  ['Nội dung và KaTeX', layer2],
  ['Python và công thức cốt lõi', layer3],
  ['Link nội bộ và video', layer4],
  ['E2E bằng Playwright', layer5],
]

const args = process.argv.slice(2)
const chosen = args.flatMap((arg, index) => (arg === '--layer' ? [Number(args[index + 1])] : []))
const results = []
for (const [index, [name, layer]] of LAYERS.entries()) {
  if (chosen.length > 0 && !chosen.includes(index + 1)) continue
  const failures = []
  const start = Date.now()
  let stats = {}
  try {
    stats = (await layer((message) => failures.push(message))) ?? {}
  } catch (error) {
    failures.push(error.stack)
  }
  const seconds = Math.round((Date.now() - start) / 1000)
  console.log(`\n${failures.length === 0 ? 'PASS' : 'FAIL'}  Lớp ${index + 1}: ${name} (${seconds} giây)`)
  for (const [key, value] of Object.entries(stats)) console.log(`      ${key}: ${value}`)
  for (const failure of failures) console.error(`  LỖI ${failure}`)
  results.push({ index: index + 1, name, stats, failures })
}

if (chosen.length === 0) {
  const table = [
    '| Lớp | Kết quả | Số liệu |',
    '|---|---|---|',
    ...results.map(({ index, name, stats, failures }) => {
      const cells = Object.entries(stats).map(([key, value]) => `${key}: ${value}`)
      return `| ${index}. ${name} | ${failures.length === 0 ? '**PASS**' : `**FAIL** (${failures.length} lỗi)`} | ${cells.join('<br>')} |`
    }),
  ].join('\n')
  const [begin, end] = ['<!-- verify:start -->', '<!-- verify:end -->']
  const block = `${begin}\nChạy lúc ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC bằng \`npm run verify\`.\n\n${table}\n${end}`
  const old = existsSync(REPORT) ? readFileSync(REPORT, 'utf8') : `# Báo cáo hậu kiểm\n\n${begin}\n${end}\n`
  writeFileSync(REPORT, old.replace(new RegExp(`${begin}[\\s\\S]*${end}`), () => block))
  rmSync(join(ROOT, 'node_modules/.verify'), { recursive: true, force: true })
}
process.exitCode = results.some(({ failures }) => failures.length > 0) ? 1 : 0
