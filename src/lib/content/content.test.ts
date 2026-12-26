import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fromIpynb, toIpynb } from '../ipynb.ts'
import type { CellOutput } from '../run/output.ts'
import { createRandom } from '../viz/random.ts'
import { exampleFrom } from './examples.ts'
import { parseExercise, referenceCode } from './exercise.ts'
import { parseFormulaTopic } from './formulas.ts'
import { lessonToCells } from './lessonNotebook.ts'
import { hasFlag, parseFrontMatter, splitBlocks, toMarkdown } from './markdown.ts'
import { parseAnswer, parseProblemSet } from './problemSet.ts'
import { parseQuiz, questionsOf, shuffledOrder } from './quiz.ts'
import { minutesOf, parseVideo } from './video.ts'

test('front matter và khối lồng nhau', () => {
  const { data, body } = parseFrontMatter('---\ntitle: A: b\r\nlevel: dễ\n---\nThân bài')
  assert.deepEqual(data, { title: 'A: b', level: 'dễ' })
  assert.equal(body, 'Thân bài')
  const segments = splitBlocks('Mở đầu\n\n````solution title="x y"\nchữ\n```python\nprint(1)\n```\n````\n\ncuối')
  assert.deepEqual(segments.map((s) => (s.type === 'text' ? s.text : [s.name, s.meta])), ['Mở đầu', ['solution', 'title="x y"'], 'cuối'])
  assert.deepEqual(splitBlocks(toMarkdown(segments[1]!)), [segments[1]])
  assert.throws(() => splitBlocks('```python\nprint(1)'))
  assert.ok(hasFlag('no-run title="a"', 'no-run') && hasFlag('tiep', 'tiep'))
  assert.ok(!hasFlag('title="no-running"', 'no-run') && !hasFlag(null, 'tiep'))
})

test('bài tập code', () => {
  const text = [
    '---', 'title: Tổng hai số', 'level: dễ', 'track: python', 'lesson: python-cho-ml', 'minutes: 5',
    'source: LeetCode 1 <https://leetcode.com/problems/two-sum/>', '---',
    'Đề bài.', '', '```python', 'tong(1, 2)  # 3', '```', '', '```starter', 'def tong(a, b):', '    ...', '```',
    '```tests', 'case(tong, 1, 2, expected=3)', '```', '```hint', 'Dùng +', '```',
    '````solution', '```python', 'def tong(a, b):', '    return a + b', '```', '````',
  ].join('\n')
  const exercise = parseExercise('tong', text)
  assert.equal(exercise.source?.name, 'LeetCode 1')
  assert.match(exercise.statement, /Đề bài\.\n\n```python\ntong/)
  assert.deepEqual(exercise.hints, ['Dùng +'])
  assert.equal(referenceCode(exercise), 'def tong(a, b):\n    return a + b')
  assert.throws(() => parseExercise('x', text.replace('level: dễ', 'level: easy')))
})

test('bài tập SQL', () => {
  const text = [
    '---', 'title: Món trà', 'level: dễ', 'track: sql', 'language: sql', 'tables: mon, don_hang', 'lesson: sql-loc-va-null', 'minutes: 5', '---',
    'Đề bài.', '', '```sql', 'SELECT 1', '```',
    '```output', 'ten', '---', 'Trà', '(1 hàng)', '```',
    '```starter', 'SELECT ten FROM mon', '```',
    '```setup', 'CREATE TABLE phu (a)', '```',
    '```tests', '-- test: dữ liệu mẫu', '-- test ẩn: hết trà', "DELETE FROM mon WHERE loai = 'trà'", '```',
    '```check', 'SELECT * FROM mon', '```',
    '```mistake note="Quên lọc."', 'SELECT ten FROM mon', '```',
    '```hint', 'Dùng WHERE', '```',
    '````solution', '```sql', "SELECT ten FROM mon WHERE loai = 'trà'", '```', 'Hay `LIKE`.', '```sql', 'SELECT 2', '```', '````',
  ].join('\n')
  const exercise = parseExercise('mon-tra', text)
  assert.ok(exercise.language === 'sql')
  assert.deepEqual([exercise.tables, exercise.hints], [['mon', 'don_hang'], ['Dùng WHERE']])
  assert.match(exercise.statement, /Đề bài\.\n\n```sql\nSELECT 1/)
  assert.equal(exercise.expected, 'ten\n---\nTrà\n(1 hàng)')
  assert.deepEqual(exercise.task, {
    setup: 'CREATE TABLE phu (a)',
    tests: "-- test: dữ liệu mẫu\n-- test ẩn: hết trà\nDELETE FROM mon WHERE loai = 'trà'",
    reference: "SELECT ten FROM mon WHERE loai = 'trà'",
    mistakes: [{ note: 'Quên lọc.', code: 'SELECT ten FROM mon' }],
    check: 'SELECT * FROM mon',
  })
  assert.throws(() => parseExercise('x', text.replace('language: sql', 'language: c')), /language/)
  assert.throws(() => parseExercise('x', text.replace(' note="Quên lọc."', '')), /note/)
  assert.throws(() => parseExercise('x', text.replace('-- test: dữ liệu mẫu', 'SELECT 1')), /-- test: mô tả/)
})

