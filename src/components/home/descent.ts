import { lessonEntries } from '../../lib/curriculum'

/*
  Bản đồ lộ trình là một bề mặt loss thật: f(x, y) = (y − c(x))² + B·(x − GOAL)², với đáy thung lũng
  uốn theo c(x). Đường đi là quỹ đạo gradient descent có momentum trên chính bề mặt đó, và mỗi
  bài học là một điểm trên quỹ đạo. Tọa độ tính theo phần trăm của khung vẽ, gốc ở góc trên trái.
*/
const B = 0.24
const GOAL = 89
const START = { x: 7, y: 12 }
const LEARNING_RATE = 0.0016
const MOMENTUM = 0.965
/** Tỉ lệ rộng/cao dùng khi chia đều khoảng cách giữa các điểm. */
const ASPECT = 2.3

const valley = (x: number) => 48 + 0.14 * x + 16 * Math.sin((x + 12) / 16)
const valleySlope = (x: number) => 0.14 + Math.cos((x + 12) / 16)
const loss = (x: number, y: number) => (y - valley(x)) ** 2 + B * (x - GOAL) ** 2

interface Point {
  x: number
  y: number
}

const toPath = (points: Point[]) => `M${points.map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join('L')}`

/** Đường đồng mức f = level có nghiệm đóng: y = c(x) ± √(level − B·(x − GOAL)²). */
function contour(level: number): string {
  const halfWidth = Math.sqrt(level / B)
  const steps = 120
  const upper: Point[] = []
  const lower: Point[] = []
  for (let i = 0; i <= steps; i++) {
    // Lấy mẫu theo cos để hai đầu cong không bị gãy góc.
    const x = GOAL - halfWidth * Math.cos((Math.PI * i) / steps)
    const offset = Math.sqrt(Math.max(0, level - B * (x - GOAL) ** 2))
    upper.push({ x, y: valley(x) - offset })
    lower.push({ x, y: valley(x) + offset })
  }
  return `${toPath([...upper, ...lower.reverse()])}Z`
}

function descend(): Point[] {
  const points: Point[] = [START]
  let { x, y } = START
  let vx = 0
  let vy = 0
  for (let step = 0; step < 2000; step++) {
    const residual = y - valley(x)
    const gradX = -2 * residual * valleySlope(x) + 2 * B * (x - GOAL)
    const gradY = 2 * residual
    vx = MOMENTUM * vx - LEARNING_RATE * gradX
    vy = MOMENTUM * vy - LEARNING_RATE * gradY
    x += vx
    y += vy
    points.push({ x, y })
    if (Math.hypot(x - GOAL, y - valley(GOAL)) < 1.2) break
  }
  return points
}

/** Chọn `count` điểm cách đều nhau dọc theo quỹ đạo. */
function resample(points: Point[], count: number): Point[] {
  const lengths = [0]
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!
    const b = points[i]!
    lengths.push(lengths[i - 1]! + Math.hypot((b.x - a.x) * ASPECT, b.y - a.y))
  }
  const total = lengths.at(-1)!
  let i = 1
  return Array.from({ length: count }, (_, n) => {
    const target = (total * n) / (count - 1)
    while (i < points.length - 1 && lengths[i]! < target) i++
    const a = points[i - 1]!
    const b = points[i]!
    const t = (target - lengths[i - 1]!) / (lengths[i]! - lengths[i - 1]! || 1)
    return { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) }
  })
}

const trajectory = descend()

export const trajectoryPath = toPath(trajectory)
export const lessonPoints: Point[] = resample(trajectory, lessonEntries.length)

const LEVELS = 16
const HIGHEST = loss(START.x, START.y) * 1.1
export const contours = Array.from({ length: LEVELS }, (_, i) => {
  // Mức tăng theo bình phương để các đường cách nhau đều trên bề mặt bậc hai.
  const t = (i + 1) / LEVELS
  // Loss thấp gần đích nên lấy màu của module cuối, loss cao lấy màu của module đầu.
  const position = 5 * (1 - t)
  const from = Math.floor(position)
  const mix = Math.round((position - from) * 100)
  return {
    d: contour(HIGHEST * t ** 2),
    color: `color-mix(in oklab, var(--m${Math.min(from + 1, 5)}) ${mix}%, var(--m${from}))`,
  }
})
