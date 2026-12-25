---
title: Liệt kê mọi tập con
level: vừa
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 20
source: Subsets <https://leetcode.com/problems/subsets/>
---

Cho list `items` không có phần tử trùng. Trả về mọi tập con, kể cả tập rỗng. Thứ tự các tập con tùy bạn, nhưng trong mỗi tập con phải giữ đúng thứ tự như trong `items`.

Ví dụ `["a", "b"]` có 4 tập con: `[]`, `["a"]`, `["b"]`, `["a", "b"]`.

```starter
def subsets(items: list) -> list[list]:
    # Viết code của bạn ở đây
    ...
```

```tests
def xep(items):
    return sorted(subsets(items), key=lambda s: (len(s), s))
case(xep, ["a", "b"], expected=[[], ["a"], ["b"], ["a", "b"]], label="subsets(['a', 'b']) sau khi sắp xếp")
case(xep, [], expected=[[]], label="subsets([])")
case(xep, [1, 2, 3], expected=[[], [1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]], label="subsets([1, 2, 3]) sau khi sắp xếp")
case(lambda n: len(subsets(list(range(n)))), 12, expected=4096, label="số tập con của 12 phần tử")
```

```hint
Với mỗi phần tử có đúng hai lựa chọn: lấy hoặc không lấy. Vậy $n$ phần tử có bao nhiêu tập con?
```

```hint
Thêm từng phần tử một: danh sách tập con mới gồm các tập con cũ, cộng với các tập con cũ có gắn thêm phần tử đó.
```

````solution
```python
def subsets(items: list) -> list[list]:
    ket_qua = [[]]
    for x in items:
        ket_qua += [s + [x] for s in ket_qua]    # mỗi bước nhân đôi
    return ket_qua
```

Có $2^n$ tập con. Với 20 đặc trưng, muốn thử mọi cách chọn đặc trưng cho mô hình thì phải huấn luyện hơn một triệu lần. Vì vậy trong thực tế người ta thêm bớt từng đặc trưng chứ không thử hết.
````
