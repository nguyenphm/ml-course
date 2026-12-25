import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseExercise, referenceCode } from './exercise.ts'
import { parseFormulaTopic } from './formulas.ts'
import { hasFlag, parseFrontMatter, splitBlocks, toMarkdown } from './markdown.ts'
import { parseAnswer, parseProblemSet } from './problemSet.ts'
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
