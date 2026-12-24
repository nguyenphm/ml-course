/** Cùng ký hiệu với bản đồ lộ trình: vòng rỗng là chưa học, chấm đặc là đã học xong. */
export function LessonDot({ color, done }: { color: string; done: boolean }) {
  return (
    <>
      <span
        aria-hidden
        className="inline-block size-3 shrink-0 rounded-full border-2"
        style={{ borderColor: color, background: done ? color : 'transparent' }}
      />
      {done && <span className="sr-only">Đã học xong: </span>}
    </>
  )
}
