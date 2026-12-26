import { Play, RotateCcw } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { fine, fixed } from '../../lib/number'
import { apply, determinant, eigen, IDENTITY, interpolate, rank, type Eigen, type Matrix2, type Vec2 } from '../../lib/viz/linear'
import { Choices, Insight, NumberField, Slider, Stats } from './kit/controls'
import { prefersReducedMotion } from './kit/hooks'

const SIZE = 480
const UNIT = 52
const GRID = 14
/** Kéo tới mép khung nhìn là hết. */
const LIMIT = 4
/** Hình thu nhỏ trên mobile nên chữ trong hình phải to hơn để vẫn đọc được. */
const LABEL = 'fill-text text-[1.0625rem] tabular-nums @max-xl:text-[1.375rem]'

const presets = [
  { id: 'stretch', label: 'Kéo giãn', matrix: { a: 2, b: 0, c: 0, d: 0.5 } },
  { id: 'symmetric', label: 'Đối xứng', matrix: { a: 2, b: 1, c: 1, d: 2 } },
  { id: 'shear', label: 'Trượt', matrix: { a: 1, b: 1, c: 0, d: 1 } },
  { id: 'rotation', label: 'Xoay 60°', matrix: { a: 0.5, b: -Math.sqrt(3) / 2, c: Math.sqrt(3) / 2, d: 0.5 } },
  { id: 'reflection', label: 'Phản xạ', matrix: { a: 0, b: 1, c: 1, d: 0 } },
  { id: 'singular', label: 'Suy biến', matrix: { a: 1, b: 2, c: 0.5, d: 1 } },
] as const satisfies readonly { id: string; label: string; matrix: Matrix2 }[]

const same = (p: Matrix2, q: Matrix2) => p.a === q.a && p.b === q.b && p.c === q.c && p.d === q.d
const px = ({ x, y }: Vec2): Vec2 => ({ x: SIZE / 2 + x * UNIT, y: SIZE / 2 - y * UNIT })

const gridPath = (matrix: Matrix2) => {
  const segments: string[] = []
  for (let k = -GRID; k <= GRID; k++) {
    if (k === 0) continue
    for (const [from, to] of [
      [{ x: k, y: -GRID }, { x: k, y: GRID }],
      [{ x: -GRID, y: k }, { x: GRID, y: k }],
    ] as const) {
      const p = px(apply(matrix, from))
      const q = px(apply(matrix, to))
      segments.push(`M${p.x.toFixed(1)} ${p.y.toFixed(1)}L${q.x.toFixed(1)} ${q.y.toFixed(1)}`)
    }
  }
  return segments.join('')
}
const originalGrid = gridPath(IDENTITY)

