import { setNote, useProgress } from '../../lib/progress'
import { useSaveFailed } from '../../lib/store'

export function LessonNotes({ slug }: { slug: string }) {
  const note = useProgress(({ notes }) => notes[slug]) ?? ''
  const saveFailed = useSaveFailed()
  return (
    <section>
      <h2 id="ghi-chu" tabIndex={-1} className="text-xl font-semibold outline-none">
        Ghi chú của bạn
      </h2>
      <textarea
        aria-labelledby="ghi-chu"
        aria-describedby="ghi-chu-trang-thai"
        name="note"
        rows={5}
        value={note}
        onChange={(event) => setNote(slug, event.target.value)}
        placeholder="Điều bạn muốn nhớ, câu hỏi còn bỏ ngỏ…"
        className="mt-3 block field-sizing-content min-h-36 w-full rounded-md border border-control bg-surface px-4 py-3 text-base placeholder:text-muted"
      />
      <p id="ghi-chu-trang-thai" aria-live="polite" className={`mt-2 text-sm ${saveFailed ? 'text-bad' : 'text-muted'}`}>
        {saveFailed
          ? 'Chưa lưu được vì trình duyệt chặn hoặc đã hết chỗ lưu trữ. Hãy copy ghi chú ra nơi khác.'
          : 'Tự động lưu trong trình duyệt này.'}
      </p>
    </section>
  )
}
