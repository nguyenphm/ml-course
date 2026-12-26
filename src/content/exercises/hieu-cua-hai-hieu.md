---
title: Hiệu của hai hiệu và phép thử giả vờ
level: vừa
track: mle
lesson: ab-test-va-nhan-qua
minutes: 20
---

Một chi nhánh đổi cách làm từ một tuần nào đó, các chi nhánh khác thì không. Viết `did(dt, noi, moc)`:

- `dt`: mảng `(so_noi, so_tuan)`, doanh thu mỗi tuần. `noi`: số thứ tự chi nhánh có thay đổi. `moc`: tuần đầu tiên có thay đổi, đếm từ 0.
- Trả về hai số `(tac_dung, gia_vo)`.
- `tac_dung`: mức thay đổi trung bình trước và sau `moc` của `noi`, trừ đi **trung bình** mức thay đổi của các nơi còn lại.
- `gia_vo`: làm y như vậy nhưng chỉ dùng các tuần trước `moc`, và giả vờ thay đổi xảy ra ở tuần `moc // 2`. Con số này nên gần 0.

```example
did(np.array([[10.0, 10, 20, 20], [5, 5, 9, 9], [1, 1, 3, 3]]), 0, 2)
# → (7.0, 0.0)
```

```starter
import numpy as np


def did(dt: np.ndarray, noi: int, moc: int) -> tuple[float, float]:
    ...
```

```tests
import numpy as np

case(did, np.array([[10.0, 10, 20, 20], [5, 5, 9, 9], [1, 1, 3, 3]]), 0, 2, expected=(7.0, 0.0), tol=1e-9)
case(did, np.array([[1.0, 2, 3, 4, 5, 6], [0, 0, 0, 0, 0, 0]]), 0, 4, expected=(3.0, 2.0), tol=1e-9, label="vốn đã lớn nhanh hơn: phép giả vờ tố cáo")
case(did, np.array([[3.0, 3, 3, 3], [8, 8, 2, 2]]), 1, 2, expected=(-6.0, 0.0), tol=1e-9, label="nơi thay đổi nằm ở hàng cuối")
_t = np.arange(20)
_dt = np.array([[100.0], [250], [70], [180]]) + 3 * _t + 10 * np.sin(_t)
_dt[2, 12:] += 25
case(did, _dt, 2, 12, expected=(25.0, 0.0), tol=1e-8, label="mùa vụ chung bị trừ hết", hidden=True)
```

```hint
Viết một hàm nhỏ `mot_lan(bang, m)` trước: `doi = bang[:, m:].mean(axis=1) - bang[:, :m].mean(axis=1)`, rồi lấy `doi[noi]` trừ trung bình các phần tử còn lại. `np.delete(doi, noi)` bỏ một phần tử khỏi mảng.
```

````solution
```python
import numpy as np


def did(dt: np.ndarray, noi: int, moc: int) -> tuple[float, float]:
    def mot_lan(bang: np.ndarray, m: int) -> float:
        doi = bang[:, m:].mean(axis=1) - bang[:, :m].mean(axis=1)
        return float(doi[noi] - np.delete(doi, noi).mean())

    return mot_lan(dt, moc), mot_lan(dt[:, :moc], moc // 2)
```

Trừ lần một xóa chuyện nơi này vốn đông hơn nơi kia, trừ lần hai xóa mùa vụ chung. Con số giả vờ khác 0 rõ rệt nghĩa là các nơi vốn không đi song song, và con số chính không còn đáng tin.
````
