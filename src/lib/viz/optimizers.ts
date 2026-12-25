export type SurfaceId = 'bowl' | 'saddle' | 'rosenbrock'
export type OptimizerId = 'sgd' | 'momentum' | 'rmsprop' | 'adam'
export type Point = readonly [x: number, y: number]

export interface Surface {
  id: SurfaceId
  loss: (x: number, y: number) => number
  gradient: (x: number, y: number) => Point
  /** Các điểm cực tiểu, đều có loss bằng 0. */
  minima: Point[]
  saddles: Point[]
  xRange: Point
  yRange: Point
}

export const surfaces: Record<SurfaceId, Surface> = {
  // Bát lồi có độ cong hai trục chênh nhau 10 lần.
  bowl: {
    id: 'bowl',
    loss: (x, y) => 0.5 * (x * x + 10 * y * y),
    gradient: (x, y) => [x, 10 * y],
    minima: [[0, 0]],
    saddles: [],
    xRange: [-3, 3],
    yRange: [-2, 2],
  },
  // Gradient bằng 0 tại gốc tọa độ, nhưng gốc là đỉnh dốc theo trục y chứ không phải đáy.
  saddle: {
    id: 'saddle',
    loss: (x, y) => 0.5 * x * x + 0.25 * (y * y - 1) ** 2,
    gradient: (x, y) => [x, y * (y * y - 1)],
    minima: [
      [0, 1],
      [0, -1],
    ],
    saddles: [[0, 0]],
    xRange: [-2.4, 2.4],
    yRange: [-1.6, 1.6],
  },
  // Rosenbrock với hệ số 10 thay cho 100, để thung lũng hẹp nhưng vẫn nhìn rõ.
  rosenbrock: {
    id: 'rosenbrock',
    loss: (x, y) => (1 - x) ** 2 + 10 * (y - x * x) ** 2,
    gradient: (x, y) => [-2 * (1 - x) - 40 * x * (y - x * x), 20 * (y - x * x)],
    minima: [[1, 1]],
    saddles: [],
    xRange: [-2.25, 2.25],
    yRange: [-0.6, 2.4],
  },
}

/** Số bước gần nhất dùng để đo xem optimizer còn di chuyển không. */
const RECENT = 10

/**
 * Optimizer có đang kẹt quanh saddle không. Loss bằng loss của saddle chưa nói lên điều đó, vì cả một đường đồng mức
 * có cùng giá trị ấy. Phải đứng gần saddle, nơi gradient nhỏ, và gần như không dịch chuyển trong các bước vừa rồi.
 */
export function saddleState({ saddles, gradient }: Surface, path: readonly Point[]): 'still' | 'slow' | null {
  const at = path.at(-1)
  const before = path.at(-1 - RECENT)
  if (!at || !before) return null
  const distance = (p: Point, q: Point) => Math.hypot(p[0] - q[0], p[1] - q[1])
  if (!saddles.some((saddle) => distance(at, saddle) < 0.3) || Math.hypot(...gradient(...at)) > 0.3) return null
  const moved = distance(at, before)
  if (moved < 1e-12) return 'still'
  return moved < 0.2 ? 'slow' : null
}

export const BETA = 0.9
export const BETA_2 = 0.999
const EPSILON = 1e-8
/** Ra ngoài khoảng này thì coi như phân kỳ và dừng lại. */
const DIVERGED = 50

export interface Runner {
  position: Point
  /** Trung bình trượt của gradient (velocity của Momentum, m của Adam). */
  first: Point
  /** Trung bình trượt của bình phương gradient (RMSProp, v của Adam). */
  second: Point
  step: number
  diverged: boolean
}

export const startRunner = (position: Point): Runner => ({
  position,
  first: [0, 0],
  second: [0, 0],
  step: 0,
  diverged: false,
})

/** Một bước cập nhật. Quy ước momentum và epsilon giống PyTorch. */
export function advance(id: OptimizerId, runner: Runner, gradient: Point, learningRate: number): Runner {
  const step = runner.step + 1
  const axis = (i: 0 | 1): [position: number, first: number, second: number] => {
    const x = runner.position[i]
    const g = gradient[i]
    switch (id) {
      case 'sgd':
        return [x - learningRate * g, 0, 0]
      case 'momentum': {
        const velocity = BETA * runner.first[i] + g
        return [x - learningRate * velocity, velocity, 0]
      }
      case 'rmsprop': {
        const square = BETA * runner.second[i] + (1 - BETA) * g * g
        return [x - (learningRate * g) / (Math.sqrt(square) + EPSILON), 0, square]
      }
      case 'adam': {
        const m = BETA * runner.first[i] + (1 - BETA) * g
        const v = BETA_2 * runner.second[i] + (1 - BETA_2) * g * g
        const mHat = m / (1 - BETA ** step)
        const vHat = v / (1 - BETA_2 ** step)
        return [x - (learningRate * mHat) / (Math.sqrt(vHat) + EPSILON), m, v]
      }
    }
  }
  const [x, firstX, secondX] = axis(0)
  const [y, firstY, secondY] = axis(1)
  return {
    position: [x, y],
    first: [firstX, firstY],
    second: [secondX, secondY],
    step,
    diverged: !(Math.abs(x) < DIVERGED && Math.abs(y) < DIVERGED),
  }
}

/**
 * Các nấc của thanh learning rate: mọi số có hai chữ số có nghĩa từ 0,001 tới 1, mỗi bậc mười 90 nấc. Chia đều theo log
 * rồi làm tròn thì có nấc ra lại đúng số cũ, và phím mũi tên kẹt ở đó.
 */
const NOTCHES_PER_DECADE = 90
export const LAST_NOTCH = 3 * NOTCHES_PER_DECADE
export const rateAt = (notch: number): number => Number(`${10 + (notch % NOTCHES_PER_DECADE)}e${Math.floor(notch / NOTCHES_PER_DECADE) - 4}`)
export function notchOf(rate: number): number {
  const [digits, exponent] = rate.toExponential(1).split('e')
  return (Number(exponent) + 3) * NOTCHES_PER_DECADE + Math.round(Number(digits) * 10) - 10
}
