import { Pause, Play, RotateCcw, StepForward } from 'lucide-react'
import { useCallback, useMemo, useReducer, useRef, useState } from 'react'
import { compact, exact, fixed } from '../../lib/number'
import { contourSegments } from '../../lib/viz/contour'
import {
  advance,
  LAST_NOTCH,
  notchOf,
  rateAt,
  saddleState,
  startRunner,
  surfaces,
  type OptimizerId,
  type Point,
  type Runner,
  type Surface,
  type SurfaceId,
} from '../../lib/viz/optimizers'
import { createRandom, normal } from '../../lib/viz/random'
import { Canvas, type Frame } from './kit/Canvas'
import { Choices, Insight, NumberField, Slider } from './kit/controls'
import { hexToRgb, prefersReducedMotion, useAnimationFrame, type ColorName } from './kit/hooks'
import { LineChart } from './kit/LineChart'

const MAX_STEPS = 1500
/** Số bước tính sẵn cho một tình huống khi người học tắt chuyển động, đủ để thấy kết cục. */
const STILL_STEPS = 300
/** Loss dưới mức này coi như đã tới đáy. */
const SOLVED = 1e-3

type Shape = 'circle' | 'square' | 'triangle' | 'diamond'
const optimizers: { id: OptimizerId; label: string; color: ColorName; shape: Shape }[] = [
  { id: 'sgd', label: 'SGD', color: 's1', shape: 'circle' },
  { id: 'momentum', label: 'Momentum', color: 's2', shape: 'square' },
  { id: 'rmsprop', label: 'RMSProp', color: 's3', shape: 'triangle' },
  { id: 'adam', label: 'Adam', color: 's4', shape: 'diamond' },
]

interface Setup {
  surface: SurfaceId
  start: Point
  learningRate: number
  noise: number
}

const surfaceOptions: { id: SurfaceId; label: string; setup: Setup }[] = [
  { id: 'bowl', label: 'Convex bowl', setup: { surface: 'bowl', start: [-2.6, 1.6], learningRate: 0.05, noise: 0 } },
  { id: 'saddle', label: 'Saddle point', setup: { surface: 'saddle', start: [-2, 0.02], learningRate: 0.05, noise: 0 } },
  { id: 'rosenbrock', label: 'Rosenbrock valley', setup: { surface: 'rosenbrock', start: [-1.6, 2], learningRate: 0.01, noise: 0 } },
]

const experiments: { id: string; label: string; setup: Setup }[] = [
  { id: 'too-large', label: 'Learning rate quá lớn', setup: { surface: 'bowl', start: [-2.6, 1], learningRate: 0.21, noise: 0 } },
  { id: 'stuck', label: 'Đứng yên tại saddle', setup: { surface: 'saddle', start: [0, 0], learningRate: 0.05, noise: 0 } },
  { id: 'noise', label: 'Nhiễu giúp thoát saddle', setup: { surface: 'saddle', start: [0, 0], learningRate: 0.05, noise: 0.1 } },
]

const speeds = [
  { id: '15', label: 'Chậm' },
  { id: '60', label: 'Vừa' },
  { id: '240', label: 'Nhanh' },
] as const

interface Track {
  runner: Runner
  path: Point[]
  losses: number[]
}
interface Race {
  steps: number
  random: () => number
  tracks: Record<OptimizerId, Track>
}

function newRace({ surface, start }: Setup): Race {
  const track = (): Track => ({ runner: startRunner(start), path: [start], losses: [surfaces[surface].loss(...start)] })
  return { steps: 0, random: createRandom(11), tracks: { sgd: track(), momentum: track(), rmsprop: track(), adam: track() } }
}

/** Chạy thêm một bước cho cả bốn optimizer, dùng chung một mẫu nhiễu để so sánh công bằng. */
function stepRace(race: Race, { surface, learningRate, noise }: Setup) {
  const { loss, gradient } = surfaces[surface]
  const jitter = [noise * normal(race.random), noise * normal(race.random)] as const
  for (const { id } of optimizers) {
    const track = race.tracks[id]
    if (track.runner.diverged) continue
    const [gx, gy] = gradient(...track.runner.position)
    track.runner = advance(id, track.runner, [gx + jitter[0], gy + jitter[1]], learningRate)
    track.path.push(track.runner.position)
    track.losses.push(loss(...track.runner.position))
  }
  race.steps++
}

