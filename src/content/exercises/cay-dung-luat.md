---
title: Cây này xếp đúng luật chưa?
level: vừa
track: thuat-toan
lesson: cau-truc-du-lieu
minutes: 25
source: Validate Binary Search Tree <https://leetcode.com/problems/validate-binary-search-tree/>
---

Một nút của cây là bộ ba `(khoa, trai, phai)`, nhánh trống là `None`. Cây tìm kiếm phải theo luật: với mỗi nút, **mọi** khóa bên trái nhỏ hơn nó, **mọi** khóa bên phải lớn hơn nó. Không có khóa trùng.

Viết `dung_luat(cay)` trả về `True` nếu cả cây theo đúng luật. Cây rỗng (`None`) là đúng luật.

```example
dung_luat((5, (2, None, None), (8, None, None)))
# → True
dung_luat((5, (2, None, (6, None, None)), (8, None, None)))
# → False
```

Ở ví dụ hai, 6 lớn hơn 2 nên đứng bên phải 2 là đúng, nhưng nó lại nằm trong nhánh trái của 5.

```starter
def dung_luat(cay: tuple | None) -> bool:
    ...
```

```tests
def la(k):
    return (k, None, None)
def thang(n):
    """Cây n khóa, cân bằng, dựng từ dãy tăng dần."""
    def dung(a, b):
        if a >= b:
            return None
        g = (a + b) // 2
        return (g, dung(a, g), dung(g + 1, b))
    return dung(0, n)
case(dung_luat, (5, la(2), la(8)), expected=True)
case(dung_luat, (5, (2, None, la(6)), la(8)), expected=False, label="cháu nằm sai nhánh của ông")
case(dung_luat, None, expected=True, label="cây rỗng")
case(dung_luat, (5, la(5), None), expected=False, label="khóa trùng")
case(dung_luat, (5, la(7), la(8)), expected=False, label="con trái lớn hơn cha")
case(dung_luat, (50, (20, la(10), la(40)), (80, la(60), la(90))), expected=True)
case(dung_luat, (50, (20, la(10), la(40)), (80, la(45), la(90))), expected=False, label="45 nằm bên phải của 50", hidden=True)
case(dung_luat, thang(3000), expected=True, label="3.000 khóa", hidden=True)
case(dung_luat, (0, la(-1), la(1)), expected=True, label="có số 0 và số âm", hidden=True)
```

```hint
So mỗi nút với con của nó là chưa đủ. Mỗi nút phải nằm trong một *khoảng* do mọi ông bà của nó đặt ra.
```

```hint
Viết hàm phụ `kiem(nut, thap, cao)`. Sang trái thì trần hạ xuống bằng khóa hiện tại, sang phải thì sàn nâng lên bằng khóa hiện tại. Lúc đầu là `-inf` và `inf`.
```

````solution
```python
def dung_luat(cay: tuple | None) -> bool:
    def kiem(nut, thap, cao):
        if nut is None:
            return True
        khoa, trai, phai = nut
        return (thap < khoa < cao and kiem(trai, thap, khoa)
                and kiem(phai, khoa, cao))

    return kiem(cay, float("-inf"), float("inf"))
```

Còn một cách khác: duyệt cây theo thứ tự trái, giữa, phải. Cây đúng luật thì dãy khóa nhận được phải tăng dần. Hai cách đều đi qua mỗi nút một lần.

Bài này là ví dụ đẹp cho một loại lỗi trong phỏng vấn: cách làm đầu tiên nghĩ ra (so với con trực tiếp) đúng với mọi ví dụ nhỏ, và sai ở tầng thứ ba. Hãy tập thói quen tự nghĩ ra ví dụ phá code của mình trước khi nói "em xong rồi".
````
