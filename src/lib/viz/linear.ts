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
  if (discriminant < -EPSILON) return { kind: 'complex', re: mean, im: Math.sqrt(-discriminant) }
  if (discriminant <= EPSILON) {
    if (Math.abs(b) < EPSILON && Math.abs(c) < EPSILON) return { kind: 'scalar', value: mean }
    return { kind: 'defective', pair: { value: mean, vector: eigenvector(matrix, mean) } }
  }
  const root = Math.sqrt(discriminant)
  const pair = (value: number): EigenPair => ({ value, vector: eigenvector(matrix, value) })
  return { kind: 'real', pairs: [pair(mean + root), pair(mean - root)] }
}
