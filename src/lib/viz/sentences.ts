import type { Token, Vector4 } from './attention.ts'

export interface Sentence {
  id: string
  text: string
  tokens: Token[]
  /** Token được chọn sẵn, là từ mơ hồ của câu. */
  focus: number
  /** Các token mà câu hỏi và lời giải thích dưới đây nói tới. Chọn token khác thì hiện lời đọc chung. */
  about: number[]
  question: string
  explanation: string
  causalExplanation: string
}

/*
  Vector tự thiết kế để minh họa, không lấy từ model đã huấn luyện. Bốn chiều của key và value:
  [con vật hoặc người, đồ vật hoặc món ăn, tính chất, hành động và từ chức năng].
  Query nói token đó đang tìm loại thông tin nào.
*/
const token = (text: string, q: Vector4, k: Vector4, v: Vector4, qCausal?: Vector4): Token => ({ text, q, k, v, qCausal })

const cat = token('Con mèo', [1.6, 0.2, 0.4, 1], [2.6, 0.3, 0.2, 0.2], [1, 0.1, 0.1, 0.2])
const not = token('không', [0.2, 0.2, 0.2, 2.2], [0, 0, 0.3, 0.8], [0, 0, -0.6, 0.5])
const eat = token('ăn', [1.7, 1.6, 0, 0.5], [0.2, 0.2, 0.1, 2.2], [0.2, 0.3, 0, 1])
const fish = token('cá', [0.3, 1.5, 0.4, 1.3], [0.3, 2.6, 0.2, 0.2], [0.3, 1, 0.1, 0])
const because = token('vì', [0.2, 0.2, 1.2, 1.6], [0, 0, 0.4, 0.9], [0, 0, 0.2, 0.6])
const too = token('quá', [0, 0, 2.4, 0.2], [0, 0, 0.9, 0.4], [0, 0, 0.5, 0.3])
/** Khi chưa đọc tới tính từ, "nó" tìm một danh từ bất kỳ. */
const itUnresolved: Vector4 = [1.5, 1.5, 0.2, 0.2]

export const sentences: Sentence[] = [
  {
    id: 'no',
    text: 'Con mèo không ăn cá vì nó quá no',
    tokens: [
      cat,
      not,
      eat,
      fish,
      because,
      token('nó', [2.6, 0.3, 0.9, 0.1], [0.9, 0.9, 0.2, 0.4], [0.5, 0.4, 0.1, 0.1], itUnresolved),
      too,
      token('no', [1.8, 0.2, 0.9, 0.3], [0.7, 0, 2.1, 0.2], [0.6, 0, 1, 0]),
    ],
    focus: 5,
    about: [5],
    question: '“nó” là con mèo hay cá?',
    explanation: 'Chỉ sinh vật mới “no”, nên query của “nó” nghiêng về key của “Con mèo”.',
    causalExplanation:
      'Đọc từ trái sang phải, model chưa thấy chữ “no” khi xử lý “nó”. Hai danh từ đứng trước hợp lý như nhau nên attention chia đều.',
  },
  {
    id: 'man',
    text: 'Con mèo không ăn cá vì nó quá mặn',
    tokens: [
      cat,
      not,
      eat,
      fish,
      because,
      token('nó', [0.3, 2.6, 0.9, 0.1], [0.9, 0.9, 0.2, 0.4], [0.4, 0.5, 0.1, 0.1], itUnresolved),
      too,
      token('mặn', [0.2, 1.8, 0.9, 0.3], [0, 0.7, 2.1, 0.2], [0, 0.6, 1, 0]),
    ],
    focus: 5,
    about: [5],
    question: '“nó” là con mèo hay cá?',
    explanation: 'Chỉ đổi “no” thành “mặn” là nghĩa của “nó” đổi theo: món ăn mới “mặn”, nên attention chuyển sang “cá”.',
    causalExplanation:
      'Hai câu “quá no” và “quá mặn” giống hệt nhau cho tới chữ “quá”. Nhìn từ trái sang phải, “nó” ở hai câu có cùng attention.',
  },
  {
    id: 'duong',
    text: 'Đường này ngọt còn đường kia kẹt xe',
    tokens: [
      token('Đường', [0.2, 0.6, 2.4, 0], [0.2, 2.1, 0.2, 0.1], [0.1, 1, 0.8, 0], [0.4, 1.4, 0.6, 0.4]),
      token('này', [0.2, 1.6, 0.2, 0.6], [0, 0.2, 0.2, 0.8], [0, 0.1, 0, 0.5]),
      token('ngọt', [0.2, 2, 0.6, 0], [0, 0.6, 2.5, 0], [0, 0.5, 1, 0]),
      token('còn', [0.2, 0.4, 0.8, 1.2], [0, 0, 0.2, 1], [0, 0, 0, 0.6]),
      token('đường', [1.4, 0.4, 0.2, 2], [1.1, 1.2, 0.1, 0.9], [0.6, 0.5, 0, 0.8], [0.6, 1.6, 0.6, 0.4]),
      token('kia', [0.9, 0.9, 0.1, 0.8], [0.2, 0.1, 0, 0.8], [0, 0.1, 0, 0.5]),
      token('kẹt xe', [1.4, 0.8, 0, 1.2], [1.4, 0, 0.3, 2.6], [0.7, 0, 0.3, 1]),
    ],
    focus: 4,
    about: [0, 4],
    question: 'Hai chữ “đường” có cùng nghĩa không?',
    explanation:
      'Chữ “Đường” đầu câu nhìn vào “ngọt” (đường ăn), chữ “đường” sau nhìn vào “kẹt xe” (đường đi). Bấm từng chữ để so sánh.',
    causalExplanation:
      '“kẹt xe” đứng sau nên bị che. Chữ “đường” thứ hai chỉ còn thấy phần đầu câu, nơi có “Đường” và “ngọt”, nên nghiêng về nghĩa đường ăn. Chữ “Đường” đầu câu thì chỉ nhìn được chính nó.',
  },
]
