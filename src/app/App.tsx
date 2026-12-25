import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import { AppLayout } from '../components/layout/AppLayout'
import { HomePage } from '../pages/HomePage'
import { NotFoundPage } from '../pages/NotFoundPage'

// Các trang này kéo theo KaTeX, trình soạn code và chỉ mục nội dung nên tải riêng, trang chủ mở nhanh hơn.
const LessonPage = lazy(() => import('../pages/LessonPage').then((module) => ({ default: module.LessonPage })))
const PracticePage = lazy(() => import('../pages/PracticePage').then((module) => ({ default: module.PracticePage })))
const ExercisePage = lazy(() => import('../pages/ExercisePage').then((module) => ({ default: module.ExercisePage })))
const ProblemSetPage = lazy(() => import('../pages/ProblemSetPage').then((module) => ({ default: module.ProblemSetPage })))
const NotebookPage = lazy(() => import('../pages/NotebookPage').then((module) => ({ default: module.NotebookPage })))
const FormulasPage = lazy(() => import('../pages/FormulasPage').then((module) => ({ default: module.FormulasPage })))
const VideosPage = lazy(() => import('../pages/VideosPage').then((module) => ({ default: module.VideosPage })))
const PlaygroundPage = lazy(() => import('../pages/PlaygroundPage').then((module) => ({ default: module.PlaygroundPage })))
const GlossaryPage = lazy(() => import('../pages/GlossaryPage').then((module) => ({ default: module.GlossaryPage })))
const ResourcesPage = lazy(() => import('../pages/ResourcesPage').then((module) => ({ default: module.ResourcesPage })))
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
        <Route path="practice" element={<PracticePage />} />
        <Route path="practice/:id" element={<ExercisePage />} />
        <Route path="problems/:id" element={<ProblemSetPage />} />
        <Route path="notebook" element={<NotebookPage />} />
        <Route path="formulas" element={<FormulasPage />} />
        <Route path="videos" element={<VideosPage />} />
        <Route path="playground" element={<PlaygroundPage />} />
        <Route path="glossary" element={<GlossaryPage />} />
        <Route path="resources" element={<ResourcesPage />} />
        {ContentSamplePage && <Route path="dev/content" element={<ContentSamplePage />} />}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
