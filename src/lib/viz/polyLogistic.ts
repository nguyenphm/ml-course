import { createRandom, normal } from './random.ts'

export type DatasetId = 'linear' | 'circles' | 'moons' | 'xor'
export type Label = 0 | 1

export interface Sample {
  /** Tọa độ trong khung vẽ, mỗi chiều nằm trong [-1, 1]. */
  x: number
  y: number
  label: Label
  split: 'train' | 'validation'
}

/** Sinh dữ liệu cân bằng hai lớp, chia đều train và validation. */
export function makeDataset(id: DatasetId, count: number, noise: number, seed: number): Sample[] {
  const random = createRandom(seed)
  const jitter = () => noise * normal(random)
  return Array.from({ length: count }, (_, i) => {
    const label = (i % 2) as Label
    const split = i % 4 < 2 ? 'train' : 'validation'
    let x = 0
    let y = 0
    if (id === 'linear') {
      // Hai nửa mặt phẳng cách nhau một khe nhỏ quanh đường chéo x + y = 0.
      const along = 1.5 * (random() - 0.5)
      const across = (label ? 1 : -1) * (0.08 + 0.55 * random())
      x = (along + across) * Math.SQRT1_2
      y = (across - along) * Math.SQRT1_2
    } else if (id === 'circles') {
      const angle = 2 * Math.PI * random()
      const radius = label ? 0.3 * Math.sqrt(random()) : 0.62 + 0.16 * random()
      x = radius * Math.cos(angle)
      y = radius * Math.sin(angle)
    } else if (id === 'moons') {
      const angle = Math.PI * random()
      x = (label ? 1 - Math.cos(angle) : Math.cos(angle)) * 0.52 - 0.26
      y = (label ? 0.5 - Math.sin(angle) : Math.sin(angle)) * 0.62 - 0.155
    } else {
      const side = random() < 0.5 ? 1 : -1
      x = side * (0.08 + 0.7 * random())
      y = (label ? side : -side) * (0.08 + 0.7 * random())
    }
    const clamp = (value: number) => Math.max(-0.97, Math.min(0.97, value))
    return { x: clamp(x + jitter()), y: clamp(y + jitter()), label, split }
  })
}

/**
 * Số điểm nằm sát một điểm khác nhãn. Không ranh giới nào tách được chúng, nên tăng bậc đa thức cũng
 * không kéo loss của các điểm này về 0.
 */
export const conflicting = (samples: readonly Sample[], radius = 0.03): number =>
  samples.filter((p) => samples.some((q) => p.label !== q.label && Math.hypot(p.x - q.x, p.y - q.y) < radius)).length

export const featureCount = (degree: number): number => ((degree + 1) * (degree + 2)) / 2

/** Kéo tọa độ ra [-2, 2] trước khi lấy lũy thừa: trong [-1, 1] các đơn thức bậc cao gần như bằng 0 nên không có tác dụng. */
export const FEATURE_SCALE = 2

/** Mọi đơn thức của (2x, 2y) có bậc không quá `degree`, bắt đầu bằng 1 (bias). */
export function polynomialFeatures(px: number, py: number, degree: number): Float64Array {
  const x = FEATURE_SCALE * px
  const y = FEATURE_SCALE * py
  const out = new Float64Array(featureCount(degree))
  out[0] = 1
  let k = 1
  for (let total = 1; total <= degree; total++) {
    // Hàng bậc `total` = x · (hàng bậc trước) rồi thêm y^total.
    const previous = k - total
    for (let j = 0; j < total; j++) out[k + j] = x * out[previous + j]!
    out[k + total] = y * out[previous + total - 1]!
    k += total + 1
  }
  return out
}

/** ln(1 + e^z) không tràn số. */
const softplus = (z: number): number => (z > 0 ? z + Math.log1p(Math.exp(-z)) : Math.log1p(Math.exp(z)))
export const sigmoid = (z: number): number => 1 / (1 + Math.exp(-z))

export function logit(weights: Float64Array, features: Float64Array): number {
  let z = 0
  for (let k = 0; k < weights.length; k++) z += weights[k]! * features[k]!
  return z
}

