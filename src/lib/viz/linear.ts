/** Ma trận 2×2 [[a, b], [c, d]]: cột 1 (a, c) là ảnh của î, cột 2 (b, d) là ảnh của ĵ. */
export interface Matrix2 {
  a: number
  b: number
  c: number
  d: number
}

export interface Vec2 {
  x: number
  y: number
}

export const IDENTITY: Matrix2 = { a: 1, b: 0, c: 0, d: 1 }

export const determinant = ({ a, b, c, d }: Matrix2): number => a * d - b * c

/** Singular value lớn nhất: độ kéo giãn mạnh nhất mà A gây ra cho một vector đơn vị. */
export const largestSingularValue = ({ a, b, c, d }: Matrix2): number => (Math.hypot(a + d, b - c) + Math.hypot(a - d, b + c)) / 2

/**
 * Số chiều của ảnh. Không so định thức với một ngưỡng cố định: 0.05·I có định thức 0.0025 mà vẫn nghịch đảo được.
 * Thứ cần so là singular value nhỏ nhất (|det| / σ₁) với singular value lớn nhất.
 */
export function rank(matrix: Matrix2): 0 | 1 | 2 {
  const largest = largestSingularValue(matrix)
  if (largest < 1e-12) return 0
  return Math.abs(determinant(matrix)) <= 1e-9 * largest ** 2 ? 1 : 2
}

export const apply = ({ a, b, c, d }: Matrix2, { x, y }: Vec2): Vec2 => ({ x: a * x + b * y, y: c * x + d * y })

/** I + t(A − I). Phép nội suy này giữ nguyên các eigenvector của A ở mọi t. */
export const interpolate = ({ a, b, c, d }: Matrix2, t: number): Matrix2 => ({
  a: 1 + t * (a - 1),
  b: t * b,
  c: t * c,
  d: 1 + t * (d - 1),
})

export type Eigen =
  /** Hai eigenvalue thực, mỗi eigenvalue có một phương riêng. */
  | { kind: 'real'; pairs: [EigenPair, EigenPair] }
  /** Eigenvalue kép nhưng chỉ có một phương (ví dụ phép trượt). */
  | { kind: 'defective'; pair: EigenPair }
  /** A = λI: mọi phương đều là eigenvector. */
  | { kind: 'scalar'; value: number }
  /** Eigenvalue phức re ± im·i: không có phương thực nào được giữ nguyên. */
  | { kind: 'complex'; re: number; im: number }

export interface EigenPair {
  value: number
  vector: Vec2
}

const EPSILON = 1e-9

function eigenvector({ a, b, c, d }: Matrix2, value: number): Vec2 {
  // (A − λI)v = 0: v vuông góc với hàng khác 0 của A − λI. Chọn hàng dài hơn để ổn định số học.
  const row = Math.hypot(a - value, b) >= Math.hypot(c, d - value) ? { x: a - value, y: b } : { x: c, y: d - value }
  const length = Math.hypot(row.x, row.y)
  const v = { x: -row.y / length, y: row.x / length }
  // Dấu của eigenvector là tùy ý, quy ước hướng về nửa mặt phẳng bên phải.
  return v.x < -EPSILON || (Math.abs(v.x) <= EPSILON && v.y < 0) ? { x: 0 - v.x, y: 0 - v.y } : v
}

export function eigen(matrix: Matrix2): Eigen {
  const { a, b, c, d } = matrix
  const mean = (a + d) / 2
  const discriminant = ((a - d) / 2) ** 2 + b * c
  // Dung sai theo cỡ của ma trận, để ma trận có phần tử rất nhỏ vẫn được phân loại đúng.
  const size = Math.max(Math.abs(a), Math.abs(b), Math.abs(c), Math.abs(d))
  const tolerance = EPSILON * size ** 2
  if (discriminant < -tolerance) return { kind: 'complex', re: mean, im: Math.sqrt(-discriminant) }
  if (discriminant <= tolerance) {
    if (Math.abs(b) <= EPSILON * size && Math.abs(c) <= EPSILON * size) return { kind: 'scalar', value: mean }
    return { kind: 'defective', pair: { value: mean, vector: eigenvector(matrix, mean) } }
  }
  const root = Math.sqrt(discriminant)
  const pair = (value: number): EigenPair => ({ value, vector: eigenvector(matrix, value) })
  return { kind: 'real', pairs: [pair(mean + root), pair(mean - root)] }
}
