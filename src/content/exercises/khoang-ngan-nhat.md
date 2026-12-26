---
title: Khoảng ngắn nhất chứa 95%
level: vừa
track: toan-ung-dung
lesson: suy-luan-bayes
minutes: 20
---

Bạn có một danh sách các giá trị rút từ posterior. Cắt 2,5% ở mỗi đầu là một cách lấy khoảng khả tín. Khi phân phối lệch hẳn về một bên, cách hay hơn là lấy **khoảng ngắn nhất** vẫn chứa đủ phần trăm mong muốn (tên tiếng Anh là highest density interval).

Viết `khoang_ngan_nhat(mau, phan)` trả về `(đầu, cuối)`: hai giá trị trong `mau` sao cho khoảng từ đầu tới cuối chứa ít nhất `phan` tổng số giá trị và ngắn nhất có thể. Nhiều khoảng ngắn bằng nhau thì lấy khoảng nằm bên trái nhất. Danh sách có ít nhất một phần tử.

```example
khoang_ngan_nhat([5, 1, 2, 3, 2, 9, 2, 3, 1, 30], 0.8)
# → (1, 5)
```

```starter
def khoang_ngan_nhat(mau: list[float], phan: float) -> tuple[float, float]:
    ...
```

```tests
case(khoang_ngan_nhat, [5, 1, 2, 3, 2, 9, 2, 3, 1, 30], 0.8, expected=(1, 5))
case(khoang_ngan_nhat, [1, 2, 3, 4], 0.5, expected=(1, 2), label="bằng nhau thì lấy bên trái")
case(khoang_ngan_nhat, [4.0], 0.95, expected=(4.0, 4.0), label="chỉ có một giá trị")
case(khoang_ngan_nhat, [1.0, 1.0, 1.0, 8.0], 0.75, expected=(1.0, 1.0), label="nhiều giá trị trùng nhau")
case(khoang_ngan_nhat, [-__import__("math").log(1 - (i + 0.5) / 2000) for i in range(2000)], 0.95, expected=(0.00025003, 2.99074473), tol=1e-6, label="phân phối lệch: khoảng dồn sát về 0", hidden=True)
```

```hint
Sắp xếp trước. Khoảng cần chứa $c = \lceil \mathrm{phan} \cdot n \rceil$ giá trị, nên nó bắt đầu ở vị trí `i` và kết thúc ở vị trí `i + c - 1`. Chỉ việc trượt `i` rồi chọn chỗ ngắn nhất.
```

````solution
```python
import math


def khoang_ngan_nhat(mau: list[float], phan: float) -> tuple[float, float]:
    x = sorted(mau)
    # trừ một chút để 0.8 * 10 không bị làm tròn lên thành 9
    c = math.ceil(phan * len(x) - 1e-9)
    i = min(range(len(x) - c + 1), key=lambda i: x[i + c - 1] - x[i])
    return x[i], x[i + c - 1]
```

Ở phép thử cuối, phân phối dồn hết về phía 0. Cắt đều hai đầu sẽ bỏ mất đúng những giá trị dễ xảy ra nhất, còn khoảng ngắn nhất thì bắt đầu ngay sát 0. Với đường cong cân đối, hai cách cho kết quả gần như nhau.
````
