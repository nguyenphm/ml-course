import { useId, useState, type ReactNode } from 'react'
import { exact } from '../../../lib/number'

interface SliderProps {
  label: ReactNode
  value: number
  min: number
  max: number
  step?: number
  /** Giá trị hiển thị cạnh nhãn, mặc định là chính `value`. */
  display?: string
  disabled?: boolean
  onChange: (value: number) => void
}

export function Slider({ label, value, min, max, step = 1, display = exact(value), disabled = false, onChange }: SliderProps) {
  const id = useId()
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} className="font-medium whitespace-nowrap tabular-nums">
          {display}
        </output>
      </div>
      <input
        id={id}
        type="range"
        className="slider"
        style={{ '--fill': `${((value - min) / (max - min)) * 100}%` }}
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={display}
        onChange={(event) => onChange(event.target.valueAsNumber)}
      />
    </div>
  )
}

interface ChoicesProps<T extends string> {
  label: string
  options: readonly { id: T; label: ReactNode }[]
  /** Bỏ trống khi trạng thái hiện tại không còn khớp lựa chọn nào. */
  value: T | undefined
  onChange: (id: T) => void
  hideLabel?: boolean
}

export function Choices<T extends string>({ label, options, value, onChange, hideLabel = false }: ChoicesProps<T>) {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className={hideLabel ? 'sr-only' : 'mb-1.5 text-sm'}>
        {label}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            className="btn choice"
            aria-pressed={option.id === value}
            onClick={() => onChange(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export function Toggle({ label, checked, onChange }: { label: ReactNode; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm">
      <input
        type="checkbox"
        className="size-4.5 shrink-0 accent-accent"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
    </label>
  )
}

interface NumberFieldProps {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
}

/** Ô nhập số cho phép gõ dở ("-", "1.") mà không ghi đè lên chữ người học đang gõ. */
export function NumberField({ label, value, min, max, step, onChange }: NumberFieldProps) {
  const [draft, setDraft] = useState<string>()
  return (
    <input
      type="number"
      inputMode="decimal"
      className="field"
      aria-label={label}
      title={label}
      min={min}
      max={max}
      step={step}
      value={draft ?? String(Number(value.toPrecision(3)))}
      onChange={(event) => {
        setDraft(event.target.value)
        const next = event.target.valueAsNumber
        if (Number.isFinite(next)) onChange(Math.min(max, Math.max(min, next)))
      }}
      onBlur={() => setDraft(undefined)}
    />
  )
}

/** Lời giải thích điều đang xảy ra, đổi theo trạng thái của mô phỏng. */
export function Insight({ children, tone, live = true }: { children: ReactNode; tone?: 'good' | 'bad'; live?: boolean }) {
  const border = tone === 'good' ? 'border-good' : tone === 'bad' ? 'border-bad' : 'border-accent'
  return (
    <div aria-live={live ? 'polite' : 'off'} className={`border-l-3 ${border} py-0.5 pl-4 text-[0.9375rem] text-pretty`}>
      {children}
    </div>
  )
}

export interface Stat {
  label: ReactNode
  value: ReactNode
}

export function Stats({ items }: { items: Stat[] }) {
  return (
    <dl className="flex flex-wrap gap-x-7 gap-y-3">
      {items.map(({ label, value }, index) => (
        <div key={index}>
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="font-medium tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function LegendItem({ color, dashed = false, children }: { color: string; dashed?: boolean; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm">
      <span aria-hidden className={`w-4 border-t-2 ${dashed ? 'border-dashed' : ''}`} style={{ borderColor: color }} />
      {children}
    </span>
  )
}
