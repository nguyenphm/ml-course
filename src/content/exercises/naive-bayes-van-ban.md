---
title: Lọc spam bằng naive Bayes
level: khó
track: ml-tu-dau
lesson: knn-naive-bayes-svm
minutes: 22
---

Mỗi văn bản là một list từ, nhãn là chuỗi bất kỳ. Viết `hoc(van_ban, nhan)` trả về mô hình (kiểu gì tùy bạn), và `doan(mo_hinh, tu)` trả về nhãn có điểm cao nhất:

$$
\log P(c) + \sum_{t} \log \frac{\text{count}(t, c) + 1}{\text{total}(c) + V}
$$

$V$ là số từ khác nhau trong toàn bộ dữ liệu. Từ chưa từng thấy lúc học thì bỏ qua.

```example
van_ban = [["trúng", "thưởng"], ["họp", "lúc", "ba", "giờ"]]
mo_hinh = hoc(van_ban, ["spam", "thường"])
doan(mo_hinh, ["thưởng", "lớn"])
# → "spam"
```

```starter
import math
from collections import Counter


def hoc(van_ban: list[list[str]], nhan: list[str]):
    ...


def doan(mo_hinh, tu: list[str]) -> str:
    ...
```

```tests
_vb = [["trúng", "thưởng", "ngay"], ["nhận", "thưởng", "miễn", "phí"], ["họp", "lúc", "ba", "giờ"], ["gửi", "báo", "cáo", "họp"], ["ăn", "trưa", "nhé"]]
_nh = ["spam", "spam", "thường", "thường", "thường"]
def phan_loai(tu):
    return doan(hoc(_vb, _nh), tu)
case(phan_loai, ["trúng", "thưởng"], expected="spam")
case(phan_loai, ["báo", "cáo", "họp"], expected="thường")
case(phan_loai, ["xyz"], expected="thường", label="chỉ có từ lạ: chọn lớp đông hơn")
case(phan_loai, ["thưởng", "họp", "miễn", "phí"], expected="spam", hidden=True)
case(phan_loai, ["họp"] * 500 + ["thưởng"], expected="thường", label="văn bản dài 501 từ, không bị tràn về 0", hidden=True)
```

```hint
Với mỗi lớp giữ một `Counter` các từ. Số văn bản của lớp cho ra $P(c)$.
```

````solution
```python
import math
from collections import Counter


def hoc(van_ban: list[list[str]], nhan: list[str]):
    dem = {c: Counter() for c in set(nhan)}
    for tu, c in zip(van_ban, nhan):
        dem[c].update(tu)
    tu_dien = set().union(*dem.values())
    return dem, Counter(nhan), tu_dien


def doan(mo_hinh, tu: list[str]) -> str:
    dem, so_vb, tu_dien = mo_hinh

    def diem(c: str) -> float:
        tong = sum(dem[c].values()) + len(tu_dien)
        d = math.log(so_vb[c] / sum(so_vb.values()))
        return d + sum(
            math.log((dem[c][t] + 1) / tong) for t in tu if t in tu_dien
        )

    return max(dem, key=diem)
```

Cộng logarit thay vì nhân xác suất: tích của 500 số nhỏ hơn 1 bị tràn về 0, và khi đó lớp nào cũng 0 điểm. Lấy log không làm đổi thứ tự hơn thua, nên kết quả vẫn đúng.

Cộng 1 vào mỗi số đếm để một từ chưa có trong lớp không kéo cả tích về 0. Đã cộng 1 cho từng từ thì mẫu số phải cộng $V$, nếu không tổng xác suất vượt quá 1. Lỗi hay gặp: lấy $V$ là số từ của riêng một lớp, trong khi phải là số từ khác nhau của **toàn bộ** dữ liệu.
````