const isFinished = (race: Race) =>
  race.steps >= MAX_STEPS || optimizers.every(({ id }) => race.tracks[id].runner.diverged || race.tracks[id].losses.at(-1)! < 1e-9)

export default function OptimizerArena() {
  const [setup, setSetup] = useState<Setup>(surfaceOptions[0]!.setup)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState<(typeof speeds)[number]['id']>('60')
  const [visible, setVisible] = useState<Record<OptimizerId, boolean>>({ sgd: true, momentum: true, rmsprop: true, adam: true })
  // Quỹ đạo dài tới 1.500 điểm nên được nối thêm tại chỗ; `tick` báo cho React biết khi có bước mới.
  const race = useRef<Race>(undefined)
  race.current ??= newRace(setup)
  const [tick, bump] = useReducer((count: number) => count + 1, 0)
  const pending = useRef(0)

  const surface = surfaces[setup.surface]
  const finished = isFinished(race.current)

  const restart = (next: Partial<Setup> = {}) => {
    const merged = { ...setup, ...next }
    setSetup(merged)
    setPlaying(false)
    race.current = newRace(merged)
    bump()
  }

  useAnimationFrame(playing, (seconds) => {
    const current = race.current!
    pending.current += seconds * Number(speed)
    const count = Math.floor(pending.current)
    if (count === 0) return
    pending.current -= count
    for (let i = 0; i < count && !isFinished(current); i++) stepRace(current, setup)
    if (isFinished(current)) setPlaying(false)
    bump()
  })

  const drawSurface = useCallback((frame: Frame) => paintSurface(frame, surface), [surface])
  const drawPaths = useCallback(
    ({ context, width, height, colors }: Frame) => {
      const toPixel = projection(surface, width, height)
      for (const { id, color, shape } of optimizers) {
        if (!visible[id]) continue
        const { path } = race.current!.tracks[id]
        context.strokeStyle = context.fillStyle = colors[color]
        context.lineWidth = 2
        context.lineJoin = 'round'
        context.beginPath()
        path.forEach((point, index) => {
          const [x, y] = toPixel(point)
          // Điểm phân kỳ có thể rất xa hoặc không phải số, Canvas không vẽ được.
          if (Math.abs(x) < 1e5 && Math.abs(y) < 1e5) context[index === 0 ? 'moveTo' : 'lineTo'](x, y)
        })
        context.stroke()
        const [x, y] = toPixel(path.at(-1)!)
        context.strokeStyle = colors.bg
        context.beginPath()
        traceShape(context, shape, x, y, 7)
        context.fill()
        context.stroke()
      }
      const [x, y] = toPixel(setup.start)
      context.strokeStyle = colors.text
      context.lineWidth = 2
      context.beginPath()
      context.arc(x, y, 11, 0, 2 * Math.PI)
      context.stroke()
    },
    // tick đại diện cho nội dung của race.current.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
    [surface, setup.start, visible, tick],
  )

  const shown = optimizers.filter(({ id }) => visible[id])
  const series = useMemo(
    () =>
      optimizers
        .filter(({ id }) => visible[id])
        .map(({ id, label, color }) => {
          const { losses } = race.current!.tracks[id]
          const stride = Math.ceil(losses.length / 200)
          return {
            id,
            label,
            color: `var(--${color})`,
            points: losses.flatMap((loss, i) =>
              (i % stride === 0 || i === losses.length - 1) && Number.isFinite(loss) ? [[i, loss] as const] : [],
            ),
          }
        }),
    // tick đại diện cho nội dung của race.current.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
    [visible, tick],
  )

  const [xLow, xHigh] = surface.xRange
  const [yLow, yHigh] = surface.yRange
  const { steps, tracks } = race.current

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-x-8 gap-y-4">
        <Choices
          label="Bề mặt loss"
          options={surfaceOptions}
          value={setup.surface}
          onChange={(id) => restart(surfaceOptions.find((option) => option.id === id)!.setup)}
        />
        <Choices
          label="Thử nhanh một tình huống"
          options={experiments}
          value={experiments.find((experiment) => experiment.setup === setup)?.id}
          onChange={(id) => {
            const next = experiments.find((experiment) => experiment.id === id)!.setup
            setSetup(next)
            race.current = newRace(next)
            // Người học tắt chuyển động thì hiện luôn kết quả thay vì tự phát hoạt ảnh.
            const still = prefersReducedMotion()
            for (let i = 0; still && i < STILL_STEPS && !isFinished(race.current); i++) stepRace(race.current, next)
            bump()
            setPlaying(!still)
          }}
        />
      </div>

      <div className="relative overflow-hidden rounded bg-bg">
        <Canvas aspect={1.5} draw={drawSurface} aria-hidden />
        <div className="absolute inset-0">
          <Canvas
            aspect={1.5}
            draw={drawPaths}
            className="cursor-crosshair"
            role="img"
            aria-label={`Đường đồng mức của bề mặt loss và quỹ đạo sau ${steps} bước. Bấm để đặt điểm xuất phát.`}
            onClick={(event) => {
              const box = event.currentTarget.getBoundingClientRect()
              const round = (value: number) => Math.round(value * 100) / 100
              restart({
                start: [
                  round(xLow + ((event.clientX - box.left) / box.width) * (xHigh - xLow)),
                  round(yHigh - ((event.clientY - box.top) / box.height) * (yHigh - yLow)),
                ],
              })
            }}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="btn btn-primary min-w-28"
          onClick={() => {
            if (finished) {
              race.current = newRace(setup)
              bump()
            }
            setPlaying(!playing)
          }}
        >
          {playing ? <Pause size={15} aria-hidden /> : <Play size={15} aria-hidden />}
          {playing ? 'Tạm dừng' : finished ? 'Chạy lại' : 'Chạy'}
        </button>
        <button
          type="button"
          className="btn"
          disabled={playing || finished}
          onClick={() => {
            stepRace(race.current!, setup)
            bump()
          }}
        >
          <StepForward size={15} aria-hidden /> Một bước
        </button>
        <button type="button" className="btn" onClick={() => restart()}>
          <RotateCcw size={15} aria-hidden /> Reset
        </button>
        <Choices label="Tốc độ" hideLabel options={speeds} value={speed} onChange={setSpeed} />
        <span className="ml-auto text-sm tabular-nums">Bước {exact(steps)}</span>
      </div>

      <div className="grid gap-5 @xl:grid-cols-2">
        <div className="space-y-4">
          <Slider
            label="Learning rate η"
            value={notchOf(setup.learningRate)}
            min={0}
            max={LAST_NOTCH}
            display={exact(setup.learningRate)}
            onChange={(notch) => restart({ learningRate: rateAt(notch) })}
          />
          <Slider
            label="Nhiễu của gradient (mini-batch)"
            value={setup.noise}
            min={0}
            max={1}
            step={0.05}
            display={setup.noise === 0 ? 'không' : fixed(setup.noise)}
            onChange={(noise) => restart({ noise })}
          />
          <div className="grid grid-cols-[1fr_5rem_5rem] items-center gap-2 text-sm">
            <span>Điểm xuất phát (x; y)</span>
            <NumberField label="Tọa độ x của điểm xuất phát" value={setup.start[0]} min={xLow} max={xHigh} step={0.1} onChange={(x) => restart({ start: [x, setup.start[1]] })} />
            <NumberField label="Tọa độ y của điểm xuất phát" value={setup.start[1]} min={yLow} max={yHigh} step={0.1} onChange={(y) => restart({ start: [setup.start[0], y] })} />
          </div>
        </div>
        <table className="w-full self-start text-sm">
          <thead>
            <tr className="border-b border-line text-left text-muted">
              <th className="py-1.5 font-normal">Optimizer</th>
              <th className="py-1.5 text-right font-normal">Loss</th>
              <th className="py-1.5 text-right font-normal">Tới đáy ở bước</th>
            </tr>
          </thead>
          <tbody>
            {optimizers.map(({ id, label, color, shape }) => {
              const { runner, losses } = tracks[id]
              const reached = losses.findIndex((loss) => loss < SOLVED)
              return (
                <tr key={id} className="border-b border-line">
                  <td>
                    <label className="flex min-h-9 cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        className="size-4 accent-accent"
                        checked={visible[id]}
                        onChange={(event) => setVisible({ ...visible, [id]: event.target.checked })}
                      />
                      <ShapeIcon shape={shape} color={`var(--${color})`} />
                      {label}
                    </label>
                  </td>
                  <td className="text-right tabular-nums">{runner.diverged ? <span className="text-bad">phân kỳ</span> : compact(losses.at(-1)!)}</td>
                  <td className="text-right tabular-nums">{reached < 0 ? 'chưa' : exact(reached)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <LineChart title="Loss theo iteration (thang log)" xLabel="Bước" xDomain={[0, Math.max(20, steps)]} log series={series} />
      <Insight live={!playing}>{describe(setup, surface, race.current, shown.map(({ id }) => id))}</Insight>
      <p className="text-sm text-muted">
        Bấm vào bản đồ để đặt điểm xuất phát. Vùng sáng là loss thấp, dấu + là cực tiểu. Khi nhiễu bằng 0, “SGD” ở đây chính là gradient descent trên toàn bộ dữ liệu.
        Rosenbrock dùng hệ số 10 thay cho 100 để thung lũng dễ nhìn hơn.
      </p>
    </div>
  )
}

const projection =
  ({ xRange: [x0, x1], yRange: [y0, y1] }: Surface, width: number, height: number) =>
  ([x, y]: Point): Point => [((x - x0) / (x1 - x0)) * width, ((y1 - y) / (y1 - y0)) * height]

const COLUMNS = 180
const ROWS = 120

function paintSurface({ context, width, height, colors }: Frame, surface: Surface) {
  const { xRange, yRange, loss } = surface
  const values = new Float64Array(COLUMNS * ROWS)
  let highest = 0
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLUMNS; c++) {
      const x = xRange[0] + (c / (COLUMNS - 1)) * (xRange[1] - xRange[0])
      const y = yRange[1] - (r / (ROWS - 1)) * (yRange[1] - yRange[0])
      const value = loss(x, y)
      values[r * COLUMNS + c] = value
      highest = Math.max(highest, value)
    }
  }
  // Thang căn bậc bốn: vẫn phân biệt được vùng gần đáy khi loss trải nhiều bậc độ lớn.
  const image = new ImageData(COLUMNS, ROWS)
  const low = hexToRgb(colors.accent)
  const high = hexToRgb(colors.bg)
  values.forEach((value, i) => {
    const t = 0.5 * (1 - (value / highest) ** 0.25)
    for (let k = 0; k < 3; k++) image.data[4 * i + k] = high[k]! + (low[k]! - high[k]!) * t
    image.data[4 * i + 3] = 255
  })
  const buffer = document.createElement('canvas')
  buffer.width = COLUMNS
  buffer.height = ROWS
  buffer.getContext('2d')!.putImageData(image, 0, 0)
  context.drawImage(buffer, 0, 0, width, height)

  context.strokeStyle = colors.muted
  context.globalAlpha = 0.45
  context.lineWidth = 1
  context.beginPath()
  const sx = width / (COLUMNS - 1)
  const sy = height / (ROWS - 1)
  const levels = Array.from({ length: 12 }, (_, i) => highest * ((i + 1) / 13) ** 4)
  // Trên bề mặt có saddle, vẽ thêm đường đồng mức đi qua đúng điểm đó: nó tự cắt chính nó.
  for (const point of surface.saddles) levels.push(loss(...point))
  for (const level of levels) {
    const segments = contourSegments(values, COLUMNS, ROWS, level)
    for (let i = 0; i < segments.length; i += 4) {
      context.moveTo(segments[i]! * sx, segments[i + 1]! * sy)
      context.lineTo(segments[i + 2]! * sx, segments[i + 3]! * sy)
    }
  }
  context.stroke()
  context.globalAlpha = 1

  const toPixel = projection(surface, width, height)
  context.strokeStyle = colors.text
  context.lineWidth = 2
  context.beginPath()
  for (const point of surface.minima) {
    const [x, y] = toPixel(point)
    context.moveTo(x - 6, y)
    context.lineTo(x + 6, y)
    context.moveTo(x, y - 6)
    context.lineTo(x, y + 6)
  }
  context.stroke()
}

const shapePoints: Record<Exclude<Shape, 'circle'>, Point[]> = {
  square: [[-0.85, -0.85], [0.85, -0.85], [0.85, 0.85], [-0.85, 0.85]],
  triangle: [[0, -1.1], [1.05, 0.8], [-1.05, 0.8]],
  diamond: [[0, -1.2], [1.2, 0], [0, 1.2], [-1.2, 0]],
}

function traceShape(context: CanvasRenderingContext2D, shape: Shape, x: number, y: number, size: number) {
  if (shape === 'circle') {
    context.arc(x, y, size, 0, 2 * Math.PI)
    return
  }
  shapePoints[shape].forEach(([dx, dy], i) => context[i === 0 ? 'moveTo' : 'lineTo'](x + dx * size, y + dy * size))
  context.closePath()
}

const ShapeIcon = ({ shape, color }: { shape: Shape; color: string }) => (
  <svg viewBox="-1.3 -1.3 2.6 2.6" width={14} height={14} aria-hidden fill={color}>
    {shape === 'circle' ? <circle r={1} /> : <polygon points={shapePoints[shape].join(' ')} />}
  </svg>
)

function describe({ learningRate, noise }: Setup, surface: Surface, race: Race, shown: OptimizerId[]): string {
  const { id } = surface
  const nameOf = (optimizer: OptimizerId) => optimizers.find((item) => item.id === optimizer)!.label
  const list = (ids: OptimizerId[]) => ids.map(nameOf).join(', ')
  if (shown.length === 0) return 'Bật lại ít nhất một optimizer trong bảng để xem quỹ đạo.'
  if (race.steps === 0) {
    if (id === 'bowl') return `Bát này dốc theo trục y gấp 10 lần trục x. SGD chỉ ổn định khi η < 2/10 = 0,2, và η hiện tại là ${exact(learningRate)}.`
    if (id === 'saddle') return 'Ở giữa hình gradient bằng 0 nhưng đó không phải đáy: loss tăng theo trục x và giảm theo trục y. Bấm Chạy để xem ai thoát ra trước.'
    return 'Xuống được đáy thung lũng thì dễ, đi dọc theo đáy tới cực tiểu mới khó, vì ở đó gradient rất nhỏ.'
  }
  const diverged = shown.filter((optimizer) => race.tracks[optimizer].runner.diverged)
  if (diverged.length > 0) {
    return `${list(diverged)} đã phân kỳ: với η = ${exact(learningRate)}, mỗi bước nhảy qua đáy và rơi xuống một điểm còn cao hơn. Giảm η rồi chạy lại.`
  }
  const still = shown.filter((optimizer) => saddleState(surface, race.tracks[optimizer].path) === 'still')
  if (still.length > 0) {
    return `${still.length === shown.length ? 'Không optimizer nào nhúc nhích' : `${list(still)} đứng yên`}: gradient tại saddle bằng đúng 0. Tăng nhiễu hoặc dời điểm xuất phát một chút để thoát ra.`
  }
  const slow = shown.filter((optimizer) => saddleState(surface, race.tracks[optimizer].path) === 'slow')
  if (slow.length > 0) return `${list(slow)} đang đi chậm lại quanh saddle, nơi gradient gần bằng 0 theo mọi hướng.`
  const arrivals = shown
    .map((optimizer) => ({ optimizer, step: race.tracks[optimizer].losses.findIndex((value) => value < SOLVED) }))
    .filter(({ step }) => step >= 0)
    .sort((a, b) => a.step - b.step)
  const first = arrivals[0]
  if (!first) {
    const leader = shown.reduce((best, optimizer) => (race.tracks[optimizer].losses.at(-1)! < race.tracks[best].losses.at(-1)! ? optimizer : best))
    return `${nameOf(leader)} đang có loss thấp nhất, nhưng chưa ai xuống dưới ${exact(SOLVED)}.${id === 'rosenbrock' ? ' RMSProp và Adam đi mỗi bước dài cỡ η nên cần η lớn hơn SGD trên bề mặt này.' : ''}`
  }
  const waiting = shown.filter((optimizer) => !arrivals.some((arrival) => arrival.optimizer === optimizer))
  const bouncing =
    race.steps > 200 && noise === 0 && shown.includes('rmsprop') && race.tracks.rmsprop.losses.at(-1)! > 1e-5
      ? ' RMSProp vẫn dao động quanh đáy, vì nó chia gradient cho độ lớn của chính gradient nên bước không tự nhỏ lại.'
      : ''
  return `${nameOf(first.optimizer)} xuống dưới ${exact(SOLVED)} đầu tiên, ở bước ${exact(first.step)}.${waiting.length > 0 ? ` ${list(waiting)} chưa tới.` : ''}${bouncing} Thứ tự này đổi theo bề mặt và η, không có optimizer nào thắng ở mọi nơi.`
}
