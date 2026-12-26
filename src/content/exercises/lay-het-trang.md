---
title: Lấy hết các trang
level: vừa
track: python-co-ban
lesson: lay-du-lieu-tu-web-va-api
minutes: 25
---

Máy chủ trả dữ liệu từng trang. Gọi `hoi(None)` để lấy trang đầu, `hoi(tiep)` để lấy trang sau. Mỗi trang là một `dict` gồm `"tin"` (danh sách các `dict` có khóa `"ma"`) và `"tiep"` (con trỏ của trang sau, `None` là hết).

Viết `lay_het(hoi, toi_da)` trả về danh sách mọi tin theo thứ tự gặp:

- Tin có `"ma"` đã gặp thì bỏ qua.
- `hoi` có thể ném `ConnectionError`. Khi đó hỏi lại **cùng con trỏ đó**. Hỏng `toi_da` lần **liên tiếp** thì để lỗi ném ra ngoài.

```example
lay_het(lambda sau: {"tin": [{"ma": 1}, {"ma": 2}], "tiep": None}, 3)
# → [{"ma": 1}, {"ma": 2}]
```

```starter
from collections.abc import Callable


def lay_het(hoi: Callable, toi_da: int) -> list[dict]:
    ...
```

```tests
def may_chu(trang, hong=()):
    """trang: dict con trỏ -> (các mã, con trỏ sau). hong: các lượt gọi bị rớt mạng."""
    luot = [0]
    def hoi(sau):
        luot[0] += 1
        if luot[0] in hong:
            raise ConnectionError("rớt mạng")
        ma, tiep = trang[sau]
        return {"tin": [{"ma": m} for m in ma], "tiep": tiep}
    return hoi
def cac_ma(trang, hong, toi_da):
    return [t["ma"] for t in lay_het(may_chu(trang, hong), toi_da)]
BA = {None: ([9, 8], "a"), "a": ([7, 6], "b"), "b": ([5], None)}
case(cac_ma, BA, (), 3, expected=[9, 8, 7, 6, 5], label="ba trang, mạng tốt")
case(cac_ma, BA, (2, 3), 3, expected=[9, 8, 7, 6, 5], label="rớt mạng hai lần liền rồi có lại")
case(cac_ma, {None: ([9, 8], 1), 1: ([8, 7], None)}, (), 3, expected=[9, 8, 7], label="tin 8 xuất hiện ở hai trang")
case(cac_ma, BA, (2, 3, 4), 3, raises=ConnectionError, label="hỏng ba lần liên tiếp thì thôi")
case(cac_ma, BA, (1, 2, 4, 5), 3, expected=[9, 8, 7, 6, 5], label="thành công thì đếm lại từ đầu", hidden=True)
case(cac_ma, {None: ([1], 0), 0: ([2], None)}, (), 1, expected=[1, 2], label="con trỏ bằng 0 vẫn là còn trang", hidden=True)
case(cac_ma, {None: ([], "x"), "x": ([3], None)}, (), 1, expected=[3], label="trang giữa chừng bị trống", hidden=True)
```

```hint
Dùng `while True`: hỏi, cất tin, xem `tiep`. Kiểm tra `tiep is None` chứ đừng viết `if not tiep`, vì con trỏ có thể là số 0.
```

```hint
Giữ một biến đếm số lần hỏng liên tiếp. Hỏi được thì đặt về 0. Trong `except`, tăng lên 1, tới `toi_da` thì gõ `raise` trần để ném lại đúng lỗi cũ.
```

````solution
```python
from collections.abc import Callable


def lay_het(hoi: Callable, toi_da: int) -> list[dict]:
    kq, da_gap, sau, hong = [], set(), None, 0
    while True:
        try:
            trang = hoi(sau)
        except ConnectionError:
            hong += 1
            if hong >= toi_da:
                raise
            continue
        hong = 0
        for tin in trang["tin"]:
            if tin["ma"] not in da_gap:
                da_gap.add(tin["ma"])
                kq.append(tin)
        sau = trang["tiep"]
        if sau is None:
            return kq
```

Code thật thì thêm `time.sleep` trước `continue`, chờ lâu dần và có xê dịch.

Nên thêm một chốt nữa: nếu máy chủ trả về con trỏ y hệt lần trước, vòng lặp này chạy mãi. Một câu `if trang["tiep"] == sau: raise RuntimeError(...)` cứu bạn khỏi việc gọi một triệu lượt trong đêm.
````
