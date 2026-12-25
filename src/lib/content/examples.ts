const OPEN = '([{'
const CLOSE = ')]}'

/** Tách các tham số của một lời gọi hàm, bắt đầu ngay sau dấu mở ngoặc. Dấu phẩy trong ngoặc con hay trong chuỗi thì bỏ qua. */
function splitArguments(code: string): string[] {
  const parts: string[] = []
  let depth = 0
  let quote = ''
  let start = 0
  for (let i = 0; i < code.length; i++) {
    const char = code[i]!
    if (quote) {
      if (char === '\\') i += 1
      else if (char === quote) quote = ''
    } else if (char === '"' || char === "'") quote = char
    else if (OPEN.includes(char)) depth += 1
    else if (CLOSE.includes(char) && depth > 0) depth -= 1
    else if ((char === ',' && depth === 0) || CLOSE.includes(char)) {
      parts.push(code.slice(start, i).trim())
      if (char !== ',') break
      start = i + 1
    }
  }
  return parts.filter((part) => part !== '').map((part) => part.replace(/\s*\n\s*/g, ' '))
}

/** Tên được tạo ra trong bộ test. Người làm không nhìn thấy chúng, nên ví dụ không được nhắc tới. */
const namesIn = (tests: string): string[] =>
  [...tests.matchAll(/^(?:def |class )?([a-zA-Z_][\w, ]*?)\s*(?:=[^=]|\()/gm)].flatMap((match) => match[1]!.split(/\s*,\s*/)).filter((name) => name !== 'case')

/**
 * Lấy tối đa hai ví dụ từ bộ test: những lần gọi thẳng hàm của bài, ngắn, và chưa có sẵn trong đề. Viết giống khối
 * `example`: một dòng gọi hàm, rồi một dòng `# → kết quả`.
 */
export function exampleFrom(starter: string, tests: string, statement: string): string {
  const functions = new Set([...starter.matchAll(/^def (\w+)/gm)].map((match) => match[1]!))
  const hidden = namesIn(tests).map((name) => new RegExp(`(?<![\\w.'"])${name}(?![\\w'"])`))
  const found: { call: string; result: string }[] = []
  for (const match of tests.matchAll(/^case\(/gm)) {
    const [target = '', ...rest] = splitArguments(tests.slice(match.index + match[0].length))
    const named = new Map(rest.flatMap((part) => ((pair) => (pair ? [[pair[1]!, pair[2]!] as const] : []))(/^(\w+)=(?!=)([\s\S]*)$/.exec(part))))
    const call = `${target}(${rest.filter((part) => !/^\w+=(?!=)/.test(part)).join(', ')})`
    const error = named.get('raises')
    const result = named.get('expected') ?? (error && `ném ${error}`)
    if (!functions.has(target) || !result || ['kwargs', 'check', 'inplace', 'prints'].some((name) => named.has(name))) continue
    if (statement.includes(call) || hidden.some((name) => name.test(`${call} ${result}`))) continue
    found.push({ call, result })
  }
  // Ưu tiên ví dụ không phải cuộn ngang; không có thì đành lấy cái dài hơn, miễn là còn đọc được.
  const fits = (limit: number) => found.filter(({ call, result }) => Math.max(call.length, result.length) <= limit)
  const chosen = fits(72).length > 0 ? fits(72) : fits(130)
  return chosen
    .slice(0, 2)
    .map(({ call, result }) => `${call}\n# → ${result}`)
    .join('\n\n')
}
