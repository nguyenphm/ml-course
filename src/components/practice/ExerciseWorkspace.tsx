import { ChevronRight, ListChecks, Play, RotateCcw, Square } from 'lucide-react'
import { useRef, useState } from 'react'
import type { Exercise } from '../../lib/content/exercise'
import { useDraft } from '../../lib/drafts'
import { setSolved } from '../../lib/progress'
import { judge, runPython, warmUp, type DownloadProgress, type JudgeResult } from '../../lib/python'
import { CodeEditor } from '../code/CodeEditor'
import { DownloadBar, LOADING_TEXT } from '../code/DownloadBar'
import { OutputPanel } from '../code/OutputPanel'
import { useRun } from '../code/useRun'
import { CollapsibleSolution } from '../lesson/CollapsibleSolution'
import { LessonMarkdown } from '../lesson/LessonMarkdown'
import { JudgePanel } from './JudgePanel'

type Judging = 'idle' | 'queued' | 'loading' | 'running' | 'unavailable' | 'timeout' | 'stopped'
const JUDGING_TEXT: Record<Exclude<Judging, 'idle'>, string> = {
  queued: 'Đang chờ khối khác chạy xong…',
  loading: LOADING_TEXT,
  running: 'Đang chấm…',
  unavailable: 'Không tải được Python. Kiểm tra kết nối mạng rồi chấm lại.',
  timeout: 'Chạy quá 15 giây nên bị dừng. Có thể vòng lặp không bao giờ kết thúc, hoặc thuật toán quá chậm với test lớn.',
  stopped: 'Đã dừng.',
}

/** Khung làm bài: soạn code, chạy thử, chấm bằng test, gợi ý và lời giải. */
export function ExerciseWorkspace({ exercise }: { exercise: Exercise }) {
  const [code, setCode, changed] = useDraft(`exercise:${exercise.id}`, exercise.starter)
  const [judging, setJudging] = useState<Judging>('idle')
  const [judgeProgress, setJudgeProgress] = useState<DownloadProgress>()
  const [result, setResult] = useState<JudgeResult>()
  const { status, progress, outputs, busy: running, start, stop: stopRun, clear } = useRun()
  const stopJudge = useRef<() => void>(undefined)
  const warmed = useRef(false)
  const grading = judging === 'queued' || judging === 'loading' || judging === 'running'
  const busy = running || grading

  const grade = () => {
    if (busy) return
    clear()
    setResult(undefined)
    setJudging('loading')
    setJudgeProgress(undefined)
    stopJudge.current = judge(code, exercise.tests, setJudging, setJudgeProgress, (outcome) => {
      if (outcome.type !== 'result') return setJudging(outcome.type)
      setJudging('idle')
      setResult(outcome.result)
      const { error, cases } = outcome.result
      if (!error && cases.length > 0 && cases.every((item) => item.ok)) setSolved(exercise.id)
    })
  }
  const tryOut = () => {
    if (busy) return
    setResult(undefined)
    setJudging('idle')
    start((onEvent) => runPython(code, '', onEvent))
  }

  const edit = (next: string) => {
    setCode(next)
    if (warmed.current) return
    warmed.current = true
    warmUp(`${exercise.tests}\n${next}`)
  }

  return (
    <div className="space-y-5">
      <section aria-label="Bài làm" className="widget overflow-hidden rounded-md border border-line bg-surface font-sans">
        <div className="flex flex-wrap items-center justify-end gap-1 border-b border-line py-1 pr-1.5 pl-4 text-sm">
          <span className="mr-auto text-muted max-sm:sr-only">Bài làm của bạn</span>
          {changed && (
            <button type="button" className="btn btn-icon w-auto px-2.5" onClick={() => setCode(exercise.starter)}>
              <RotateCcw size={15} aria-hidden /> Làm lại từ đầu
            </button>
          )}
          {busy ? (
            <button type="button" className="btn" onClick={() => (running ? stopRun() : stopJudge.current?.())}>
              <Square size={14} aria-hidden /> Dừng
            </button>
          ) : (
            <button type="button" className="btn" onClick={tryOut} title="Chạy code và xem những gì nó in ra, chưa chấm">
              <Play size={14} aria-hidden /> Chạy thử
            </button>
          )}
          <button type="button" className="btn btn-primary" disabled={busy} onClick={grade}>
            <ListChecks size={16} aria-hidden /> Chấm bài
          </button>
        </div>
        <CodeEditor value={code} onChange={edit} onRun={grade} label="Bài làm" className="min-h-48" />
        <OutputPanel status={status} progress={progress} outputs={outputs} />
        {judging !== 'idle' && (
          <p aria-live="polite" className={`border-t border-line px-4 py-3 text-sm ${grading ? 'text-muted' : 'text-bad'}`}>
            {JUDGING_TEXT[judging]}
          </p>
        )}
        {judging === 'loading' && judgeProgress && <DownloadBar {...judgeProgress} />}
        {result && <JudgePanel result={result} />}
      </section>
      <p className="text-sm text-muted">
        Ctrl + Enter để chấm. Code tự lưu trong trình duyệt. Muốn rời khung soạn bằng bàn phím thì bấm Esc rồi Tab.
      </p>

      {exercise.hints.map((hint, index) => (
        <details key={index} className="rounded-md border border-line">
          <summary className="flex min-h-11 items-center gap-2 px-4 text-[0.9375rem]">
            <ChevronRight size={17} className="chevron text-muted" aria-hidden /> Gợi ý {exercise.hints.length > 1 ? index + 1 : ''}
          </summary>
          <div className="px-4 pb-4">
            <LessonMarkdown slug={`exercise-${exercise.id}`} markdown={hint} idPrefix={`goi-y-${index}-`} />
          </div>
        </details>
      ))}
      <CollapsibleSolution title="Lời giải (nên tự làm ít nhất 15 phút trước khi mở)">
        <LessonMarkdown slug={`exercise-${exercise.id}`} markdown={exercise.solution} idPrefix="loi-giai-" />
      </CollapsibleSolution>
    </div>
  )
}
