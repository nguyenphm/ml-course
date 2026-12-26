import { exact } from '../../lib/number'
import type { TableData } from '../../lib/run/protocol'
import { ScrollArea } from '../ScrollArea'

/** Bảng dữ liệu của pandas hoặc của SQL. Hàng cần tô nổi có thêm vạch ở đầu hàng, để không chỉ phân biệt bằng màu. */
export function DataTable({ table: { columns, index, rows, shape, numeric, marked = [] } }: { table: TableData }) {
  const hidden = shape[0] - rows.length
  const side = (column: number) => (numeric && !numeric[column] ? 'text-left' : 'text-right')
  return (
    <div>
      <ScrollArea label="Bảng dữ liệu" className="max-h-96 overflow-auto rounded border border-line">
        <table className="w-max min-w-full text-sm tabular-nums">
          <thead className="sticky top-0 bg-raised">
            <tr>
              {index && <td />}
              {columns.map((name, i) => (
                <th key={i} scope="col" className={`px-3 py-1.5 font-medium ${side(i)}`}>
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r} className={`border-t border-line ${marked.includes(r) ? 'bg-bad/12 shadow-[inset_3px_0_var(--bad)]' : ''}`}>
                {index && (
                  <th scope="row" className="px-3 py-1 text-right font-normal text-muted">
                    {index[r]}
                  </th>
                )}
                {row.map((cell, c) => (
                  <td key={c} className={`px-3 py-1 ${side(c)}`}>
                    {cell ?? <span className="text-muted italic">NULL</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollArea>
      <p className="mt-1.5 text-xs text-muted">
        {exact(shape[0])} hàng × {exact(shape[1])} cột{hidden > 0 && `, đang hiện ${exact(rows.length)} hàng`}
      </p>
    </div>
  )
}
