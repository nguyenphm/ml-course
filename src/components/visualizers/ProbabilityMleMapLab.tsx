import { Plus, RotateCcw } from 'lucide-react'
import { useMemo, useState } from 'react'
import { exact, fixed } from '../../lib/number'
import { density, map, mle, relativeLogLikelihood, type Data, type Family } from '../../lib/viz/bayes'
import { createRandom, normal } from '../../lib/viz/random'
import { Choices, Insight, LegendItem, Slider, Stats } from './kit/controls'
import { useTween } from './kit/hooks'
import { LineChart, type Series } from './kit/LineChart'

const MAX_SAMPLES = 1000
const CURVE_POINTS = 240
/** Chỉ vẽ phần log-likelihood không thấp hơn đỉnh quá mức này; dưới đó tham số gần như bị loại. */
const FLOOR = -10

const families = {
  bernoulli: { symbol: 'θ', name: 'xác suất ra mặt ngửa', low: 0, high: 1, step: 0.05, truth: 0.7, wrong: 0.2 },
  gaussian: { symbol: 'μ', name: 'trung bình', low: -4, high: 4, step: 0.1, truth: 1.5, wrong: -2 },
} as const

interface Setup {
  family: Family
  truth: number
  priorMean: number
  strength: number
}

const drawSamples = ({ family, truth }: Setup, count: number, seed: number): number[] => {
  const random = createRandom(seed)
  return Array.from({ length: count }, () => (family === 'bernoulli' ? (random() < truth ? 1 : 0) : truth + normal(random)))
}

