import { ChevronRight, Database, KeyRound, Link2 } from 'lucide-react'
import rawTables from '../../data/database.json'
import { exact } from '../../lib/number'
import type { TableInfo } from '../../lib/sql/database'
import { DataTable } from '../code/DataTable'

const tables = rawTables as TableInfo[]

/** Tra cứu các bảng của cơ sở dữ liệu mẫu: mỗi hàng là gì, có những cột nào, vài hàng đầu trông ra sao. Bảng đầu tiên mở sẵn. */
export function SchemaPanel({ names }: { names: readonly string[] }) {
  const chosen = names.flatMap((name) => tables.find((table) => table.name === name) ?? [])
  if (chosen.length === 0) {
    return (
      <p role="alert" className="rounded-md border border-bad p-4 font-sans text-sm">
        Không có bảng nào tên {names.join(', ')} trong cơ sở dữ liệu mẫu.
      </p>
    )
  }
  return (
    <section aria-label="Các bảng dữ liệu" className="widget rounded-md border border-line bg-surface font-sans text-base">
      <p className="flex min-h-11 items-center gap-2 border-b border-line px-4 text-sm text-muted">
        <Database size={15} aria-hidden /> Bấm vào tên bảng để xem các cột và vài hàng đầu
      </p>
      {chosen.map((table, index) => (
        <details key={table.name} open={index === 0} className="border-b border-line last:border-b-0">
          <summary className="flex min-h-12 items-start gap-2 px-4 py-2.5 text-[0.9375rem]">
            <ChevronRight size={17} className="chevron mt-1 shrink-0 text-muted" aria-hidden />
            <span className="min-w-0 flex-1">
              <code className="mr-2.5 font-mono text-[0.875rem] font-medium">{table.name}</code>
              <span className="text-sm text-muted">{table.about}</span>
            </span>
            <span className="mt-0.5 shrink-0 text-sm text-muted tabular-nums">{exact(table.count)} hàng</span>
          </summary>
          <div className="space-y-4 px-4 pt-1 pb-4">
            <dl className="grid gap-y-2 text-sm sm:grid-cols-[max-content_1fr] sm:gap-x-5">
              {table.columns.map((column) => (
                <div key={column.name} className="sm:contents">
                  <dt className="flex items-center gap-1.5 font-mono text-[0.8125rem]">
                    {column.name}
                    <span className="text-[0.6875rem] text-muted">{column.type}</span>
                    {column.key && <KeyRound size={13} className="text-accent" aria-label="khóa chính" />}
                    {column.ref && <Link2 size={14} className="text-accent" aria-label="khóa ngoại" />}
                  </dt>
                  <dd className="text-muted">
                    {column.note}
                    {column.ref && (
                      <>
                        , trỏ tới <code className="font-mono text-[0.8125rem]">{column.ref}</code>
                      </>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            <DataTable
              table={{
                columns: table.columns.map(({ name }) => name),
                rows: table.sample.map((row) => row.map((cell) => (cell === null ? null : String(cell)))),
                shape: [table.count, table.columns.length],
                numeric: table.columns.map(({ type }) => type === 'INTEGER'),
              }}
            />
          </div>
        </details>
      ))}
    </section>
  )
}
