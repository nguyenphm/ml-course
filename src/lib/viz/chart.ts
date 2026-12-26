export type ChartPoints = readonly (readonly [x: number, y: number])[]

/** Chỉ số của điểm gần `x` nhất; dãy đã sắp theo x tăng dần. −1 khi dãy rỗng. */
export function nearestIndex(points: ChartPoints, x: number): number {
  let low = 0
  let high = points.length - 1
  while (high - low > 1) {
    const middle = (low + high) >> 1
    if (points[middle]![0] < x) low = middle
    else high = middle
  }
  if (high < 0) return -1
  return x - points[low]![0] < points[high]![0] - x ? low : high
}

/** Giá trị của đường tại `x`, nối thẳng giữa hai điểm kề nhau. Ngoài khoảng dữ liệu thì không đoán. */
export function valueAt(points: ChartPoints, x: number): number | undefined {
  const index = nearestIndex(points, x)
  const near = points[index]
  if (!near) return undefined
  if (near[0] === x) return near[1]
  const other = points[near[0] < x ? index + 1 : index - 1]
  if (!other) return undefined
  return near[1] + ((other[1] - near[1]) * (x - near[0])) / (other[0] - near[0])
}

/**
 * Hoành độ có dữ liệu thật nằm gần `x` nhất, xét trên mọi đường. Nhờ vậy một đường mốc chỉ có hai đầu mút
 * không kéo tooltip về hai mép của đồ thị.
 */
export function snap(series: readonly ChartPoints[], x: number): number | undefined {
  let best: number | undefined
  for (const points of series) {
    const candidate = points[nearestIndex(points, x)]?.[0]
    if (candidate !== undefined && (best === undefined || Math.abs(candidate - x) < Math.abs(best - x))) best = candidate
  }
  return best
}

/** Hoành độ liền trước hoặc liền sau `x` trong số các điểm dữ liệu, để đi từng điểm bằng phím mũi tên. */
export function neighbour(series: readonly ChartPoints[], x: number, direction: 1 | -1): number | undefined {
  let best: number | undefined
  for (const points of series) {
    for (const [candidate] of points) {
      if ((candidate - x) * direction <= 0) continue
      if (best === undefined || (candidate - best) * direction < 0) best = candidate
    }
  }
  return best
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
