export type Activation = 'relu' | 'tanh'
export type LossKind = 'mse' | 'bce'
export type ParamId = 'w11' | 'w12' | 'b1' | 'w21' | 'w22' | 'b2' | 'v1' | 'v2' | 'c'
export type Params = Record<ParamId, number>

export interface NetworkConfig {
  inputs: [number, number]
  target: number
  params: Params
  activation: Activation
  loss: LossKind
}

export interface Forward {
  z1: number
  h1: number
  z2: number
  h2: number
  z: number
  yHat: number
  loss: number
}

export const activate = (kind: Activation, z: number): number => (kind === 'relu' ? Math.max(0, z) : Math.tanh(z))
/** Đạo hàm của hàm kích hoạt; ReLU quy ước φ'(0) = 0 như PyTorch. */
export const activationSlope = (kind: Activation, z: number): number =>
  kind === 'relu' ? (z > 0 ? 1 : 0) : 1 - Math.tanh(z) ** 2

export const sigmoid = (z: number): number => 1 / (1 + Math.exp(-z))

/** x → z = Wx + b → h = φ(z) → z = v·h + c → ŷ (MSE: đồng nhất, BCE: sigmoid) → L. */
export function forward({ inputs: [x1, x2], target, params: p, activation, loss }: NetworkConfig): Forward {
  const z1 = p.w11 * x1 + p.w12 * x2 + p.b1
  const z2 = p.w21 * x1 + p.w22 * x2 + p.b2
  const h1 = activate(activation, z1)
  const h2 = activate(activation, z2)
  const z = p.v1 * h1 + p.v2 * h2 + p.c
  const yHat = loss === 'mse' ? z : sigmoid(z)
  const value =
    loss === 'mse'
      ? (yHat - target) ** 2
      : // Viết theo logit để không gặp log(0).
        Math.max(z, 0) - z * target + Math.log1p(Math.exp(-Math.abs(z)))
  return { z1, h1, z2, h2, z, yHat, loss: value }
}

export type Gradients = Params & { yHat: number; z: number; h1: number; h2: number; z1: number; z2: number }

/** Chain rule viết tường minh, theo thứ tự ngược với lượt đi. */
export function backward(config: NetworkConfig, values: Forward): Gradients {
  const { inputs, target, params: p, activation, loss } = config
  // Khi sigmoid bão hòa, ŷ bị làm tròn thành đúng 0 hoặc 1 và (ŷ − y) / (ŷ(1 − ŷ)) thành 0/0.
  // Viết theo logit thì không mất số nào: 1/ŷ = 1 + e⁻ᶻ và 1/(1 − ŷ) = 1 + eᶻ.
  const yHat =
    loss === 'mse' ? 2 * (values.yHat - target) : (1 - target) * (1 + Math.exp(values.z)) - target * (1 + Math.exp(-values.z))
  // Với BCE + sigmoid, tích hai đạo hàm rút gọn đúng bằng σ(z) − y.
  const z = loss === 'mse' ? yHat : (1 - target) * sigmoid(values.z) - target * sigmoid(-values.z)
  const h1 = p.v1 * z
  const h2 = p.v2 * z
  const z1 = activationSlope(activation, values.z1) * h1
  const z2 = activationSlope(activation, values.z2) * h2
  return {
    yHat,
    z,
    h1,
    h2,
    z1,
    z2,
    v1: values.h1 * z,
    v2: values.h2 * z,
    c: z,
    w11: inputs[0] * z1,
    w12: inputs[1] * z1,
    b1: z1,
    w21: inputs[0] * z2,
    w22: inputs[1] * z2,
    b2: z2,
  }
}

export const PARAM_IDS: ParamId[] = ['w11', 'w12', 'b1', 'w21', 'w22', 'b2', 'v1', 'v2', 'c']

export function descend(params: Params, gradients: Gradients, learningRate: number): Params {
  const next = { ...params }
  for (const id of PARAM_IDS) next[id] -= learningRate * gradients[id]
  return next
}
