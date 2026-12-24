import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import { lessonEntries, type LessonEntry } from '../../lib/curriculum'

export interface Visualizer {
  id: string
  title: string
  description: string
  /** Tải khi cần, để bài học không kéo theo mọi mô phỏng. */
  component: LazyExoticComponent<ComponentType>
}

export const visualizers: Visualizer[] = [
  {
    id: 'linear-transform',
    title: 'Biến đổi tuyến tính và eigenvector',
    description: 'Kéo hai vector cơ sở để xem lưới tọa độ, định thức và các eigenvector thay đổi theo.',
    component: lazy(() => import('./LinearTransformLab')),
  },
  {
    id: 'probability-mle-map',
    title: 'Likelihood, prior và posterior',
    description: 'Lấy thêm từng mẫu dữ liệu và xem ước lượng MLE, MAP dịch chuyển khi số mẫu tăng.',
    component: lazy(() => import('./ProbabilityMleMapLab')),
  },
  {
    id: 'optimizer-arena',
    title: 'Đường đi của các optimizer',
    description: 'Cho SGD, Momentum, RMSProp và Adam cùng xuất phát trên một bề mặt loss rồi so sánh quỹ đạo.',
    component: lazy(() => import('./OptimizerArena')),
  },
  {
    id: 'decision-boundary',
    title: 'Decision boundary và overfitting',
    description: 'Thêm điểm dữ liệu, tăng bậc đa thức, chỉnh L2 và theo dõi train loss tách khỏi validation loss.',
    component: lazy(() => import('./DecisionBoundarySandbox')),
  },
  {
    id: 'backprop-stepper',
    title: 'Backpropagation từng bước',
    description: 'Đi qua từng nút của đồ thị tính toán ở lượt tiến, rồi lần gradient chảy ngược về trọng số.',
    component: lazy(() => import('./BackpropStepper')),
  },
  {
    id: 'self-attention',
    title: 'Self-attention giữa các token',
    description: 'Chọn một token để xem nó chú ý tới những token nào, chỉnh temperature và bật causal mask.',
    component: lazy(() => import('./SelfAttentionLab')),
  },
  {
    id: 'serving-memory',
    title: 'Bộ nhớ GPU khi serving',
    description: 'Tính VRAM cho trọng số, KV-cache và activation theo kích thước mô hình, precision và batch size.',
    component: lazy(() => import('./ServingMemoryCalc')),
  },
]

const byId = new Map(visualizers.map((visualizer) => [visualizer.id, visualizer]))

export const findVisualizer = (id: string): Visualizer | undefined => byId.get(id)

export const lessonForVisualizer = (id: string): LessonEntry | undefined =>
  lessonEntries.find(({ lesson }) => lesson.visualizerId === id)
