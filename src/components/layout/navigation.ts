import { ALargeSmall, Compass, Dumbbell, NotebookPen, Play, Sigma, SlidersHorizontal, type LucideIcon } from 'lucide-react'

export interface PageLink {
  to: string
  label: string
  icon: LucideIcon
  /** Các địa chỉ con cũng tính là đang ở trang này. */
  within?: string[]
}

/** Các trang ngoài bài học, theo thứ tự trên thanh menu. */
export const pages: PageLink[] = [
  { to: '/practice', label: 'Luyện tập', icon: Dumbbell, within: ['/problems'] },
  { to: '/notebook', label: 'Notebook', icon: NotebookPen },
  { to: '/formulas', label: 'Công thức', icon: Sigma },
  { to: '/videos', label: 'Video', icon: Play },
  { to: '/playground', label: 'Mô phỏng', icon: SlidersHorizontal },
  { to: '/glossary', label: 'Thuật ngữ', icon: ALargeSmall },
  { to: '/resources', label: 'Nguồn học thêm', icon: Compass },
]

export const isWithin = (pathname: string, { to, within = [] }: Pick<PageLink, 'to' | 'within'>): boolean =>
  [to, ...within].some((base) => pathname === base || pathname.startsWith(`${base}/`))
