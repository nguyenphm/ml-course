---
title: Tỉ lệ lỗi từ của máy nghe
level: vừa
track: thuat-toan
lesson: vit-clip-da-phuong-thuc
minutes: 25
---

Viết `wer(cap)` chấm một hệ thống chuyển giọng nói thành chữ. `cap` là list các tuple `(cau_dung, cau_may)`. Với mỗi cặp, đưa về chữ thường, bỏ dấu câu, tách từ, rồi đếm số lần sửa ít nhất (thay, bỏ, thêm một từ) để biến câu này thành câu kia.

Kết quả là **tổng số lỗi của mọi cặp chia cho tổng số từ của mọi câu đúng**, không phải trung bình của từng câu.

```example
wer([("sửa xe đạp điện ở Huế", "sửa xe điện ở ở Huế")])
# → 0.3333333333333333
wer([("chào", "xin chào bạn nhé")])
# → 3.0
```

```starter
def wer(cap: list[tuple[str, str]]) -> float:
    ...
```

```tests
case(wer, [("sửa xe đạp điện ở Huế", "sửa xe điện ở ở Huế")], expected=1 / 3, tol=1e-9, label="thiếu một từ, thừa một từ")
case(wer, [("Có.", "không"), ("tôi muốn đặt lịch thay lốp chiều nay", "tôi muốn đặt lịch thay lốp chiều nay")], expected=1 / 9, tol=1e-9, label="gộp lỗi rồi mới chia")
case(wer, [("chào", "xin chào bạn nhé")], expected=3.0, tol=1e-9, label="có thể vượt 100%")
case(wer, [("Xe này, bao nhiêu?", "xe này bao nhiêu")], expected=0.0, tol=1e-9, label="không tính hoa thường và dấu câu")
case(wer, [("ship về Huế", "")], expected=1.0, tol=1e-9, label="máy không nghe được gì", hidden=True)
```

```hint
Tách từ bằng `re.findall(r"\w+", cau.lower())`. Khoảng cách sửa giữa hai list từ tính y hệt bài khoảng cách soạn thảo giữa hai chuỗi, chỉ khác mỗi phần tử là một từ.
```

````solution
```python
import re


def wer(cap: list[tuple[str, str]]) -> float:
    loi = tong = 0
    for cau_dung, cau_may in cap:
        dung = re.findall(r"\w+", cau_dung.lower())
        may = re.findall(r"\w+", cau_may.lower())
        hang = list(range(len(may) + 1))
        for i, x in enumerate(dung, 1):
            cheo, hang[0] = hang[0], i
            for j, y in enumerate(may, 1):
                cheo, hang[j] = hang[j], min(
                    hang[j] + 1,  # bỏ sót từ x
                    hang[j - 1] + 1,  # chèn thêm từ y
                    cheo + (x != y),  # thay x bằng y
                )
        loi += hang[-1]
        tong += len(dung)
    return loi / tong
```

Vì sao không lấy trung bình từng câu? Câu một từ mà sai thì WER của riêng nó là 100%, nặng bằng một câu dài 50 từ sai hết. Gộp lại rồi chia thì mỗi *từ* nặng như nhau.
````