export default function ProbabilityMleMapLab() {
  const [setup, setSetup] = useState<Setup>({ family: 'bernoulli', truth: 0.7, priorMean: 0.5, strength: 10 })
  const [seed, setSeed] = useState(4)
  const [samples, setSamples] = useState<number[]>(() => drawSamples(setup, 5, 4))
  const { family, truth, priorMean, strength } = setup
  const { symbol, name, low, high, step } = families[family]
  // Với ít mẫu, trung bình có thể văng ra ngoài khung của thanh trượt; nới trục để không mất vạch MLE và MAP.
  const [axisLow, axisHigh] = useMemo(() => axis(family, samples), [family, samples])

  const restart = (next: Partial<Setup>, count = 0) => {
    const merged = { ...setup, ...next }
    setSetup(merged)
    setSeed(seed + 1)
    setSamples(drawSamples(merged, count, seed + 1))
  }
  const add = (count: number) => {
    // Sinh lại cả dãy từ seed: phần đầu giữ nguyên, chỉ thêm mẫu mới ở cuối.
    const total = Math.min(MAX_SAMPLES, samples.length + count)
    setSamples([...samples, ...drawSamples(setup, total, seed).slice(samples.length)])
  }

  const data = useMemo<Data>(() => ({ n: samples.length, sum: samples.reduce((sum, x) => sum + x, 0) }), [samples])
  const prior = { mean: priorMean, strength }
  const bestMle = mle(data)
  const bestMap = map(data, prior)

  const n = useTween(data.n)
  const sum = useTween(data.sum)
  const mean = useTween(priorMean)
  const weight = useTween(strength)
  const curves = useMemo(() => {
    const at = { n, sum }
    const shownPrior = { mean, strength: weight }
    const xs = Array.from({ length: CURVE_POINTS + 1 }, (_, i) => axisLow + ((axisHigh - axisLow) * i) / CURVE_POINTS)
    const sample = (f: (x: number) => number | null) =>
      xs.flatMap((x) => {
        const y = f(x)
        return y !== null && Number.isFinite(y) ? [[x, y] as const] : []
      })
    return {
      likelihood: sample((x) => relativeLogLikelihood(family, x, at)).filter(([, y]) => y >= FLOOR),
      prior: sample((x) => density(family, x, { n: 0, sum: 0 }, shownPrior)),
      posterior: sample((x) => density(family, x, at, shownPrior)),
    }
  }, [family, axisLow, axisHigh, n, sum, mean, weight])

  const history = useMemo(() => {
    let total = 0
    const points = samples.map((x, i) => {
      total += x
      const upTo = { n: i + 1, sum: total }
      return { n: i + 1, mle: mle(upTo)!, map: map(upTo, { mean: priorMean, strength })! }
    })
    const stride = Math.ceil(points.length / 250)
    return points.filter((_, i) => i % stride === 0 || i === points.length - 1)
  }, [samples, priorMean, strength])

  const markers = [
    { x: truth },
    ...(bestMle === null ? [] : [{ x: sum / Math.max(n, 1e-6), color: 'var(--s1)', dashed: false }]),
    ...(bestMap === null ? [] : [{ x: (weight * mean + sum) / Math.max(weight + n, 1e-6), color: 'var(--s2)', dashed: false }]),
  ].filter(({ x }) => x >= axisLow && x <= axisHigh)

  const densitySeries: Series[] = [
    { id: 'prior', label: 'Prior', color: 'var(--muted)', dashed: true, points: curves.prior },
    { id: 'posterior', label: 'Posterior', color: 'var(--s2)', points: curves.posterior },
  ]

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-x-8 gap-y-4">
        <Choices
          label="Phân phối của dữ liệu"
          options={[
            { id: 'bernoulli', label: 'Tung đồng xu (Bernoulli, prior Beta)' },
            { id: 'gaussian', label: 'Đo một đại lượng (Gaussian)' },
          ]}
          value={family}
          onChange={(id: Family) => restart({ family: id, truth: families[id].truth, priorMean: id === 'bernoulli' ? 0.5 : 0 }, 5)}
        />
        <Choices
          label="Thử nhanh một tình huống"
          options={[
            { id: 'flat', label: 'Không có prior' },
            { id: 'wrong', label: 'Prior mạnh nhưng sai' },
            { id: 'lucky', label: '3 lần tung đều ngửa' },
          ]}
          value={undefined}
          onChange={(id) => {
            if (id === 'flat') restart({ strength: 0 }, 5)
            else if (id === 'wrong') restart({ truth: families[family].truth, priorMean: families[family].wrong, strength: 40 }, 10)
            else {
              setSetup({ family: 'bernoulli', truth: 0.5, priorMean: 0.5, strength: 6 })
              setSeed(seed + 1)
              setSamples([1, 1, 1])
            }
          }}
        />
      </div>

      <div className="grid gap-5 @xl:grid-cols-[minmax(0,1fr)_14rem]">
        <div className="min-w-0 space-y-4">
          <LineChart
            title="Log-likelihood của dữ liệu, so với đỉnh"
            xLabel={symbol}
            xDomain={[axisLow, axisHigh]}
            yDomain={[FLOOR, 0]}
            height={150}
            markers={markers}
            series={[{ id: 'likelihood', label: 'ℓ − ℓ(MLE)', color: 'var(--s1)', points: data.n === 0 ? [] : curves.likelihood }]}
          />
          <LineChart title="Prior và posterior (mật độ)" xLabel={symbol} xDomain={[axisLow, axisHigh]} height={190} markers={markers} series={densitySeries} />
          <p className="flex flex-wrap gap-x-5 gap-y-1">
            <LegendItem color="var(--s1)">Log-likelihood và MLE</LegendItem>
            <LegendItem color="var(--s2)">Posterior và MAP</LegendItem>
            <LegendItem color="var(--muted)" dashed>
              Prior
            </LegendItem>
            <LegendItem color="var(--text)" dashed>
              Giá trị thật
            </LegendItem>
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <p className="mb-1.5 text-sm">Lấy thêm dữ liệu</p>
            <div className="flex flex-wrap gap-1.5">
              {[1, 10, 100].map((count) => (
                <button key={count} type="button" className="btn px-3" disabled={samples.length >= MAX_SAMPLES} onClick={() => add(count)}>
                  <Plus size={14} aria-hidden />
                  {count}
                  <span className="sr-only"> điểm dữ liệu</span>
                </button>
              ))}
              <button type="button" className="btn px-3" onClick={() => restart({})}>
                <RotateCcw size={15} aria-hidden /> Reset
              </button>
            </div>
          </div>
          <Slider
            label={`Độ mạnh của prior`}
            value={strength}
            min={0}
            max={60}
            display={strength === 0 ? 'phẳng' : `${strength} mẫu ảo`}
            onChange={(value) => setSetup({ ...setup, strength: value })}
          />
          <Slider
            label={`Prior tin ${symbol} quanh`}
            value={priorMean}
            min={low}
            max={high}
            step={step}
            display={fixed(priorMean)}
            onChange={(value) => setSetup({ ...setup, priorMean: value })}
          />
          <Slider
            label={`Giá trị thật của ${symbol}`}
            value={truth}
            min={low}
            max={high}
            step={step}
            display={fixed(truth)}
            onChange={(value) => restart({ truth: value })}
          />
          <p className="text-sm text-muted">
            {symbol} là {name}. Đổi giá trị thật sẽ xóa dữ liệu đã lấy.
          </p>
        </div>
      </div>

      <Stats
        items={[
          { label: 'Số mẫu N', value: exact(data.n) },
          ...(family === 'bernoulli' ? [{ label: 'Số lần ngửa', value: data.sum }] : []),
          { label: 'MLE', value: bestMle === null ? 'chưa có' : fixed(bestMle, 3) },
          { label: 'MAP', value: bestMap === null ? 'chưa có' : fixed(bestMap, 3) },
          { label: 'Khoảng cách MAP và MLE', value: bestMap === null || bestMle === null ? 'chưa có' : fixed(Math.abs(bestMap - bestMle), 3) },
        ]}
      />
      <Insight>{describe(setup, data, bestMle, bestMap)}</Insight>
      <LineChart
        title="MLE và MAP khi N tăng dần"
        xLabel="N"
        xDomain={[0, Math.max(10, data.n)]}
        yDomain={[axisLow, axisHigh]}
        height={160}
        series={[
          { id: 'truth', label: 'Giá trị thật', color: 'var(--text)', dashed: true, points: [[0, truth], [Math.max(10, data.n), truth]] },
          { id: 'mle', label: 'MLE', color: 'var(--s1)', points: history.map((point) => [point.n, point.mle]) },
          { id: 'map', label: 'MAP', color: 'var(--s2)', points: history.map((point) => [point.n, point.map]) },
        ]}
      />
    </div>
  )
}

