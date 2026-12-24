/** Các đoạn thẳng [x1, y1, x2, y2, ...] theo tọa độ ô lưới của đường đồng mức, bằng marching squares. */
export function contourSegments(values: ArrayLike<number>, columns: number, rows: number, level: number): number[] {
  const segments: number[] = []
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < columns - 1; c++) {
      const topLeft = values[r * columns + c]! - level
      const topRight = values[r * columns + c + 1]! - level
      const bottomLeft = values[(r + 1) * columns + c]! - level
      const bottomRight = values[(r + 1) * columns + c + 1]! - level
      const crossings: number[] = []
      if (topLeft > 0 !== topRight > 0) crossings.push(c + topLeft / (topLeft - topRight), r)
      if (topRight > 0 !== bottomRight > 0) crossings.push(c + 1, r + topRight / (topRight - bottomRight))
      if (bottomRight > 0 !== bottomLeft > 0) crossings.push(c + bottomLeft / (bottomLeft - bottomRight), r + 1)
      if (bottomLeft > 0 !== topLeft > 0) crossings.push(c, r + topLeft / (topLeft - bottomLeft))
      // Ô yên ngựa có 4 giao điểm, tức là hai đoạn; các ô khác có 0 hoặc 2 giao điểm.
      segments.push(...crossings)
    }
  }
  return segments
}
