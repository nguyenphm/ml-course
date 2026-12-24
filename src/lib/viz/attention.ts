/** Số chiều của query, key và value trong mô phỏng. */
export const D_K = 4
export type Vector4 = readonly [number, number, number, number]

export interface Token {
  text: string
  q: Vector4
  k: Vector4
  v: Vector4
  /**
   * Query khi model chỉ đọc được từ trái sang phải. Dùng cho token mà nghĩa của nó
   * phụ thuộc vào từ đứng sau: lúc bật causal mask, các lớp trước cũng chưa thấy từ đó.
   */
  qCausal?: Vector4
}

const dot = (a: Vector4, b: Vector4): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]

/** QKᵀ/√d_k, hàng là token đang hỏi (query), cột là token được nhìn tới (key). Ô bị che là −∞. */
export const attentionScores = (tokens: readonly Token[], causal: boolean): number[][] =>
  tokens.map((query, row) =>
    tokens.map((key, column) =>
      causal && column > row ? -Infinity : dot((causal && query.qCausal) || query.q, key.k) / Math.sqrt(D_K),
    ),
  )

export function softmax(scores: readonly number[], temperature: number): number[] {
  const highest = Math.max(...scores)
  const exponentials = scores.map((score) => Math.exp((score - highest) / temperature))
  const total = exponentials.reduce((sum, value) => sum + value, 0)
  return exponentials.map((value) => value / total)
}

/** Σ αⱼ·vⱼ */
export const attend = (weights: readonly number[], tokens: readonly Token[]): number[] =>
  Array.from({ length: D_K }, (_, i) => weights.reduce((sum, weight, j) => sum + weight * tokens[j]!.v[i]!, 0))

/** Entropy tính bằng bit: 0 là dồn hết vào một token, log2(n) là chia đều. */
export const entropy = (weights: readonly number[]): number =>
  weights.reduce((sum, weight) => (weight > 0 ? sum - weight * Math.log2(weight) : sum), 0)