/** Binary cross-entropy trung bình, không gồm phần phạt L2. */
export function meanLoss(weights: Float64Array, degree: number, samples: readonly Sample[]): number | null {
  if (samples.length === 0) return null
  let total = 0
  for (const { x, y, label } of samples) {
    const z = logit(weights, polynomialFeatures(x, y, degree))
    total += softplus(label ? -z : z)
  }
  return total / samples.length
}

/** Giải Hx = g với H đối xứng xác định dương, lưu theo hàng. Ghi đè H. */
function solveCholesky(h: Float64Array, g: Float64Array, size: number): Float64Array {
  for (let j = 0; j < size; j++) {
    let diagonal = h[j * size + j]!
    for (let k = 0; k < j; k++) diagonal -= h[j * size + k]! ** 2
    const pivot = Math.sqrt(Math.max(diagonal, 1e-14))
    h[j * size + j] = pivot
    for (let i = j + 1; i < size; i++) {
      let value = h[i * size + j]!
      for (let k = 0; k < j; k++) value -= h[i * size + k]! * h[j * size + k]!
      h[i * size + j] = value / pivot
    }
  }
  const x = Float64Array.from(g)
  for (let i = 0; i < size; i++) {
    for (let k = 0; k < i; k++) x[i]! -= h[i * size + k]! * x[k]!
    x[i]! /= h[i * size + i]!
  }
  for (let i = size - 1; i >= 0; i--) {
    for (let k = i + 1; k < size; k++) x[i]! -= h[k * size + i]! * x[k]!
    x[i]! /= h[i * size + i]!
  }
  return x
}

/**
 * Cực tiểu hóa BCE trung bình + (λ/2)‖w‖² bằng phương pháp Newton có backtracking.
 * Bài toán lồi nên nghiệm là duy nhất khi λ > 0. Bias không bị phạt.
 */
export function fit(samples: readonly Sample[], degree: number, lambda: number): Float64Array {
  const size = featureCount(degree)
  let weights: Float64Array = new Float64Array(size)
  const n = samples.length
  // Thiếu một lớp thì bias tối ưu là vô hạn, nên giữ dự đoán 0,5.
  if (n === 0 || samples.every(({ label }) => label === samples[0]!.label)) return weights

  const rows = samples.map(({ x, y }) => polynomialFeatures(x, y, degree))
  const objective = (w: Float64Array) => {
    let total = 0
    for (let i = 0; i < n; i++) {
      const z = logit(w, rows[i]!)
      total += softplus(samples[i]!.label ? -z : z)
    }
    let penalty = 0
    for (let k = 1; k < size; k++) penalty += w[k]! ** 2
    return total / n + (lambda / 2) * penalty
  }

  let current = objective(weights)
  for (let iteration = 0; iteration < 60; iteration++) {
    const gradient = new Float64Array(size)
    const hessian = new Float64Array(size * size)
    for (let i = 0; i < n; i++) {
      const row = rows[i]!
      const p = sigmoid(logit(weights, row))
      const error = (p - samples[i]!.label) / n
      const curvature = (p * (1 - p)) / n
      for (let a = 0; a < size; a++) {
        gradient[a]! += error * row[a]!
        const scaled = curvature * row[a]!
        for (let b = 0; b <= a; b++) hessian[a * size + b]! += scaled * row[b]!
      }
    }
    for (let k = 0; k < size; k++) {
      if (k > 0) gradient[k]! += lambda * weights[k]!
      hessian[k * size + k]! += k > 0 ? lambda : 1e-10
    }
    const direction = solveCholesky(hessian, gradient, size)
    let slope = 0
    for (let k = 0; k < size; k++) slope += gradient[k]! * direction[k]!
    if (slope < 1e-10) break

    let scale = 1
    let next = weights
    let value = current
    do {
      next = weights.map((w, k) => w - scale * direction[k]!)
      value = objective(next)
      scale /= 2
    } while (!(value <= current - 1e-4 * scale * slope) && scale > 1e-8)
    if (!(value < current)) break
    weights = next
    current = value
  }
  return weights
}
