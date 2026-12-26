---
title: Gộp ký hiệu theo luật CTC
level: vừa
track: deep-learning
lesson: am-thanh-va-giong-noi
minutes: 20
---

Mô hình nghe tiếng nói đưa ra bảng xác suất `P` có shape `(T, V)`: mỗi khung thời gian một hàng, mỗi ký hiệu một cột. Chuỗi `ky_hieu` dài `V` cho biết cột nào là chữ gì, và cột 0 luôn là ô trống.

Để làm phụ đề, ta cần cả câu chữ lẫn lúc mỗi chữ vang lên. Viết `doc_ctc(P, ky_hieu)` trả về bộ `(cau, khung)`:

1. Mỗi khung lấy ký hiệu có xác suất cao nhất.
2. Các ký hiệu giống nhau đứng liền nhau gộp làm một, rồi bỏ ô trống.
3. `cau` là chuỗi còn lại. `khung` là list cùng độ dài, ghi số thứ tự của khung đầu tiên ứng với từng chữ.

```example
P = np.eye(4)[[0, 1, 1, 0, 2, 3, 3]]
doc_ctc(P, "-ABC")
# → ("ABC", [1, 4, 5])
```

```starter
import numpy as np


def doc_ctc(P: np.ndarray, ky_hieu: str) -> tuple[str, list[int]]:
    ...
```

```tests
import numpy as np
E = np.eye(4)
case(doc_ctc, E[[0, 1, 1, 0, 2, 3, 3]], "-ABC", expected=("ABC", [1, 4, 5]))
case(doc_ctc, E[[1, 1, 0, 1, 2, 2]], "-ABC", expected=("AAB", [0, 3, 4]), label="chữ đôi có ô trống chen giữa")
case(doc_ctc, E[[1, 1, 1, 1]], "-ABC", expected=("A", [0]), label="một chữ kéo dài")
case(doc_ctc, E[[0, 0, 0]], "-ABC", expected=("", []), label="không ai nói gì")
case(doc_ctc, np.array([[0.4, 0.35, 0.25], [0.3, 0.45, 0.25], [0.34, 0.33, 0.33], [0.1, 0.2, 0.7]]), "-xy", expected=("xy", [1, 3]), label="xác suất thật, không phải 0 và 1")
rng = np.random.default_rng(5)
ma = np.repeat([0, 3, 0, 1, 2, 2, 0, 2, 3, 0], 3)
Q = E[ma] * 0.6 + rng.random((30, 4)) * 0.3
Q = Q / Q.sum(axis=1, keepdims=True)
case(doc_ctc, Q, "-ABC", expected=("CABBC", [3, 9, 12, 21, 24]), label="mỗi chữ kéo dài ba khung", hidden=True)
```

```hint
`P.argmax(axis=1)` cho ký hiệu của từng khung. Sau đó đi từng khung và nhớ ký hiệu của khung ngay trước.
```

```hint
Một khung sinh ra chữ mới khi nó khác khung trước **và** nó không phải ô trống. Hãy so với khung trước, đừng so với chữ vừa viết, nếu không chữ đôi sẽ bị nuốt mất.
```

````solution
```python
import numpy as np


def doc_ctc(P: np.ndarray, ky_hieu: str) -> tuple[str, list[int]]:
    ma = P.argmax(axis=1)
    moi = np.append(True, ma[1:] != ma[:-1])  # khác khung ngay trước
    khung = np.flatnonzero(moi & (ma != 0))
    return "".join(ky_hieu[k] for k in ma[khung]), khung.tolist()
```

Nhân số khung với bước nhảy là ra thời gian. Mô hình trong bài nhảy 20 ms mỗi khung, nên chữ ở khung 85 vang lên lúc 1,7 giây.

Cách chọn từng khung một như thế này nhanh nhưng chưa phải tốt nhất. Câu có xác suất cao nhất đôi khi được cộng dồn từ nhiều cách xếp nhỏ, mà không cách nào đứng đầu ở từng khung. Muốn tìm nó thì dùng [beam search](/practice/tim-chum) kiểu riêng cho CTC, thường kèm một mô hình ngôn ngữ để chọn câu nghe có lý hơn.
````
