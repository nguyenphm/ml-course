import assert from 'node:assert/strict'
import { afterEach, mock, test } from 'node:test'
import { explainError, helpFor } from '../python/errorHelp.ts'
import type { WorkerRequest, WorkerResponse } from './protocol.ts'
import { Runner, type RunEvent, type WorkerLike } from './runner.ts'

type Request = { type: string; code: string }

class FakeWorker implements WorkerLike<Request> {
  onmessage: WorkerLike<Request>['onmessage'] = null
  onerror: WorkerLike<Request>['onerror'] = null
  received: WorkerRequest<Request>[] = []
  terminated = false
  postMessage(message: WorkerRequest<Request>) {
    this.received.push(message)
  }
  terminate() {
    this.terminated = true
  }
  reply(message: WorkerResponse) {
    this.onmessage?.({ data: message })
  }
}

// Đồng hồ chờ tải Python dài vài phút, phải tắt đi để tiến trình test kết thúc được.
let opened: Runner<Request>[] = []
afterEach(() => {
  opened.forEach((runner) => runner.reset())
  opened = []
})

function setup() {
  const workers: FakeWorker[] = []
  let resets = 0
  const runner = new Runner<Request>(
    () => {
      workers.push(new FakeWorker())
      return workers.at(-1)!
    },
    () => (resets += 1),
  )
  opened.push(runner)
  const run = (code: string, timeout?: number) => {
    const events: RunEvent['type'][] = []
    const stop = runner.submit({ type: 'run', code }, (event) => events.push(event.type), timeout)
    return { events, stop }
  }
  return { runner, workers, run, resets: () => resets }
}

test('mỗi lúc chỉ giao một việc, việc sau chạy khi việc trước xong', () => {
  const { workers, run } = setup()
  const a = run('a')
  const b = run('b')
  assert.deepEqual(b.events, ['queued'])
  assert.equal(workers[0]!.received.length, 1)
  workers[0]!.reply({ id: 0, type: 'running' })
  workers[0]!.reply({ id: 0, type: 'done' })
  assert.deepEqual(a.events, ['running', 'done'])
  assert.equal(workers[0]!.received.length, 2)
  workers[0]!.reply({ id: 1, type: 'done' })
  assert.deepEqual(b.events, ['queued', 'done'])
  assert.equal(workers.length, 1)
})

test('dừng một khối không dừng lây khối đang chờ', () => {
  const { workers, run, resets } = setup()
  const a = run('while True: pass')
  const b = run('b')
  const c = run('c')
  a.stop()
  assert.deepEqual(a.events, ['stopped'])
  assert.ok(workers[0]!.terminated)
  assert.equal(resets(), 1)
  // Khối kế tiếp chạy trong worker mới.
  assert.deepEqual(workers[1]!.received.map(({ id }) => id), [1])
  c.stop()
  assert.deepEqual(c.events, ['queued', 'stopped'])
  assert.ok(!workers[1]!.terminated)
  workers[1]!.reply({ id: 1, type: 'done' })
  assert.deepEqual(b.events, ['queued', 'done'])
  // Bấm dừng sau khi đã xong thì không có gì xảy ra.
  b.stop()
  assert.deepEqual(b.events, ['queued', 'done'])
})

test('quá thời gian tính từ lúc code bắt đầu chạy', async () => {
  const { workers, run } = setup()
  const a = run('while True: pass', 20)
  await new Promise((done) => setTimeout(done, 40))
  assert.deepEqual(a.events, [])
  workers[0]!.reply({ id: 0, type: 'running' })
  await new Promise((done) => setTimeout(done, 40))
  assert.deepEqual(a.events, ['running', 'timeout'])
  assert.ok(workers[0]!.terminated)
})

test('mạng chậm mà vẫn còn nhận dữ liệu thì không bị coi là treo', () => {
  mock.timers.enable({ apis: ['setTimeout'] })
  try {
    const { workers, run } = setup()
    const a = run('import sklearn')
    for (let loaded = 1; loaded <= 5; loaded++) {
      mock.timers.tick(100_000)
      workers[0]!.reply({ id: 0, type: 'progress', loaded, total: 5 })
    }
    assert.deepEqual(new Set(a.events), new Set(['progress']))
    mock.timers.tick(180_000)
    assert.equal(a.events.at(-1), 'unavailable')
    assert.ok(workers[0]!.terminated)
  } finally {
    mock.timers.reset()
  }
})

test('bấm chạy trong lúc đang tải sẵn: thấy tiến độ tải, rồi chạy ngay khi tải xong', () => {
  const { runner, workers, run } = setup()
  runner.submit({ type: 'warm-up', code: 'import numpy' }, () => {})
  const a = run('a')
  workers[0]!.reply({ id: 0, type: 'progress', loaded: 1, total: 2 })
  assert.deepEqual(a.events, ['loading', 'progress'])
  workers[0]!.reply({ id: 0, type: 'done' })
  workers[0]!.reply({ id: 1, type: 'running' })
  workers[0]!.reply({ id: 1, type: 'done' })
  assert.deepEqual(a.events, ['loading', 'progress', 'running', 'done'])
  assert.equal(workers.length, 1)
})

test('lỗi tải Python thì bỏ worker, lần sau dùng worker mới', () => {
  const { workers, run, runner } = setup()
  const warn = console.warn
  console.warn = () => {}
  const a = run('a')
  workers[0]!.reply({ id: 0, type: 'load-error', message: 'mất mạng' })
  console.warn = warn
  assert.deepEqual(a.events, ['unavailable'])
  assert.ok(!runner.started)
  run('b')
  assert.equal(workers.length, 2)
})

test('đọc được loại lỗi, thông báo và số dòng từ traceback', () => {
  const traceback = [
    'Traceback (most recent call last):',
    '  File "<exec>", line 7, in <module>',
    '  File "<exec>", line 3, in tinh',
    'TypeError: unsupported operand type(s) for +: \'int\' and \'str\'',
  ].join('\n')
  const explained = explainError(traceback)!
  assert.equal(explained.type, 'TypeError')
  assert.equal(explained.line, 3)
  assert.match(explained.help!, /kiểu dữ liệu/)
  assert.equal(explainError('  File "<exec>", line 1\n    x = = 2\n        ^\nSyntaxError: invalid syntax')!.line, 1)
  assert.equal(explainError('numpy.linalg.LinAlgError: Singular matrix')!.type, 'LinAlgError')
  assert.equal(explainError('chỉ là chữ bình thường'), null)
})

test('trang bài tập không khuyên điền ô "Dữ liệu nhập", vì ở đó không có ô này', () => {
  const eof = 'EOFError: EOF when reading a line'
  assert.match(explainError(eof)!.help!, /Dữ liệu nhập/)
  for (const help of [explainError(eof, true)!.help!, helpFor(eof)!]) {
    assert.doesNotMatch(help, /Dữ liệu nhập/)
    assert.match(help, /tham số/)
  }
})
