---
title: Cầu dao cho một dịch vụ hay chết
level: vừa
track: mle
lesson: thiet-ke-he-thong-tinh-huong
minutes: 20
---

Dịch vụ gợi ý đang chết. Gọi tiếp chỉ làm khách chờ lâu hơn và làm nó khó đứng dậy hơn. **Cầu dao** đếm số lần hỏng *liên tiếp*, đủ `toi_da` lần thì ngắt: trong `nghi` giây sau đó, không cho lượt nào đi qua. Hết `nghi` giây thì cho đi thử lại. Lượt thử thành công thì cầu dao đóng và đếm lại từ 0. Lượt thử hỏng thì ngắt tiếp `nghi` giây nữa, tính từ lúc hỏng.

Viết class `CauDao` với ba hàm:

- `__init__(self, toi_da, nghi)`;
- `cho_qua(self, luc)`: trả về `True` nếu lúc `luc` (giây) được phép gọi dịch vụ;
- `bao(self, luc, duoc)`: gọi sau mỗi lượt đã đi qua, `duoc` là `True` nếu dịch vụ trả lời được.

Mỗi lần chỉ có một lượt gọi, nên không cần lo chuyện nhiều lượt cùng đi thử.

```example
cd = CauDao(toi_da=2, nghi=10)
cd.bao(0, False); cd.bao(1, False)
[cd.cho_qua(5), cd.cho_qua(11)]
# → [False, True]
```

```starter
class CauDao:
    def __init__(self, toi_da: int, nghi: float):
        ...

    def cho_qua(self, luc: float) -> bool:
        ...

    def bao(self, luc: float, duoc: bool) -> None:
        ...
```

```tests
def chay(toi_da, nghi, su_kien):
    cd, ra = CauDao(toi_da, nghi), []
    for luc, duoc in su_kien:
        qua = cd.cho_qua(luc)
        ra.append(qua)
        if qua: cd.bao(luc, duoc)
    return ra
case(chay, 3, 10, [(0, False), (1, False), (2, False), (3, True), (11, True), (12, False), (13, True)], expected=[True, True, True, False, False, True, False], label="hỏng 3 lần thì ngắt, thử lại mà hỏng thì ngắt tiếp")
case(chay, 2, 5, [(0, False), (1, True), (2, False), (3, True), (4, False)], expected=[True, True, True, True, True], label="chỉ đếm số lần hỏng liên tiếp")
case(chay, 2, 5, [(0, False), (1, False), (6, True), (7, False), (8, True)], expected=[True, True, True, True, True], label="thử lại thành công thì đếm lại từ 0")
case(chay, 1, 3, [(0, False), (2, True), (3, False), (5, True), (6, True), (7, True)], expected=[True, False, True, False, True, True], label="thời gian nghỉ tính từ lần hỏng gần nhất", hidden=True)
```

```hint
Chỉ cần nhớ hai thứ: số lần hỏng liên tiếp, và lúc ngắt gần nhất (hoặc `None` khi cầu dao đang đóng).
```

```hint
Sau khi hết thời gian nghỉ, số lần hỏng vẫn đang bằng `toi_da`. Vì vậy chỉ cần hỏng thêm một lần là ngắt lại ngay.
```

````solution
```python
class CauDao:
    def __init__(self, toi_da: int, nghi: float):
        self.toi_da, self.nghi = toi_da, nghi
        self.so_hong = 0
        self.luc_ngat = None          # None: cầu dao đang đóng

    def cho_qua(self, luc: float) -> bool:
        return self.luc_ngat is None or luc - self.luc_ngat >= self.nghi

    def bao(self, luc: float, duoc: bool) -> None:
        if duoc:
            self.so_hong, self.luc_ngat = 0, None
            return
        self.so_hong += 1
        if self.so_hong >= self.toi_da:
            self.luc_ngat = luc
```

Trong hệ thống thật có nhiều lượt gọi cùng lúc, nên khi hết thời gian nghỉ phải đánh dấu "đang có một lượt đi thử", nếu không cả nghìn lượt cùng ùa vào dịch vụ vừa mới tỉnh.
````