test('dòng đáp án của bộ đề toán', () => {
  assert.deepEqual(parseAnswer('$x = 1$ thì $f(x)$ = 3/4'), { kind: 'cells', label: '$x = 1$ thì $f(x)$', cells: [['3/4']], ordered: true })
  assert.deepEqual(parseAnswer('$v$ = (1; -2)'), { kind: 'cells', label: '$v$', cells: [['1'], ['-2']], ordered: true })
  assert.deepEqual(parseAnswer('A = [1, 2; 3, 4] ~ 0.01'), { kind: 'cells', label: 'A', cells: [['1', '2'], ['3', '4']], ordered: true, tolerance: 0.01 })
  assert.deepEqual(parseAnswer('$\\lambda$ = {1; 3}'), { kind: 'cells', label: '$\\lambda$', cells: [['1', '3']], ordered: false })
  assert.deepEqual(parseAnswer('Kết luận = chọn: Đúng | *Sai'), { kind: 'choice', label: 'Kết luận', options: ['Đúng', 'Sai'], correct: 1 })
  assert.deepEqual(parseAnswer("$f'(x)$ = (x + 1)*2"), { kind: 'cells', label: "$f'(x)$", cells: [['(x + 1)*2']], ordered: true })
  assert.throws(() => parseAnswer('không có dấu bằng'))
  assert.throws(() => parseAnswer('A = chọn: Đúng | Sai'))
})

test('bộ đề toán', () => {
  const set = parseProblemSet('vector', [
    '---', 'title: Vector', 'description: Luyện tay', 'lesson: vector-va-ma-tran', '---',
    '## Độ dài {#do-dai}', 'Tính độ dài.', '', '```answer', '$n$ = 5', '```', '```solution', 'Căn của 25.', '```',
    '## Chứng minh {#cm nang-cao}', 'Chứng minh rằng…', '```hint', 'Khai triển.', '```', '```solution', '## không phải tiêu đề', '```',
  ].join('\n'))
  assert.equal(set.count, 2)
  assert.deepEqual(set.problems.map(({ id, level, answers, hints }) => [id, level, answers.length, hints.length]), [['do-dai', 'cơ bản', 1, 0], ['cm', 'nâng cao', 0, 1]])
  assert.equal(set.problems[1]!.solution, '## không phải tiêu đề')
})

test('sổ tay công thức và video', () => {
  const topic = parseFormulaTopic('dai-so', '---\ntitle: Đại số\ndescription: d\n---\n## Vector\n### Độ dài\n$$\nx\n$$\nLời.\n### Tích\ny')
  assert.deepEqual(topic.names, ['Độ dài', 'Tích'])
  assert.equal(topic.groups[0]!.cards[0]!.body, '$$\nx\n$$\nLời.')
  const video = parseVideo('{"title":"a","searchQuery":"b","youtubeId":"fNk_zzaMoSs","length":"9:52"}')
  assert.equal(minutesOf(video), 10)
  assert.throws(() => parseVideo('{"title":"a","searchQuery":"b","youtubeId":"ngan"}'))
})

