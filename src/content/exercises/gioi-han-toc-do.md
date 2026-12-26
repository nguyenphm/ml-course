---
title: Giới hạn số lần gọi API
level: vừa
track: mle
lesson: serving-va-toi-uu-inference
minutes: 15
---

"Xô token": xô chứa tối đa `suc_chua` token, ban đầu đầy, mỗi giây được rót thêm `toc_do` token (không quá sức chứa). Mỗi yêu cầu lấy 1 token, hết token thì bị từ chối.

Viết class `XoToken` với `__init__(self, suc_chua, toc_do)` và `cho_phep(self, luc)` trả về `True`/`False`. `luc` là thời điểm tính bằng giây, không giảm giữa các lần gọi.

```example
xo = XoToken(suc_chua=2, toc_do=1.0)
[xo.cho_phep(t) for t in (0, 0, 0.5, 1.0, 1.2)]
# → [True, True, False, True, False]
```

```starter
class XoToken:
    def __init__(self, suc_chua: int, toc_do: float):
        ...

    def cho_phep(self, luc: float) -> bool:
        ...
```

```tests
def chay(suc_chua, toc_do, cac_luc):
    xo = XoToken(suc_chua, toc_do); return [xo.cho_phep(t) for t in cac_luc]
case(chay, 2, 1.0, [0, 0, 0], expected=[True, True, False], label="hai lần liền được, lần ba thì không")
case(chay, 2, 1.0, [0, 0, 0.5, 1.0, 1.2], expected=[True, True, False, True, False], label="chờ đủ một giây có thêm một token")
case(chay, 3, 10.0, [0, 100, 100, 100, 100], expected=[True, True, True, True, False], label="chờ lâu cũng không quá sức chứa")
case(chay, 1, 0.5, [5, 6, 7, 8, 9], expected=[True, False, True, False, True], label="yêu cầu đầu tiên đến ở giây thứ 5", hidden=True)
```

```hint
Không cần đồng hồ chạy ngầm. Mỗi lần được gọi, tính số token rót thêm từ lần gọi trước tới giờ.
```

```hint
Bị từ chối vẫn phải ghi lại số token và thời điểm, nếu không phần rót thêm bị tính sai.
```

````solution
```python
class XoToken:
    def __init__(self, suc_chua: int, toc_do: float):
        self.suc_chua, self.toc_do = suc_chua, toc_do
        self.con = float(suc_chua)
        self.lan_truoc = None

    def cho_phep(self, luc: float) -> bool:
        if self.lan_truoc is not None:
            them = (luc - self.lan_truoc) * self.toc_do
            self.con = min(self.suc_chua, self.con + them)
        self.lan_truoc = luc
        if self.con >= 1:
            self.con -= 1
            return True
        return False
```

Không cần chương trình nào chạy ngầm để rót token. Chỉ cần nhớ lần gọi trước là lúc nào, rồi rót bù một lần cho cả quãng vừa qua. Hàm `min` giữ cho người vắng cả ngày không tích được một đống token rồi gọi dồn.

Lỗi hay gặp: chỉ ghi lại `lan_truoc` khi cho phép. Bị từ chối mà không ghi thì quãng thời gian đó được rót hai lần.
````
