import { useId } from 'react'

export const needsStdin = (code: string): boolean => /\binput\s*\(/.test(code)

/** Trình duyệt không có cửa sổ terminal để gõ, nên các câu trả lời cho input() được điền sẵn ở đây. */
export function StdinField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const id = useId()
  return (
    <div className="border-t border-line px-4 py-3 text-sm">
      <label htmlFor={id} className="text-muted">
        Dữ liệu nhập cho <code className="font-mono text-[0.875em]">input()</code>, mỗi dòng một lần gọi
      </label>
      <textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        spellCheck={false}
        rows={2}
        className="code mt-1.5 block field-sizing-content min-h-16 w-full rounded-md border border-control bg-bg px-3 py-2"
      />
    </div>
  )
}
