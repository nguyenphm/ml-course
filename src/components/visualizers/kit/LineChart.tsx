import { useId, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { compact, exact } from '../../../lib/number'
import { neighbour, snap, ticks, valueAt, type ChartPoints } from '../../../lib/viz/chart'
import { useWidth } from './hooks'

export interface Series {
  id: string
  label: string
  color: string
  dashed?: boolean
  /** Sắp xếp theo x tăng dần. */
  points: ChartPoints
}

export interface Marker {
  x: number
  color?: string
  dashed?: boolean
}

interface LineChartProps {
  title: string
  xLabel: string
  series: readonly Series[]
  xDomain: readonly [number, number]
  /** Mặc định vừa khít dữ liệu. */
  yDomain?: readonly [number, number]
  /** Trục y theo log10; giá trị nhỏ hơn cận dưới bị ghim xuống đáy. */
  log?: boolean
  height?: number
  /** Các đường dọc đánh dấu một giá trị trên trục x. */
  markers?: readonly Marker[]
  /** Hiện chấm tại từng điểm, dùng khi trục x chỉ có vài giá trị nguyên. */
  dots?: boolean
  yFormat?: (y: number) => string
  children?: ReactNode
}

const MARGIN = { top: 10, right: 12, bottom: 24, left: 46 }

export function LineChart({
  title,
  xLabel,
  series,
  xDomain: [x0, x1],
  yDomain,
  log = false,
  height = 200,
  markers = [],
  dots = false,
  yFormat = compact,
  children,
}: LineChartProps) {
  const [box, width] = useWidth<HTMLDivElement>()
  /** Hoành độ đang xem, luôn là một điểm có dữ liệu. `byKey` để chỉ đọc to khi người học dùng bàn phím. */
  const [cursor, setCursor] = useState<{ x: number; byKey: boolean }>()
  const hint = useId()

  const values = series.flatMap(({ points }) => points.map(([, y]) => y)).filter((y) => Number.isFinite(y) && (!log || y > 0))
  let [y0, y1] = yDomain ?? [Math.min(...values, log ? 1 : 0), Math.max(...values, log ? 1e-3 : 0)]
  if (log) {
    y0 = Math.floor(Math.log10(Math.max(y0, 1e-6)))
    y1 = Math.max(y0 + 1, Math.ceil(Math.log10(y1)))
  } else if (y0 === y1) y1 = y0 + 1

  const plotWidth = Math.max(1, width - MARGIN.left - MARGIN.right)
  const plotHeight = height - MARGIN.top - MARGIN.bottom
  const toX = (x: number) => MARGIN.left + ((x - x0) / (x1 - x0 || 1)) * plotWidth
  const toY = (y: number) => {
    const scaled = log ? Math.log10(Math.max(y, 10 ** y0)) : y
    const t = (scaled - y0) / (y1 - y0)
    return MARGIN.top + (1 - Math.min(1.02, Math.max(0, t))) * plotHeight
  }
  const yTicks = log
    ? Array.from({ length: y1 - y0 + 1 }, (_, i) => y0 + i).filter((k) => (k - y0) % Math.ceil((y1 - y0) / 4) === 0).map((k) => 10 ** k)
    : ticks(y0, y1, 4)
  const xTicks = dots ? Array.from({ length: x1 - x0 + 1 }, (_, i) => x0 + i) : ticks(x0, x1, width < 420 ? 4 : 6)

  const lines = series.map(({ points }) => points)
  const onPointer = (event: PointerEvent<SVGSVGElement>) => {
    const left = event.currentTarget.getBoundingClientRect().left
    const x = snap(lines, x0 + ((event.clientX - left - MARGIN.left) / plotWidth) * (x1 - x0))
    setCursor(x === undefined ? undefined : { x, byKey: false })
  }
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') return setCursor(undefined)
    const step = (direction: 1 | -1) =>
      pickedX === undefined ? snap(lines, direction > 0 ? x0 : x1) : (neighbour(lines, pickedX, direction) ?? pickedX)
    const next =
      event.key === 'ArrowLeft' ? step(-1)
      : event.key === 'ArrowRight' ? step(1)
      : event.key === 'Home' ? snap(lines, x0)
      : event.key === 'End' ? snap(lines, x1)
      : undefined
    if (next === undefined) return
    event.preventDefault()
    setCursor({ x: next, byKey: true })
  }

  // Dữ liệu có thể đổi trong lúc con trỏ còn nằm trên đồ thị, nên bám lại vào điểm gần nhất.
  const pickedX = cursor && snap(lines, cursor.x)
  const picked =
    pickedX === undefined
      ? []
      : series.flatMap((s) => {
          const y = valueAt(s.points, pickedX)
          return y === undefined ? [] : [{ series: s, y }]
        })
  const reading = pickedX === undefined ? '' : `${xLabel} ${exact(Number(pickedX.toFixed(2)))}: ${picked.map(({ series: { label }, y }) => `${label} ${yFormat(y)}`).join(', ')}`

  return (
    <figure className="min-w-0">
      <figcaption className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
        <span className="font-medium">{title}</span>
        {children}
      </figcaption>
      <div
        ref={box}
        className="relative rounded bg-bg"
        tabIndex={0}
        role="group"
        aria-label={title}
        aria-describedby={hint}
        onKeyDown={onKeyDown}
        onBlur={() => setCursor(undefined)}
      >
        <p id={hint} className="sr-only">
          Phím mũi tên trái, phải để đọc từng điểm; Home, End để tới hai đầu.
        </p>
        <p className="sr-only" aria-live="polite">
          {cursor?.byKey ? reading : ''}
        </p>
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={`${title}. ${series
            .map(({ label, points }) => (points.length ? `${label}: ${yFormat(points.at(-1)![1])}` : label))
            .join('; ')}`}
          className="block"
          onPointerMove={onPointer}
          onPointerDown={onPointer}
          onPointerLeave={() => setCursor(undefined)}
        >
          {yTicks.map((y) => (
            <g key={y}>
              <line x1={MARGIN.left} x2={width - MARGIN.right} y1={toY(y)} y2={toY(y)} className="stroke-line" />
              <text x={MARGIN.left - 7} y={toY(y)} dy="0.32em" textAnchor="end" className="fill-muted text-[0.75rem] tabular-nums">
                {yFormat(y)}
              </text>
            </g>
          ))}
          {xTicks.map((x) => (
            <text key={x} x={toX(x)} y={height - 8} textAnchor="middle" className="fill-muted text-[0.75rem] tabular-nums">
              {exact(x)}
            </text>
          ))}
          {markers.map(({ x, color = 'var(--text)', dashed = true }, index) => (
            <line
              key={index}
              x1={toX(x)}
              x2={toX(x)}
              y1={MARGIN.top}
              y2={height - MARGIN.bottom}
              stroke={color}
              strokeWidth={1.5}
              strokeDasharray={dashed ? '3 3' : undefined}
            />
          ))}
          {pickedX !== undefined && (
            <line x1={toX(pickedX)} x2={toX(pickedX)} y1={MARGIN.top} y2={height - MARGIN.bottom} className="stroke-control" />
          )}
          {series.map(({ id, color, dashed, points }) => (
            <g key={id}>
              <path
                d={points.length > 1 ? `M${points.map(([x, y]) => `${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`).join('L')}` : undefined}
                fill="none"
                stroke={color}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeDasharray={dashed ? '6 4' : undefined}
              />
              {(dots || points.length === 1) &&
                points.map(([x, y]) => <circle key={x} cx={toX(x)} cy={toY(y)} r={markers.some((marker) => marker.x === x) ? 5 : 3.5} fill={color} />)}
            </g>
          ))}
          {picked.map(({ series: { id, color }, y }) => (
            <circle key={id} cx={toX(pickedX!)} cy={toY(y)} r={4.5} fill={color} className="stroke-bg" strokeWidth={2} />
          ))}
        </svg>
        {pickedX !== undefined && (
          <div
            aria-hidden
            className="pointer-events-none absolute top-2 z-10 rounded border border-line bg-raised px-2.5 py-1.5 text-xs whitespace-nowrap"
            style={toX(pickedX) < width / 2 ? { left: toX(pickedX) + 10 } : { right: width - toX(pickedX) + 10 }}
          >
            <p className="text-muted">
              {xLabel} {exact(Number(pickedX.toFixed(2)))}
            </p>
            {picked.map(({ series: { id, label, color }, y }) => (
              <p key={id} className="flex items-center gap-1.5">
                <span aria-hidden className="size-2 rounded-full" style={{ background: color }} />
                {label}
                <span className="ml-auto pl-3 font-medium tabular-nums">{yFormat(y)}</span>
              </p>
            ))}
          </div>
        )}
      </div>
      <p className="mt-1 text-right text-xs text-muted">{xLabel}</p>
    </figure>
  )
}
