---
title: Những từ hay gặp nhất
level: vừa
track: python-co-ban
lesson: python-list-dict-chuoi
minutes: 15
source: Top K Frequent Words <https://leetcode.com/problems/top-k-frequent-words/>
---

Viết hàm `tu_hay_gap(cau, k)` trả về list `k` cặp `(từ, số lần)` hay gặp nhất. Coi chữ hoa và chữ thường là một. Từ nào bằng số lần thì xếp theo thứ tự chữ cái.

Ví dụ `tu_hay_gap("mưa mưa rơi Rơi gió", 2)` trả về `[("mưa", 2), ("rơi", 2)]`.

```starter
def tu_hay_gap(cau: str, k: int) -> list[tuple[str, int]]:
    # Viết code của bạn ở đây
    ...
```

```tests
case(tu_hay_gap, "mưa mưa rơi Rơi gió", 2, expected=[("mưa", 2), ("rơi", 2)])
case(tu_hay_gap, "b a c", 3, expected=[("a", 1), ("b", 1), ("c", 1)])
case(tu_hay_gap, "x x y", 5, expected=[("x", 2), ("y", 1)])
case(tu_hay_gap, "", 2, expected=[])
```

```hint
Đếm bằng dict trước, rồi mới nghĩ tới sắp xếp.
```

```hint
`sorted(..., key=lambda cap: (-cap[1], cap[0]))` sắp theo số lần giảm dần, bằng nhau thì theo từ tăng dần.
```

````solution
```python
def tu_hay_gap(cau: str, k: int) -> list[tuple[str, int]]:
    dem: dict[str, int] = {}
    for tu in cau.lower().split():
        dem[tu] = dem.get(tu, 0) + 1
    xep = sorted(dem.items(), key=lambda cap: (-cap[1], cap[0]))
    return xep[:k]                # k lớn hơn số từ cũng không lỗi
```

`Counter(...).most_common(k)` trong module `collections` gần đúng, nhưng khi bằng số lần thì nó giữ thứ tự xuất hiện chứ không theo chữ cái. Đọc kỹ yêu cầu về trường hợp bằng nhau luôn đáng công.

Bước này là bước đầu của mọi hệ thống xử lý ngôn ngữ: chọn ra những từ hay gặp để làm **từ vựng**.
````
