import assert from 'node:assert/strict'
import { test } from 'node:test'
import { gradeCells, matches, parseExpression } from './answer.ts'

const value = (text: string, variables = {}) => parseExpression(text).evaluate(variables)
const near = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} khác ${expected}`)

test('đọc đúng các cách viết quen thuộc', () => {
  near(value('0,75'), 0.75)
  near(value('-3/4'), -0.75)
  near(value('2√3'), 2 * Math.sqrt(3))
  near(value('√(1+3)'), 2)
  near(value('2π'), 2 * Math.PI)
  near(value('1/2pi'), Math.PI / 2)
  near(value('3^2^0.5'), 3 ** (2 ** 0.5))
  near(value('-2^2'), -4)
  near(value('2^-1'), 0.5)
  near(value('25%'), 0.25)
  near(value('5!/(2!·3!)'), 10)
  near(value('1.5e3'), 1500)
  near(value('ln(e^2)'), 2)
  near(value('log2 8'), 3)
  near(value('2x² − 3x + 1', { x: 2 }), 3)
  near(value('x sin(2x)', { x: 0.5 }), 0.5 * Math.sin(1))
  near(value('sin^2(x) + cos^2(x)', { x: 0.7 }), 1)
  near(value('e^(-x)', { x: 1 }), Math.exp(-1))
  near(value('x(x+1)', { x: 3 }), 12)
  near(value('2xy', { x: 3, y: 4 }), 24)
})

test('chuỗi sai thì báo lỗi, không chạy như code', () => {
  for (const text of ['', '2 +', '(1 + 2', '1)', 'alert(1);', '[1]', '2 # 3']) assert.throws(() => parseExpression(text))
})

test('chấm số: nguyên phải đúng hẳn, số lẻ cho phép làm tròn', () => {
  assert.ok(matches('0.333', '1/3'))
  assert.ok(matches('0,37', 'e^-1'))
  assert.ok(!matches('0.4', 'e^-1'))
  assert.ok(matches('7.0', '7'))
  assert.ok(!matches('7.01', '7'))
  assert.ok(matches('7.01', '7', 0.05))
  assert.ok(matches('0', '0'))
  assert.ok(!matches('0.001', '0'))
})

test('chấm biểu thức chứa biến theo giá trị, không theo cách viết', () => {
  assert.ok(matches('2x cos(x^2)', '2*x*cos(x^2)'))
  assert.ok(matches('(x-1)(x+1)', 'x^2 - 1'))
  assert.ok(!matches('x^2 + 1', 'x^2 - 1'))
  assert.ok(matches('1/x', '1/x'))
  assert.ok(matches('ln(x) + 1', '1 + ln(x)'))
  assert.ok(!matches('2*x', '2*y'))
  assert.ok(matches('2x + y', 'y + 2*x'))
  assert.ok(!matches('3', 'x'))
})

test('tập giá trị không xét thứ tự', () => {
  assert.deepEqual(gradeCells(['3', '1'], ['1', '3'], false), [true, true])
  assert.deepEqual(gradeCells(['3', '3'], ['1', '3'], false), [true, false])
  assert.deepEqual(gradeCells(['3', '1'], ['1', '3'], true), [false, false])
})