test('quiz: khóa của từng câu, báo lỗi khi viết sai', () => {
  const options = [{ text: 'a', explanation: 'vì', correct: true }, { text: 'b', explanation: 'vì' }]
  const quiz = (questions: unknown) => `\`\`\`quiz id="kiem-tra"\n${JSON.stringify(questions)}\n\`\`\``
  assert.deepEqual([...questionsOf(`Chữ\n${quiz([{ id: 'mot', prompt: '?', options }, { id: 'hai', prompt: '?', options }])}`).keys()], ['kiem-tra/mot', 'kiem-tra/hai'])
  assert.throws(() => parseQuiz('[]'), /mảng câu hỏi/)
  assert.throws(() => parseQuiz(JSON.stringify([{ id: 'x', prompt: '?', options: [options[1], options[1]] }])), /đúng 1 lựa chọn/)
  assert.throws(() => questionsOf(quiz([{ id: 'x', prompt: '?', options }, { id: 'x', prompt: '?', options }])), /bị trùng/)
})

test('quiz: xáo lựa chọn đủ mặt, và chỗ nào cũng có thể là đáp án đúng', () => {
  const random = createRandom(1)
  const places = [0, 0, 0, 0]
  for (let round = 0; round < 4000; round++) {
    const order = shuffledOrder(4, random)
    assert.deepEqual(order.toSorted(), [0, 1, 2, 3])
    places[order.indexOf(0)]! += 1
  }
  for (const times of places) assert.ok(Math.abs(times - 1000) < 100, `lệch nhiều: ${places}`)
})

test('ví dụ lấy từ bộ test: bỏ lời gọi dùng tên riêng của test và lời gọi đã có trong đề', () => {
  const starter = 'def tong(day):\n    ...'
  const tests = [
    'dai = list(range(100))',
    'case(tong, dai, expected=4950)',
    'case(tong, [1, 2], expected=3)',
    'case(tong, ["a, b", (1, 2)], raises=TypeError)',
    'case(tong, [5], expected=5, hidden=True)',
    'case(tong, [9], check=lambda x: x > 0)',
  ].join('\n')
  assert.equal(exampleFrom(starter, tests, 'Đề có sẵn tong([1, 2]).'), 'tong(["a, b", (1, 2)])\n# → ném TypeError\n\ntong([5])\n# → 5')
  assert.equal(exampleFrom(starter, 'case(khac, 1, expected=2)', ''), '')
})

