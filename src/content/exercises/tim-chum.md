---
title: Tìm theo chùm
level: khó
track: deep-learning
lesson: mo-hinh-chuoi-rnn-lstm
minutes: 40
---

Khi sinh câu, chọn từ có xác suất cao nhất ở từng bước chưa chắc ra câu có xác suất cao nhất. **Beam search** giữ lại `k` câu dở dang tốt nhất ở mỗi bước.

Viết `tim_chum(ke_tiep, k, toi_da)`:

- `ke_tiep(cau)` nhận một tuple các từ đã viết, trả về dict `{tu: xac_suat}` cho từ tiếp theo. Từ `"."` nghĩa là hết câu.
- Bắt đầu từ câu rỗng `()`. Mỗi bước, nối thêm mọi từ có thể vào mọi câu dở dang, rồi giữ `k` câu có tổng log xác suất cao nhất, tính chung cả câu vừa kết thúc lẫn câu còn dở. Câu kết thúc bằng `"."` thì cất sang một bên, không viết tiếp.
- Dừng sau `toi_da` bước, hoặc khi không còn câu dở dang nào.

Trả về cặp `(cau, log_xac_suat)` của câu **đã kết thúc** có tổng log xác suất cao nhất. Không có câu nào kết thúc thì trả về `None`.

```example
BANG = {(): {"a": 0.6, "b": 0.4},
        ("a",): {"x": 0.5, "y": 0.5},
        ("b",): {"x": 0.9, "y": 0.1}}


def ke_tiep(cau):
    return BANG.get(cau, {".": 1.0})


tim_chum(ke_tiep, 1, 5)
# → (("a", "x", "."), math.log(0.30))

tim_chum(ke_tiep, 2, 5)
# → (("b", "x", "."), math.log(0.36))
```

Với `k = 1`, bước đầu chỉ giữ lại *a*, nên câu cuối có xác suất 0,6 × 0,5 = 0,30. Với `k = 2` thì *b* còn sống tới bước sau, và câu bắt đầu bằng *b* có xác suất 0,4 × 0,9 = 0,36.

```starter
import math


def tim_chum(ke_tiep, k: int, toi_da: int):
    ...
```

```tests
import math

BANG = {(): {"a": 0.6, "b": 0.4}, ("a",): {"x": 0.5, "y": 0.5}, ("b",): {"x": 0.9, "y": 0.1}}


def ke(cau):
    return BANG.get(cau, {".": 1.0})


def thua(cau):
    return {".": 0.5, "a": 0.3, "b": 0.2}


def mai(cau):
    return {"a": 1.0}


case(tim_chum, ke, 1, 5, expected=(("a", "x", "."), math.log(0.3)), tol=1e-9, label="k = 1 là tham lam")
case(tim_chum, ke, 2, 5, expected=(("b", "x", "."), math.log(0.36)), tol=1e-9, label="k = 2 tìm ra câu tốt hơn")
case(tim_chum, thua, 3, 6, expected=((".",), math.log(0.5)), tol=1e-9, label="câu ngắn nhất lại có xác suất cao nhất")
case(tim_chum, mai, 2, 4, expected=None, label="không câu nào kết thúc kịp")
case(tim_chum, ke, 2, 2, expected=None, label="hết số bước")


def dai(cau):
    if len(cau) >= 30:
        return {".": 1.0}
    return {str(i): (i + 1) / 55 for i in range(10)}


case(tim_chum, dai, 5, 40, check=lambda r: r[0] == ("9",) * 30 + (".",) and abs(r[1] - 30 * math.log(10 / 55)) < 1e-9, label="câu 30 từ, mỗi bước 10 lựa chọn", hidden=True)
```

```hint
Giữ một danh sách `do_dang` gồm các cặp `(cau, diem)`, ban đầu là `[((), 0.0)]`. Mỗi bước sinh ra mọi ứng viên `(cau + (tu,), diem + math.log(p))`, sắp xếp theo điểm rồi cắt lấy `k`.
```

```hint
Trong `k` ứng viên giữ lại, câu nào kết thúc bằng `"."` thì chuyển sang danh sách `xong`. Bỏ qua các từ có xác suất 0 để khỏi lấy log của 0.
```

````solution
```python
import math


def tim_chum(ke_tiep, k: int, toi_da: int):
    do_dang, xong = [((), 0.0)], []
    for _ in range(toi_da):
        ung_vien = [(cau + (tu,), diem + math.log(p))
                    for cau, diem in do_dang
                    for tu, p in ke_tiep(cau).items() if p > 0]
        ung_vien.sort(key=lambda x: -x[1])
        do_dang = []
        for cau, diem in ung_vien[:k]:
            (xong if cau[-1] == "." else do_dang).append((cau, diem))
        if not do_dang:
            break
    return max(xong, key=lambda x: x[1], default=None)
```

Ca thứ ba là một bệnh có thật: mỗi từ viết thêm chỉ làm xác suất giảm, nên beam search *thích câu ngắn*. Cách chữa thường dùng là chia điểm cho độ dài mũ một số quanh 0,6 tới 1, như công thức phạt độ dài trong bài học.

Dịch máy và nhận dạng giọng nói vẫn dùng beam search, vì ở đó gần như chỉ có một câu đúng. Trò chuyện thì không: câu có xác suất cao nhất thường là câu nhạt nhất, nên người ta [lấy mẫu](/practice/lay-mau-token).
````
