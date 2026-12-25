import { ArrowDownToLine, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { compact, exact, fixed } from '../../lib/number'
import {
  activationSlope,
  backward,
  descend,
  forward,
  sigmoid,
  type Activation,
  type Forward,
  type Gradients,
  type LossKind,
  type NetworkConfig,
  type ParamId,
  type Params,
} from '../../lib/viz/backprop'
import { Choices, Insight, NumberField, Slider } from './kit/controls'
import { useWidth } from './kit/hooks'
import { Tex } from './kit/Tex'

const LEARNING_RATE = 0.1

const base: Params = { w11: 0.6, w12: -0.4, b1: 0.1, w21: -0.3, w22: 0.8, b2: 0.2, v1: 0.9, v2: -0.7, c: 0.1 }
const presets: { id: string; label: string; config: NetworkConfig }[] = [
  { id: 'default', label: 'Tanh và MSE', config: { inputs: [1, 0.5], target: 1, activation: 'tanh', loss: 'mse', params: base } },
  { id: 'bce', label: 'ReLU và BCE', config: { inputs: [1, 0.5], target: 1, activation: 'relu', loss: 'bce', params: base } },
  { id: 'dead', label: 'ReLU chết', config: { inputs: [1, 0.5], target: 1, activation: 'relu', loss: 'mse', params: { ...base, b1: -2 } } },
  { id: 'saturated', label: 'Tanh bão hòa', config: { inputs: [1, 0.5], target: 1, activation: 'tanh', loss: 'mse', params: { ...base, w11: 3.5, b1: 1 } } },
]

type NodeId = 'x1' | 'x2' | 'z1' | 'z2' | 'h1' | 'h2' | 'z' | 'yHat' | 'loss'
interface GraphNode {
  id: NodeId
  label: string
  /** Bước forward làm lộ giá trị của nút; đầu vào có sẵn từ đầu. */
  forwardStep: number
  /** Bước backward làm lộ ∂L/∂nút. */
  backwardStep?: number
}
const nodes: GraphNode[] = [
  { id: 'x1', label: 'x₁', forwardStep: 0 },
  { id: 'x2', label: 'x₂', forwardStep: 0 },
  { id: 'z1', label: 'z₁', forwardStep: 1, backwardStep: 12 },
  { id: 'h1', label: 'h₁', forwardStep: 2, backwardStep: 11 },
  { id: 'z2', label: 'z₂', forwardStep: 3, backwardStep: 12 },
  { id: 'h2', label: 'h₂', forwardStep: 4, backwardStep: 11 },
  { id: 'z', label: 'z', forwardStep: 5, backwardStep: 9 },
  { id: 'yHat', label: 'ŷ', forwardStep: 6, backwardStep: 8 },
  { id: 'loss', label: 'L', forwardStep: 7 },
]

interface GraphEdge {
  from: NodeId
  to: NodeId
  /** Vị trí nhãn trên cạnh, để nhãn của hai cạnh chéo nhau không đè lên nhau. */
  at?: { wide: number; tall: number }
  weight?: ParamId
}
const edges: GraphEdge[] = [
  { from: 'x1', to: 'z1', weight: 'w11', at: { wide: 0.5, tall: 0.76 } },
  { from: 'x2', to: 'z1', weight: 'w12', at: { wide: 0.28, tall: 0.24 } },
  { from: 'x1', to: 'z2', weight: 'w21', at: { wide: 0.28, tall: 0.24 } },
  { from: 'x2', to: 'z2', weight: 'w22', at: { wide: 0.5, tall: 0.76 } },
  { from: 'z1', to: 'h1' },
  { from: 'z2', to: 'h2' },
  { from: 'h1', to: 'z', weight: 'v1', at: { wide: 0.45, tall: 0.4 } },
  { from: 'h2', to: 'z', weight: 'v2', at: { wide: 0.45, tall: 0.4 } },
  { from: 'z', to: 'yHat' },
  { from: 'yHat', to: 'loss' },
]

const parameters: { id: ParamId; label: string; tex: string; backwardStep: number }[] = [
  { id: 'w11', label: 'w₁₁', tex: 'w_{11}', backwardStep: 13 },
  { id: 'w12', label: 'w₁₂', tex: 'w_{12}', backwardStep: 13 },
  { id: 'b1', label: 'b₁', tex: 'b_1', backwardStep: 13 },
  { id: 'w21', label: 'w₂₁', tex: 'w_{21}', backwardStep: 14 },
  { id: 'w22', label: 'w₂₂', tex: 'w_{22}', backwardStep: 14 },
  { id: 'b2', label: 'b₂', tex: 'b_2', backwardStep: 14 },
  { id: 'v1', label: 'v₁', tex: 'v_1', backwardStep: 10 },
  { id: 'v2', label: 'v₂', tex: 'v_2', backwardStep: 10 },
  { id: 'c', label: 'c', tex: 'c', backwardStep: 10 },
]
const parameterOf = (id: ParamId) => parameters.find((parameter) => parameter.id === id)!

/** 0: chưa tính gì. 1–7: lượt đi. 8–14: lượt về. */
const FORWARD_END = 7
const LAST = 14

interface Layout {
  width: number
  height: number
  box: { width: number; height: number }
  positions: Record<NodeId, readonly [x: number, y: number]>
}
const wide: Layout = {
  width: 740,
  height: 280,
  box: { width: 86, height: 52 },
  positions: {
    x1: [45, 60], x2: [45, 220], z1: [232, 60], z2: [232, 220], h1: [336, 60], h2: [336, 220],
    z: [492, 140], yHat: [594, 140], loss: [695, 140],
  },
}
const tall: Layout = {
  width: 330,
  height: 640,
  box: { width: 94, height: 50 },
  positions: {
    x1: [65, 28], x2: [265, 28], z1: [65, 200], z2: [265, 200], h1: [65, 272], h2: [265, 272],
    z: [165, 420], yHat: [165, 516], loss: [165, 612],
  },
}

export default function BackpropStepper() {
  const [config, setConfig] = useState<NetworkConfig>(presets[0]!.config)
  const [step, setStep] = useState(0)
  /** Loss trước lần cập nhật trọng số gần nhất. */
  const [previousLoss, setPreviousLoss] = useState<number>()
  const [box, width] = useWidth<HTMLDivElement>()

  const values = forward(config)
  const gradients = backward(config, values)
  const isBackward = step > FORWARD_END

  const change = (next: Partial<NetworkConfig>) => {
    setConfig({ ...config, ...next })
    setPreviousLoss(undefined)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-x-8 gap-y-4">
        <Choices
          label="Thử nhanh một tình huống"
          options={presets}
          value={presets.find((preset) => preset.config === config)?.id}
          onChange={(id) => {
            setConfig(presets.find((preset) => preset.id === id)!.config)
            setPreviousLoss(undefined)
            setStep(0)
          }}
        />
        <Choices
          label="Hàm kích hoạt"
          options={[
            { id: 'tanh', label: 'Tanh' },
            { id: 'relu', label: 'ReLU' },
          ]}
          value={config.activation}
          onChange={(activation: Activation) => change({ activation })}
        />
        <Choices
          label="Hàm loss"
          options={[
            { id: 'mse', label: 'MSE' },
            { id: 'bce', label: 'BCE' },
          ]}
          value={config.loss}
          // BCE cần nhãn 0 hoặc 1.
          onChange={(loss: LossKind) => change({ loss, target: loss === 'bce' ? (config.target >= 0.5 ? 1 : 0) : config.target })}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={`btn ${isBackward || step === FORWARD_END ? '' : 'btn-primary'}`} disabled={step >= FORWARD_END} onClick={() => setStep(step + 1)}>
          Forward step <ChevronRight size={15} aria-hidden />
        </button>
        <button
          type="button"
          className={`btn ${step >= FORWARD_END && step < LAST ? 'btn-primary' : ''}`}
          disabled={step < FORWARD_END || step >= LAST}
          onClick={() => setStep(step + 1)}
        >
          <ChevronLeft size={15} aria-hidden /> Backward step
        </button>
        <button type="button" className="btn" disabled={step === LAST} onClick={() => setStep(step < FORWARD_END ? FORWARD_END : LAST)}>
          {step < FORWARD_END ? 'Đi hết lượt forward' : 'Đi hết lượt backward'}
        </button>
        <button type="button" className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>
          Lùi một bước
        </button>
        <button type="button" className="btn" disabled={step === 0} onClick={() => setStep(0)}>
          <RotateCcw size={15} aria-hidden /> Reset
        </button>
        <span className="ml-auto text-sm tabular-nums">
          {step === 0 ? 'Chưa bắt đầu' : isBackward ? `Backward ${step - FORWARD_END}/7` : `Forward ${step}/7`}
        </span>
      </div>

      <div ref={box} className="rounded bg-bg p-1">
        {width > 0 && <Graph layout={width < 540 ? tall : wide} config={config} values={values} gradients={gradients} step={step} />}
      </div>

      <div className="min-h-40 space-y-3">
        <StepDetail step={step} config={config} values={values} gradients={gradients} previousLoss={previousLoss} />
      </div>
      {step === LAST && (
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setPreviousLoss(values.loss)
            setConfig({ ...config, params: descend(config.params, gradients, LEARNING_RATE) })
            setStep(FORWARD_END)
          }}
        >
          <ArrowDownToLine size={15} aria-hidden /> Cập nhật trọng số với η = {exact(LEARNING_RATE)}
        </button>
      )}

      <div className="grid gap-x-8 gap-y-5 @xl:grid-cols-[14rem_minmax(0,1fr)]">
        <div className="space-y-3">
          <Slider label="Đầu vào x₁" value={config.inputs[0]} min={-2} max={2} step={0.1} display={fixed(config.inputs[0], 1)} onChange={(x) => change({ inputs: [x, config.inputs[1]] })} />
          <Slider label="Đầu vào x₂" value={config.inputs[1]} min={-2} max={2} step={0.1} display={fixed(config.inputs[1], 1)} onChange={(x) => change({ inputs: [config.inputs[0], x] })} />
          <Slider
            label="Nhãn y"
            value={config.target}
            min={config.loss === 'bce' ? 0 : -2}
            max={config.loss === 'bce' ? 1 : 2}
            step={config.loss === 'bce' ? 1 : 0.1}
            display={fixed(config.target, 1)}
            onChange={(target) => change({ target })}
          />
        </div>
        <div>
          <p className="mb-2 text-sm">Tham số và gradient</p>
          <div className="grid grid-cols-3 gap-x-3 gap-y-3">
            {parameters.map(({ id, label, backwardStep }) => (
              <div key={id} className={`rounded text-center text-sm ${step === backwardStep ? 'outline-2 outline-offset-3 outline-s2' : ''}`}>
                <span aria-hidden>{label}</span>
                <NumberField
                  label={label}
                  value={config.params[id]}
                  min={-5}
                  max={5}
                  step={0.1}
                  onChange={(value) => change({ params: { ...config.params, [id]: value } })}
                />
                <p className="mt-0.5 text-muted tabular-nums">{step >= backwardStep ? `∇ ${slim(gradients[id])}` : '∇ …'}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/** Đầu mũi tên. Mỗi màu cần một marker riêng: Safari không hiểu fill="context-stroke" và tô thành màu đen. */
function ArrowHead({ id, color }: { id: string; color: string }) {
  return (
    <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
      <path d="M0 0L10 5L0 10Z" fill={color} />
    </marker>
  )
}

interface GraphProps {
  layout: Layout
  config: NetworkConfig
  values: Forward
  gradients: Gradients
  step: number
}

function Graph({ layout, config, values, gradients, step }: GraphProps) {
  const isWide = layout === wide
  const { positions, box } = layout
  const isBackward = step > FORWARD_END
  const color = isBackward ? 'var(--s2)' : 'var(--s1)'
  const activeNode = (node: GraphNode) => step > 0 && (isBackward ? node.backwardStep === step : node.forwardStep === step)
  const byId = (id: NodeId) => nodes.find((node) => node.id === id)!

  // Lượt đi: các cạnh đi vào nút đang tính. Lượt về: cạnh mà gradient đang chảy ngược qua.
  const activeEdge = ({ from, to, weight }: GraphEdge) => {
    if (step === 0) return false
    if (!isBackward) return byId(to).forwardStep === step
    return byId(from).backwardStep === step || (weight !== undefined && parameterOf(weight).backwardStep === step)
  }

  return (
    <svg viewBox={`0 0 ${layout.width} ${layout.height}`} role="img" aria-label="Đồ thị tính toán của mạng 2 đầu vào, 2 neuron ẩn, 1 đầu ra" className="block w-full">
      <defs>
        <ArrowHead id="backprop-head" color="var(--control)" />
        <ArrowHead id="backprop-head-active" color={color} />
      </defs>
      {edges.map((edge) => {
        const [x1, y1] = positions[edge.from]
        const [x2, y2] = positions[edge.to]
        const from = isWide ? [x1 + box.width / 2, y1] : [x1, y1 + box.height / 2]
        const to = isWide ? [x2 - box.width / 2, y2] : [x2, y2 - box.height / 2]
        const active = activeEdge(edge)
        return (
          <path
            key={`${edge.from}-${edge.to}`}
            d={`M${from.join(' ')}L${to.join(' ')}`}
            stroke={active ? color : 'var(--control)'}
            strokeWidth={active ? 3 : 1.5}
            markerEnd={active ? (isBackward ? undefined : 'url(#backprop-head-active)') : 'url(#backprop-head)'}
            markerStart={active && isBackward ? 'url(#backprop-head-active)' : undefined}
          />
        )
      })}
      {edges.map((edge) => {
        if (!edge.weight || !edge.at) return null
        const { label, backwardStep } = parameterOf(edge.weight)
        const [x1, y1] = positions[edge.from]
        const [x2, y2] = positions[edge.to]
        const t = isWide ? edge.at.wide : edge.at.tall
        const from = isWide ? [x1 + box.width / 2, y1] : [x1, y1 + box.height / 2]
        const to = isWide ? [x2 - box.width / 2, y2] : [x2, y2 - box.height / 2]
        const x = from[0]! + t * (to[0]! - from[0]!)
        const y = from[1]! + t * (to[1]! - from[1]!)
        const revealed = step >= backwardStep
        return (
          <g key={edge.weight} className="text-[0.8125rem] tabular-nums" textAnchor="middle">
            <rect x={x - 40} y={y - (revealed ? 18 : 10)} width={80} height={revealed ? 36 : 20} rx={3} className="fill-bg" />
            <text x={x} y={revealed ? y - 4 : y + 5} className="fill-text">
              {label} = {fixed(config.params[edge.weight])}
            </text>
            {revealed && (
              <text x={x} y={y + 13} className="fill-muted">
                ∇ {slim(gradients[edge.weight])}
              </text>
            )}
          </g>
        )
      })}
      {nodes.map((node) => {
        const [x, y] = positions[node.id]
        const active = activeNode(node)
        const known = step >= node.forwardStep
        const gradient = node.backwardStep !== undefined && step >= node.backwardStep ? gradients[node.id as keyof Gradients] : undefined
        const value = node.id === 'x1' ? config.inputs[0] : node.id === 'x2' ? config.inputs[1] : values[node.id]
        return (
          <g key={node.id} textAnchor="middle" className="text-[0.875rem] tabular-nums">
            <rect
              x={x - box.width / 2}
              y={y - box.height / 2}
              width={box.width}
              height={box.height}
              rx={6}
              className={active ? 'fill-raised' : 'fill-surface'}
              stroke={active ? color : 'var(--control)'}
              strokeWidth={active ? 3 : 1}
            />
            <text x={x} y={gradient === undefined ? y + 5 : y - 4} className="fill-text font-medium">
              {known ? `${node.label} = ${fixed(value)}` : node.label}
            </text>
            {gradient !== undefined && (
              <text x={x} y={y + 15} className="fill-muted">
                ∇ {slim(gradient)}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

interface StepDetailProps {
  step: number
  config: NetworkConfig
  values: Forward
  gradients: Gradients
  previousLoss: number | undefined
}

const partial = (of: string) => String.raw`\frac{\partial \mathcal{L}}{\partial ${of}}`
/** Dấu phẩy thập phân nằm trong {} để KaTeX không chèn khoảng trắng sau nó. */
const texNumber = (value: number) => exact(value).replace(',', '{,}')
/** Kết quả đứng sau dấu bằng thì không cần ngoặc. Số quá lớn hoặc quá nhỏ viết dạng a × 10ᵇ thay vì làm tròn thành 0. */
const plain = (value: number): string => {
  const size = Math.abs(value)
  if (size !== 0 && (size < 5e-4 || size >= 1e4)) {
    const [mantissa, exponent] = value.toExponential(1).split('e')
    return String.raw`${texNumber(Number(mantissa))} \times 10^{${Number(exponent)}}`
  }
  return texNumber(Number(value.toFixed(3)) + 0)
}
/** Số âm đặt trong ngoặc để phép nhân dễ đọc. */
const num = (value: number) => (value < 0 && plain(value) !== '0' ? `(${plain(value)})` : plain(value))
/** Gradient hiện trong đồ thị: ba số thập phân, trừ khi con số vượt khỏi khung đó. */
const slim = (value: number) => (value !== 0 && (Math.abs(value) < 5e-4 || Math.abs(value) >= 1e4) ? compact(value) : fixed(value, 3))

function StepDetail({ step, config, values, gradients, previousLoss }: StepDetailProps) {
  const { params: p, inputs, target, activation, loss } = config
  const phi = activation === 'relu' ? String.raw`\operatorname{ReLU}` : String.raw`\tanh`

  /** ∂L/∂(tên) = đạo hàm cục bộ × upstream = số × số = kết quả. */
  const chain = (name: string, local: string, upstream: string, localValue: number, upstreamValue: number, result: number) =>
    String.raw`\begin{aligned}${partial(name)} &= \underbrace{${local}}_{\text{local}} \cdot \underbrace{${partial(upstream)}}_{\text{upstream}} \\ &= ${num(localValue)} \cdot ${num(upstreamValue)} = ${plain(result)}\end{aligned}`
  const hidden = (k: 1 | 2) =>
    String.raw`\begin{aligned}z_${k} &= w_{${k}1} x_1 + w_{${k}2} x_2 + b_${k} \\ &= ${num(p[`w${k}1`])} \cdot ${num(inputs[0])} + ${num(p[`w${k}2`])} \cdot ${num(inputs[1])} + ${num(p[`b${k}`])} = ${plain(values[`z${k}`])}\end{aligned}`
  const activated = (k: 1 | 2) => String.raw`h_${k} = ${phi}(z_${k}) = ${phi}(${num(values[`z${k}`])}) = ${plain(values[`h${k}`])}`
  const slope = (k: 1 | 2) =>
    chain(
      `z_${k}`,
      activation === 'relu' ? String.raw`[z_${k} > 0]` : `1 - h_${k}^2`,
      `h_${k}`,
      activationSlope(activation, values[`z${k}`]),
      gradients[`h${k}`],
      gradients[`z${k}`],
    )
  const weights = (k: 1 | 2) => [
    chain(`w_{${k}1}`, 'x_1', `z_${k}`, inputs[0], gradients[`z${k}`], gradients[`w${k}1`]),
    chain(`w_{${k}2}`, 'x_2', `z_${k}`, inputs[1], gradients[`z${k}`], gradients[`w${k}2`]),
    chain(`b_${k}`, '1', `z_${k}`, 1, gradients[`z${k}`], gradients[`b${k}`]),
  ]

  const details: Record<number, { note: string; formulas: string[] }> = {
    1: { note: 'Neuron ẩn thứ nhất lấy tổng có trọng số của hai đầu vào.', formulas: [hidden(1)] },
    2: { note: 'Hàm kích hoạt thêm tính phi tuyến.', formulas: [activated(1)] },
    3: { note: 'Neuron ẩn thứ hai làm tương tự với bộ trọng số riêng.', formulas: [hidden(2)] },
    4: { note: 'Kích hoạt neuron thứ hai.', formulas: [activated(2)] },
    5: {
      note: 'Đầu ra gộp hai neuron ẩn.',
      formulas: [
        String.raw`\begin{aligned}z &= v_1 h_1 + v_2 h_2 + c \\ &= ${num(p.v1)} \cdot ${num(values.h1)} + ${num(p.v2)} \cdot ${num(values.h2)} + ${num(p.c)} = ${plain(values.z)}\end{aligned}`,
      ],
    },
    6: {
      note: loss === 'mse' ? 'Bài toán hồi quy giữ nguyên z làm dự đoán.' : 'Sigmoid đổi z thành xác suất.',
      formulas: [loss === 'mse' ? String.raw`\hat{y} = z = ${plain(values.yHat)}` : String.raw`\hat{y} = \sigma(z) = \frac{1}{1 + e^{-z}} = ${plain(values.yHat)}`],
    },
    7: {
      note: 'So dự đoán với nhãn y để ra một con số duy nhất. Lượt về sẽ hỏi: mỗi tham số góp bao nhiêu vào con số này?',
      formulas: [
        loss === 'mse'
          ? String.raw`\mathcal{L} = (\hat{y} - y)^2 = (${num(values.yHat)} - ${num(target)})^2 = ${plain(values.loss)}`
          : String.raw`\mathcal{L} = -\big[y \log \hat{y} + (1 - y) \log(1 - \hat{y})\big] = ${plain(values.loss)}`,
      ],
    },
    8: {
      note: 'Bắt đầu từ loss: nếu dự đoán tăng một chút thì loss đổi bao nhiêu?',
      formulas: [
        loss === 'mse'
          ? String.raw`${partial(String.raw`\hat{y}`)} = 2(\hat{y} - y) = ${plain(gradients.yHat)}`
          : String.raw`${partial(String.raw`\hat{y}`)} = \frac{\hat{y} - y}{\hat{y}(1 - \hat{y})} = ${plain(gradients.yHat)}`,
      ],
    },
    9: {
      note:
        loss === 'mse'
          ? 'ŷ bằng z nên gradient đi qua nguyên vẹn.'
          : 'Với sigmoid và BCE, tích này rút gọn thành ŷ − y. Framework tính thẳng bằng dạng rút gọn, vì khi ŷ sát 0 hoặc 1 thì nhân từng thừa số dễ ra 0 × ∞.',
      formulas: [
        chain('z', loss === 'mse' ? '1' : String.raw`\hat{y}(1 - \hat{y})`, String.raw`\hat{y}`, loss === 'mse' ? 1 : sigmoid(values.z) * sigmoid(-values.z), gradients.yHat, gradients.z),
        ...(loss === 'mse' ? [] : [String.raw`${partial('z')} = \sigma(z) - y = ${plain(gradients.z)}`]),
      ],
    },
    10: {
      note: 'Gradient của trọng số bằng đầu vào của nó nhân với gradient ở đầu ra.',
      formulas: [
        chain('v_1', 'h_1', 'z', values.h1, gradients.z, gradients.v1),
        chain('v_2', 'h_2', 'z', values.h2, gradients.z, gradients.v2),
        chain('c', '1', 'z', 1, gradients.z, gradients.c),
      ],
    },
    11: {
      note: 'Gradient chảy ngược về từng neuron ẩn, tỉ lệ với trọng số nối tới đầu ra.',
      formulas: [chain('h_1', 'v_1', 'z', p.v1, gradients.z, gradients.h1), chain('h_2', 'v_2', 'z', p.v2, gradients.z, gradients.h2)],
    },
    12: { note: slopeNote(activation, values), formulas: [slope(1), slope(2)] },
    13: {
      note: gradients.z1 === 0 ? 'Upstream bằng 0 nên cả ba gradient bằng 0: neuron thứ nhất không học được gì từ mẫu này.' : 'Tới các trọng số của neuron thứ nhất. Đạo hàm cục bộ chính là đầu vào x.',
      formulas: weights(1),
    },
    14: { note: 'Neuron thứ hai làm tương tự. Đã có đủ gradient của 9 tham số chỉ với một lượt về.', formulas: weights(2) },
  }

  const detail = details[step]
  if (!detail) {
    return (
      <Insight>
        Bấm “Forward step” để tính từng nút từ trái sang phải. Tới loss thì chuyển sang “Backward step” để lần gradient theo chiều ngược lại.
      </Insight>
    )
  }
  return (
    <>
      <Insight>
        {step === FORWARD_END && previousLoss !== undefined
          ? `Sau khi cập nhật, loss đi từ ${fixed(previousLoss, 3)} ${values.loss < previousLoss ? 'xuống' : 'lên'} ${fixed(values.loss, 3)}. Bấm “Backward step” để làm thêm một vòng.`
          : detail.note}
      </Insight>
      <div className="flex flex-wrap justify-center gap-x-8 gap-y-1">
        {detail.formulas.map((formula) => (
          <div key={formula} className="max-w-full">
            <Tex>{formula}</Tex>
          </div>
        ))}
      </div>
    </>
  )
}

function slopeNote(activation: Activation, { z1, z2 }: Forward): string {
  if (activation === 'relu') {
    const dead = [z1 <= 0 && 'thứ nhất', z2 <= 0 && 'thứ hai'].filter(Boolean)
    return dead.length > 0
      ? `Neuron ${dead.join(' và ')} có z ≤ 0 nên ReLU có đạo hàm 0, và gradient dừng lại ở đây. Nếu điều này xảy ra với mọi mẫu, đó là “dead ReLU”.`
      : 'Cả hai neuron có z > 0 nên đạo hàm của ReLU bằng 1, và gradient đi qua nguyên vẹn.'
  }
  const flat = Math.min(1 - Math.tanh(z1) ** 2, 1 - Math.tanh(z2) ** 2)
  return flat < 0.05
    ? 'Khi |z| lớn, tanh gần như phẳng nên đạo hàm gần 0 và gradient bị triệt tiêu. Đây là nguồn gốc của vanishing gradient.'
    : 'Đạo hàm của tanh luôn không quá 1, nên gradient co lại một chút mỗi khi đi qua một lớp.'
}
