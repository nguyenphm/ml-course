---
title: Quán 5 sao mà chỉ có hai lượt chấm
level: dễ
track: toan-ung-dung
lesson: uoc-luong-mle-va-map
minutes: 15
---

Quán A được 5,0 sao với 2 lượt chấm. Quán B được 4,7 sao với 800 lượt. Xếp theo điểm trung bình thì quán A đứng đầu, mà ai cũng thấy vô lý.

Cách chữa: coi như mỗi quán đã có sẵn `m` lượt chấm "ảo" ở mức trung bình của cả thành phố, rồi mới cộng lượt chấm thật vào.

Viết `xep_hang(quan, m)`: `quan` là danh sách các bộ `(ten, tong_sao, so_luot)`. Mức trung bình của thành phố là tổng mọi sao chia cho tổng mọi lượt. Trả về danh sách tên quán, điểm đã chỉnh cao đứng trước, bằng điểm thì tên đứng trước theo bảng chữ cái.

```example
xep_hang([("A", 10, 2), ("B", 3760, 800), ("C", 1200, 400)], 20)
# → ['B', 'A', 'C']
```

```starter
def xep_hang(quan: list[tuple[str, float, int]], m: float) -> list[str]:
    ...
```

```tests
case(xep_hang, [("A", 10, 2), ("B", 3760, 800), ("C", 1200, 400)], 20, expected=["B", "A", "C"])
case(xep_hang, [("A", 10, 2), ("B", 3760, 800), ("C", 1200, 400)], 0, expected=["A", "B", "C"], label="không có lượt ảo nào thì về lại trung bình thường")
case(xep_hang, [("mới mở", 0, 0), ("dở", 200, 100), ("ngon", 450, 100)], 10, expected=["ngon", "mới mở", "dở"], label="quán chưa ai chấm đứng giữa")
case(xep_hang, [("b", 8, 2), ("a", 8, 2)], 5, expected=["a", "b"], label="bằng điểm")
case(xep_hang, [("A", 10, 2), ("B", 3760, 800), ("C", 1200, 400)], 10**9, check=lambda r: sorted(r) == ["A", "B", "C"], label="rất nhiều lượt ảo", hidden=True)
```

```hint
Điểm đã chỉnh là $\dfrac{m \mu + s}{m + n}$, với $\mu$ là mức trung bình của thành phố, $s$ là tổng số sao và $n$ là số lượt chấm của quán.
```

```hint
Với `m = 0` và quán chưa ai chấm thì mẫu số bằng 0. Bài này không thử trường hợp đó, nhưng code thật thì phải nghĩ tới.
```

````solution
```python
def xep_hang(quan: list[tuple[str, float, int]], m: float) -> list[str]:
    mu = sum(sao for _, sao, _ in quan) / sum(n for _, _, n in quan)

    def diem(q: tuple[str, float, int]) -> float:
        _, sao, n = q
        return (m * mu + sao) / (m + n)

    return [q[0] for q in sorted(quan, key=lambda q: (-diem(q), q[0]))]
```

Đây là ước lượng MAP với niềm tin ban đầu "quán nào cũng cỡ trung bình thành phố, cho tới khi có bằng chứng". Quán ít lượt chấm bị kéo mạnh về trung bình, quán nhiều lượt thì gần như không bị kéo.

Chọn `m` thế nào? Hỏi: "Cần bao nhiêu lượt chấm thì mình mới tin điểm của một quán ngang với tin mức trung bình?" Hoặc để dữ liệu tự trả lời, như phần Bayes thực nghiệm trong bài [Suy luận Bayes](/lesson/suy-luan-bayes).
````
