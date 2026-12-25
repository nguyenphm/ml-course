import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import { AppLayout } from '../components/layout/AppLayout'
import { HomePage } from '../pages/HomePage'
import { NotFoundPage } from '../pages/NotFoundPage'

// Trang bài học kéo theo KaTeX và bộ đọc Markdown nên tải riêng, trang chủ mở nhanh hơn.
const LessonPage = lazy(() => import('../pages/LessonPage').then((module) => ({ default: module.LessonPage })))
const PlaygroundPage = lazy(() => import('../pages/PlaygroundPage').then((module) => ({ default: module.PlaygroundPage })))
// Chỉ có khi chạy `npm run dev`: xem mọi khối nội dung mà bài học dùng được.
const ContentSamplePage = import.meta.env.DEV
  ? lazy(() => import('../pages/ContentSamplePage').then((module) => ({ default: module.ContentSamplePage })))
  : undefined

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="lesson/:slug" element={<LessonPage />} />
        <Route path="playground" element={<PlaygroundPage />} />
        {ContentSamplePage && <Route path="dev/content" element={<ContentSamplePage />} />}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
