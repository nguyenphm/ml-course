---
title: Xô thẻ
level: vừa
track: mle
lesson: lay-du-lieu-tu-web-va-api
minutes: 25
---

Giờ bạn đứng ở phía máy chủ. Muốn khách gọi trung bình không quá `toc_do` lượt mỗi giây, nhưng vẫn cho phép thỉnh thoảng gọi dồn một chút. Cách phổ biến nhất là **xô thẻ** (token bucket):

- Xô chứa tối đa `suc_chua` thẻ, lúc đầu đầy.
- Mỗi giây có thêm `toc_do` thẻ rơi vào xô, rơi đều và liên tục. Xô đầy thì thẻ tràn ra ngoài.
- Mỗi lượt gọi cần **một thẻ nguyên**. Có thì lấy một thẻ và được phục vụ, không có thì bị từ chối và không mất gì.

Viết `xo_the(luc, suc_chua, toc_do)`: `luc` là danh sách thời điểm gọi (giây, tăng dần, lượt đầu xem như lúc xô đang đầy). Trả về danh sách `True` hoặc `False`.

```example
xo_the([0, 0, 0, 0.5, 1.0], 2, 1)
# → [True, True, False, False, True]
```

Lúc 0 giây lấy hết 2 thẻ. Tới 0,5 giây mới có nửa thẻ. Tới 1 giây thì đủ một thẻ.

```starter
def xo_the(luc: list[float], suc_chua: int, toc_do: float) -> list[bool]:
    ...
```

```tests
case(xo_the, [0, 0, 0, 0.5, 1.0], 2, 1, expected=[True, True, False, False, True])
case(xo_the, [0, 0.1, 0.2, 0.3], 1, 10, expected=[True, True, True, True], label="gọi đúng nhịp thì không ai bị từ chối")
case(xo_the, [0, 0, 100, 100, 100], 2, 1, expected=[True, True, True, True, False], label="chờ lâu cũng chỉ đầy xô")
case(xo_the, [], 3, 1, expected=[], label="không ai gọi")
case(xo_the, [5, 5, 5, 6, 7, 7], 3, 0.5, expected=[True, True, True, False, True, False], label="lượt đầu tới lúc 5 giây", hidden=True)
case(xo_the, [i * 0.1 for i in range(100)], 5, 2, expected=[(i < 6) or i % 5 == 0 for i in range(100)], label="gọi 10 lượt mỗi giây, chỉ được 2", hidden=True)
```

```hint
Không cần mô phỏng từng giây. Mỗi khi có lượt gọi, tính số thẻ đã rơi thêm từ lượt trước: `(luc[i] - luc[i - 1]) * toc_do`, rồi chặn ở `suc_chua`.
```

```hint
Cộng dồn số thực thì `0.1 * 10` có thể ra `0.9999999999`. So với `1 - 1e-9` thay vì so với `1`.
```

````solution
```python
def xo_the(luc: list[float], suc_chua: int, toc_do: float) -> list[bool]:
    the, truoc, kq = float(suc_chua), None, []
    for t in luc:
        if truoc is not None:
            the = min(suc_chua, the + (t - truoc) * toc_do)
        truoc = t
        duoc = the >= 1 - 1e-9
        the -= duoc  # True tính là 1
        kq.append(duoc)
    return kq
```

Mỗi khách chỉ cần nhớ hai con số: còn mấy thẻ, và lần gọi trước là lúc nào. Vì vậy một máy chủ giữ được xô cho hàng triệu khách. Cách đếm số lượt trong một cửa sổ trượt thì chính xác hơn, nhưng phải nhớ thời điểm của từng lượt.
````
