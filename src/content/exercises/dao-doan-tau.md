---
title: Đảo một đoàn tàu
level: dễ
track: thuat-toan
lesson: cau-truc-du-lieu
minutes: 20
source: Reverse Linked List <https://leetcode.com/problems/reverse-linked-list/>
---

Danh sách liên kết giống một đoàn tàu: mỗi toa chở một giá trị và chỉ biết **toa ngay sau** nó. Toa cuối có `sau = None`.

Viết `dao(dau)` nhận toa đầu, quay ngược mọi khớp nối rồi trả về toa đầu mới. Không tạo thêm toa, chỉ đổi `sau` của các toa đang có. Đoàn tàu rỗng (`None`) thì trả về `None`.

```example
ra_list(dao(tu_list([1, 2, 3])))
# → [3, 2, 1]
```

Hai hàm `tu_list` và `ra_list` có sẵn, chúng chỉ đổi qua lại giữa list thường và đoàn tàu để bạn dễ kiểm tra.

```starter
class Toa:
    def __init__(self, gia_tri, sau=None):
        self.gia_tri, self.sau = gia_tri, sau


def tu_list(ds):
    dau = None
    for x in reversed(ds):
        dau = Toa(x, dau)
    return dau


def ra_list(toa):
    ds = []
    while toa:
        ds.append(toa.gia_tri)
        toa = toa.sau
    return ds


def dao(dau: Toa | None) -> Toa | None:
    ...
```

```tests
def thu(ds):
    return ra_list(dao(tu_list(ds)))
def cung_toa(ds):
    """Các toa sau khi đảo phải chính là các toa cũ, không phải bản sao."""
    dau, cu = tu_list(ds), set()
    t = dau
    while t:
        cu.add(id(t))
        t = t.sau
    moi, t = set(), dao(dau)
    while t and len(moi) <= len(cu):
        moi.add(id(t))
        t = t.sau
    return moi == cu
case(thu, [1, 2, 3], expected=[3, 2, 1])
case(thu, [], expected=[], label="đoàn tàu rỗng")
case(thu, ["một toa"], expected=["một toa"])
case(thu, [1, 2], expected=[2, 1], label="hai toa")
case(cung_toa, [4, 5, 6, 7], expected=True, label="không tạo toa mới")
case(thu, list(range(5000)), expected=list(range(4999, -1, -1)), label="5.000 toa, đệ quy sẽ hết chỗ", hidden=True)
```

```hint
Đi từ đầu tới cuối, ở mỗi toa đổi `sau` cho nó chỉ về toa *ngay trước*. Muốn vậy phải nhớ toa trước là ai.
```

```hint
Đổi `sau` xong là mất đường đi tiếp. Vì thế phải cất toa kế tiếp vào một biến **trước khi** đổi.
```

````solution
```python
class Toa:
    def __init__(self, gia_tri, sau=None):
        self.gia_tri, self.sau = gia_tri, sau


def tu_list(ds):
    dau = None
    for x in reversed(ds):
        dau = Toa(x, dau)
    return dau


def ra_list(toa):
    ds = []
    while toa:
        ds.append(toa.gia_tri)
        toa = toa.sau
    return ds


def dao(dau: Toa | None) -> Toa | None:
    truoc, nay = None, dau
    while nay:
        ke = nay.sau  # cất đường đi tiếp
        nay.sau = truoc  # quay khớp nối lại
        truoc, nay = nay, ke
    return truoc
```

Ba biến, một lượt đi, không tốn thêm bộ nhớ. Khi vòng lặp dừng, `nay` đã rơi khỏi đuôi tàu, còn `truoc` đứng ở toa cuối cũ, chính là toa đầu mới.

Mẹo cho mọi bài danh sách liên kết: vẽ ba cái ô và các mũi tên ra giấy, rồi dời từng mũi tên theo đúng thứ tự các dòng code. Gần như mọi lỗi đều là đứt đường đi tiếp vì quên cất nó lại.
````
