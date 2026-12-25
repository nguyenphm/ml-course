/*
  Hai mô hình có prior liên hợp, cùng dùng chung cách đo độ mạnh prior: số "quan sát ảo".
  - Bernoulli(θ) với prior Beta(1 + s·m, 1 + s·(1 − m)): prior có đỉnh tại m, s = 0 là prior phẳng.
  - N(μ, σ²) đã biết σ, với prior N(m, σ²/s): s = 0 là prior phẳng.
  Nhờ vậy ở cả hai mô hình MAP = (s·m + tổng dữ liệu) / (s + n).
*/
export type Family = 'bernoulli' | 'gaussian'

export interface Prior {
  mean: number
  strength: number
}

export interface Data {
  n: number
  sum: number
}

export const SIGMA = 1

/** MLE không xác định khi chưa có dữ liệu. */
export const mle = ({ n, sum }: Data): number | null => (n === 0 ? null : sum / n)

/** MAP không xác định khi vừa không có dữ liệu vừa dùng prior phẳng. */
export const map = ({ n, sum }: Data, { mean, strength }: Prior): number | null =>
  n + strength === 0 ? null : (strength * mean + sum) / (strength + n)

/** ln Γ(x) theo xấp xỉ Lanczos, đúng tới khoảng 1e-13 với x > 0,5. */
export function logGamma(x: number): number {
  const g = 7
  const coefficients = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
    12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
  ]
  let sum = coefficients[0]!
  for (let i = 1; i < coefficients.length; i++) sum += coefficients[i]! / (x - 1 + i)
  const t = x - 1 + g + 0.5
  return 0.5 * Math.log(2 * Math.PI) + (x - 0.5) * Math.log(t) - t + Math.log(sum)
}

/** x·ln(y) với quy ước 0·ln 0 = 0. */
const xlogy = (x: number, y: number): number => (x === 0 ? 0 : x * Math.log(y))

const betaDensity = (theta: number, alpha: number, beta: number): number =>
  Math.exp(
    logGamma(alpha + beta) - logGamma(alpha) - logGamma(beta) + xlogy(alpha - 1, theta) + xlogy(beta - 1, 1 - theta),
  )

const normalDensity = (x: number, mean: number, variance: number): number =>
  Math.exp(-((x - mean) ** 2) / (2 * variance)) / Math.sqrt(2 * Math.PI * variance)

/** ℓ(θ) − ℓ(MLE): cùng hình dạng với log-likelihood, đỉnh luôn nằm ở 0. */
export function relativeLogLikelihood(family: Family, theta: number, data: Data): number {
  const best = mle(data)
  if (best === null) return 0
  if (family === 'gaussian') return (-data.n * (theta - best) ** 2) / (2 * SIGMA ** 2)
  const at = (p: number) => xlogy(data.sum, p) + xlogy(data.n - data.sum, 1 - p)
  return at(theta) - at(best)
}

/** Mật độ posterior; truyền dữ liệu rỗng để có prior. Trả về null khi prior Gauss phẳng (không chuẩn hóa được). */
export function density(family: Family, theta: number, data: Data, { mean, strength }: Prior): number | null {
  if (family === 'bernoulli') {
    return betaDensity(theta, 1 + strength * mean + data.sum, 1 + strength * (1 - mean) + data.n - data.sum)
  }
  const precision = strength + data.n
  if (precision === 0) return null
  return normalDensity(theta, (strength * mean + data.sum) / precision, SIGMA ** 2 / precision)
}
