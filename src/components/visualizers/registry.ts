import type { ComponentType, LazyExoticComponent } from 'react'
import { lessonEntries, type LessonEntry } from '../../lib/curriculum'

export interface Visualizer {
  id: string
  title: string
  description: string
  /** Chưa có thì giao diện hiện trạng thái pending. Phase 2 gán bằng lazy(() => import('./Tên')). */
  component?: LazyExoticComponent<ComponentType>
}

export const visualizers: Visualizer[] = [
  {
    id: 'linear-transform',
    title: 'Biến đổi tuyến tính và eigenvector',
    description: 'Kéo hai vector cơ sở để xem lưới tọa độ, định thức và các eigenvector thay đổi theo.',
  },
  {
    id: 'probability-mle-map',
    title: 'Likelihood, prior và posterior',
    description: 'Lấy thêm từng mẫu dữ liệu và xem ước lượng MLE, MAP dịch chuyển khi số mẫu tăng.',
  },
  {
    id: 'optimizer-arena',
    title: 'Đường đi của các optimizer',
    description: 'Cho SGD, Momentum, RMSProp và Adam cùng xuất phát trên một bề mặt loss rồi so sánh quỹ đạo.',
  },
  {
    id: 'decision-boundary',
    title: 'Decision boundary và overfitting',
    description: 'Thêm điểm dữ liệu, tăng bậc đa thức, chỉnh L2 và theo dõi train loss tách khỏi validation loss.',
  },
  {
    id: 'backprop-stepper',
    title: 'Backpropagation từng bước',
    description: 'Đi qua từng nút của đồ thị tính toán ở lượt tiến, rồi lần gradient chảy ngược về trọng số.',
  },
  {
    id: 'self-attention',
    title: 'Self-attention giữa các token',
    description: 'Chọn một token để xem nó chú ý tới những token nào, chỉnh temperature và bật causal mask.',
  },
  {
    id: 'serving-memory',
    title: 'Bộ nhớ GPU khi serving',
    description: 'Tính VRAM cho trọng số, KV-cache và activation theo kích thước mô hình, precision và batch size.',
  },
]

const byId = new Map(visualizers.map((visualizer) => [visualizer.id, visualizer]))

export const findVisualizer = (id: string): Visualizer | undefined => byId.get(id)

export const lessonForVisualizer = (id: string): LessonEntry | undefined =>
  lessonEntries.find(({ lesson }) => lesson.visualizerId === id)
