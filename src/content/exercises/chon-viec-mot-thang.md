---
title: Chọn việc cho một tháng
level: vừa
track: thuat-toan
lesson: phong-van-va-xin-viec
minutes: 30
source: Ones and Zeroes <https://leetcode.com/problems/ones-and-zeroes/>
---

Nhóm của bạn có `ngay` ngày công trong tháng này và một danh sách việc. Mỗi việc cần một số ngày và mang lại một giá trị. Việc nào làm thì phải làm trọn, và mỗi việc chỉ làm một lần. Chọn những việc nào để tổng giá trị lớn nhất?

Viết `chon_viec(viec, ngay)`:

- `viec`: danh sách các cặp `(số ngày, giá trị)`, đều là số nguyên, số ngày ít nhất là 1.
- Trả về **tổng giá trị lớn nhất** đạt được.

```example
chon_viec([(5, 10), (4, 7), (4, 7)], 8)
# → 14
```

Ở ví dụ này, việc đầu tiên lãi nhất theo từng ngày (10/5 = 2 mỗi ngày). Nhưng chọn nó thì chỉ còn 3 ngày trống, không đủ cho việc nào nữa.

```starter
def chon_viec(viec: list[tuple[int, int]], ngay: int) -> int:
    ...
```

```tests
case(chon_viec, [(5, 10), (4, 7), (4, 7)], 8, expected=14)
case(chon_viec, [(3, 5)], 9, expected=5, label="mỗi việc chỉ làm một lần, dù còn dư ngày")
case(chon_viec, [(6, 30), (3, 14), (4, 16), (2, 9)], 10, expected=46, label="bốn việc, mười ngày")
case(chon_viec, [(5, 10), (6, 20)], 4, expected=0, label="không việc nào vừa")
case(chon_viec, [], 20, expected=0, label="không có việc", hidden=True)
case(lambda: chon_viec([(i % 7 + 1, i * 13 % 50 + 1) for i in range(200)], 300), expected=3474, label="200 việc, phải nhanh", hidden=True)
```

```hint
Gọi `tot[d]` là giá trị lớn nhất khi có `d` ngày. Ban đầu mọi ô bằng 0. Xét từng việc một, mỗi việc cho bạn hai lựa chọn: bỏ qua, hoặc làm và cộng thêm vào `tot[d - so_ngay]`.
```

```hint
Duyệt `d` từ lớn về nhỏ. Nếu duyệt từ nhỏ lên lớn, ô `tot[d - so_ngay]` có thể đã tính luôn việc này rồi, và bạn sẽ làm một việc hai lần.
```

````solution
```python
def chon_viec(viec: list[tuple[int, int]], ngay: int) -> int:
    tot = [0] * (ngay + 1)
    for so_ngay, gia_tri in viec:
        for d in range(ngay, so_ngay - 1, -1):
            tot[d] = max(tot[d], tot[d - so_ngay] + gia_tri)
    return tot[ngay]
```

Đây là bài toán **xếp ba lô** (knapsack), quy hoạch động kinh điển. Thử mọi tập con thì 200 việc có $2^{200}$ cách, còn cách này chỉ cần 200 × 300 bước. So với [đổi tiền ít tờ nhất](/practice/doi-tien-it-to-nhat), chỗ khác nhau duy nhất là chiều duyệt: tiền dùng lại được nên đi xuôi, việc chỉ làm một lần nên đi ngược.
````
