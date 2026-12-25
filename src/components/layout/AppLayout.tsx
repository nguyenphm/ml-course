import { Database, Menu, Moon, Search, Sun, X } from 'lucide-react'
import { Suspense, useEffect, useRef, useState } from 'react'
import { Link, Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { setTheme, useTheme } from '../../lib/theme'
import { Dialog } from '../Dialog'
import { ErrorBoundary } from '../ErrorBoundary'
import { isWithin, pages } from './navigation'
import { ProgressDialog } from './ProgressDialog'
import { SearchDialog } from './SearchDialog'
import { Sidebar } from './Sidebar'

type Panel = 'menu' | 'search' | 'data'

const isApple = /Mac|iPhone|iPad/.test(navigator.platform)

export function AppLayout() {
  const theme = useTheme()
  const { pathname, search } = useLocation()
  const navigationType = useNavigationType()
  const [panel, setPanel] = useState<Panel | null>(null)
  const main = useRef<HTMLElement>(null)
  const lastPath = useRef(pathname)
  // Lộ trình chỉ nằm cạnh trang chủ và bài học. Các trang luyện tập, notebook… cần cả bề ngang.
  const reading = pathname === '/' || pathname.startsWith('/lesson/')

  // Sự kiện đóng của <dialog> đến trễ, lúc đó có thể một hộp thoại khác đã mở và không được đóng theo.
  const close = (closing: Panel) => setPanel((current) => (current === closing ? null : current))

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPanel((current) => (current === 'search' ? null : 'search'))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    const isBack = navigationType === 'POP'
    // Bấm link chỉ cần đóng drawer: ô tìm kiếm tự đóng, và nếu route tải trễ thì có thể
    // người học đã mở lại nó. Nút Back thì đóng mọi hộp thoại đang che trang.
    if (isBack) setPanel(null)
    else close('menu')
    // Link có ?muc= thì useSections cuộn và chuyển focus tới đúng mục.
    if (new URLSearchParams(search).has('muc')) return
    // Với nút Back, trình duyệt tự khôi phục vị trí cuộn.
    if (!isBack) window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [pathname, search, navigationType])

  return (
    <>
      <a
        href="#main"
        className="btn btn-primary fixed top-2 left-2 z-50 -translate-y-16 focus:translate-y-0"
        onClick={(event) => {
          // HashRouter dùng phần sau dấu # cho route nên phải tự chuyển focus.
          event.preventDefault()
          main.current?.focus()
        }}
      >
        Tới nội dung chính
      </a>

      <header className="sticky top-0 z-30 border-b border-line bg-bg pt-[env(safe-area-inset-top)]">
        <div className="flex h-[calc(3.5rem-1px)] items-center gap-1 px-2 sm:px-4">
          <button
            type="button"
            className={`btn btn-icon ${reading ? 'lg:hidden' : ''}`}
            aria-label="Mở lộ trình khóa học"
            title="Lộ trình khóa học"
            onClick={() => setPanel('menu')}
          >
            <Menu size={20} aria-hidden />
          </button>
          <Link to="/" className="flex min-h-10 min-w-0 items-center gap-2.5 rounded-md px-2 font-semibold" translate="no">
            <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width={24} height={24} />
            <span className="truncate">ML Engineering</span>
          </Link>

          <nav aria-label="Các trang" className="mr-auto ml-2 hidden min-w-0 lg:block">
            <ul className="flex">
              <PageTab to="/" label="Bài học" active={reading} />
              {pages.map((page) => (
                <PageTab key={page.to} to={page.to} label={page.label} active={isWithin(pathname, page)} />
              ))}
            </ul>
          </nav>

          <button
            type="button"
            className="btn ml-auto hidden w-60 justify-start font-normal text-muted sm:flex lg:hidden 2xl:flex"
            aria-keyshortcuts="Control+K Meta+K"
            onClick={() => setPanel('search')}
          >
            <Search size={16} aria-hidden /> Tìm trong khóa học…
            <kbd className="ml-auto font-sans text-xs whitespace-nowrap">{isApple ? '⌘\u00a0K' : 'Ctrl\u00a0K'}</kbd>
          </button>
          <button
            type="button"
            className="btn btn-icon ml-auto sm:hidden lg:flex 2xl:hidden"
            aria-label="Tìm trong khóa học"
            title={`Tìm trong khóa học (${isApple ? '⌘' : 'Ctrl'} K)`}
            onClick={() => setPanel('search')}
          >
            <Search size={20} aria-hidden />
          </button>
          <button
            type="button"
            className="btn btn-icon"
            aria-label="Dữ liệu học tập: xuất hoặc nhập tiến độ"
            title="Xuất hoặc nhập tiến độ"
            onClick={() => setPanel('data')}
          >
            <Database size={18} aria-hidden />
          </button>
          <button
            type="button"
            className="btn btn-icon"
            aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            title={theme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
          </button>
        </div>
      </header>

      <div className={reading ? 'lg:grid lg:grid-cols-[18rem_minmax(0,1fr)]' : undefined}>
        {reading && (
          <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain border-r border-line lg:block">
            <Sidebar />
          </aside>
        )}
        <main ref={main} id="main" tabIndex={-1} className="min-w-0 outline-none">
          <ErrorBoundary key={pathname} message="Trang này gặp lỗi khi hiển thị. Kiểm tra kết nối mạng rồi tải lại.">
            <Suspense fallback={<p className="p-10 text-center text-sm text-muted">Đang tải…</p>}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>

      <Dialog open={panel === 'menu'} onClose={() => close('menu')} label="Lộ trình khóa học" className="drawer border-r border-line bg-bg">
        <div className="flex items-center justify-between pt-2 pr-2 pl-6">
          <p className="font-semibold">Khóa học</p>
          <button type="button" className="btn btn-icon" aria-label="Đóng lộ trình" onClick={() => close('menu')}>
            <X size={20} aria-hidden />
          </button>
        </div>
        <Sidebar shown={panel === 'menu'} withPages />
      </Dialog>
      <SearchDialog open={panel === 'search'} onClose={() => close('search')} />
      <ProgressDialog open={panel === 'data'} onClose={() => close('data')} />
    </>
  )
}

function PageTab({ to, label, active }: { to: string; label: string; active: boolean }) {
  return (
    <li>
      <Link
        to={to}
        aria-current={active ? 'page' : undefined}
        className={`flex min-h-10 items-center rounded-md px-2.5 text-sm whitespace-nowrap ${active ? 'font-medium text-text' : 'text-muted hover:text-text'}`}
      >
        <span className={active ? 'border-b-2 border-accent pt-0.5' : ''}>{label}</span>
      </Link>
    </li>
  )
}
