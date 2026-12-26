/*
  Hậu kiểm 5 lớp cho toàn khóa học. Chạy: npm run verify

    npm run verify                              chạy cả 5 lớp và ghi số liệu vào VERIFICATION_REPORT.md
    npm run verify -- --layer 2 --layer 4       chỉ chạy vài lớp, không ghi báo cáo
    npm run verify -- --layer 5 --only /videos  lớp 5: chỉ thử trang và chức năng có tên chứa chuỗi này

  Biến môi trường:
    PYTHON                  Python có NumPy, pandas, scikit-learn (docs/content-format.md). Mặc định là python3,
                            trên Windows là python.
    NODE_USE_ENV_PROXY=1    khi mạng phải đi qua proxy, để lớp 4 gọi được YouTube

  Mã thoát khác 0 khi có lớp không đạt.
*/
import { spawn } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { splitBlocks } from '../src/lib/content/markdown.ts'
import { buildIndex, readContent } from './content-index.ts'

const args = process.argv.slice(2)
const chosen = args.flatMap((arg, index) => (arg === '--layer' ? [Number(args[index + 1])] : []))
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : undefined

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const REPORT = join(ROOT, 'VERIFICATION_REPORT.md')
const PYTHON = process.env.PYTHON ?? (process.platform === 'win32' ? 'python' : 'python3')
const BUILDS = [
  { base: '/', outDir: join(ROOT, 'node_modules/.verify/root') },
  { base: '/ml-course/', outDir: join(ROOT, 'node_modules/.verify/subpath') },
]

const json = (name) => JSON.parse(readFileSync(join(ROOT, 'src/data', name), 'utf8'))

