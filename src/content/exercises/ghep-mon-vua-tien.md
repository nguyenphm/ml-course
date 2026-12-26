---
title: Ghép món vừa đủ tiền
level: vừa
track: thuat-toan
lesson: phong-van-va-xin-viec
minutes: 30
source: Combination Sum <https://leetcode.com/problems/combination-sum/>
---

Bạn cầm một phiếu quà `tien` nghìn đồng, quán bắt tiêu **vừa đúng**, không thối lại. Mỗi món gọi bao nhiêu phần cũng được. Có những cách ghép nào?

Viết `ghep_mon(gia, tien)`:

- `gia`: giá các món, đều là số nguyên dương và **không trùng nhau**, chưa chắc đã sắp xếp.
- Trả về danh sách mọi cách ghép. Mỗi cách là danh sách giá đã gọi, xếp từ rẻ tới đắt. Các cách xếp theo thứ tự từ điển, giống như Python sắp xếp list.
- Hai cách chỉ khác thứ tự thì tính là một.

```example
ghep_mon([20, 30, 50], 70)
# → [[20, 20, 30], [20, 50]]
ghep_mon([30, 40], 50)
# → []
```

```starter
def ghep_mon(gia: list[int], tien: int) -> list[list[int]]:
    ...
```

```tests
case(ghep_mon, [20, 30, 50], 70, expected=[[20, 20, 30], [20, 50]])
case(ghep_mon, [30, 40], 50, expected=[], label="không cách nào vừa đủ")
case(ghep_mon, [50, 20, 30], 60, expected=[[20, 20, 20], [30, 30]], label="giá chưa sắp xếp")
case(ghep_mon, [15, 25, 35], 100, expected=[[15, 15, 15, 15, 15, 25], [15, 15, 35, 35], [15, 25, 25, 35], [25, 25, 25, 25]], label="nhiều cách, đúng thứ tự")
case(ghep_mon, [10], 30, expected=[[10, 10, 10]], label="chỉ có một món", hidden=True)
case(lambda: len(ghep_mon([1, 5, 10, 20, 50], 100)), expected=343, label="đếm số cách trả 100 nghìn", hidden=True)
```

```hint
Viết một hàm con `thu(bat_dau, con_lai, da_chon)`. Nếu `con_lai` bằng 0 thì chép `da_chon` vào kết quả. Nếu không, thử lần lượt từng món từ vị trí `bat_dau` trở đi.
```

```hint
Để khỏi trùng, món vừa chọn ở vị trí `i` thì lượt sau chỉ được chọn từ `i` trở đi. Đã sắp xếp giá thì gặp món đắt hơn số tiền còn lại là dừng luôn.
```

````solution
```python
def ghep_mon(gia: list[int], tien: int) -> list[list[int]]:
    gia, ket_qua, da_chon = sorted(gia), [], []

    def thu(bat_dau: int, con_lai: int) -> None:
        if con_lai == 0:
            ket_qua.append(da_chon.copy())
            return
        for i in range(bat_dau, len(gia)):
            if gia[i] > con_lai:
                break
            da_chon.append(gia[i])
            thu(i, con_lai - gia[i])
            da_chon.pop()       # quay lui: trả lại như chưa chọn

    thu(0, tien)
    return ket_qua
```

Khuôn "chọn, đi tiếp, bỏ chọn" này gọi là **quay lui** (backtracking). Nó cũng giải được [liệt kê tập con](/practice/moi-tap-con), xếp hậu, và Sudoku. Hay quên nhất là chữ `.copy()`: thiếu nó thì mọi phần tử của `ket_qua` là cùng một list, và cuối cùng đều rỗng.
````
