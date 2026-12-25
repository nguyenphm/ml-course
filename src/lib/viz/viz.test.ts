import assert from 'node:assert/strict'
import { test } from 'node:test'
import { compact, exact, fine, fixed } from '../number.ts'
import { attentionScores, softmax } from './attention.ts'
import { backward, descend, forward, PARAM_IDS, type NetworkConfig } from './backprop.ts'
import { density, map, mle, relativeLogLikelihood, type Family } from './bayes.ts'
import { nearestIndex, neighbour, snap, valueAt, type ChartPoints } from './chart.ts'
import { contourSegments } from './contour.ts'
import { apply, determinant, eigen, interpolate, rank } from './linear.ts'
import { advance, LAST_NOTCH, notchOf, rateAt, saddleState, startRunner, surfaces, type OptimizerId, type Point } from './optimizers.ts'
import { conflicting, featureCount, fit, makeDataset, meanLoss, polynomialFeatures, sigmoid, logit } from './polyLogistic.ts'
import { sentences } from './sentences.ts'
import { GIB, decodeCeiling, gpus, kvBytesPerToken, largestBatch, memory, type ServingConfig } from './serving.ts'

const close = (actual: number, expected: number, tolerance = 1e-9) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} khác ${expected}`)

test('eigenvector thỏa Av = λv và giữ phương khi nội suy', () => {
  for (const m of [
    { a: 2, b: 1, c: 1, d: 2 },
    { a: 1, b: 2, c: 0.5, d: 1 },
    { a: 0, b: 1, c: 1, d: 0 },
    { a: 2, b: 0, c: 0, d: 0.5 },
    { a: -1.3, b: 0.4, c: 2.2, d: 0.7 },
  ]) {
    const result = eigen(m)
    assert.equal(result.kind, 'real')
    if (result.kind !== 'real') return
    close(result.pairs[0].value * result.pairs[1].value, determinant(m))
    for (const { value, vector } of result.pairs) {
      const image = apply(m, vector)
      close(image.x, value * vector.x)
      close(image.y, value * vector.y)
      const halfway = apply(interpolate(m, 0.4), vector)
      close(halfway.x * vector.y - halfway.y * vector.x, 0)
    }
  }
  assert.deepEqual(eigen({ a: 0, b: -1, c: 1, d: 0 }), { kind: 'complex', re: 0, im: 1 })
  assert.equal(eigen({ a: 1, b: 1, c: 0, d: 1 }).kind, 'defective')
  assert.equal(eigen({ a: 3, b: 0, c: 0, d: 3 }).kind, 'scalar')
})

test('rank không phụ thuộc cỡ của ma trận', () => {
  assert.equal(rank({ a: 0.05, b: 0, c: 0, d: 0.05 }), 2) // det = 0.0025 nhưng vẫn nghịch đảo được
  assert.equal(rank({ a: 1e-4, b: 0, c: 0, d: 1e-4 }), 2)
  assert.equal(rank({ a: 1, b: 2, c: 0.5, d: 1 }), 1)
  assert.equal(rank({ a: 0.1, b: 0.2, c: 0.3, d: 0.6 }), 1) // det tính ra khác 0 một chút do sai số làm tròn
  assert.equal(rank({ a: 0, b: 0, c: 0, d: 0 }), 0)
  assert.equal(eigen({ a: 0, b: 0, c: 0, d: 0 }).kind, 'scalar')
  // Nhỏ đi một triệu lần thì phép trượt vẫn là phép trượt.
  assert.equal(eigen({ a: 1e-6, b: 1e-6, c: 0, d: 1e-6 }).kind, 'defective')
})

test('tooltip của đồ thị bám vào điểm có dữ liệu, không bám vào hai đầu của đường mốc', () => {
  const truth: ChartPoints = [[0, 0.7], [100, 0.7]]
  const history: ChartPoints = [[1, 1], [2, 0.5], [40, 0.6], [100, 0.71]]
  assert.equal(snap([truth, history], 37), 40)
  close(valueAt(truth, 40)!, 0.7)
  assert.equal(valueAt(history, 40), 0.6)
  close(valueAt(history, 21)!, 0.55)
  assert.equal(valueAt(history, 0), undefined)
  assert.equal(nearestIndex([], 3), -1)
  assert.equal(snap([[]], 3), undefined)
  assert.equal(neighbour([truth, history], 2, 1), 40)
  assert.equal(neighbour([truth, history], 2, -1), 1)
  assert.equal(neighbour([truth, history], 100, 1), undefined)
})

test('MLE và MAP là đỉnh của các đường cong đang vẽ, mật độ có tích phân bằng 1', () => {
  const cases: [Family, number, number][] = [
    ['bernoulli', 0, 1],
    ['gaussian', -6, 6],
  ]
  for (const [family, low, high] of cases) {
    const data = { n: 12, sum: 9 }
    const prior = { mean: 0.3, strength: 8 }
    const steps = 24000
    let area = 0
    let mode = [0, -Infinity]
    let peak = [0, -Infinity]
    for (let i = 0; i <= steps; i++) {
      const theta = low + ((high - low) * i) / steps
      const p = density(family, theta, data, prior)!
      const l = relativeLogLikelihood(family, theta, data)
      area += (p * (high - low)) / steps
      if (p > mode[1]!) mode = [theta, p]
      if (l > peak[1]!) peak = [theta, l]
    }
    close(area, 1, 1e-4)
    close(mode[0]!, map(data, prior)!, 1e-3)
    close(peak[0]!, mle(data)!, 1e-3)
  }
})

test('gradient của ba bề mặt khớp sai phân, cực tiểu có loss bằng 0', () => {
  for (const { loss, gradient, minima, saddles } of Object.values(surfaces)) {
    const e = 1e-5
    for (const [x, y] of [[-1.2, 0.7], [0.4, -0.3], [1.9, 1.5]] as Point[]) {
      const [gx, gy] = gradient(x, y)
      close(gx, (loss(x + e, y) - loss(x - e, y)) / (2 * e), 1e-5)
      close(gy, (loss(x, y + e) - loss(x, y - e)) / (2 * e), 1e-5)
    }
    for (const point of minima) close(loss(...point), 0)
    for (const point of saddles) for (const g of gradient(...point)) close(g, 0)
  }
})

test('optimizer: bước đầu đúng công thức, hội tụ và phân kỳ đúng ngưỡng', () => {
  const first = (id: OptimizerId) => advance(id, startRunner([1, 1]), [2, -4], 0.1).position
  close(first('sgd')[0], 0.8)
  close(first('momentum')[1], 1.4)
  // RMSProp: bước đầu là η/√0,1 vì trung bình trượt khởi tạo bằng 0. Adam đã hiệu chỉnh nên đúng bằng η.
  close(first('rmsprop')[0], 1 - 0.1 / Math.sqrt(0.1), 1e-6)
  close(first('adam')[0], 0.9, 1e-6)
  close(first('adam')[1], 1.1, 1e-6)

  const run = (learningRate: number) => {
    let runner = startRunner([-2.5, 1.5])
    for (let i = 0; i < 400 && !runner.diverged; i++) {
      runner = advance('sgd', runner, surfaces.bowl.gradient(...runner.position), learningRate)
    }
    return runner
  }
  // Độ cong lớn nhất là 10 nên SGD ổn định khi η < 2/10.
  assert.ok(Math.hypot(...run(0.19).position) < 1e-3)
  assert.ok(run(0.21).diverged)
})

test('thanh learning rate: nấc nào cũng ra số lớn hơn nấc trước, và từ số tìm lại được nấc', () => {
  let previous = 0
  for (let notch = 0; notch <= LAST_NOTCH; notch++) {
    const rate = rateAt(notch)
    assert.ok(rate > previous, `nấc ${notch}`)
    assert.equal(notchOf(rate), notch)
    previous = rate
  }
  assert.deepEqual([rateAt(0), rateAt(notchOf(0.05)), rateAt(LAST_NOTCH)], [0.001, 0.05, 1])
})

test('số kiểu Việt Nam: dấu phẩy thập phân, dấu chấm hàng nghìn, dấu trừ thật', () => {
  assert.deepEqual([exact(8192), exact(-0.05), exact(1234567.5)], ['8.192', '−0,05', '1.234.567,5'])
  assert.deepEqual([fixed(0.714), fixed(-0.001), fixed(1234.5, 0)], ['0,71', '0,00', '1.235'])
  assert.deepEqual([compact(0), compact(0.0012), compact(0.00001234), compact(12345)], ['0', '0,0012', '1,2e−5', '1,2e4'])
  assert.deepEqual([fine(0.0123), fine(0.5)], ['0,0123', '0,50'])
})

test('chỉ báo kẹt ở saddle khi thật sự đứng quanh đó', () => {
  const walk = (start: Point, learningRate: number, steps: number) => {
    const path: Point[] = [start]
    let runner = startRunner(start)
    for (let i = 0; i < steps; i++) {
      runner = advance('sgd', runner, surfaces.saddle.gradient(...runner.position), learningRate)
      path.push(runner.position)
    }
    return path
  }
  assert.equal(saddleState(surfaces.saddle, walk([0, 0], 0.05, 31)), 'still')
  assert.equal(saddleState(surfaces.saddle, walk([0.05, 0.01], 0.01, 31)), 'slow')
  // Loss tại đây gần bằng loss của saddle, nhưng điểm này nằm cách xa saddle.
  assert.equal(saddleState(surfaces.saddle, walk([0.73, 1], 0.001, 31)), null)
  assert.equal(saddleState(surfaces.bowl, walk([0, 0], 0.05, 31)), null)
})

test('đường đồng mức nằm đúng trên mức cần vẽ', () => {
  const size = 41
  const values = Array.from({ length: size * size }, (_, i) => Math.hypot((i % size) - 20, Math.floor(i / size) - 20))
  const segments = contourSegments(values, size, size, 12.3)
  assert.ok(segments.length > 100 && segments.length % 4 === 0)
  for (let i = 0; i < segments.length; i += 2) close(Math.hypot(segments[i]! - 20, segments[i + 1]! - 20), 12.3, 0.05)
})

test('đặc trưng đa thức đủ mọi đơn thức', () => {
  const features = [...polynomialFeatures(1, 1.5, 3)]
  assert.equal(features.length, featureCount(3))
  assert.deepEqual(features.sort((a, b) => a - b), [1, 2, 3, 4, 6, 8, 9, 12, 18, 27])
})

test('nghiệm logistic là điểm dừng của loss có phạt', () => {
  for (const [degree, lambda] of [[1, 0.1], [3, 0.01], [8, 1e-6]] as const) {
    const samples = makeDataset('moons', 80, 0.15, 3).filter(({ split }) => split === 'train')
    const weights = fit(samples, degree, lambda)
    let largest = 0
    for (let k = 0; k < weights.length; k++) {
      let g = k > 0 ? lambda * weights[k]! : 0
      for (const { x, y, label } of samples) {
        const features = polynomialFeatures(x, y, degree)
        g += ((sigmoid(logit(weights, features)) - label) * features[k]!) / samples.length
      }
      largest = Math.max(largest, Math.abs(g))
    }
    assert.ok(largest < 1e-4, `bậc ${degree}: gradient còn ${largest}`)
  }
})

test('tăng bậc làm train loss giảm; bậc cao ít phạt thì validation loss tăng', () => {
  const samples = makeDataset('circles', 80, 0.15, 5)
  const of = (split: string) => samples.filter((sample) => sample.split === split)
  const losses = [1, 2, 8].map((degree) => {
    const weights = fit(of('train'), degree, 1e-5)
    return { train: meanLoss(weights, degree, of('train'))!, validation: meanLoss(weights, degree, of('validation'))! }
  })
  assert.ok(losses[0]!.train > losses[1]!.train && losses[1]!.train > losses[2]!.train)
  assert.ok(losses[2]!.validation > losses[1]!.validation)
})

test('backward khớp sai phân với mọi tham số, và một bước descent làm loss giảm', () => {
  for (const activation of ['relu', 'tanh'] as const) {
    for (const loss of ['mse', 'bce'] as const) {
      const config: NetworkConfig = {
        inputs: [1, -0.5],
        target: 1,
        activation,
        loss,
        params: { w11: 0.6, w12: -0.4, b1: 0.1, w21: -0.3, w22: 0.8, b2: 0.9, v1: 0.7, v2: -0.5, c: 0.2 },
      }
      const gradients = backward(config, forward(config))
      const e = 1e-6
      for (const id of PARAM_IDS) {
        const at = (delta: number) =>
          forward({ ...config, params: { ...config.params, [id]: config.params[id] + delta } }).loss
        close(gradients[id], (at(e) - at(-e)) / (2 * e), 1e-7)
      }
      const next = { ...config, params: descend(config.params, gradients, 0.05) }
      assert.ok(forward(next).loss < forward(config).loss)
    }
  }
})

test('gradient của BCE vẫn hữu hạn và đúng khi sigmoid bão hòa', () => {
  const params = Object.fromEntries(PARAM_IDS.map((id) => [id, 5])) as NetworkConfig['params']
  for (const target of [0, 1]) {
    const config: NetworkConfig = { inputs: [2, 2], target, activation: 'relu', loss: 'bce', params }
    const values = forward(config)
    assert.equal(values.yHat, 1) // đã làm tròn thành đúng 1
    const gradients = backward(config, values)
    for (const value of Object.values(gradients)) assert.ok(Number.isFinite(value))
    close(gradients.z, 1 - target, 1e-12)
    // Tích hai đạo hàm cục bộ vẫn ra đúng σ(z) − y.
    const local = sigmoid(values.z) * sigmoid(-values.z)
    close(local * gradients.yHat, gradients.z, 1e-12)
  }
})

test('đếm đúng các điểm train chồng nhau nhưng khác nhãn', () => {
  const at = (x: number, label: 0 | 1) => ({ x, y: 0, label, split: 'train' as const })
  assert.equal(conflicting([at(0, 0), at(0.01, 1), at(0.5, 0), at(0.51, 0)]), 2)
})

test('attention: hàng cộng lại bằng 1, mask che token sau, câu mẫu đúng như lời giải thích', () => {
  for (const { tokens } of sentences) {
    for (const causal of [false, true]) {
      attentionScores(tokens, causal).forEach((row, i) => {
        const weights = softmax(row, 1)
        close(weights.reduce((a, b) => a + b), 1)
        if (causal) weights.slice(i + 1).forEach((weight) => assert.equal(weight, 0))
      })
    }
  }
  const weightsOf = (id: string, row: number, causal = false) => {
    const { tokens } = sentences.find((sentence) => sentence.id === id)!
    const weights = softmax(attentionScores(tokens, causal)[row]!, 1)
    return { weights, top: tokens[weights.indexOf(Math.max(...weights))]!.text }
  }
  assert.equal(weightsOf('no', 5).top, 'Con mèo')
  assert.equal(weightsOf('man', 5).top, 'cá')
  assert.equal(weightsOf('duong', 0).top, 'ngọt')
  assert.equal(weightsOf('duong', 4).top, 'kẹt xe')
  const { weights } = weightsOf('no', 5, true)
  close(weights[0]!, weights[3]!, 0.03)
  assert.deepEqual(weights.slice(0, 6), weightsOf('man', 5, true).weights.slice(0, 6))
})

test('serving: số liệu Llama 3 8B và giới hạn batch', () => {
  const llama: ServingConfig = {
    billions: 8, precision: 'fp16', contextLength: 8192, batchSize: 1, layers: 32, heads: 32, kvHeads: 8,
  }
  assert.equal(kvBytesPerToken(llama), 131072) // 128 KiB mỗi token
  assert.equal(memory(llama).kvCache, GIB) // 8192 token đúng 1 GiB
  close(memory(llama).weights / GIB, 14.9, 0.01)
  const batch = largestBatch(llama, 24 * GIB)
  assert.ok(memory({ ...llama, batchSize: batch }).total <= 24 * GIB)
  assert.ok(memory({ ...llama, batchSize: batch + 1 }).total > 24 * GIB)
  assert.equal(largestBatch({ ...llama, billions: 70 }, 24 * GIB), 0)
  // Batch 1 bị chặn bởi băng thông bộ nhớ.
  assert.equal(decodeCeiling(llama, gpus[1]!).bound, 'memory')
})
