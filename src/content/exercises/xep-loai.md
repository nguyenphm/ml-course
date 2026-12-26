---
title: Xếp loại học lực
level: dễ
track: python-co-ban
lesson: python-dieu-kien-va-vong-lap
minutes: 10
---

Điểm trung bình từ 8 trở lên là `"giỏi"`, từ 6,5 là `"khá"`, từ 5 là `"trung bình"`, dưới 5 là `"yếu"`. Riêng học sinh có **bất kỳ môn nào dưới 3,5** thì bị hạ xuống một bậc, nhưng không thấp hơn `"yếu"`.

Viết `xep_loai(diem)` với `diem` là danh sách điểm các môn.

```example
xep_loai([9, 8, 10])
# → "giỏi"

xep_loai([10, 10, 10, 3])
# → "khá"
```

Người thứ hai có trung bình 8,25 nhưng một môn chỉ được 3.

```starter
def xep_loai(diem: list[float]) -> str:
    ...
```

```tests
case(xep_loai, [9, 8, 10], expected="giỏi")
case(xep_loai, [10, 10, 10, 3], expected="khá")
case(xep_loai, [8, 8], expected="giỏi", label="đúng 8 điểm")
case(xep_loai, [6.5], expected="khá", label="đúng 6,5 điểm")
case(xep_loai, [4.9, 5.1], expected="trung bình", label="trung bình đúng 5")
case(xep_loai, [3, 3], expected="yếu", label="đã yếu thì không hạ nữa")
case(xep_loai, [9, 3.4, 4], expected="yếu", label="trung bình 5,47 và có môn dưới 3,5")
```

```hint
Viết các loại vào một danh sách từ cao xuống thấp. Tìm **vị trí** của loại trước, rồi cộng thêm 1 nếu bị hạ bậc.
```

```hint
Với `if` và `elif`, hỏi từ mốc cao nhất xuống. Đã lọt tới `elif` thứ hai thì chắc chắn điểm dưới 8 rồi, không cần viết lại.
```

````solution
```python
LOAI = ["giỏi", "khá", "trung bình", "yếu"]


def xep_loai(diem: list[float]) -> str:
    tb = sum(diem) / len(diem)
    if tb >= 8:
        bac = 0
    elif tb >= 6.5:
        bac = 1
    elif tb >= 5:
        bac = 2
    else:
        bac = 3
    if min(diem) < 3.5:
        bac = min(bac + 1, 3)
    return LOAI[bac]
```

Đổi loại thành con số rồi mới tính là một mẹo hay dùng: "hạ một bậc" trở thành phép cộng 1, và "không thấp hơn yếu" trở thành `min`. Nếu viết thẳng bằng chữ, bạn sẽ cần thêm bốn câu `if` nữa.
````
