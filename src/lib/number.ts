/*
  Số kiểu Việt Nam cho mọi con số do trang tính ra: dấu phẩy thập phân, dấu chấm ngăn hàng nghìn, dấu trừ thật.
  Số trong code và trong kết quả mà Python in ra thì để nguyên như Python viết.
*/

/** Đổi một số viết kiểu máy ("-1234.5") sang kiểu Việt Nam ("−1.234,5"). Phần mũ giữ nguyên dạng e: "1,2e−5". */
function localize(text: string): string {
  const [, sign = '', whole = '', fraction, exponent = ''] = /^(-?)(\d+)(?:\.(\d+))?(e.*)?$/.exec(text) ?? []
  if (whole === '') return text
  const grouped = whole.replace(/\B(?=(\d{3})+$)/g, '.')
  return `${sign && '−'}${grouped}${fraction === undefined ? '' : `,${fraction}`}${exponent.replace('+', '').replace('-', '−')}`
}

/** Số chữ số thập phân cố định, và không bao giờ hiện "−0". */
export function fixed(value: number, digits = 2): string {
  const text = value.toFixed(digits)
  return localize(Number(text) === 0 ? text.replace('-', '') : text)
}

/** Ba chữ số có nghĩa: số thường khi vừa mắt, còn lại dùng dạng mũ. Dành cho loss trải nhiều bậc độ lớn. */
export function compact(value: number): string {
  if (value === 0) return '0'
  const size = Math.abs(value)
  return localize(size >= 1e4 || size < 1e-3 ? value.toExponential(1).replace('.0e', 'e') : String(Number(value.toPrecision(3))))
}

/** Hai số thập phân khi vừa mắt; số quá nhỏ so với hai chữ số đó thì giữ lại phần có nghĩa thay vì hiện "0,00". */
export const fine = (value: number): string => (value !== 0 && Math.abs(value) < 0.05 ? compact(value) : fixed(value))

/** Đúng con số đó, không làm tròn. */
export const exact = (value: number): string => localize(String(value))
