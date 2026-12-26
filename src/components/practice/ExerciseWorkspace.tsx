import { ChevronRight, ListChecks, Play, Square } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import type { Exercise } from '../../lib/content/exercise'
import { useDraft } from '../../lib/drafts'
import { setSolved } from '../../lib/progress'
import { judge, runPython, warmUp } from '../../lib/python'
import type { JudgeListener } from '../../lib/run'
import type { DownloadProgress, JudgeResult } from '../../lib/run/protocol'
import { judgeSql, runSql, warmUpSql } from '../../lib/sql'
import { casesOf } from '../../lib/sql/judge'
import { CodeEditor } from '../code/CodeEditor'
import { DownloadBar, LOADING_TEXT } from '../code/DownloadBar'
import { OutputPanel, type Language } from '../code/OutputPanel'
import { ResetButton } from '../code/ResetButton'
import { useRun, type Starter } from '../code/useRun'
import { CollapsibleSolution } from '../lesson/CollapsibleSolution'
import { LessonMarkdown } from '../lesson/LessonMarkdown'
import { JudgePanel } from './JudgePanel'

type Judging = 'idle' | 'queued' | 'loading' | 'running' | 'unavailable' | 'timeout' | 'stopped'
const JUDGING_TEXT: Record<Exclude<Judging, 'idle' | 'loading' | 'timeout' | 'unavailable'>, string> = {
  queued: 'Đang chờ khối khác chạy xong…',
  running: 'Đang chấm…',
  stopped: 'Đã dừng.',
}
const TEXT: Record<Language, { loading: string; unavailable: string; timeout: string; tryOut: string }> = {
  python: {
    loading: LOADING_TEXT.python,
    unavailable: 'Không tải được Python. Kiểm tra kết nối mạng rồi chấm lại.',
    timeout: 'Chạy quá 15 giây nên bị dừng. Có thể vòng lặp không bao giờ kết thúc, hoặc thuật toán quá chậm với test lớn.',
    tryOut: 'Chạy code và xem những gì nó in ra, chưa chấm',
  },
  sql: {
    loading: LOADING_TEXT.sql,
    unavailable: 'Không tải được SQLite hoặc dữ liệu mẫu. Kiểm tra kết nối mạng rồi chấm lại.',
    timeout: 'Chạy quá 15 giây nên bị dừng. Thường là quên điều kiện ON khi nối bảng, hoặc CTE đệ quy không có điểm dừng.',
    tryOut: 'Chạy câu lệnh và xem bảng kết quả, chưa chấm',
  },
}

/** Mỗi ngôn ngữ có cách chạy thử, chấm và tải sẵn riêng; phần còn lại của khung làm bài thì như nhau. */
function toolsFor(exercise: Exercise) {
  if (exercise.language === 'python') {
    return {
      tryOut: (code: string): Starter => (onEvent) => runPython(code, '', onEvent),
      grade: (code: string, listener: JudgeListener) => judge(code, exercise.tests, listener),
      warm: (code: string) => warmUp(`${exercise.tests}\n${code}`),
    }
  }
  const { task } = exercise
  const prelude = `${task.setup}\n;\n${casesOf(task.tests)[0]!.setup}`
  return {
    // Bài sửa dữ liệu thì cho xem luôn bảng sau khi sửa, đúng câu mà bộ chấm sẽ hỏi.
    tryOut: (code: string): Starter => (onEvent) => runSql(task.check === undefined ? code : `${code}\n;\n${task.check}`, prelude, onEvent),
    grade: (code: string, listener: JudgeListener) => judgeSql(code, task, listener),
    warm: () => warmUpSql(),
  }
}

/** Khung làm bài: soạn code, chạy thử, chấm bằng test, gợi ý và lời giải. */
export function ExerciseWorkspace({ exercise }: { exercise: Exercise }) {
  const [code, setCode] = useDraft(`exercise:${exercise.id}`, exercise.starter)
  const [judging, setJudging] = useState<Judging>('idle')
  const [judgeProgress, setJudgeProgress] = useState<DownloadProgress>()
  const [result, setResult] = useState<JudgeResult>()
  const { status, progress, outputs, busy: running, start, stop: stopRun, clear } = useRun()
  const stopJudge = useRef<() => void>(undefined)
  const warmed = useRef(false)
  const grading = judging === 'queued' || judging === 'loading' || judging === 'running'
  const busy = running || grading
  const { language } = exercise
  const tools = useMemo(() => toolsFor(exercise), [exercise])

  const grade = () => {
    if (busy) return
    clear()
    setResult(undefined)
    setJudging('loading')
    setJudgeProgress(undefined)
    stopJudge.current = tools.grade(code, {
      onStatus: setJudging,
      onProgress: setJudgeProgress,
      onOutcome: (outcome) => {
        if (outcome.type !== 'result') return setJudging(outcome.type)
        setJudging('idle')
        setResult(outcome.result)
        const { error, cases } = outcome.result
        if (!error && cases.length > 0 && cases.every((item) => item.ok)) setSolved(exercise.id)
      },
    })
  }
  const tryOut = () => {
    if (busy) return
    setResult(undefined)
    setJudging('idle')
    start(tools.tryOut(code))
  }

  const edit = (next: string) => {
    setCode(next)
    if (warmed.current) return
    warmed.current = true
    tools.warm(next)
  }

  return (
    <div className="space-y-5">
      <section aria-label="Bài làm" className="widget overflow-hidden rounded-md border border-line bg-surface font-sans">
        <div className="flex flex-wrap items-center justify-end gap-1 border-b border-line py-1 pr-1.5 pl-4 text-sm">
          <span className="mr-auto text-muted max-sm:sr-only">Bài làm của bạn</span>
          <ResetButton label="Làm lại từ đầu" text={code} original={exercise.starter} onChange={setCode} />
          {busy ? (
            <button type="button" className="btn" onClick={() => (running ? stopRun() : stopJudge.current?.())}>
              <Square size={14} aria-hidden /> Dừng
            </button>
          ) : (
            <button type="button" className="btn" onClick={tryOut} title={TEXT[language].tryOut}>
              <Play size={14} aria-hidden /> Chạy thử
            </button>
          )}
          <button type="button" className="btn btn-primary" disabled={busy} onClick={grade}>
            <ListChecks size={16} aria-hidden /> Chấm bài
          </button>
        </div>
        <CodeEditor value={code} onChange={edit} onRun={grade} label="Bài làm" language={language} className="min-h-48" />
        <OutputPanel status={status} progress={progress} outputs={outputs} language={language} inExercise />
        {judging !== 'idle' && (
          <p aria-live="polite" className={`border-t border-line px-4 py-3 text-sm ${grading ? 'text-muted' : 'text-bad'}`}>
            {judging === 'loading' || judging === 'timeout' || judging === 'unavailable' ? TEXT[language][judging] : JUDGING_TEXT[judging]}
          </p>
        )}
        {judging === 'loading' && judgeProgress && <DownloadBar {...judgeProgress} />}
        {result && <JudgePanel result={result} language={language} />}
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