test('bài học thành notebook: khối chạy được là ô code, phần chỉ có trên web thì bỏ hoặc trỏ về web', () => {
  const lesson = [
    'Xem [bài trước](/lesson/a?muc=b) và ![hình](/images/h.png).',
    '```python title="Tổng"', 'print(1 + 1)', '```', '```output', '2', '```',
    '```python title="Trích dự án" file="capstone/app.py"', 'chay()', '```',
    '```python no-run', 'khong_chay()', '```',
    '```bash', 'ls', '```',
    '```quiz id="q"', '[]', '```',
    '````solution title="Lời giải bài tập"', '```python', 'an()', '```', '````',
  ].join('\n')
  const cells = lessonToCells('Bài thử', 'bai-thu', lesson)
  assert.deepEqual(cells.filter(({ type }) => type === 'code'), [{ type: 'code', source: '# Tổng\nprint(1 + 1)', outputs: [{ type: 'text', text: '2\n' }] }])
  const text = cells.filter(({ type }) => type === 'markdown').map(({ source }) => source).join('\n')
  assert.match(text, /\(https:\/\/[^)]+#\/lesson\/a\?muc=b\).*\(https:\/\/[^)]+images\/h\.png\)/)
  assert.ok(text.includes('```bash\nls\n```') && text.includes('chay()') && text.includes('khong_chay()'))
  assert.ok(text.includes('*Lời giải bài tập: xem trong') && !text.includes('an()\n'))
})

test('bài SQL thành notebook: câu SQL gọi qua hàm sql(), khối cố ý sai và sơ đồ bảng thì không chạy', () => {
  const lesson = [
    '```schema', 'mon', '```',
    '```sql title="Đếm món"', 'SELECT COUNT(*) FROM mon', '```', '```output', 'COUNT(*)', '```',
    '```sql tiep', 'DELETE FROM mon', '```',
    '```sql loi', 'SELECT ten FORM mon', '```', '```output', 'Lỗi', '```',
    '```sql', "SELECT 'a' LIKE 'a\\%' ESCAPE '\\'", '```',
  ].join('\n')
  const cells = lessonToCells('Bài SQL', 'bai-sql', lesson)
  const [helper, ...code] = cells.flatMap(({ type, source }) => (type === 'code' ? [source] : []))
  assert.match(helper!, /def sql\(cau_lenh, tiep=False\)/)
  assert.deepEqual(code, ['# Đếm món\nsql("""\nSELECT COUNT(*) FROM mon\n""")', 'sql("""\nDELETE FROM mon\n""", tiep=True)', `sql(r"""\nSELECT 'a' LIKE 'a\\%' ESCAPE '\\'\n""")`])
  const text = cells.flatMap(({ type, source }) => (type === 'markdown' ? [source] : [])).join('\n')
  assert.ok(text.includes('```sql\nSELECT ten FORM mon\n```') && !text.includes('schema'))
  // Ô đầu tiên của file .ipynb tải sẵn cơ sở dữ liệu về.
  const [, setup] = fromIpynb(JSON.stringify(toIpynb(cells)))
  assert.match(setup!.source, /\["data\/quan-ca-phe\.db"\]/)
})

test('.ipynb: thêm ô tải dữ liệu và thư viện, đọc lại được', () => {
  const code = 'import mlflow\nimport pandas as pd\nbang = pd.read_csv("data/nha.csv")'
  const file = toIpynb([
    { type: 'markdown', source: '# Bài', outputs: [] },
    { type: 'code', source: code, outputs: [{ type: 'text', text: 'a\nb\n' }] },
  ])
  const [intro, setup, lesson, ...rest] = fromIpynb(JSON.stringify(file))
  assert.deepEqual([intro!.source, lesson!.source, lesson!.outputs, rest], ['# Bài', code, [{ type: 'text', text: 'a\nb\n' }], []])
  assert.match(setup!.source, /%pip install -q mlflow\n[\s\S]*\["data\/nha\.csv"\]/)
  assert.equal(fromIpynb(JSON.stringify(toIpynb([{ type: 'code', source: 'x = 1', outputs: [] }]))).length, 1)
  assert.throws(() => fromIpynb('không phải JSON'), /không phải JSON/)
  assert.throws(() => fromIpynb('{}'), /danh sách ô/)
})

test('.ipynb: hình và bảng nằm trong file tải về, mở lại thì hình chỉ còn chỗ trống', () => {
  const outputs: CellOutput[] = [
    { type: 'text', text: 'trước\n' },
    { type: 'figure', png: 'iVBORw0KGgo=' },
    { type: 'figure' },
    { type: 'table', table: { columns: ['tên', 'giá'], index: ['0', '1'], rows: [['táo', '5'], ['ổi', '12']], shape: [2, 2] } },
    { type: 'error', text: 'ValueError: sai' },
  ]
  const file = toIpynb([{ type: 'code', source: 've()', outputs }]) as { cells: { outputs: { output_type: string; name?: string; data?: Record<string, unknown> }[] }[] }
  const [text, figure, table, error, ...rest] = file.cells[0]!.outputs
  assert.equal(rest.length, 0)
  assert.deepEqual([text!.name, figure!.data!['image/png'], error!.name], ['stdout', 'iVBORw0KGgo=', 'stderr'])
  assert.deepEqual((table!.data!['text/plain'] as string[]).slice(0, 3), ['   tên  giá\n', '0  táo    5\n', '1   ổi   12\n'])
  assert.deepEqual(fromIpynb(JSON.stringify(file))[0]!.outputs.map(({ type }) => type), ['text', 'figure', 'text'])
})
