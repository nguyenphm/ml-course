import { Eraser, Shuffle } from 'lucide-react'
import { useCallback, useDeferredValue, useMemo, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { compact, fixed } from '../../lib/number'
import { contourSegments } from '../../lib/viz/contour'
import { conflicting, fit, logit, makeDataset, meanLoss, polynomialFeatures, featureCount, sigmoid, type DatasetId, type Label, type Sample } from '../../lib/viz/polyLogistic'
import { Canvas, type Frame } from './kit/Canvas'
import { Choices, Insight, LegendItem, Slider, Stats, Toggle } from './kit/controls'
import { hexToRgb } from './kit/hooks'
import { LineChart } from './kit/LineChart'

const COUNT = 80
const GRID = 90
const MAX_DEGREE = 8

const datasets: { id: DatasetId; label: string; noise: number; seed: number }[] = [
  { id: 'linear', label: 'Linear', noise: 0.1, seed: 4 },
  { id: 'circles', label: 'Circles', noise: 0.15, seed: 5 },
  { id: 'moons', label: 'Moons', noise: 0.1, seed: 8 },
  { id: 'xor', label: 'XOR', noise: 0.15, seed: 10 },
]
const presets = [
  { id: 'under', label: 'Underfitting', degree: 1, exponent: -2 },
  { id: 'good', label: 'Vừa đủ', degree: 2, exponent: -3 },
  { id: 'over', label: 'Overfitting', degree: 8, exponent: -5 },
  { id: 'ridge', label: 'Bậc cao nhưng có L2', degree: 8, exponent: -2 },
] as const

interface Data {
  /** Bỏ trống sau khi bấm "Xóa hết": chỉ còn các điểm tự vẽ. */
  dataset?: DatasetId
  noise: number
  seed: number
  generated: Sample[]
  /** Điểm người học tự thêm. Giữ riêng để đổi độ nhiễu hay lấy mẫu khác không làm mất chúng. */
  drawn: Sample[]
}
const generate = (dataset: DatasetId, noise: number, seed: number, drawn: Sample[] = []): Data => ({
  dataset,
  noise,
  seed,
  generated: makeDataset(dataset, COUNT, noise, seed),
  drawn,
})
const circles = datasets[1]!

export default function DecisionBoundarySandbox() {
  const [data, setData] = useState(() => generate(circles.id, circles.noise, circles.seed))
  const [degree, setDegree] = useState(2)
  const [exponent, setExponent] = useState(-3)
  const [brush, setBrush] = useState<Label>(0)
  const [sweep, setSweep] = useState<'degree' | 'lambda'>('degree')
  const [showValidation, setShowValidation] = useState(true)
  const [cursor, setCursor] = useState<{ x: number; y: number }>()
  const lambda = 10 ** exponent
  const samples = useMemo(() => [...data.generated, ...data.drawn], [data.generated, data.drawn])

  const { train, validation } = useMemo(
    () => ({
      train: samples.filter(({ split }) => split === 'train'),
      validation: samples.filter(({ split }) => split === 'validation'),
    }),
    [samples],
  )
  const weights = useMemo(() => fit(train, degree, lambda), [train, degree, lambda])
  const trainLoss = meanLoss(weights, degree, train)
  const validationLoss = meanLoss(weights, degree, validation)

  // Đường cong so sánh cần huấn luyện lại nhiều mô hình, nên nhường cho thao tác kéo và bấm vẽ trước.
  // Giá trị đang được quét không thuộc `fixedValue`, nên kéo đúng thanh đó không phải tính lại đường cong.
  const fixedValue = sweep === 'degree' ? exponent : degree
  const deferred = useDeferredValue(useMemo(() => ({ train, validation, fixedValue, sweep }), [train, validation, fixedValue, sweep]))
  const curves = useMemo(() => {
    const xs = deferred.sweep === 'degree' ? Array.from({ length: MAX_DEGREE }, (_, i) => i + 1) : Array.from({ length: 7 }, (_, i) => i - 5)
    const points = xs.map((x) => {
      const atDegree = deferred.sweep === 'degree' ? x : deferred.fixedValue
      const model = fit(deferred.train, atDegree, 10 ** (deferred.sweep === 'degree' ? deferred.fixedValue : x))
      return { x, train: meanLoss(model, atDegree, deferred.train), validation: meanLoss(model, atDegree, deferred.validation) }
    })
    const line = (key: 'train' | 'validation') => points.flatMap(({ x, [key]: y }) => (y === null ? [] : [[x, y] as const]))
    return { sweep: deferred.sweep, domain: [xs[0]!, xs.at(-1)!] as const, train: line('train'), validation: line('validation') }
  }, [deferred])

  const addPoint = (x: number, y: number, label: Label) =>
    setData((current) => {
      const split = (current.drawn.length + 1) % 3 === 0 ? 'validation' : 'train'
      return { ...current, drawn: [...current.drawn, { x, y, label, split }] }
    })
  const onPress = (event: MouseEvent<HTMLCanvasElement>, label: Label) => {
    const box = event.currentTarget.getBoundingClientRect()
    addPoint(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2, label)
  }
  const onKeyDown = (event: KeyboardEvent) => {
    const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key]
    const at = cursor ?? { x: 0, y: 0 }
    if (move) {
      const clamp = (value: number) => Math.max(-0.95, Math.min(0.95, value))
      setCursor({ x: clamp(at.x + move[0]! * 0.05), y: clamp(at.y + move[1]! * 0.05) })
    } else if (event.key === '1' || event.key === '2') addPoint(at.x, at.y, event.key === '1' ? 0 : 1)
    else return
    event.preventDefault()
  }

  const drawField = useCallback((frame: Frame) => paintField(frame, weights, degree), [weights, degree])
  const drawPoints = useCallback(
    (frame: Frame) => paintPoints(frame, showValidation ? samples : train, cursor),
    [samples, train, showValidation, cursor],
  )

  const activePreset =
    data.dataset === 'circles' && data.drawn.length === 0
      ? presets.find((preset) => preset.degree === degree && preset.exponent === exponent)?.id
      : undefined
  /** Sinh lại phần dữ liệu có sẵn, giữ nguyên các điểm tự vẽ. */
  const regenerate = (next: { noise?: number; seed?: number }) => {
    const { dataset, noise, seed, drawn } = { ...data, ...next }
    if (dataset) setData(generate(dataset, noise, seed, drawn))
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-x-8 gap-y-4">
        <Choices
          label="Thử nhanh một tình huống"
          options={presets}
          value={activePreset}
          onChange={(id) => {
            const preset = presets.find((item) => item.id === id)!
            setDegree(preset.degree)
            setExponent(preset.exponent)
            setData(generate(circles.id, circles.noise, circles.seed))
          }}
        />
        <Choices
          label="Bộ dữ liệu"
          options={datasets}
          value={data.dataset}
          onChange={(id) => {
            const { noise, seed } = datasets.find((dataset) => dataset.id === id)!
            setData(generate(id, noise, seed))
          }}
        />
      </div>

      <div className="grid gap-5 @xl:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="relative mx-auto w-full max-w-[32rem] self-start overflow-hidden rounded bg-bg">
          <Canvas aspect={1} draw={drawField} aria-hidden />
          <div className="absolute inset-0">
            <Canvas
              aspect={1}
              draw={drawPoints}
              className="cursor-crosshair"
              tabIndex={0}
              role="application"
              aria-label="Mặt phẳng dữ liệu. Phím mũi tên để di chuyển con trỏ, phím 1 hoặc 2 để thêm điểm của lớp 1 hoặc lớp 2."
              onClick={(event) => onPress(event, brush)}
              onContextMenu={(event) => {
                event.preventDefault()
                onPress(event, brush ? 0 : 1)
              }}
              onKeyDown={onKeyDown}
              onBlur={() => setCursor(undefined)}
            />
          </div>
        </div>
        <div className="space-y-4">
          <Slider label="Bậc đa thức d" value={degree} min={1} max={MAX_DEGREE} display={`${degree} (${featureCount(degree)} trọng số)`} onChange={setDegree} />
          <Slider
            label="Regularization L2, λ"
            value={exponent}
            min={-5}
            max={1}
            step={0.25}
            display={compact(Number(lambda.toPrecision(2)))}
            onChange={setExponent}
          />
          <Slider
            label="Độ nhiễu của bộ dữ liệu"
            value={data.noise}
            min={0}
            max={0.3}
            step={0.01}
            display={data.dataset ? fixed(data.noise) : 'chưa chọn bộ dữ liệu'}
            disabled={!data.dataset}
            onChange={(noise) => regenerate({ noise })}
          />
          <Choices
            label="Bấm vào hình để thêm điểm của"
            options={[
              { id: '0', label: <ClassName label={0} /> },
              { id: '1', label: <ClassName label={1} /> },
            ]}
            value={brush === 0 ? '0' : '1'}
            onChange={(id) => setBrush(id === '0' ? 0 : 1)}
          />
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn" disabled={!data.dataset} onClick={() => regenerate({ seed: data.seed + 1 })}>
              <Shuffle size={15} aria-hidden /> Lấy mẫu khác
            </button>
            <button type="button" className="btn" onClick={() => setData({ ...data, dataset: undefined, generated: [], drawn: [] })}>
              <Eraser size={15} aria-hidden /> Xóa hết
            </button>
          </div>
          <Toggle label="Hiện điểm validation (hình rỗng)" checked={showValidation} onChange={setShowValidation} />
        </div>
      </div>

      <Stats
        items={[
          { label: 'Train loss', value: trainLoss === null ? 'chưa có' : compact(trainLoss) },
          { label: 'Validation loss', value: validationLoss === null ? 'chưa có' : compact(validationLoss) },
          { label: 'Train accuracy', value: accuracy(weights, degree, train) },
          { label: 'Validation accuracy', value: accuracy(weights, degree, validation) },
        ]}
      />
      <Insight>{describe(train, validation, trainLoss, validationLoss, degree, exponent)}</Insight>

      <Choices
        label="So sánh loss theo"
        options={[
          { id: 'degree', label: 'Bậc đa thức' },
          { id: 'lambda', label: 'Hệ số λ' },
        ]}
        value={sweep}
        onChange={setSweep}
      />
      <LineChart
        title="Train loss và validation loss (thang log)"
        xLabel={curves.sweep === 'degree' ? 'Bậc đa thức d' : 'log₁₀ λ'}
        xDomain={curves.domain}
        log
        dots
        markers={[{ x: curves.sweep === 'degree' ? degree : exponent }]}
        series={[
          { id: 'train', label: 'Train', color: 'var(--s3)', points: curves.train },
          { id: 'validation', label: 'Validation', color: 'var(--s4)', dashed: true, points: curves.validation },
        ]}
      >
        <span className="flex gap-4">
          <LegendItem color="var(--s3)">Train</LegendItem>
          <LegendItem color="var(--s4)" dashed>
            Validation
          </LegendItem>
        </span>
      </LineChart>
      <p className="text-sm text-muted">
        Bấm chuột phải để thêm điểm của lớp còn lại. Cứ 3 điểm bạn thêm thì có 1 điểm vào tập validation; đổi độ nhiễu hay lấy mẫu khác vẫn giữ các điểm
        này, còn chọn bộ dữ liệu khác thì bắt đầu lại từ đầu. Mô hình là logistic regression trên các đặc
        trưng đa thức, được huấn luyện lại tới hội tụ sau mỗi thay đổi.
      </p>
    </div>
  )
}

