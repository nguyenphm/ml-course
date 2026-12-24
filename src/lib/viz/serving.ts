export type Precision = 'fp32' | 'fp16' | 'int8' | 'int4'

export const BYTES_PER_WEIGHT: Record<Precision, number> = { fp32: 4, fp16: 2, int8: 1, int4: 0.5 }
export const GIB = 2 ** 30

export interface ServingConfig {
  /** Tỉ tham số. */
  billions: number
  precision: Precision
  contextLength: number
  batchSize: number
  layers: number
  heads: number
  /** Số head của key và value. Bằng `heads` là multi-head attention thường, nhỏ hơn là GQA. */
  kvHeads: number
}

/** Cả ba preset đều dùng head 128 chiều, nên hidden size = heads × 128. */
export const HEAD_DIM = 128
/** Prefill xử lý prompt theo từng khối, nên activation không tăng mãi theo batch × context. */
export const PREFILL_CHUNK = 8192
/** Một lớp giữ hidden state, Q, K, V và khối FFN rộng khoảng 4 lần: tính gộp 8 tensor cỡ hidden size. */
const ACTIVATION_TENSORS = 8
/** CUDA context và bộ nhớ đệm của framework. */
export const RUNTIME_BYTES = GIB

/** Quantization INT8/INT4 thường chỉ áp dụng cho trọng số; KV-cache và activation vẫn ở FP16. */
export const computeBytes = (precision: Precision): number => (precision === 'fp32' ? 4 : 2)

export interface MemoryBreakdown {
  weights: number
  kvCache: number
  activations: number
  total: number
}

/** Byte KV-cache cho một token của một request: 2 (K và V) × layers × kvHeads × headDim × byte. */
export const kvBytesPerToken = ({ layers, kvHeads, precision }: ServingConfig): number =>
  2 * layers * kvHeads * HEAD_DIM * computeBytes(precision)

export function memory(config: ServingConfig): MemoryBreakdown {
  const tokens = config.batchSize * config.contextLength
  const weights = config.billions * 1e9 * BYTES_PER_WEIGHT[config.precision]
  const kvCache = kvBytesPerToken(config) * tokens
  const activations =
    ACTIVATION_TENSORS * Math.min(tokens, PREFILL_CHUNK) * config.heads * HEAD_DIM * computeBytes(config.precision) +
    RUNTIME_BYTES
  return { weights, kvCache, activations, total: weights + kvCache + activations }
}

/** Batch lớn nhất còn vừa trong `capacity` byte, 0 nếu một request cũng không vừa. */
export function largestBatch(config: ServingConfig, capacity: number): number {
  const fits = (batchSize: number) => memory({ ...config, batchSize }).total <= capacity
  if (!fits(1)) return 0
  let low = 1
  let high = 2
  while (fits(high)) {
    low = high
    high *= 2
  }
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2)
    if (fits(middle)) low = middle
    else high = middle
  }
  return low
}

export interface Gpu {
  name: string
  gib: number
  /** Băng thông bộ nhớ, GB/s (10^9 byte). */
  bandwidth: number
  /** TFLOPS FP16 dense. */
  teraflops: number
}

export const gpus: Gpu[] = [
  { name: 'RTX 3090', gib: 24, bandwidth: 936, teraflops: 35.6 },
  { name: 'RTX 4090', gib: 24, bandwidth: 1008, teraflops: 82.6 },
  { name: 'A100 SXM', gib: 80, bandwidth: 2039, teraflops: 312 },
  { name: 'H100 SXM', gib: 80, bandwidth: 3350, teraflops: 989 },
]

/**
 * Trần lý thuyết của tốc độ decode (token/giây, gộp cả batch). Mỗi bước phải đọc hết trọng số và
 * KV-cache một lần, và làm khoảng 2 phép tính cho mỗi tham số trên mỗi request. Thực tế thấp hơn.
 */
export function decodeCeiling(config: ServingConfig, gpu: Gpu): { tokensPerSecond: number; bound: 'memory' | 'compute' } {
  const { weights, kvCache } = memory(config)
  const readSeconds = (weights + kvCache) / (gpu.bandwidth * 1e9)
  const computeSeconds = (2 * config.billions * 1e9 * config.batchSize) / (gpu.teraflops * 1e12)
  return {
    tokensPerSecond: config.batchSize / Math.max(readSeconds, computeSeconds),
    bound: readSeconds >= computeSeconds ? 'memory' : 'compute',
  }
}