export default function LinearTransformLab() {
  const [matrix, setMatrix] = useState<Matrix2>(presets[1].matrix)
  const [t, setT] = useState(1)
  const [run, setRun] = useState(0)
  const svg = useRef<SVGSVGElement>(null)
  const animation = useRef<() => void>(undefined)

  // Mỗi lần bấm "Phát" hoặc chọn preset, biến đổi chạy lại từ ma trận đơn vị.
  useEffect(() => {
    if (run === 0 || prefersReducedMotion()) return
    const start = performance.now()
    let id = requestAnimationFrame(function tick(now) {
      const progress = Math.min(1, Math.max(0, now - start) / 1400)
      setT(progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2)
      if (progress < 1) id = requestAnimationFrame(tick)
    })
    animation.current = () => cancelAnimationFrame(id)
    return animation.current
  }, [run])

  const play = () => {
    setT(prefersReducedMotion() ? 1 : 0)
    setRun((count) => count + 1)
  }
  const stopAt = (value: number) => {
    animation.current?.()
    setT(value)
  }
  const edit = (next: Partial<Matrix2>) => {
    stopAt(1)
    setMatrix((current) => ({ ...current, ...next }))
  }

  const shown = interpolate(matrix, t)
  const { a, b, c, d } = shown
  const transformedGrid = useMemo(() => gridPath({ a, b, c, d }), [a, b, c, d])
  const result = useMemo(() => eigen(matrix), [matrix])
  const det = determinant(shown)
  const finalDet = determinant(matrix)

  const drag = useCallback((which: 'i' | 'j', event: PointerEvent<SVGGElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    const inverse = svg.current?.getScreenCTM()?.inverse()
    if (!inverse) return
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(inverse)
    const snap = (value: number) => Math.max(-LIMIT, Math.min(LIMIT, Math.round(value * 10) / 10)) + 0
    const x = snap((point.x - SIZE / 2) / UNIT)
    const y = snap((SIZE / 2 - point.y) / UNIT)
    animation.current?.()
    setT(1)
    setMatrix((current) => (which === 'i' ? { ...current, a: x, c: y } : { ...current, b: x, d: y }))
  }, [])

  const corners = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 1, y: 1 },
    { x: 0, y: 1 },
  ].map((corner) => px(apply(shown, corner)))
  const center = px(apply(shown, { x: 0.5, y: 0.5 }))
  const pairs = result.kind === 'real' ? result.pairs : result.kind === 'defective' ? [result.pair] : []

  return (
    <div className="space-y-5">
      <Choices
        label="Chọn một phép biến đổi"
        options={presets}
        value={presets.find((preset) => same(preset.matrix, matrix))?.id}
        onChange={(id) => {
          setMatrix(presets.find((preset) => preset.id === id)!.matrix)
          play()
        }}
      />
      <div className="grid gap-5 @xl:grid-cols-[minmax(0,1fr)_14rem]">
        <svg
          ref={svg}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="group"
          aria-label={`Lưới tọa độ sau biến đổi, định thức ${fixed(det)}`}
          className="mx-auto w-full max-w-[32rem] rounded bg-bg"
        >
          <path d={originalGrid} className="stroke-line" strokeWidth={1} opacity={0.6} />
          <path d={transformedGrid} className="stroke-control" strokeWidth={1} />
          <path d={`M0 ${SIZE / 2}H${SIZE}M${SIZE / 2} 0V${SIZE}`} className="stroke-control" strokeWidth={1.5} strokeDasharray="2 4" />
          <polygon
            points={corners.map(({ x, y }) => `${x},${y}`).join(' ')}
            className="fill-text stroke-text"
            fillOpacity={0.16}
            strokeDasharray={det < 0 ? '5 4' : undefined}
          />
          {pairs.map((pair, index) => (
            <Eigenline key={index} index={index} value={1 + t * (pair.value - 1)} vector={pair.vector} />
          ))}
          {Math.abs(det) > 0.35 && (
            <text
              x={center.x} y={center.y} dy="0.35em" textAnchor="middle" className={LABEL}
              paintOrder="stroke"
              stroke="var(--bg)"
              strokeWidth={5}
            >
              {fixed(det)}
            </text>
          )}
          <BasisVector name="i" tip={{ x: shown.a, y: shown.c }} color="var(--s1)" onDrag={drag} />
          <BasisVector name="j" tip={{ x: shown.b, y: shown.d }} color="var(--s2)" onDrag={drag} />
        </svg>

        <div className="space-y-5">
          <fieldset>
            <legend className="mb-1.5 text-sm">Ma trận A, mỗi cột là một vector cơ sở mới</legend>
            <div className="grid max-w-56 grid-cols-2 gap-1.5 border-x-2 border-control px-2">
              <p className="text-center text-sm">
                <Dot color="var(--s1)" /> cột î
              </p>
              <p className="text-center text-sm">
                <Dot color="var(--s2)" /> cột ĵ
              </p>
              {(
                [
                  ['a', 'Tọa độ x của î'],
                  ['b', 'Tọa độ x của ĵ'],
                  ['c', 'Tọa độ y của î'],
                  ['d', 'Tọa độ y của ĵ'],
                ] as const
              ).map(([key, label]) => (
                <NumberField
                  key={key}
                  label={label}
                  value={matrix[key]}
                  min={-LIMIT}
                  max={LIMIT}
                  step={0.1}
                  onChange={(value) => edit({ [key]: value })}
                />
              ))}
            </div>
          </fieldset>
          <Slider label="Tiến trình biến đổi" value={t} min={0} max={1} step={0.01} display={`${Math.round(t * 100)}%`} onChange={stopAt} />
          <div className="flex gap-2">
            <button type="button" className="btn btn-primary" onClick={play}>
              <Play size={15} aria-hidden /> Phát
            </button>
            <button type="button" className="btn" onClick={() => edit(IDENTITY)}>
              <RotateCcw size={15} aria-hidden /> Reset
            </button>
          </div>
        </div>
      </div>
      <Stats
        items={[
          { label: 'Định thức của A', value: rank(matrix) < 2 ? '0' : fine(finalDet) },
          ...pairs.map(({ value, vector }, index) => ({
            label: (
              <>
                <Dot color={EIGEN_COLORS[index]!} /> Eigenvalue {pairs.length > 1 ? `λ${'₁₂'[index]}` : 'kép λ'}
              </>
            ),
            value: `${fixed(value)}, phương (${fixed(vector.x)}; ${fixed(vector.y)})`,
          })),
          ...(result.kind === 'complex'
            ? [{ label: 'Eigenvalue phức', value: `${fixed(result.re)} ± ${fixed(result.im)}i` }]
            : result.kind === 'scalar'
              ? [{ label: 'Eigenvalue kép λ', value: `${fixed(result.value)}, mọi phương` }]
              : []),
        ]}
      />
      <Insight>
        {describeDeterminant(matrix)} {describeEigen(result)}
      </Insight>
      <p className="text-sm text-muted">
        Kéo đầu mút của î và ĵ, hoặc sửa từng số trong ma trận. Hình bình hành là ảnh của ô vuông đơn vị; con số bên trong là diện tích có dấu.
      </p>
    </div>
  )
}