const ClassName = ({ label }: { label: Label }) => (
  <>
    <span aria-hidden className={`size-3 ${label ? 'bg-s2' : 'rounded-full bg-s1'}`} /> Lớp {label + 1}
  </>
)

function accuracy(weights: Float64Array, degree: number, samples: Sample[]): string {
  if (samples.length === 0) return 'chưa có'
  const right = samples.filter(({ x, y, label }) => logit(weights, polynomialFeatures(x, y, degree)) > 0 === (label === 1)).length
  return `${Math.round((100 * right) / samples.length)}%`
}

/** Đặc trưng của mọi ô lưới; chỉ phụ thuộc bậc nên giữ lại khi kéo λ hoặc thêm điểm. */
let gridFeatures: { degree: number; rows: Float64Array[] } | undefined
function featuresOfGrid(degree: number): Float64Array[] {
  if (gridFeatures?.degree !== degree) {
    const at = (index: number) => (2 * index) / (GRID - 1) - 1
    gridFeatures = {
      degree,
      rows: Array.from({ length: GRID * GRID }, (_, i) => polynomialFeatures(at(i % GRID), -at(Math.floor(i / GRID)), degree)),
    }
  }
  return gridFeatures.rows
}

function paintField({ context, width, height, colors }: Frame, weights: Float64Array, degree: number) {
  const logits = new Float64Array(GRID * GRID)
  const features = featuresOfGrid(degree)
  const image = new ImageData(GRID, GRID)
  const middle = hexToRgb(colors.bg)
  const first = hexToRgb(colors.s1)
  const second = hexToRgb(colors.s2)
  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      const i = r * GRID + c
      const z = logit(weights, features[i]!)
      logits[i] = z
      // Màu trung tính ở p = 0,5, đậm dần về phía lớp mà mô hình tin chắc hơn.
      const confidence = 2 * sigmoid(z) - 1
      const target = confidence > 0 ? second : first
      const t = 0.6 * Math.abs(confidence)
      for (let k = 0; k < 3; k++) image.data[4 * i + k] = middle[k]! + (target[k]! - middle[k]!) * t
      image.data[4 * i + 3] = 255
    }
  }
  const buffer = document.createElement('canvas')
  buffer.width = buffer.height = GRID
  buffer.getContext('2d')!.putImageData(image, 0, 0)
  context.drawImage(buffer, 0, 0, width, height)

  const scale = width / (GRID - 1)
  const segments = contourSegments(logits, GRID, GRID, 0)
  context.strokeStyle = colors.text
  context.lineWidth = 2
  context.beginPath()
  for (let i = 0; i < segments.length; i += 4) {
    context.moveTo(segments[i]! * scale, segments[i + 1]! * scale)
    context.lineTo(segments[i + 2]! * scale, segments[i + 3]! * scale)
  }
  context.stroke()
}