/** Khung của trục tham số: khung mặc định, nới thêm khi trung bình của n mẫu đầu tiên nằm ngoài. */
function axis(family: Family, samples: readonly number[]): readonly [low: number, high: number] {
  const { low, high } = families[family]
  if (family === 'bernoulli') return [low, high]
  let total = 0
  let lowest = low as number
  let highest = high as number
  samples.forEach((x, i) => {
    total += x
    lowest = Math.min(lowest, Math.floor(total / (i + 1) - 0.5))
    highest = Math.max(highest, Math.ceil(total / (i + 1) + 0.5))
  })
  return [lowest, highest]
}

function describe({ family, strength }: Setup, { n, sum }: Data, best: number | null, posterior: number | null): string {
  if (n === 0) {
    return strength === 0
      ? 'Chưa có dữ liệu và prior phẳng, nên chưa có gì để ước lượng. Bấm +1 để lấy mẫu đầu tiên.'
      : 'Chưa có dữ liệu nên posterior trùng với prior, và MAP nằm ngay đỉnh của prior. Bấm +1 để lấy mẫu đầu tiên.'
  }
  if (strength === 0) return `Prior phẳng không ưu tiên giá trị nào, nên MAP trùng khít với MLE dù N là ${exact(n)} hay lớn hơn.`
  if (family === 'bernoulli' && (sum === 0 || sum === n)) {
    const claim = `Cả ${exact(n)} lần đều ra ${sum === n ? 'ngửa' : 'sấp'}, nên MLE kết luận mặt còn lại không bao giờ xuất hiện.`
    if (Math.abs(posterior! - best!) < 5e-4) return `${claim} Prior bạn chọn cũng tin đúng như vậy, nên MAP trùng với MLE và không có gì kéo nó lại.`
    return `${claim} Prior kéo MAP về ${fixed(posterior!)}, một kết luận dè dặt hơn khi dữ liệu còn ít.`
  }
  const share = Math.round((100 * strength) / (strength + n))
  if (strength > n) {
    return `Prior nặng bằng ${strength} mẫu trong khi mới có ${n} mẫu thật, nên prior chiếm ${share}% tiếng nói và giữ MAP ở gần nó.`
  }
  if (share > 10) return `Dữ liệu đã nặng hơn prior: prior còn ${share}% tiếng nói. Lấy thêm mẫu và xem MAP tiến về phía MLE.`
  return `Với N = ${exact(n)}, prior chỉ còn ${share}% tiếng nói. MAP gần trùng MLE (${fixed(best!)}), và cả hai đường cong đều hẹp lại quanh giá trị thật.`
}
