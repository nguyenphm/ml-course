import { useSearchParams } from 'react-router-dom'

/**
 * Bộ lọc nằm trong địa chỉ trang, nên bấm Back, tải lại hay gửi link cho người khác đều còn nguyên.
 * Giá trị đầu tiên trong `values` là mặc định và không ghi vào địa chỉ.
 */
export function useFilter<T extends string>(name: string, values: readonly [T, ...T[]]): [value: T, change: (value: T) => void] {
  const [params, setParams] = useSearchParams()
  const value = values.find((item) => item === params.get(name)) ?? values[0]
  const change = (next: T) =>
    setParams(
      (current) => {
        const changed = new URLSearchParams(current)
        if (next === values[0]) changed.delete(name)
        else changed.set(name, next)
        return changed
      },
      // Đổi bộ lọc không phải là sang trang mới: nút Back vẫn về trang trước đó.
      { replace: true },
    )
  return [value, change]
}
