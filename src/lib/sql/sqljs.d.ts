/** Phần của sql.js (SQLite biên dịch sang WebAssembly) mà trang này dùng tới. Tài liệu đầy đủ: https://sql.js.org/documentation/ */
declare module 'sql.js' {
  export type SqlValue = number | bigint | string | Uint8Array | null

  export interface Statement {
    /** Lấy hàng kế tiếp, trả về false khi đã hết. */
    step(): boolean
    get(params: null, config: { useBigInt: boolean }): SqlValue[]
    getColumnNames(): string[]
    getSQL(): string
    free(): boolean
  }

  export interface Database {
    prepare(sql: string): Statement
    exec(sql: string): { columns: string[]; values: SqlValue[][] }[]
    run(sql: string): Database
    /** Chuẩn bị rồi trả về từng câu lệnh một; câu trước tự được giải phóng khi lấy câu sau. */
    iterateStatements(sql: string): Iterator<Statement> & Iterable<Statement> & { getRemainingSQL(): string }
    /** Số hàng mà lệnh INSERT, UPDATE hoặc DELETE gần nhất đã đổi. */
    getRowsModified(): number
    export(): Uint8Array
    close(): void
  }

  export interface SqlJs {
    Database: new (bytes?: Uint8Array) => Database
  }

  export default function initSqlJs(options?: { locateFile?: (file: string) => string; useOldExtensionFunctions?: boolean }): Promise<SqlJs>
}
