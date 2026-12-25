/**
 * Ref callback đưa một phần tử vào giữa màn hình. Chrome mới trả về Promise từ scrollIntoView, còn React coi giá trị
 * mà ref hay effect trả về là hàm dọn dẹp, nên không được viết gọn thành `(node) => node?.scrollIntoView()`.
 */
export function scrollToCenter(node: Element | null) {
  node?.scrollIntoView({ block: 'center' })
}
