import { useState } from 'react'
import { fixed } from '../../lib/number'
import { attend, attentionScores, D_K, entropy, softmax } from '../../lib/viz/attention'
import { sentences } from '../../lib/viz/sentences'
import { ScrollArea } from '../ScrollArea'
import { Choices, Insight, Slider, Stats, Toggle } from './kit/controls'
import { useWidth } from './kit/hooks'

const ROW = 38
const DIMENSIONS = ['sinh vật', 'đồ vật', 'tính chất', 'hành động']

const percent = (weight: number) => `${Math.round(100 * weight)}%`

export default function SelfAttentionLab() {
  const [sentenceId, setSentenceId] = useState(sentences[0]!.id)
  const sentence = sentences.find(({ id }) => id === sentenceId)!
  const [selected, setSelected] = useState(sentence.focus)
  const [hovered, setHovered] = useState<number>()
  const [temperature, setTemperature] = useState(1)
  const [causal, setCausal] = useState(false)
  const [view, setView] = useState<'scores' | 'weights'>('scores')
  const [links, width] = useWidth<HTMLDivElement>()

  const { tokens } = sentence
  const row = hovered ?? selected
  const scores = attentionScores(tokens, causal)
  const weights = scores.map((line) => softmax(line, temperature))
  const active = weights[row]!
  const top = active.indexOf(Math.max(...active))
  // Hai token ngang nhau thì nêu cả hai, vì đó chính là lúc câu còn mơ hồ.
  const leaders = tokens.filter((_, index) => active[top]! - active[index]! < 0.01).map(({ text }) => text)
  const swapped = causal ? tokens[row]!.qCausal : undefined
  const query = swapped ?? tokens[row]!.q
  const height = tokens.length * ROW
  const middle = (index: number) => (index + 0.5) * ROW

  return (
    <div className="space-y-5">
      <Choices
        label="Chọn một câu"
        options={sentences.map(({ id, text }) => ({ id, label: text }))}
        value={sentenceId}
        onChange={(id) => {
          setSentenceId(id)
          setSelected(sentences.find((item) => item.id === id)!.focus)
          setHovered(undefined)
        }}
      />

      <div className="grid gap-5 @xl:grid-cols-[minmax(0,1fr)_14rem]">
        <div className="min-w-0">
          <div className="mb-1 grid grid-cols-[5rem_minmax(2rem,1fr)_5rem_5.5rem] text-sm text-muted">
            <span>Query</span>
            <span />
            <span className="pl-2">Key</span>
            <span>Softmax</span>
          </div>
          <div className="grid grid-cols-[5rem_minmax(2rem,1fr)_5rem_5.5rem]" onPointerLeave={() => setHovered(undefined)}>
            <div role="group" aria-label="Chọn token đang hỏi">
              {tokens.map(({ text }, index) => (
                <button
                  key={index}
                  type="button"
                  aria-pressed={index === selected}
                  className={`block w-full rounded border-2 px-2 text-left text-[0.9375rem] whitespace-nowrap ${index === row ? 'border-accent bg-raised font-medium' : 'border-transparent hover:bg-raised'}`}
                  style={{ height: ROW }}
                  onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(index)}
                  onClick={() => {
                    setSelected(index)
                    setHovered(undefined)
                  }}
                >
                  {text}
                </button>
              ))}
            </div>
            <div ref={links}>
              <svg width={width} height={height} aria-hidden className="block">
                {active.map((weight, index) => (
                  <path
                    key={index}
                    d={`M0 ${middle(row)}C${width / 2} ${middle(row)} ${width / 2} ${middle(index)} ${width} ${middle(index)}`}
                    fill="none"
                    stroke="var(--s1)"
                    strokeLinecap="butt"
                    strokeWidth={weight === 0 ? 0 : 1 + 13 * weight}
                    opacity={0.25 + 0.75 * weight}
                  />
                ))}
              </svg>
            </div>
            <div className="pl-2">
              {tokens.map(({ text }, index) => (
                <p key={index} className={`flex items-center text-[0.9375rem] whitespace-nowrap ${active[index] === 0 ? 'text-muted line-through' : ''}`} style={{ height: ROW }}>
                  {text}
                </p>
              ))}
            </div>
            <div>
              {active.map((weight, index) => (
                <p key={index} className="flex items-center gap-1.5 text-sm tabular-nums" style={{ height: ROW }}>
                  <span className="h-3.5 w-11 shrink-0">
                    <span className="block h-full origin-left rounded-r bg-s1 transition-transform duration-200 ease-out" style={{ transform: `scaleX(${weight})` }} />
                  </span>
                  {scores[row]![index] === -Infinity ? 'che' : percent(weight)}
                </p>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <Slider label="Temperature τ" value={temperature} min={0.1} max={5} step={0.1} display={fixed(temperature, 1)} onChange={setTemperature} />
          <p className="text-sm text-muted">
            {temperature < 0.5
              ? 'τ nhỏ: softmax gần như chỉ chọn một token.'
              : temperature > 2
                ? 'τ lớn: các trọng số tiến về mức chia đều.'
                : 'τ = 1 là công thức attention chuẩn.'}
          </p>
          <Toggle label="Causal mask của decoder" checked={causal} onChange={setCausal} />
          {causal && (
            <p className="text-sm text-muted">
              Mask che mọi key đứng sau query. {swapped && `Query của “${tokens[row]!.text}” cũng đổi sang bản chưa đọc phần sau của câu, vì trong decoder các lớp phía dưới cũng bị che như vậy.`}
            </p>
          )}
          <Stats
            items={[
              { label: 'Chú ý nhiều nhất tới', value: `${leaders.join(' và ')} (${percent(active[top]!)})` },
              { label: 'Entropy', value: `${fixed(entropy(active))} / ${fixed(Math.log2(causal ? row + 1 : tokens.length))} bit` },
            ]}
          />
        </div>
      </div>

      <Insight>
        {sentence.about.includes(row) ? (
          <>
            <span className="font-medium">{sentence.question}</span> {causal ? sentence.causalExplanation : sentence.explanation}
          </>
        ) : (
          <>
            <span className="font-medium">“{tokens[row]!.text}” đang nhìn đâu?</span>{' '}
            {causal && row === 0
              ? 'Đây là token đầu tiên. Với causal mask nó chỉ nhìn được chính nó, nên dồn 100% vào đó.'
              : `Nhiều nhất là ${leaders.map((text) => `“${text}”`).join(' và ')}, ${percent(active[top]!)}${leaders.length > 1 ? ' mỗi token' : ''}${causal ? `, trong ${row + 1} token đầu câu mà nó được phép thấy` : ''}. Chọn “${tokens[sentence.focus]!.text}” để quay lại từ mơ hồ của câu.`}
          </>
        )}
      </Insight>

      <div>
        <div className="mb-3">
          <Choices
            label="Ma trận n × n, mỗi hàng là một query"
            options={[
              { id: 'scores', label: 'Điểm QKᵀ/√dₖ' },
              { id: 'weights', label: 'Sau softmax' },
            ]}
            value={view}
            onChange={setView}
          />
        </div>
        <Heatmap
          labels={tokens.map(({ text }) => text)}
          values={view === 'scores' ? scores : weights}
          range={view === 'scores' ? [0, Math.max(...scores.flat())] : [0, 1]}
          format={(value) => (view === 'scores' ? fixed(value, 1) : percent(value))}
          row={row}
          onSelect={setSelected}
        />
      </div>

      <div>
        <p className="mb-2 text-sm">
          Phép tính cho query “{tokens[row]!.text}” và key có điểm cao nhất, “{tokens[top]!.text}”
        </p>
        <ScrollArea label="Bảng" className="overflow-x-auto">
          <table className="w-full text-sm tabular-nums">
            <thead>
              <tr className="text-left text-muted">
                <th className="py-1 pr-3 font-normal">Vector</th>
                {DIMENSIONS.map((name) => (
                  <th key={name} className="px-1.5 py-1 text-right font-normal">
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <VectorRow name={`q của “${tokens[row]!.text}”${swapped ? ' (chưa đọc phần sau)' : ''}`} values={query} />
              <VectorRow name={`k của “${tokens[top]!.text}”`} values={tokens[top]!.k} />
              <VectorRow name={`v của “${tokens[top]!.text}”`} values={tokens[top]!.v} />
              <VectorRow name="Đầu ra Σ αⱼvⱼ" values={attend(active, tokens)} strong />
            </tbody>
          </table>
        </ScrollArea>
        <p className="mt-2 text-sm">
          q · k / √{D_K} = {fixed(scores[row]![top]! * Math.sqrt(D_K))} / {Math.sqrt(D_K)} = {fixed(scores[row]![top]!)}
        </p>
      </div>
      <p className="text-sm text-muted">
        Vector q, k, v ở đây được thiết kế tay với {D_K} chiều có tên để dễ đọc, không lấy từ model đã huấn luyện. Trong model thật, chúng được học và từng
        chiều hiếm khi mang nghĩa rõ ràng như vậy.
      </p>
    </div>
  )
}

function VectorRow({ name, values, strong = false }: { name: string; values: readonly number[]; strong?: boolean }) {
  return (
    <tr className={`border-t border-line ${strong ? 'font-medium' : ''}`}>
      <th scope="row" className="py-1.5 pr-3 text-left font-[inherit]">
        {name}
      </th>
      {values.map((value, index) => (
        <td key={index} className="px-1.5 text-right">
          {fixed(value)}
        </td>
      ))}
    </tr>
  )
}

interface HeatmapProps {
  labels: string[]
  values: number[][]
  range: readonly [number, number]
  format: (value: number) => string
  row: number
  onSelect: (row: number) => void
}

function Heatmap({ labels, values, range: [low, high], format, row, onSelect }: HeatmapProps) {
  return (
    <table className="w-full table-fixed border-separate border-spacing-0.5 text-center text-xs tabular-nums @xl:text-sm">
      <thead>
        <tr>
          <td className="w-16 @xl:w-20" />
          {labels.map((label, index) => (
            <th key={index} scope="col" className="align-bottom font-normal @max-xl:h-16">
              <span className="inline-block whitespace-nowrap @max-xl:rotate-180 @max-xl:[writing-mode:vertical-rl]">{label}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {values.map((line, r) => (
          <tr key={r} className="cursor-pointer" onClick={() => onSelect(r)}>
            <th scope="row" className={`truncate pr-1.5 text-right ${r === row ? 'font-semibold text-accent' : 'font-normal'}`}>
              {labels[r]}
            </th>
            {line.map((value, c) => {
              const hidden = value === -Infinity
              const strength = hidden ? 0 : 65 * Math.max(0, (value - low) / (high - low))
              return (
                <td
                  key={c}
                  title={`${labels[r]} nhìn ${labels[c]}: ${hidden ? 'bị che' : format(value)}`}
                  className={`h-8 rounded-xs ${r === row ? 'outline-2 -outline-offset-1 outline-accent' : ''}`}
                  style={{ background: `color-mix(in oklab, var(--s1) ${strength.toFixed(1)}%, var(--bg))` }}
                >
                  {hidden ? <span className="text-muted">−∞</span> : <span className="@max-xl:text-[0.625rem]">{format(value)}</span>}
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
