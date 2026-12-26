---
title: Tổ tiên chung của hai commit
level: khó
track: thuat-toan
lesson: dong-lenh-va-git
minutes: 30
source: Lowest Common Ancestor of a Binary Tree <https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/>
---

Trước khi gộp hai nhánh, git phải tìm **bản chung gần nhất**: commit mà từ đó hai nhánh tách ra. Lịch sử là một đồ thị, mỗi commit ghi tên các commit đứng ngay trước nó. Commit gộp thì có hai cha.

Viết `to_tien_chung(cha, a, b)`, trong đó `cha[c]` là danh sách cha của commit `c` (commit đầu tiên có danh sách rỗng):

- Một commit được coi là tổ tiên của chính nó.
- Trả về các tổ tiên chung của `a` và `b` mà **không phải là tổ tiên của một tổ tiên chung nào khác**, xếp theo chữ cái. Thường chỉ có một, nhưng khi hai nhánh gộp chéo qua lại thì có thể có hai.

```example
to_tien_chung({"A": [], "B": ["A"], "C": ["B"], "D": ["B"]}, "C", "D")
# → ["B"]
```

`A` cũng là tổ tiên chung, nhưng nó là tổ tiên của `B` nên bị loại.

```starter
def to_tien_chung(cha: dict[str, list[str]], a: str, b: str) -> list[str]:
    ...
```

```tests
case(to_tien_chung, {"A": [], "B": ["A"], "C": ["B"], "D": ["B"]}, "C", "D", expected=["B"])
case(to_tien_chung, {"A": [], "B": ["A"], "C": ["B"]}, "A", "C", expected=["A"], label="một bên đứng ngay trên đường đi của bên kia")
case(to_tien_chung, {"A": [], "B": ["A"], "C": ["A"], "M": ["B", "C"], "D": ["C"]}, "M", "D", expected=["C"], label="có commit gộp")
case(to_tien_chung, {"A": [], "B": ["A"], "C": ["A"], "X": ["B", "C"], "Y": ["C", "B"]}, "X", "Y", expected=["B", "C"], label="gộp chéo, có hai đáp án")
case(to_tien_chung, {"A": [], "B": []}, "A", "B", expected=[], label="hai lịch sử không liên quan", hidden=True)
case(to_tien_chung, {"A": [], "B": ["A"]}, "B", "B", expected=["B"], label="cùng một commit", hidden=True)
case(to_tien_chung, {"c0": [], **{f"c{i}": [f"c{i - 1}"] for i in range(1, 20001)}, "n": ["c19000"]}, "c20000", "n", expected=["c19000"], label="lịch sử dài 20.000 commit", hidden=True)
```

```hint
Viết trước một hàm `moi_to_tien(c)` trả về tập mọi commit đi tới được từ `c` theo mũi tên cha, kể cả `c`. Dùng ngăn xếp thay cho đệ quy, vì lịch sử có thể dài hàng chục nghìn commit.
```

```hint
Giao hai tập là các tổ tiên chung. Loại đi những ai là tổ tiên của một người khác trong giao: mọi thứ đi tới được từ *cha* của một tổ tiên chung thì đều bị loại.
```

````solution
```python
def to_tien_chung(cha: dict[str, list[str]], a: str, b: str) -> list[str]:
    def di_toi(dau: list[str]) -> set[str]:
        thay, cho = set(), list(dau)
        while cho:
            c = cho.pop()
            if c not in thay:
                thay.add(c)
                cho.extend(cha[c])
        return thay

    chung = di_toi([a]) & di_toi([b])
    bi_loai = di_toi([p for c in chung for p in cha[c]])
    return sorted(chung - bi_loai)
```

Mỗi lần `di_toi` đi qua mỗi commit đúng một lần, nên cả bài là $O(V + E)$ với $V$ commit và $E$ mũi tên. Đệ quy ngây thơ sẽ chạm giới hạn 1.000 tầng của Python ngay ở dự án cỡ vừa.

Lệnh git tương ứng là `git merge-base --all a b`.
````
