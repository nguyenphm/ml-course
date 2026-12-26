---
title: Ba hồ sơ, một người
level: vừa
track: thuat-toan
lesson: cau-truc-du-lieu
minutes: 30
source: Accounts Merge <https://leetcode.com/problems/accounts-merge/>
---

Cửa hàng có nhiều hồ sơ khách, mỗi hồ sơ là một list các mã liên lạc: số điện thoại, email, tài khoản Zalo. Hai hồ sơ có **chung ít nhất một mã** là của cùng một người. Tính chất này bắc cầu: hồ sơ A chung số với B, B chung email với C, thì cả ba là một người.

Viết `gop_khach(ho_so)` trả về danh sách các nhóm. Mỗi nhóm là list các vị trí hồ sơ tăng dần, các nhóm xếp theo vị trí nhỏ nhất. Hồ sơ không có mã nào là một người riêng.

```example
gop_khach([["0901", "lan@a.vn"], ["0777"], ["ngoclan@b.vn", "0901"], ["ngoclan@b.vn"]])
# → [[0, 2, 3], [1]]
```

```starter
def gop_khach(ho_so: list[list[str]]) -> list[list[int]]:
    ...
```

```tests
case(gop_khach, [["0901", "lan@a.vn"], ["0777"], ["ngoclan@b.vn", "0901"], ["ngoclan@b.vn"]], expected=[[0, 2, 3], [1]])
case(gop_khach, [["a"], ["b"], ["c"], ["a", "b", "c"]], expected=[[0, 1, 2, 3]], label="hồ sơ cuối nối ba người lại làm một")
case(gop_khach, [[], []], expected=[[0], [1]], label="không có mã nào")
case(gop_khach, [], expected=[], label="không có hồ sơ")
case(gop_khach, [["x"], ["x"], ["y"], ["z", "y"]], expected=[[0, 1], [2, 3]])
case(gop_khach, [[f"p{i}", f"p{i + 1}"] for i in range(20000)], expected=[list(range(20000))], label="chuỗi bắc cầu dài 20.000 hồ sơ", hidden=True)
```

```hint
Dùng union-find với `n` phần tử là các hồ sơ. Một `dict` nhớ mỗi mã được thấy lần đầu ở hồ sơ nào, gặp lại mã đó thì gộp hai hồ sơ.
```

```hint
Cách khác là coi hồ sơ và mã là các điểm của một đồ thị rồi loang. Nhớ dùng stack hoặc queue thay cho đệ quy, vì chuỗi bắc cầu có thể rất dài.
```

````solution
```python
def gop_khach(ho_so: list[list[str]]) -> list[list[int]]:
    cha = list(range(len(ho_so)))

    def goc(x: int) -> int:
        while cha[x] != x:
            cha[x] = cha[cha[x]]
            x = cha[x]
        return x

    chu_cu: dict[str, int] = {}  # mã -> hồ sơ đầu tiên có mã đó
    for i, cac_ma in enumerate(ho_so):
        for ma in cac_ma:
            if ma in chu_cu:
                cha[goc(i)] = goc(chu_cu[ma])
            else:
                chu_cu[ma] = i
    nhom: dict[int, list[int]] = {}
    for i in range(len(ho_so)):
        nhom.setdefault(goc(i), []).append(i)
    return list(nhom.values())
```

Vòng cuối đi theo thứ tự tăng dần nên mỗi nhóm tự có thứ tự, và nhóm nào có vị trí nhỏ nhất xuất hiện trước thì được tạo trước.

Ngoài đời, việc này tên là **entity resolution**. Bắc cầu là con dao hai lưỡi: một số điện thoại rác như "0000000000" sẽ gộp hàng nghìn người lạ thành một. Vì vậy trước khi gộp, hãy bỏ những mã xuất hiện ở quá nhiều hồ sơ.
````
