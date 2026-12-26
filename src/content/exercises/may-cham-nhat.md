---
title: Chia ngân sách độ trễ
level: dễ
track: mle
lesson: thiet-ke-he-thong-tinh-huong
minutes: 15
---

Một lượt tìm kiếm phải hỏi `n` máy và chờ đủ tất cả. Các máy độc lập với nhau, mỗi máy bị chậm với xác suất `p`.

Viết `ngan_sach(n, p, muc)` trả về một bộ hai số:

1. Xác suất cả lượt bị chậm, tức là có ít nhất một máy chậm.
2. Muốn số lượt chậm không quá phần `muc`, mỗi máy được phép chậm nhiều nhất là bao nhiêu?

```example
round(ngan_sach(100, 0.01, 0.01)[0], 3)
# → 0.634
```

```starter
def ngan_sach(n: int, p: float, muc: float) -> tuple[float, float]:
    ...
```

```tests
case(lambda: ngan_sach(100, 0.01, 0.01), expected=(0.6339676587267709, 0.00010049830824165884), tol=1e-9)
case(lambda: ngan_sach(1, 0.2, 0.05), expected=(0.2, 0.05), tol=1e-12, label="chỉ có một máy")
case(lambda: ngan_sach(20, 0.005, 0.1), expected=(0.09538951972538245, 0.005254174069468931), tol=1e-9, label="hai mươi máy")
case(lambda: ngan_sach(50, 0.0, 0.5), expected=(0.0, 0.013767295506640798), tol=1e-9, label="máy không bao giờ chậm", hidden=True)
```

```hint
Tính xác suất *không máy nào chậm* trước, rồi lấy 1 trừ đi.
```

```hint
Câu 2 là giải $1 - (1 - p)^n = m$ theo $p$, tức là lấy căn bậc $n$.
```

````solution
```python
def ngan_sach(n: int, p: float, muc: float) -> tuple[float, float]:
    return 1 - (1 - p) ** n, 1 - (1 - muc) ** (1 / n)
```

Với 100 máy, muốn 99% số lượt nhanh thì mỗi máy phải nhanh ở 99,99% số lần. Đòi từng máy tốt hơn mãi rất tốn kém. Vì vậy người ta giảm số máy mỗi lượt phải hỏi, hoặc gửi thêm một bản tới máy dự phòng.
````
