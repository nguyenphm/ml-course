import { FileUp, NotebookPen } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { NotebookEditor } from '../components/notebook/NotebookEditor'
import templates from '../data/notebook-templates.json'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { lessonToCells } from '../lib/content/lessonNotebook'
import { loadContent } from '../lib/contentFiles'
import { findLesson, modules, splitTitle } from '../lib/curriculum'
import { fromIpynb, getNotebooks, newCell, newId, saveNotebook, useNotebooks, type Cell } from '../lib/notebooks'

export function NotebookPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const notebooks = useNotebooks()
  const id = params.get('id')
  const slug = params.get('bai')
  const notebook = id === null ? undefined : notebooks[id]
  useDocumentTitle(notebook ? notebook.title : 'Notebook')

  if (slug !== null) return <LessonOpener key={slug} slug={slug} />
  // key: chuyển notebook thì dựng lại trình soạn từ đầu. Nội dung sau đó do trình soạn giữ.
  if (notebook) return <NotebookEditor key={notebook.id} initial={notebook} onDeleted={() => navigate('/notebook')} />
  return <NotebookList missing={id !== null} />
}

/** Lưu một notebook mới và trả về địa chỉ của nó. */
function create(title: string, cells: Cell[], id = newId()): string {
  saveNotebook({ id, title, cells, updatedAt: '' })
  return `/notebook?id=${id}`
}

/** Mở một bài học dưới dạng notebook. Mở lần hai thì quay lại bản đang làm dở. */
function LessonOpener({ slug }: { slug: string }) {
  const navigate = useNavigate()
  const entry = findLesson(slug)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!entry) return
    const id = `bai-${slug}`
    if (getNotebooks()[id]) return void navigate(`/notebook?id=${id}`, { replace: true })
    let active = true
    loadContent('lessons', slug).then(
      (markdown) => {
        if (!active) return
        const title = splitTitle(entry.lesson.title).main
        const cells = lessonToCells(title, slug, markdown).map(({ type, source, output }) => ({
          ...newCell(type, source),
          outputs: output === undefined ? [] : [{ type: 'text' as const, text: `${output}\n` }],
        }))
        navigate(create(title, cells, id), { replace: true })
      },
      () => active && setFailed(true),
    )
    return () => {
      active = false
    }
  }, [slug, entry, navigate])

  return (
    <p className="px-4 py-24 text-center text-muted">
      {!entry ? 'Không có bài học này.' : failed ? 'Không tải được bài học. Kiểm tra mạng rồi tải lại trang.' : 'Đang tạo notebook từ bài học…'}
    </p>
  )
}

function NotebookList({ missing }: { missing: boolean }) {
  const notebooks = Object.values(useNotebooks()).sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
  const navigate = useNavigate()
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')

  const importFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      navigate(create(file.name.replace(/\.ipynb$/, ''), fromIpynb(await file.text())))
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : String(problem))
    }
  }

  return (
    <div className="mx-auto max-w-[56rem] px-4 pt-8 pb-24 sm:px-8 sm:pt-12">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Notebook</h1>
      <p className="mt-4 max-w-[43rem] font-serif text-xl leading-relaxed text-muted">
        Viết và chạy Python ngay tại đây, không cần cài gì. Có sẵn NumPy, pandas, scikit-learn, matplotlib. Notebook tự lưu trong trình duyệt và tải về được dưới dạng .ipynb.
      </p>
      {missing && <p className="mt-5 rounded-md bg-surface px-4 py-3">Không tìm thấy notebook này trong trình duyệt. Nó có thể đã bị xóa, hoặc được tạo trên máy khác.</p>}

      <h2 className="mt-10 text-xl font-semibold">Tạo mới</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {templates.map((template) => (
          <li key={template.id}>
            <button
              type="button"
              className="flex h-full w-full gap-3 rounded-md border border-line px-4 py-3 text-left hover:border-control hover:bg-surface"
              onClick={() => navigate(create(template.title, template.cells.map(({ type, source }) => newCell(type as Cell['type'], source))))}
            >
              <NotebookPen size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden />
              <span>
                <span className="block font-medium">{template.title}</span>
                <span className="block text-sm text-muted">{template.description}</span>
              </span>
            </button>
          </li>
        ))}
        <li>
          <button
            type="button"
            className="flex h-full w-full gap-3 rounded-md border border-line px-4 py-3 text-left hover:border-control hover:bg-surface"
            onClick={() => input.current?.click()}
          >
            <FileUp size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden />
            <span>
              <span className="block font-medium">Mở file .ipynb</span>
              <span className="block text-sm text-muted">Từ Jupyter, VS Code hoặc Google Colab.</span>
            </span>
          </button>
        </li>
      </ul>
      <input ref={input} type="file" accept=".ipynb,application/json" hidden aria-label="File notebook" onChange={(event) => void importFile(event)} />
      {error !== '' && (
        <p role="alert" className="mt-3 text-sm text-bad">
          {error}
        </p>
      )}

      {notebooks.length > 0 && (
        <>
          <h2 className="mt-12 text-xl font-semibold">Notebook của bạn</h2>
          <ul className="-mx-3 mt-3">
            {notebooks.map(({ id, title, cells, updatedAt }) => (
              <li key={id}>
                <Link to={`/notebook?id=${id}`} className="flex items-baseline justify-between gap-4 rounded-md px-3 py-2.5 hover:bg-surface">
                  <span className="font-medium">{title || 'Chưa đặt tên'}</span>
                  <span className="shrink-0 text-sm text-muted tabular-nums">
                    {cells.length} ô, sửa {new Date(updatedAt).toLocaleDateString('vi')}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2 className="mt-12 text-xl font-semibold">Mở một bài học thành notebook</h2>
      <p className="mt-2 text-[0.9375rem] text-muted">Toàn bộ chữ và code của bài nằm trong notebook, bạn sửa và chạy từng ô.</p>
      <div className="mt-4 space-y-2">
        {modules.map((module) => (
          <details key={module.id} className="rounded-md border border-line">
            <summary className="flex min-h-11 items-center px-4 text-[0.9375rem] font-medium">
              {module.id}. {module.title}
            </summary>
            <ul className="px-4 pb-3">
              {module.lessons.map((lesson) => (
                <li key={lesson.slug}>
                  <Link to={`/notebook?bai=${lesson.slug}`} className="link inline-block py-1.5 text-[0.9375rem]">
                    {lesson.id} {splitTitle(lesson.title).main}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </div>
  )
}
