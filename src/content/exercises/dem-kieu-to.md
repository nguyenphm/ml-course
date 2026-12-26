---
title: Đoạn thẳng tô được bao nhiêu kiểu?
level: vừa
track: toan-ung-dung
lesson: overfitting-va-danh-gia-mo-hinh
minutes: 20
---

Có `n` điểm khác nhau trên một trục số. Mỗi mô hình là một đoạn $[a, b]$: điểm nằm trong đoạn thì tô 1, nằm ngoài thì tô 0. Đoạn cũng có thể không chứa điểm nào.

Viết `dem_kieu(diem)` trả về **số kiểu tô khác nhau** mà các đoạn tạo ra được. Nếu con số này bằng $2^n$ thì họ mô hình "tô được mọi kiểu". Thử với 2 điểm rồi 3 điểm, bạn sẽ biết số chiều VC của họ các đoạn thẳng.

```example
[dem_kieu([1, 2]), dem_kieu([1, 2, 3])]
# → [4, 7]
```

```starter
def dem_kieu(diem: list[float]) -> int:
    ...
```

```tests
case(dem_kieu, [1, 2], expected=4, label="2 điểm: đủ cả 4 kiểu")
case(dem_kieu, [1, 2, 3], expected=7, label="3 điểm: thiếu mất một kiểu trong 8")
case(dem_kieu, [3, 1, 7, 5], expected=11, label="thứ tự nhập vào không quan trọng")
case(dem_kieu, [2.5], expected=2, label="một điểm")
case(dem_kieu, list(range(200)), expected=20101, label="200 điểm, đừng thử hết 2 mũ 200 kiểu", hidden=True)
```

```hint
Chỉ có các điểm mới quan trọng, nên chỉ cần xét những đoạn bắt đầu ở một điểm và kết thúc ở một điểm.
```

```hint
Chọn điểm đầu và điểm cuối, có thể trùng nhau: $n(n+1)/2$ cách. Đừng quên kiểu toàn số 0.
```

````solution
```python
def dem_kieu(diem: list[float]) -> int:
    n = len(diem)
    return n * (n + 1) // 2 + 1
```

Với 3 điểm, kiểu không làm được là 1, 0, 1: đoạn nào chứa hai điểm ngoài thì cũng chứa điểm giữa. Vậy số chiều VC của họ các đoạn là 2. Để ý thêm: khi $n$ lớn, số kiểu chỉ tăng theo $n^2$ chứ không theo $2^n$. Đó chính là lý do học được từ dữ liệu: các mẫu huấn luyện sớm loại bỏ gần hết những kiểu tô sai.
````
