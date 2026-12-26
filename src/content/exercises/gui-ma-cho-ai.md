---
title: Gửi mã cho ai?
level: vừa
track: mle
lesson: ab-test-va-nhan-qua
minutes: 20
---

Mô hình uplift chấm cho mỗi khách một điểm: gửi mã thì họ chi *thêm* bao nhiêu. Không khách nào có đủ hai kết quả để so, nên ta kiểm tra theo **nhóm**, trên dữ liệu của một lần gửi mã ngẫu nhiên.

Viết `tac_dung_theo_nhom(diem, duoc_gui, chi, k)`:

1. Xếp khách theo `diem` từ cao xuống thấp. Bằng điểm thì giữ thứ tự ban đầu.
2. Chia thành `k` nhóm liền nhau bằng `np.array_split`.
3. Trong mỗi nhóm, lấy trung bình `chi` của người được gửi trừ trung bình của người không được gửi. Nhóm nào thiếu hẳn một bên thì ghi `None`.

```example
diem = [9, 8, 7, 6, 1, 2, 3, 4]
duoc_gui = [1, 0, 1, 0, 1, 0, 1, 0]
chi = [50, 20, 40, 10, 12, 10, 11, 13]
tac_dung_theo_nhom(diem, duoc_gui, chi, 2)
# → [30.0, 0.0]
```

Nhóm điểm cao chi thêm 30, nhóm điểm thấp chẳng thêm gì. Mô hình xếp hạng đúng.

```starter
import numpy as np


def tac_dung_theo_nhom(diem: list[float], duoc_gui: list[int],
                       chi: list[float], k: int) -> list:
    ...
```

```tests
case(tac_dung_theo_nhom, [9, 8, 7, 6, 1, 2, 3, 4], [1, 0, 1, 0, 1, 0, 1, 0], [50, 20, 40, 10, 12, 10, 11, 13], 2, expected=[30.0, 0.0], tol=1e-9)
case(tac_dung_theo_nhom, [1, 2, 3, 4], [1, 1, 0, 0], [5, 5, 5, 5], 2, expected=[None, None], label="nhóm thiếu hẳn một bên")
case(tac_dung_theo_nhom, [0.3, 0.1, 0.2], [1, 0, 1], [10, 4, 8], 1, expected=[5.0], tol=1e-9, label="một nhóm là hiệu hai trung bình")
case(tac_dung_theo_nhom, [5, 4, 3, 2, 1], [1, 0, 0, 1, 0], [9, 3, 1, 6, 2], 2, expected=[7.0, 4.0], tol=1e-9, label="chia không đều")
case(tac_dung_theo_nhom, [5, 5, 5, 5], [1, 0, 1, 0], [4, 1, 2, 2], 2, expected=[3.0, 0.0], tol=1e-9, label="bằng điểm thì giữ thứ tự", hidden=True)
```

```hint
`np.argsort(-diem, kind="stable")` cho thứ tự từ cao xuống thấp mà không đảo những khách bằng điểm.
```

````solution
```python
import numpy as np


def tac_dung_theo_nhom(diem: list[float], duoc_gui: list[int],
                       chi: list[float], k: int) -> list:
    thu_tu = np.argsort(-np.asarray(diem, float), kind="stable")
    gui = np.asarray(duoc_gui, bool)[thu_tu]
    tien = np.asarray(chi, float)[thu_tu]
    ket_qua = []
    for g, t in zip(np.array_split(gui, k), np.array_split(tien, k)):
        if g.all() or not g.any():
            ket_qua.append(None)  # không có ai để so
        else:
            ket_qua.append(float(t[g].mean() - t[~g].mean()))
    return ket_qua
```

Dãy kết quả phải **giảm dần** thì điểm uplift mới đáng tin. Nếu nhóm đầu và nhóm cuối như nhau, gửi theo mô hình cũng chẳng hơn gì gửi ngẫu nhiên.

Mỗi nhóm nhỏ thì con số rung mạnh, nên hãy kèm khoảng tin cậy bootstrap khi báo cáo.
````