function paintPoints({ context, width, colors }: Frame, samples: Sample[], cursor?: { x: number; y: number }) {
  const at = (value: number) => ((value + 1) / 2) * width
  for (const { x, y, label, split } of samples) {
    const color = label ? colors.s2 : colors.s1
    const r = 5
    context.beginPath()
    if (label) context.rect(at(x) - r, at(-y) - r, 2 * r, 2 * r)
    else context.arc(at(x), at(-y), r + 0.5, 0, 2 * Math.PI)
    // Viền ngoài màu nền tách điểm khỏi vùng cùng màu phía sau.
    context.strokeStyle = colors.bg
    context.lineWidth = split === 'train' ? 2.5 : 5
    context.stroke()
    if (split === 'train') {
      context.fillStyle = color
      context.fill()
    } else {
      context.fillStyle = colors.bg
      context.fill()
      context.strokeStyle = color
      context.lineWidth = 2.5
      context.stroke()
    }
  }
  if (cursor) {
    context.strokeStyle = colors.text
    context.lineWidth = 1.5
    context.beginPath()
    context.moveTo(at(cursor.x) - 12, at(-cursor.y))
    context.lineTo(at(cursor.x) + 12, at(-cursor.y))
    context.moveTo(at(cursor.x), at(-cursor.y) - 12)
    context.lineTo(at(cursor.x), at(-cursor.y) + 12)
    context.stroke()
  }
}

