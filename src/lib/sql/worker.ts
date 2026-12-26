// Chạy SQLite trong Web Worker để một câu lệnh nặng không làm đứng trang và có thể dừng giữa chừng.
import initSqlJs, { type SqlJs } from 'sql.js'
import wasmUrl from 'sql.js/dist/sql-wasm-browser.wasm?url'
import type { WorkerRequest, WorkerResponse } from '../run/protocol'
import { DATABASE_FILE } from './database'
import { runBlock, SqlError, SQLJS_OPTIONS } from './engine'
import { judge } from './judge'
import type { SqlRequest } from './request'

const post = (message: WorkerResponse) => self.postMessage(message)

let ready: Promise<{ SQL: SqlJs; bytes: Uint8Array }> | undefined

async function load() {
  const [SQL, response] = await Promise.all([initSqlJs({ ...SQLJS_OPTIONS, locateFile: () => wasmUrl }), fetch(`${import.meta.env.BASE_URL}${DATABASE_FILE}`)])
  if (!response.ok) throw new Error(`${DATABASE_FILE}: ${response.status}`)
  return { SQL, bytes: new Uint8Array(await response.arrayBuffer()) }
}

async function handle({ id, ...request }: WorkerRequest<SqlRequest>) {
  post({ id, type: 'loading' })
  let loaded: Awaited<typeof ready>
  try {
    ready ??= load()
    loaded = await ready
  } catch (error) {
    return post({ id, type: 'load-error', message: String(error) })
  }
  const { SQL, bytes } = loaded!
  if (request.type === 'warm-up') return post({ id, type: 'done' })
  post({ id, type: 'running' })
  try {
    if (request.type === 'judge') return post({ id, type: 'judged', result: judge(SQL, bytes, request.task, request.code) })
    runBlock(SQL, bytes, request.code, request.prelude, (output) => post({ id, ...output }))
    post({ id, type: 'done' })
  } catch (error) {
    post({ id, type: 'error', error: error instanceof SqlError ? error.detail : { text: String(error), line: null } })
  }
}

self.onmessage = (event: MessageEvent<WorkerRequest<SqlRequest>>) => {
  // Trang chỉ gửi việc tiếp theo khi việc trước đã xong, nên ở đây không cần hàng đợi.
  void handle(event.data)
}
