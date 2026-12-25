import { startTransition, useOptimistic } from 'react'
import { useSearchParams } from 'react-router-dom'

/**
 * Bộ lọc nằm trong địa chỉ trang, nên bấm Back, tải lại hay gửi link cho người khác đều còn nguyên.
 * Giá trị đầu tiên trong `values` là mặc định và không ghi vào địa chỉ.
 */
export function useFilter<T extends string>(name: string, values: readonly [T, ...T[]]): [value: T, change: (value: T) => void] {
  const [params, setParams] = useSearchParams()
  // Router đổi địa chỉ trong một transition, tức là chậm hơn cú bấm một chút. Hiện ngay giá trị mới để ô chọn không giật về chỗ cũ.
  const [value, setValue] = useOptimistic(values.find((item) => item === params.get(name)) ?? values[0])
  const change = (next: T) =>
    startTransition(() => {
      setValue(next)
      // Đọc thẳng từ thanh địa chỉ: `params` có thể chưa kịp có bộ lọc khác vừa bấm ngay trước đó.
      const changed = new URLSearchParams(window.location.hash.split('?')[1])
      if (next === values[0]) changed.delete(name)
      else changed.set(name, next)
      // Đổi bộ lọc không phải là sang trang mới: nút Back vẫn về trang trước đó.
      setParams(changed, { replace: true })
    })
  return [value, change]
}
