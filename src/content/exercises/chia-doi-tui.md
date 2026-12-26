---
title: Hai túi nặng bằng nhau
level: vừa
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 25
source: Last Stone Weight II <https://leetcode.com/problems/last-stone-weight-ii/>
---

Bạn có một đống đồ, món thứ `i` nặng `nang[i]` lạng, muốn chia hết vào hai túi sao cho hai bên chênh nhau ít nhất.

Viết `chenh_it_nhat(nang)` trả về độ chênh nhỏ nhất. Nếu chia đều được thì kết quả là 0.

```example
chenh_it_nhat([1, 5, 11, 5])
# → 0
```

```starter
def chenh_it_nhat(nang: list[int]) -> int:
    ...
```

```tests
case(chenh_it_nhat, [1, 5, 11, 5], expected=0)
case(chenh_it_nhat, [1, 2, 3, 5], expected=1)
case(chenh_it_nhat, [10], expected=10, label="chỉ có một món")
case(chenh_it_nhat, [8, 7, 6, 5, 4], expected=0, label="tham lam bốc món nặng trước thì ra 2")
case(chenh_it_nhat, [3, 3, 3], expected=3)
case(chenh_it_nhat, list(range(1, 201)), expected=0, label="200 món", hidden=True)
case(chenh_it_nhat, [1000] * 99 + [1], expected=999, label="99 món nặng và một món nhẹ", hidden=True)
```

```hint
Túi thứ nhất nặng `s` thì túi thứ hai nặng `tong - s`. Vậy chỉ cần biết: những tổng `s` nào **có thể** tạo ra được từ một nhóm món đồ?
```

```hint
Giữ một tập các tổng tạo được. Gặp món nặng `n` thì mỗi tổng cũ `s` sinh thêm `s + n`. Bắt đầu với tập chỉ có số 0.
```

````solution
```python
def chenh_it_nhat(nang: list[int]) -> int:
    tong = sum(nang)
    duoc = {0}                        # các tổng tạo được cho túi thứ nhất
    for n in nang:
        duoc |= {s + n for s in duoc}
    return min(abs(tong - 2 * s) for s in duoc)
```

Có $2^n$ cách chia, nhưng số **tổng** khác nhau không bao giờ vượt quá tổng cân nặng. Đó là lý do quy hoạch động thắng: nó gộp mọi cách chia cho cùng một tổng thành một.

Có một mẹo nhanh hơn nữa: coi một số nguyên thật dài là tập hợp, bit thứ `s` bằng 1 nghĩa là tạo được tổng `s`. Khi đó thêm một món chỉ là `bit |= bit << n`.

Bài toán chia việc cho hai GPU sao cho xong gần như cùng lúc chính là bài này. Chỉ khác là khi có nhiều máy, người ta chấp nhận cách tham lam gần đúng.
````