/** Dưới số điểm này thì hai loss dao động mạnh theo từng điểm, chưa nên kết luận gì. */
const FEW = 12

function describe(
  train: Sample[],
  validation: Sample[],
  trainLoss: number | null,
  validationLoss: number | null,
  degree: number,
  exponent: number,
): string {
  if (new Set(train.map(({ label }) => label)).size < 2) {
    return 'Tập train cần có điểm của cả hai lớp thì mô hình mới học được ranh giới. Hãy thêm điểm vào hình.'
  }
  if (trainLoss === null || validationLoss === null) return 'Thêm vài điểm nữa để có tập validation, rồi so sánh hai loss.'
  if (train.length < FEW || validation.length < FEW / 2) {
    return `Mới có ${train.length} điểm train và ${validation.length} điểm validation. Thêm hoặc bớt một điểm cũng làm loss nhảy mạnh, nên chưa đủ để kết luận mô hình thiếu hay thừa.`
  }
  const ratio = validationLoss / Math.max(trainLoss, 1e-3)
  if (trainLoss > 0.45) {
    const conflicts = conflicting(train)
    if (conflicts >= 0.15 * train.length) {
      return `Có ${conflicts} trên ${train.length} điểm train nằm sát một điểm khác nhãn. Không ranh giới nào tách được chúng, nên loss cao ở đây phần lớn do dữ liệu nhiễu chứ chưa chắc do mô hình đơn giản.`
    }
    if (exponent >= -0.5) {
      return 'Có thể là underfitting: λ quá lớn ép mọi trọng số về gần 0, nên cả hai loss cùng cao. Giảm λ trước khi nghĩ tới việc tăng bậc.'
    }
    return degree < MAX_DEGREE
      ? `Có thể là underfitting: cả train loss và validation loss đều cao. Ranh giới bậc ${degree} có lẽ chưa đủ linh hoạt, thử tăng bậc.`
      : `Bậc ${degree} đã là bậc cao nhất ở đây mà loss vẫn cao. Thử giảm λ, hoặc xem lại dữ liệu: có thể hai lớp chồng lên nhau.`
  }
  if (ratio > 3 && validationLoss > 0.25) {
    return `Dấu hiệu overfitting: validation loss gấp ${ratio > 100 ? 'hơn 100' : compact(Number(ratio.toPrecision(2)))} lần train loss. Ranh giới uốn theo từng điểm nhiễu của tập train. Thử tăng λ hoặc giảm bậc.`
  }
  if (degree >= 5 && exponent >= -3) {
    return `Bậc ${degree} có ${featureCount(degree)} trọng số nhưng L2 giữ chúng nhỏ, nên ranh giới vẫn mượt và validation loss không tách xa train loss.`
  }
  return 'Hai loss gần nhau và đều thấp: mô hình đủ linh hoạt cho dạng dữ liệu này mà chưa học thuộc nhiễu.'
}
