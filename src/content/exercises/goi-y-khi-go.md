---
title: Gợi ý khi đang gõ
level: vừa
track: thuat-toan
lesson: cau-truc-du-lieu
minutes: 30
source: Search Suggestions System <https://leetcode.com/problems/search-suggestions-system/>
---

Ô tìm kiếm của một trang bán hàng có sẵn bảng `luot`: mỗi cụm từ đã được tìm bao nhiêu lần. Khách gõ từng chữ, và sau **mỗi chữ** trang phải gợi ý ngay.

Viết class `GoiY`:

- `GoiY(luot, k)` chuẩn bị dữ liệu.
- `.go(dau)` trả về tối đa `k` cụm từ bắt đầu bằng `dau`, xếp theo số lượt tìm giảm dần, bằng nhau thì theo thứ tự bảng chữ cái.

`.go` sẽ được gọi rất nhiều lần, nên đừng duyệt lại cả bảng ở mỗi lần gọi.

```example
GoiY({"đèn pin": 9, "đèn xe": 30, "đèn ngủ": 9, "dép": 50}, 2).go("đèn")
# → ["đèn xe", "đèn ngủ"]
```

```starter
class GoiY:
    def __init__(self, luot: dict[str, int], k: int) -> None:
        ...

    def go(self, dau: str) -> list[str]:
        ...
```

```tests
LUOT = {"đèn pin": 9, "đèn xe": 30, "đèn ngủ": 9, "dép": 50, "đ": 1}
def hoi(luot, k, dau):
    return GoiY(luot, k).go(dau)
def nhieu_lan(n, lan):
    """n cụm từ, hỏi lan lượt. Duyệt cả bảng mỗi lượt thì sẽ quá lâu."""
    g = GoiY({f"xe {i:05d}": i % 97 for i in range(n)}, 3)
    dem = 0
    for i in range(lan):
        dem += len(g.go(f"xe {i % 100:02d}"))
    return dem, g.go("xe 1")
case(hoi, LUOT, 2, "đèn", expected=["đèn xe", "đèn ngủ"], label="bằng lượt thì theo bảng chữ cái")
case(hoi, LUOT, 5, "đ", expected=["đèn xe", "đèn ngủ", "đèn pin", "đ"], label="ít hơn k cụm thì trả hết")
case(hoi, LUOT, 3, "áo", expected=[], label="không có gì khớp")
case(hoi, LUOT, 1, "", expected=["dép"], label="chưa gõ gì thì gợi ý cụm hay tìm nhất")
case(nhieu_lan, 20000, 20000, expected=(12000, ["xe 10087", "xe 10184", "xe 10281"]), label="20.000 cụm từ, 20.000 lượt gõ", hidden=True)
```

```hint
Mỗi cụm từ dài `m` chữ có `m + 1` phần đầu (kể cả chuỗi rỗng). Với mỗi phần đầu, có thể chuẩn bị sẵn danh sách `k` cụm tốt nhất.
```

```hint
Sắp xếp mọi cụm từ theo `(-lượt, cụm)` **một lần**, rồi thêm lần lượt vào danh sách của từng phần đầu. Danh sách nào đủ `k` thì không thêm nữa. Vì đã sắp xếp trước nên cụm vào trước luôn tốt hơn.
```

````solution
```python
class GoiY:
    def __init__(self, luot: dict[str, int], k: int) -> None:
        self.san: dict[str, list[str]] = {}
        for cum in sorted(luot, key=lambda c: (-luot[c], c)):
            for dai in range(len(cum) + 1):
                ds = self.san.setdefault(cum[:dai], [])
                if len(ds) < k:
                    ds.append(cum)

    def go(self, dau: str) -> list[str]:
        return self.san.get(dau, [])
```

Đây là trie được trải phẳng ra: thay vì cây lồng nhau, mỗi nút (mỗi phần đầu) là một khóa trong `dict` và mang theo sẵn đáp án. Mỗi lần gõ chỉ tốn một lần tra. Đổi lại là tốn bộ nhớ, vì mỗi cụm từ có thể được nhắc ở nhiều phần đầu.

Dữ liệu thật còn phải nghĩ tới chữ không dấu ("den" ra "đèn"), gõ sai, và lượt tìm đổi theo giờ. Khi đó bảng này được tính lại mỗi đêm, phần đổi nhanh thì cộng thêm sau.
````
