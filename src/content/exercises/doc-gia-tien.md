---
title: Đọc giá tiền kiểu Việt Nam
level: vừa
track: python-co-ban
lesson: lay-du-lieu-tu-web-va-api
minutes: 30
---

Mỗi người bán viết giá một kiểu. Viết `doc_gia(chu)` đổi chuỗi thành **số đồng** (số nguyên), hoặc `None` nếu trong chuỗi không có con số nào. Các kiểu phải đọc được:

| Người bán viết | Nghĩa là |
|---|---|
| `6.370.000 đ` | Dấu chấm ngăn hàng nghìn |
| `7,2 triệu` | Dấu phẩy là phần thập phân |
| `850k`, `850 nghìn` | Nhân một nghìn |
| `1tr2`, `1tr25`, `12tr` | Số đứng sau chữ `tr` là phần lẻ: 1,2 triệu và 1,25 triệu |
| `1,5 tỷ` hoặc `1,5 tỉ` | Nhân một tỉ |

Chữ hoa chữ thường như nhau, giữa số và đơn vị có thể có dấu cách.

```example
doc_gia("7,2 triệu")
# → 7200000
doc_gia("1tr25")
# → 1250000
```

```starter
def doc_gia(chu: str) -> int | None:
    ...
```

```tests
case(doc_gia, "7,2 triệu", expected=7200000)
case(doc_gia, "1tr25", expected=1250000)
case(doc_gia, "6.370.000 đ", expected=6370000)
case(doc_gia, "850K", expected=850000)
case(doc_gia, "Liên hệ", expected=None)
case(doc_gia, "Bán gấp 1,5 tỷ", expected=1500000000, label="có chữ đứng trước", hidden=True)
case(doc_gia, "12tr", expected=12000000, label="tr mà không có số theo sau", hidden=True)
case(doc_gia, "8,29 triệu", expected=8290000, label="không được sai một đồng vì số thực", hidden=True)
case(doc_gia, "95000", expected=95000, label="số trần", hidden=True)
case(doc_gia, "2 Tỉ", expected=2000000000, label="viết tỉ, chữ hoa", hidden=True)
```

```hint
Một biểu thức chính quy là đủ: phần nguyên `(\d[\d.]*)`, rồi có thể có `,(\d+)`, rồi có thể có đơn vị, rồi có thể có vài chữ số theo sau đơn vị.
```

```hint
Đừng nhân số thực: `8.29 * 1_000_000` ra `8289999.999...`. Giữ phần lẻ dạng chuỗi: `"29"` với đơn vị triệu là `29 * 1_000_000 // 10**2`.
```

````solution
```python
import re

DON_VI = {"tỷ": 10**9, "tỉ": 10**9, "triệu": 10**6, "tr": 10**6,
          "nghìn": 10**3, "k": 10**3}
MAU = re.compile(r"(\d[\d.]*)(?:,(\d+))?\s*(tỷ|tỉ|triệu|tr|nghìn|k)?(\d*)")


def doc_gia(chu: str) -> int | None:
    m = MAU.search(chu.lower())
    if not m:
        return None
    nguyen, le, don_vi, duoi = m.groups()
    nhan = DON_VI.get(don_vi, 1)
    le = le or duoi or "0"
    phan_le = int(le) * nhan // 10**len(le)
    return int(nguyen.replace(".", "")) * nhan + phan_le
```

Trong mẫu, `triệu` phải đứng trước `tr`: máy thử các lựa chọn từ trái sang và lấy cái khớp đầu tiên, nên để `tr` trước thì "7,2 triệu" sẽ bị cắt ngang.

Ngoài đời còn có "5 tới 7 triệu", "1tr2 fix nhẹ", "1200" (ý là 1,2 triệu). Đừng cố đọc hết. Đọc chắc những kiểu phổ biến, trả `None` cho phần còn lại, rồi mở vài chục dòng `None` ra xem có kiểu nào đáng thêm vào.
````
