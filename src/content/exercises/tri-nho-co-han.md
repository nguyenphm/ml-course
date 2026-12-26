---
title: Trí nhớ có hạn dùng
level: vừa
track: python-co-ban
lesson: python-nang-cao
minutes: 30
---

Hỏi tỉ giá qua API rất chậm, mà tỉ giá thì vài phút mới đổi. Ta muốn nhớ kết quả, nhưng chỉ nhớ trong một thời hạn.

Viết `nho_co_han(han, dong_ho)`, một decorator **có tham số**:

- Gọi lại với cùng tham số trong vòng `han` giây kể từ lần **tính** gần nhất thì trả về kết quả cũ, không gọi hàm thật.
- Đủ `han` giây trở lên thì gọi lại hàm thật rồi nhớ kết quả mới.
- `dong_ho()` trả về giờ hiện tại, tính bằng giây. Truyền đồng hồ vào thay vì gọi `time.time()` để kiểm thử được mà không phải ngồi chờ.
- Hàm được bọc phải giữ nguyên tên (`__name__`).

Các hàm được bọc chỉ nhận tham số theo vị trí.

```example
nho_co_han(60, lambda: 0)(abs)(-5)
# → 5
```

```starter
def nho_co_han(han: float, dong_ho):
    ...
```

```tests
def dien(han, cac_luot):
    """cac_luot: list (giờ, tham số). Trả về (các kết quả, số lần gọi thật)."""
    gio, that = [0], [0]
    @nho_co_han(han, lambda: gio[0])
    def ti_gia(tien):
        that[0] += 1
        return f"{tien}-{that[0]}"
    kq = []
    for t, tien in cac_luot:
        gio[0] = t
        kq.append(ti_gia(tien))
    return kq, that[0]
def ten_ham():
    @nho_co_han(5, lambda: 0)
    def ti_gia(tien):
        return tien
    return ti_gia.__name__
case(dien, 60, [(0, "USD"), (59, "USD"), (60, "USD"), (61, "USD")], expected=(["USD-1", "USD-1", "USD-2", "USD-2"], 2), label="hết hạn đúng ở giây 60")
case(dien, 60, [(0, "USD"), (1, "EUR"), (2, "USD")], expected=(["USD-1", "EUR-2", "USD-1"], 2), label="mỗi loại tiền nhớ riêng")
case(ten_ham, expected="ti_gia", label="giữ tên hàm gốc")
case(dien, 10, [(0, "A"), (9, "A"), (18, "A"), (19, "A")], expected=(["A-1", "A-1", "A-2", "A-2"], 2), label="hạn tính từ lần tính, không phải lần đọc", hidden=True)
case(dien, 10, [(i, "A") for i in range(100)], expected=([f"A-{i // 10 + 1}" for i in range(100)], 10), hidden=True)
```

```hint
Ba tầng hàm: `nho_co_han` nhận cài đặt, trả về decorator. Decorator nhận hàm, trả về hàm bọc. Hàm bọc nhận tham số thật.
```

```hint
Mỗi bộ tham số nhớ hai thứ: kết quả, và lúc tính ra nó. `functools.wraps(f)` lo phần giữ tên.
```

````solution
```python
from functools import wraps


def nho_co_han(han: float, dong_ho):
    def goi(f):
        san = {}  # tham số -> (lúc tính, kết quả)

        @wraps(f)
        def boc(*tham_so):
            nay = dong_ho()
            if tham_so in san and nay - san[tham_so][0] < han:
                return san[tham_so][1]
            kq = f(*tham_so)
            san[tham_so] = (nay, kq)
            return kq

        return boc

    return goi
```

Thời hạn này trong nghề gọi là **TTL** (time to live). Chọn TTL là chọn giữa hai thứ khó chịu: ngắn thì gọi API nhiều, dài thì khách thấy số cũ.

Code thật còn cần hai việc nữa. Mục hết hạn phải bị dọn đi, nếu không `san` phình mãi. Và khi một mục được hỏi nhiều vừa hết hạn, đừng để một nghìn khách cùng chạy đi tính lại một lúc.
````
