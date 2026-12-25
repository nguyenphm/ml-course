/** Số thập phân cố định, dùng dấu trừ thật và không bao giờ hiện "−0". */
export function fixed(value: number, digits = 2): string {
  const text = value.toFixed(digits)
  return Number(text) === 0 ? text.replace('-', '') : text.replace('-', '−')
}

/** Loss trải nhiều bậc độ lớn: số thường khi vừa mắt, còn lại dùng dạng mũ. */
export function compact(value: number): string {
  if (value === 0) return '0'
  const size = Math.abs(value)
  if (size >= 1e4 || size < 1e-3) return value.toExponential(1).replace('.0e', 'e').replace('e+', 'e').replaceAll('-', '−')
  return Number(value.toPrecision(3)).toString().replace('-', '−')
}

/** Hai số thập phân khi vừa mắt; số quá nhỏ so với hai chữ số đó thì giữ lại phần có nghĩa thay vì hiện "0.00". */
export function fine(value: number): string {
  return value !== 0 && Math.abs(value) < 0.05 ? compact(value) : fixed(value)
}

/** Các mốc tròn (1, 2, 5 × 10^k) trong khoảng [low, high]. */
export function ticks(low: number, high: number, count: number): number[] {
  const rough = (high - low) / count
  if (!(rough > 0)) return [low]
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = power * ([1, 2, 5, 10].find((multiple) => multiple * power >= rough) ?? 10)
  const result: number[] = []
  for (let i = Math.ceil(low / step - 1e-9); i * step <= high + step * 1e-9; i++) result.push(Number((i * step).toPrecision(12)))
  return result
}
