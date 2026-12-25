import { Check, ChevronRight, TriangleAlert, X } from 'lucide-react'
import { useState } from 'react'
import {
  BYTES_PER_WEIGHT,
  computeBytes,
  decodeCeiling,
  GIB,
  gpus,
  HEAD_DIM,
  kvBytesPerToken,
  largestBatch,
  memory,
  PREFILL_CHUNK,
  type MemoryBreakdown,
  type Precision,
  type ServingConfig,
} from '../../lib/viz/serving'
import { ScrollArea } from '../ScrollArea'
import { Choices, Insight, Slider, Stats } from './kit/controls'
import { useWidth } from './kit/hooks'

type Model = Pick<ServingConfig, 'billions' | 'layers' | 'heads' | 'kvHeads'>
const models: { id: string; label: string; model: Model }[] = [
  { id: 'llama-8b', label: 'Llama 3 8B', model: { billions: 8, layers: 32, heads: 32, kvHeads: 8 } },
  { id: 'qwen-14b', label: 'Qwen2.5 14B', model: { billions: 14.7, layers: 48, heads: 40, kvHeads: 8 } },
  { id: 'llama-70b', label: 'Llama 3 70B', model: { billions: 70.6, layers: 80, heads: 64, kvHeads: 8 } },
]

const precisions: { id: Precision; label: string }[] = [
  { id: 'fp32', label: 'FP32' },
  { id: 'fp16', label: 'FP16' },
  { id: 'int8', label: 'INT8' },
  { id: 'int4', label: 'INT4' },
]

const parts = [
  { id: 'weights', label: 'Trọng số', color: 'var(--s1)' },
  { id: 'kvCache', label: 'KV-cache', color: 'var(--s2)' },
  { id: 'activations', label: 'Activation và runtime', color: 'var(--s3)' },
] as const satisfies readonly { id: keyof MemoryBreakdown; label: string; color: string }[]

/** Trên mức này thì còn chạy được nhưng dễ OOM khi bộ nhớ bị phân mảnh. */
const TIGHT = 0.9

const gib = (bytes: number) => {
  const value = bytes / GIB
  // Dưới 0.1 GiB mà làm tròn một chữ số thì thành "0.0 GiB", đọc như không tốn gì.
  if (value > 0 && value < 0.1) return `${(value * 1024).toPrecision(2)} MiB`
  return `${value >= 100 ? Math.round(value).toLocaleString('en-US') : value.toFixed(1)} GiB`
}

/** Tỉ lệ phần trăm, không để một phần có thật hiện thành 0%. */
const share = (part: number, whole: number) => {
  const value = (100 * part) / whole
  return value > 0 && value < 1 ? 'dưới 1%' : `${Math.round(value)}%`
}

/** Hai nhãn mốc GPU cần cách nhau ít nhất chừng này pixel để không đè lên nhau. */
const LABEL_GAP = 56

