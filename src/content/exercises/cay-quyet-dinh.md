---
title: Cây quyết định hoàn chỉnh
level: khó
track: ml-tu-dau
lesson: cay-quyet-dinh-va-ensemble
minutes: 45
---

Bài [Câu hỏi tốt nhất của cây quyết định](/practice/chia-nut-tot-nhat) tìm một câu hỏi. Giờ hãy hỏi tiếp trong từng nhánh cho tới khi thành cả cây.

Viết hai hàm:

- `trong_cay(X, y, sau)` trả về cây. `y` gồm 0 và 1, `sau` là chiều sâu tối đa (0 nghĩa là chỉ có một lá).
- `doan(cay, X)` trả về danh sách nhãn đoán.

Luật chọn: ở mỗi nút, thử mọi cột và mọi ngưỡng là điểm giữa hai giá trị kề nhau, lấy cách chia làm **Gini trung bình có trọng số** của hai nhánh nhỏ nhất. Hòa thì lấy cột nhỏ hơn, rồi ngưỡng nhỏ hơn. Mẫu có giá trị `<=` ngưỡng đi sang trái. Dừng khi hết chiều sâu, khi mọi nhãn giống nhau, hoặc khi không còn cách chia nào. Lá đoán nhãn đa số, hòa thì đoán 0. Cây được biểu diễn thế nào là tùy bạn.

```example
doan(trong_cay([[1], [2], [8], [9]], [0, 0, 1, 1], 1), [[0], [5], [6]])
# → [0, 0, 1]
```

```starter
import numpy as np


def trong_cay(X, y, sau: int):
    ...


def doan(cay, X) -> list[int]:
    ...
```

```tests
import numpy as np


def hoc_roi_doan(X, y, sau, moi):
    return list(doan(trong_cay(X, y, sau), moi))


VUONG = [[0, 0], [0, 1], [1, 0], [1, 1]]
case(hoc_roi_doan, [[1], [2], [8], [9]], [0, 0, 1, 1], 1, [[0], [5], [6]], expected=[0, 0, 1])
case(hoc_roi_doan, [[1], [2], [3]], [0, 1, 1], 0, [[1], [9]], expected=[1, 1], label="sâu 0: chỉ đoán nhãn đa số")
case(hoc_roi_doan, VUONG, [0, 0, 0, 1], 2, VUONG, expected=[0, 0, 0, 1], label="phép VÀ cần hai tầng")
case(hoc_roi_doan, VUONG, [0, 1, 1, 0], 2, VUONG, expected=[0, 1, 1, 0], label="phép XOR, tầng đầu chưa giảm được Gini")
case(hoc_roi_doan, [[5, 1], [5, 2]], [0, 1], 3, [[5, 0], [5, 9]], expected=[0, 1], label="cột đầu không chia được")
case(hoc_roi_doan, [[3], [3]], [0, 1], 5, [[3]], expected=[0], label="hết cách chia, hòa thì đoán 0")
rng = np.random.default_rng(0)
A = rng.uniform(size=(400, 3))
b = ((A[:, 0] > 0.5) ^ (A[:, 2] > 0.3)).astype(int)
case(hoc_roi_doan, A, b, 6, A, check=lambda r: np.mean(np.array(r) == b) > 0.97, label="400 mẫu, 3 cột", hidden=True)
```

```hint
Hàm đệ quy: nếu phải dừng thì trả về một lá, ví dụ một số nguyên. Nếu không thì tìm câu hỏi tốt nhất, chia dữ liệu làm hai, gọi lại chính nó cho mỗi nửa với `sau - 1`, rồi trả về `(cot, nguong, trai, phai)`.
```

```hint
Đừng đòi Gini phải giảm mới chịu chia. Với XOR, câu hỏi đầu tiên không làm Gini giảm chút nào, nhưng không có nó thì không tới được câu thứ hai.
```

```hint
Khi đoán: đi từ gốc, còn là bộ bốn thì so giá trị với ngưỡng rồi rẽ, gặp số nguyên thì đó là câu trả lời.
```

````solution
```python
import numpy as np


def gini(y) -> float:
    p = np.mean(y)
    return 2 * p * (1 - p)


def trong_cay(X, y, sau: int):
    X, y = np.asarray(X, float), np.asarray(y)
    la = int(np.sum(y) * 2 > len(y))               # nhãn đa số, hòa ra 0
    if sau == 0 or y.min() == y.max():
        return la
    tot = None
    for j in range(X.shape[1]):
        gt = np.unique(X[:, j])
        for nguong in (gt[:-1] + gt[1:]) / 2:
            trai = X[:, j] <= nguong
            p = trai.mean()                        # phần mẫu sang trái
            g = p * gini(y[trai]) + (1 - p) * gini(y[~trai])
            if tot is None or g < tot[0] - 1e-12:  # hòa thì giữ cái trước
                tot = g, j, nguong, trai
    if tot is None:
        return la
    _, j, nguong, trai = tot
    return (j, nguong, trong_cay(X[trai], y[trai], sau - 1),
            trong_cay(X[~trai], y[~trai], sau - 1))


def doan(cay, X) -> list[int]:
    kq = []
    for x in X:
        nut = cay
        while isinstance(nut, tuple):
            j, nguong, trai, phai = nut
            nut = trai if x[j] <= nguong else phai
        kq.append(nut)
    return kq
```

Vậy là bạn đã viết xong thứ nằm bên trong random forest: chỉ cần trồng vài trăm cây như vậy, mỗi cây trên một mẫu bốc lại có hoàn lại và mỗi nút chỉ xét vài cột ngẫu nhiên, rồi bỏ phiếu.

Thư viện nhanh hơn nhờ một mẹo: sắp xếp cột một lần rồi quét từ trái sang phải, mỗi bước chỉ chuyển một mẫu sang nhánh trái và sửa hai con số đếm, thay vì tính lại Gini từ đầu.
````