const EIGEN_COLORS = ['var(--s3)', 'var(--s4)']

function describeDeterminant(matrix: Matrix2): ReactNode {
  const dimensions = rank(matrix)
  if (dimensions === 0) return 'Ma trận 0 (rank 0): mọi vector đều bị ép về gốc tọa độ, nên A không có nghịch đảo.'
  if (dimensions === 1) return 'Định thức bằng 0 (rank 1): cả mặt phẳng bị ép xuống một đường thẳng, nên A không có nghịch đảo.'
  const det = determinant(matrix)
  const area =
    Math.abs(Math.abs(det) - 1) < 1e-9 ? 'Diện tích mọi hình được giữ nguyên' : `Diện tích mọi hình được nhân với ${fine(Math.abs(det))}`
  return det < 0 ? `${area}, và mặt phẳng bị lật (định thức âm).` : `${area}.`
}

function describeEigen(result: Eigen): string {
  switch (result.kind) {
    case 'real':
      return 'Trong lúc biến đổi, hai đường màu không đổi phương: vector nằm trên đó chỉ dài ra, ngắn lại hoặc đảo chiều, theo đúng hệ số λ.'
    case 'defective':
      return 'Phép này chỉ có một phương giữ nguyên, nên không đủ eigenvector để làm cơ sở cho mặt phẳng.'
    case 'scalar':
      return result.value === 1
        ? 'Đây là ma trận đơn vị: không có gì thay đổi, và mọi vector đều là eigenvector với λ = 1.'
        : 'Mọi hướng co giãn như nhau, nên mọi vector đều là eigenvector.'
    case 'complex':
      return 'Phép này có thành phần xoay nên không vector thực nào giữ được phương, và các eigenvalue là số phức.'
  }
}

const Dot = ({ color }: { color: string }) => (
  <span aria-hidden className="mr-0.5 inline-block size-2.5 rounded-full" style={{ background: color }} />
)

function Arrow({ tip, color, width }: { tip: Vec2; color: string; width: number }) {
  const origin = px({ x: 0, y: 0 })
  const end = px(tip)
  const length = Math.hypot(end.x - origin.x, end.y - origin.y)
  if (length < 1) return null
  const ux = (end.x - origin.x) / length
  const uy = (end.y - origin.y) / length
  const head = Math.min(13, length)
  const base = { x: end.x - ux * head, y: end.y - uy * head }
  return (
    <g>
      <path d={`M${origin.x} ${origin.y}L${base.x} ${base.y}`} stroke={color} strokeWidth={width} />
      <path
        d={`M${end.x} ${end.y}L${base.x - uy * 6} ${base.y + ux * 6}L${base.x + uy * 6} ${base.y - ux * 6}Z`}
        fill={color}
      />
    </g>
  )
}

function Eigenline({ index, value, vector }: { index: number; value: number; vector: Vec2 }) {
  const color = EIGEN_COLORS[index]!
  const p = px({ x: vector.x * 12, y: vector.y * 12 })
  const q = px({ x: vector.x * -12, y: vector.y * -12 })
  // Nhãn đặt lệch khỏi đường thẳng, ở đầu xa của phương riêng.
  const label = px({ x: vector.x * -3.6 - vector.y * 0.35, y: vector.y * -3.6 + vector.x * 0.35 })
  return (
    <g>
      <path d={`M${p.x} ${p.y}L${q.x} ${q.y}`} stroke={color} strokeWidth={1.5} strokeDasharray="7 5" />
      <Arrow tip={{ x: vector.x * value, y: vector.y * value }} color={color} width={3} />
      <text x={label.x} y={label.y} dy="0.35em" textAnchor="middle" className={LABEL} paintOrder="stroke" stroke="var(--bg)" strokeWidth={5}>
        ×{fixed(value)}
      </text>
    </g>
  )
}

interface BasisVectorProps {
  name: 'i' | 'j'
  tip: Vec2
  color: string
  onDrag: (which: 'i' | 'j', event: PointerEvent<SVGGElement>) => void
}

function BasisVector({ name, tip, color, onDrag }: BasisVectorProps) {
  const end = px(tip)
  return (
    <g>
      <Arrow tip={tip} color={color} width={4} />
      <g
        className="cursor-grab touch-none active:cursor-grabbing"
        data-handle={name}
        onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
        onPointerMove={(event) => onDrag(name, event)}
      >
        <circle cx={end.x} cy={end.y} r={26} fill="transparent" />
        <circle cx={end.x} cy={end.y} r={10} fill={color} className="stroke-bg" strokeWidth={2.5} />
        <text x={end.x + 15} y={end.y - 13} className="fill-text text-xl font-semibold select-none @max-xl:text-2xl" paintOrder="stroke" stroke="var(--bg)" strokeWidth={5}>
          {name === 'i' ? 'î' : 'ĵ'}
        </text>
      </g>
    </g>
  )
}
