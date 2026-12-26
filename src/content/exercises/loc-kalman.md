---
title: Bộ lọc Kalman một chiều
level: vừa
track: toan-ung-dung
lesson: suy-luan-bayes
minutes: 20
---

GPS của xe đạp mỗi giây báo một vị trí, lúc lệch bên này lúc lệch bên kia. Bộ lọc Kalman giữ một **niềm tin** về vị trí thật, dạng phân phối chuẩn có trung bình `m` và phương sai `v`, rồi mỗi giây làm hai việc:

1. **Đoán**: xe có thể đã nhúc nhích, nên bớt chắc chắn đi. Phương sai tăng thêm `q`.
2. **Sửa**: thấy số đo `z` với phương sai nhiễu `r`. Tính $k = \dfrac{v}{v + r}$, rồi $m \leftarrow m + k\,(z - m)$ và $v \leftarrow (1 - k)\,v$.

Viết `loc_kalman(do, m0, v0, q, r)` trả về danh sách `m` sau mỗi số đo. Có lúc xe chui hầm và mất tín hiệu, số đo là `None`: khi đó chỉ làm bước đoán.

```example
loc_kalman([110, 110, 110, 110], 100, 16, 0, 64)
# → [102.0, 103.3333, 104.2857, 105.0]
loc_kalman([10, 12], 8, 4, 1, 5)
# → [9.0, 10.2353]
```

```starter
def loc_kalman(do: list, m0: float, v0: float,
               q: float, r: float) -> list[float]:
    ...
```

```tests
case(loc_kalman, [110, 110, 110, 110], 100, 16, 0, 64, expected=[102.0, 103.33333333333333, 104.28571428571429, 105.0], tol=1e-9)
case(loc_kalman, [10, 12], 8, 4, 1, 5, expected=[9.0, 10.235294117647058], tol=1e-9)
case(loc_kalman, [10, None, 10], 0, 1, 1, 2, expected=[5.0, 5.0, 8.0], tol=1e-9, label="mất tín hiệu thì đứng yên, nhưng sau đó tin số đo hơn")
case(loc_kalman, [None, None], 7, 1, 1, 1, expected=[7, 7], tol=1e-9, label="chưa có số đo nào")
case(loc_kalman, [0, 0, 0, 10, 10, 10], 0, 1, 1, 1, expected=[0.0, 0.0, 0.0, 6.181818181818182, 8.541666666666666, 9.442970822281167], tol=1e-9, label="xe chạy thật, bộ lọc đuổi theo", hidden=True)
case(loc_kalman, [], 1, 1, 1, 1, expected=[], label="danh sách trống", hidden=True)
```

```hint
`v` phải tăng thêm `q` ở **mọi** giây, kể cả giây mất tín hiệu. Đó là lý do sau khi ra khỏi hầm, bộ lọc tin số đo mới nhiều hơn.
```

````solution
```python
def loc_kalman(do: list, m0: float, v0: float,
               q: float, r: float) -> list[float]:
    m, v, ket_qua = m0, v0, []
    for z in do:
        v += q  # đoán: thời gian trôi, bớt chắc
        if z is not None:
            k = v / (v + r)  # tin số đo tới đâu
            m += k * (z - m)
            v *= 1 - k
        ket_qua.append(m)
    return ket_qua
```

Ví dụ đầu có `q = 0`, nên đây chính là phép cập nhật chuẩn–chuẩn trong bài Suy luận Bayes, làm từng số đo một thay vì làm một lần: bốn số đo 110 kéo niềm tin từ 100 về đúng 105.

`q` lớn thì bộ lọc nhanh nhẹn nhưng rung theo nhiễu, `q` nhỏ thì êm nhưng đuổi theo chậm. Điện thoại, máy bay không người lái và cả tàu Apollo đều chạy những phiên bản nhiều chiều của đúng vài dòng này.
````