/** Chạy một lệnh và trả về output; không ném lỗi khi lệnh thất bại. */
function run(command, args, { input = '', env = {} } = {}) {
  return new Promise((resolve) => {
    const child = spawn(command, args, { cwd: ROOT, env: { ...process.env, PYTHON, ...env } })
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
// Gọi thẳng bằng Node đang chạy, không qua npm hay npx: trên Windows hai lệnh đó là file .cmd, spawn không mở được.
const node = (args, options) => run(process.execPath, args, options)

/** Chạy việc trên từng phần tử, nhiều nhất `limit` việc cùng lúc. */
async function eachLimited(items, limit, action) {
  const queue = [...items]
  const worker = async () => {
    for (let item = queue.shift(); item !== undefined; item = queue.shift()) await action(item)
  }
  await Promise.all(Array.from({ length: limit }, worker))
}

const walk = (dir) => readdirSync(dir, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => join(entry.parentPath, entry.name))

/** Chạy bộ kiểm tra nội dung và trả về số liệu của nó. */
async function checkContent(args, fail) {
  const { ok, stdout, stderr } = await node(['scripts/check-content.mjs', '--json', ...args])
  if (!ok) fail(stderr.trim() || stdout.trim())
  const line = stdout.trim().split('\n').at(-1)
  return line?.startsWith('{') ? JSON.parse(line) : {}
}

async function layer1(fail) {
  const typecheck = await node(['node_modules/typescript/bin/tsc', '--noEmit'])
  if (!typecheck.ok) fail(`tsc:\n${typecheck.stdout}${typecheck.stderr}`)
  let built = 0
  let checked = 0
  // Lần lượt, vì Vite không cho hai lệnh build của cùng một dự án chạy song song.
  for (const { base, outDir } of BUILDS) {
    const env = { VITE_BASE_PATH: base === '/' ? '' : base }
    const build = await node(['node_modules/vite/bin/vite.js', 'build', '--outDir', outDir, '--emptyOutDir'], { env })
    if (!build.ok) {
      fail(`build với base ${base}:\n${build.stdout}${build.stderr}`)
      continue
    }
    built += 1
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
        const hard = /["'`]\/(?:assets|images|data)\/[\w.-]+["'`]/.exec(text)
        if (hard) fail(`base ${base}: đường dẫn viết cứng ${hard[0]} trong ${path.slice(outDir.length)}`)
      }
    }
  }
  return { 'lỗi TypeScript': typecheck.ok ? 0 : 'có', 'bản build thành công': `${built}/${BUILDS.length}`, 'địa chỉ file tĩnh trong HTML và CSS': checked }
}

async function layer2(fail) {
  const [total, notebooks] = await Promise.all([checkContent(['--static'], fail), node(['scripts/make-notebooks.mjs', '--check'])])
  if (!notebooks.ok) fail(notebooks.stderr.trim())
  return {
    'bài học': `${total.lessons}/${json('curriculum.json').modules.flatMap(({ lessons }) => lessons).length}`,
    'từ trong bài học': total.words,
    'công thức KaTeX': total.formulas,
    'câu quiz': total.questions,
    'bài tập code': total.exercises,
    'bài toán có lời giải': total.problems,
    'thẻ công thức': total.cards,
    'thuật ngữ': json('glossary.json').length,
    'link nội bộ': total.links,
    'notebook cho Colab khớp với bài học': notebooks.ok ? 'đạt' : 'không',
  }
}

async function layer3(fail) {
  const packages = await run(PYTHON, ['-c', 'import numpy, pandas, scipy, sklearn, matplotlib'])
  if (!packages.ok) {
    fail(`${PYTHON} thiếu NumPy, pandas, SciPy, scikit-learn hoặc matplotlib. Xem docs/content-format.md rồi đặt biến PYTHON.\n${packages.stderr}`)
    return {}
  }
  const snippets = []
  const collect = (name, markdown) => {
    for (const block of splitBlocks(markdown)) {
      if (block.type !== 'block') continue
      if (block.name === 'python') snippets.push({ name: `${name} (${block.meta})`, code: block.content })
      if (block.name === 'solution') collect(name, block.content)
    }
  }
  for (const { id, text } of readContent('lessons')) collect(id, text)

  const [compiled, formulas, unit, total] = await Promise.all([
    run(PYTHON, ['scripts/verify/compile.py'], { input: JSON.stringify(snippets) }),
    run(PYTHON, ['scripts/verify/formulas.py']),
    node(['--test', '--test-reporter=tap', 'src/**/*.test.ts']),
    checkContent([], fail),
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
  return {
    'khối Python qua kiểm tra cú pháp': snippets.length,
    'khối Python đã chạy và khớp output': total.ran,
    'khối SQL đã chạy': total.sql,
    'khối `no-run` không chạy trong lệnh này': total.skipped,
    'bài tập code có lời giải đạt mọi test': total.exercises,
    'phép đối soát của 6 công thức': `${checks.filter((check) => check.ok).length}/${checks.length}`,
    'unit test': Number(/^# pass (\d+)/m.exec(unit.stdout)?.[1] ?? 0),
  }
}

async function layer4(fail) {
  const lessonVideos = Object.entries(buildIndex().videos).flatMap(([slug, videos]) => videos.map((video) => ({ slug, ...video })))
  const playlists = json('playlists.json')
  const embeds = [
    ...lessonVideos.filter(({ youtubeId }) => youtubeId).map(({ slug, youtubeId }) => ({ where: slug, url: `https://www.youtube.com/watch?v=${youtubeId}` })),
    ...playlists.map(({ id, title }) => ({ where: `khóa "${title}"`, url: `https://www.youtube.com/playlist?list=${id}` })),
  ]
  let confirmed = 0
  let unreachable = 0
  await eachLimited(embeds, 8, async ({ where, url }) => {
    const status = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`).then((response) => response.status, () => 0)
    if (status === 200) confirmed += 1
    // Không có mạng hoặc YouTube tạm từ chối thì chưa kết luận được gì về địa chỉ.
    else if (status === 0 || status === 429 || status >= 500) unreachable += 1
    else fail(`${where}: ${url} không nhúng được (HTTP ${status})`)
  })

  const links = json('resources.json').flatMap(({ items }) => items)
  let alive = 0
  await eachLimited(links, 8, async ({ title, url }) => {
    const status = await fetch(url, { signal: AbortSignal.timeout(20_000) }).then((response) => response.status, () => 0)
    if (status >= 200 && status < 300) alive += 1
    // Nhiều trang chặn máy tự động (403, 429), nên chỉ coi là hỏng khi máy chủ nói rõ trang không còn.
    else if (status === 404 || status === 410) fail(`nguồn học thêm "${title}": ${url} trả về ${status}`)
  })
  return {
    'video trong bài học': lessonVideos.length,
    'khóa học trọn bộ': playlists.length,
    'địa chỉ YouTube đã xác nhận nhúng được': `${confirmed}/${embeds.length}`,
    ...(unreachable > 0 && { 'địa chỉ YouTube chưa kiểm tra được vì không kết nối được': unreachable }),
    'nguồn học thêm mở được từ máy này': `${alive}/${links.length}`,
  }
}

async function layer5(fail) {
  for (const { base, outDir } of BUILDS) if (!existsSync(join(outDir, 'index.html'))) return void fail(`chưa có bản build ${base}, chạy lớp 1 trước`)
  const { testBuild } = await import('./verify/e2e.mjs')
  const total = {}
  // Bản subpath là bản được deploy, nên phần dùng thử chi tiết chạy trên bản đó.
  for (const { base, outDir } of BUILDS) {
    const { failures, stats } = await testBuild({ base, outDir, full: base !== '/', only })
    for (const failure of failures) fail(failure)
    for (const [key, value] of Object.entries(stats)) total[key] = typeof value === 'number' ? (total[key] ?? 0) + value : value
  }
  return total
}

const LAYERS = [
  ['Build, type safety, GitHub Pages', layer1],
  ['Nội dung, KaTeX và link nội bộ', layer2],
  ['Code Python, SQL và công thức cốt lõi', layer3],
  ['Video và link ngoài', layer4],
  ['E2E bằng Playwright', layer5],
]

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