export default function ServingMemoryCalc() {
  const [bar, barWidth] = useWidth<HTMLDivElement>()
  const [config, setConfig] = useState<ServingConfig>({ ...models[0]!.model, precision: 'fp16', contextLength: 8192, batchSize: 4 })
  const update = (next: Partial<ServingConfig>) => setConfig({ ...config, ...next })
  const usage = memory(config)
  const total = usage.total / GIB
  // Thang tối thiểu chứa được mốc 80 GiB, để thanh không đổi tỉ lệ khi mô hình nhỏ.
  const scale = Math.max(92, total * 1.08)
  const thresholds = [...new Set(gpus.map((gpu) => gpu.gib))]
  // GQA cần số KV head là ước của số head.
  const kvOptions = Array.from({ length: config.heads }, (_, i) => i + 1).filter((kv) => config.heads % kv === 0)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-x-8 gap-y-4">
        <Choices
          label="Mô hình có sẵn"
          options={models}
          value={models.find(({ model }) => (Object.keys(model) as (keyof Model)[]).every((key) => model[key] === config[key]))?.id}
          onChange={(id) => update(models.find((item) => item.id === id)!.model)}
        />
        <Choices label="Precision của trọng số" options={precisions} value={config.precision} onChange={(precision) => update({ precision })} />
      </div>

      <div>
        <p className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4">
          <span className="font-medium">VRAM cần dùng: {gib(usage.total)}</span>
          <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {parts.map(({ id, label, color }) => (
              <span key={id} className="inline-flex items-center gap-1.5">
                <span aria-hidden className="size-3 rounded-xs" style={{ background: color }} />
                {label} <span className="font-medium tabular-nums">{gib(usage[id])}</span>
              </span>
            ))}
          </span>
        </p>
        <div ref={bar} className="relative rounded bg-bg px-0 pt-9 pb-3">
          <div className="flex h-14 gap-0.5">
            {parts.map(({ id, label, color }) => (
              <div
                key={id}
                title={`${label}: ${gib(usage[id])} (${share(usage[id], usage.total)})`}
                className="transition-[width] duration-200 ease-out last:rounded-r"
                style={{ width: `${(100 * usage[id]) / GIB / scale}%`, background: color }}
              />
            ))}
          </div>
          {thresholds.map((threshold, index) => (
            <div key={threshold} className="absolute inset-y-0 border-l-2 border-dashed border-text transition-[left] duration-200 ease-out" style={{ left: `${(100 * threshold) / scale}%` }}>
              {/* Khi mô hình rất lớn, thang bị kéo dài và hai mốc dồn sát nhau: hạ nhãn sau xuống dòng dưới. */}
              <span
                className={`absolute text-xs whitespace-nowrap ${threshold / scale > 0.5 ? 'right-1.5' : 'left-1.5'} ${
                  index > 0 && ((threshold - thresholds[index - 1]!) / scale) * barWidth < LABEL_GAP ? 'top-4.5' : 'top-0.5'
                }`}
              >
                {threshold} GiB
              </span>
            </div>
          ))}
        </div>
      </div>

      <ScrollArea label="Bảng" className="overflow-x-auto">
        <table className="w-full text-sm tabular-nums">
          <thead>
            <tr className="border-b border-line text-left text-muted">
              <th className="py-1.5 pr-3 font-normal">GPU</th>
              <th className="py-1.5 pr-3 font-normal">Kết quả</th>
              <th className="py-1.5 pr-3 text-right font-normal">Batch tối đa</th>
              <th className="py-1.5 text-right font-normal">Trần decode</th>
            </tr>
          </thead>
          <tbody>
            {gpus.map((gpu) => {
              const ratio = total / gpu.gib
              const ceiling = decodeCeiling(config, gpu)
              return (
                <tr key={gpu.name} className="border-b border-line">
                  <th scope="row" className="py-2 pr-3 text-left font-medium">
                    <span className="whitespace-nowrap">{gpu.name}</span>{' '}
                    <span className="font-normal whitespace-nowrap text-muted @max-xl:block">{gpu.gib} GiB</span>
                  </th>
                  <td className="py-2 pr-3">
                    <span className="inline-flex items-center gap-1.5">
                      {ratio > 1 ? (
                        <>
                          <X size={16} className="shrink-0 text-bad" aria-hidden /> OOM, thiếu {gib(usage.total - gpu.gib * GIB)}
                        </>
                      ) : ratio > TIGHT ? (
                        <>
                          <TriangleAlert size={16} className="shrink-0" aria-hidden /> Sát ngưỡng, {Math.round(100 * ratio)}%
                        </>
                      ) : (
                        <>
                          <Check size={16} className="shrink-0 text-good" aria-hidden /> <span className="whitespace-nowrap">Vừa, {Math.round(100 * ratio)}%</span>
                        </>
                      )}
                    </span>
                  </td>
                  <td className="py-2 pr-3 text-right">{largestBatch(config, gpu.gib * GIB)}</td>
                  <td className="py-2 text-right whitespace-nowrap">
                    {ratio > 1 ? <span className="text-muted">không có</span> : `${Math.round(ceiling.tokensPerSecond).toLocaleString('en-US')} token/s`}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </ScrollArea>
      <Insight tone={total > Math.max(...thresholds) ? 'bad' : undefined}>{describe(config, usage)}</Insight>

      <div className="grid gap-x-8 gap-y-3 @xl:grid-cols-2">
        <Slider label="Số tham số" value={config.billions} min={1} max={71} step={0.1} display={`${config.billions}B`} onChange={(billions) => update({ billions })} />
        <Slider
          label="Context length (token)"
          value={Math.log2(config.contextLength)}
          min={9}
          max={17}
          display={config.contextLength.toLocaleString('en-US')}
          onChange={(value) => update({ contextLength: 2 ** value })}
        />
        <Slider label="Batch size (request cùng lúc)" value={config.batchSize} min={1} max={64} onChange={(batchSize) => update({ batchSize })} />
        <Slider label="Số layer" value={config.layers} min={8} max={96} onChange={(layers) => update({ layers })} />
        <Slider
          label="Số head của query"
          value={config.heads}
          min={8}
          max={96}
          step={8}
          onChange={(heads) => update({ heads, kvHeads: heads % config.kvHeads === 0 ? config.kvHeads : 8 })}
        />
        <Slider
          label="Số head của key và value (GQA)"
          value={kvOptions.indexOf(config.kvHeads)}
          min={0}
          max={kvOptions.length - 1}
          display={String(config.kvHeads)}
          onChange={(index) => update({ kvHeads: kvOptions[index]! })}
        />
      </div>

      <Stats
        items={[
          { label: 'KV-cache cho 1 token', value: `${(kvBytesPerToken(config) / 1024).toLocaleString('en-US')} KiB` },
          { label: 'KV-cache cho 1 request', value: gib(kvBytesPerToken(config) * config.contextLength) },
          { label: 'Hidden size', value: (config.heads * HEAD_DIM).toLocaleString('en-US') },
        ]}
      />
      <details className="rounded-md border border-line">
        <summary className="flex min-h-11 items-center gap-2 px-4 text-sm font-medium">
          <ChevronRight size={16} className="chevron text-muted" aria-hidden /> Cách tính và giả định</summary>
        <ul className="list-disc space-y-1.5 pr-4 pb-4 pl-9 text-sm">
          <li>
            Trọng số = số tham số × {BYTES_PER_WEIGHT[config.precision]} byte. 1 GiB = 2³⁰ byte.
          </li>
          <li>
            KV-cache = 2 × layer × KV head × {HEAD_DIM} × context × batch × {computeBytes(config.precision)} byte. INT8 và INT4 chỉ nén trọng số, KV-cache
            vẫn ở FP16.
          </li>
          <li>
            Activation = 8 tensor cỡ hidden size cho mỗi token đang prefill, tối đa {PREFILL_CHUNK.toLocaleString('en-US')} token một khối, cộng 1 GiB cho CUDA và
            framework. Đây là ước lượng thô, con số thật tùy serving engine.
          </li>
          <li>
            Trần decode giả định mỗi bước đọc hết trọng số và KV-cache một lần, giới hạn bởi băng thông bộ nhớ hoặc tốc độ FP16 của GPU. Đo thực tế
            luôn thấp hơn.
          </li>
          <li>GPU 24 GiB và 80 GiB được tính trọn dung lượng, trên một GPU duy nhất.</li>
        </ul>
      </details>
    </div>
  )
}

function describe(config: ServingConfig, usage: MemoryBreakdown): string {
  const largest = Math.max(...gpus.map((gpu) => gpu.gib))
  const cacheShare = share(usage.kvCache, usage.total)
  if (usage.total > largest * GIB) {
    const count = Math.ceil(usage.total / (largest * GIB * TIGHT))
    const remedy =
      usage.weights > largest * GIB * TIGHT
        ? 'Riêng trọng số đã gần hết hoặc quá một GPU, nên cần precision thấp hơn'
        : `Trọng số vẫn vừa, KV-cache mới là phần gây OOM (${cacheShare}), nên giảm batch hoặc context trước`
    return `Không GPU nào trong bảng chứa nổi ${gib(usage.total)}. ${remedy}, hoặc chia mô hình ra ít nhất ${count} GPU 80 GiB.`
  }
  if (usage.kvCache > usage.weights) {
    return `KV-cache chiếm ${cacheShare} và đã lớn hơn cả trọng số. Quantize trọng số thêm nữa không giúp nhiều; batch và context mới là thứ cần giới hạn.`
  }
  if (config.precision === 'fp32') {
    return 'FP32 tốn gấp đôi FP16 mà chất lượng khi inference gần như không khác. Thử chuyển sang FP16 trước khi thuê GPU lớn hơn.'
  }
  return `Trọng số là phần cố định ${gib(usage.weights)}. KV-cache (${cacheShare}) tăng tuyến tính theo batch × context, nên kéo hai thanh đó để tìm lúc nó vượt trọng số.`
}
