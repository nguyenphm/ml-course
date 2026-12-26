import { judgeWith, shouldWarmUp, submitTo, type JudgeListener } from '../run'
import { Runner, type RunEvent, type WorkerLike } from '../run/runner'
import type { SqlTask } from './judge'
import type { SqlRequest } from './request'

const runner = new Runner<SqlRequest>(() => new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' }) as WorkerLike<SqlRequest>)

/** Tải sẵn SQLite và dữ liệu, tổng cộng khoảng 1,4 MB khi chưa nén. */
export function warmUpSql() {
  if (shouldWarmUp()) runner.submit({ type: 'warm-up' }, () => {})
}

/** Chạy một đoạn SQL trên bản sao mới của cơ sở dữ liệu, nên khối nào cũng bắt đầu từ cùng một dữ liệu. Trả về hàm dừng. */
export const runSql = (code: string, prelude: string, onEvent: (event: RunEvent) => void): (() => void) => submitTo(runner, { type: 'run', code, prelude }, onEvent)

export const judgeSql = (code: string, task: SqlTask, listener: JudgeListener): (() => void) => judgeWith(runner, { type: 'judge', code, task }, listener)
