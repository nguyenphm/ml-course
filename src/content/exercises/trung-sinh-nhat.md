---
title: Bao nhiêu người thì trùng sinh nhật?
level: dễ
track: toan-ung-dung
lesson: dem-va-xac-suat-co-ban
minutes: 15
---

Chọn ngẫu nhiên `k` người, mỗi người có ngày sinh rơi đều vào `n` ngày. Xác suất để có ít nhất hai người trùng ngày là bao nhiêu?

Viết `xac_suat_trung(k, n)` trả về xác suất đó.

```example
xac_suat_trung(23, 365)
# → 0.5073
```

Chỉ cần 23 người là đã quá nửa khả năng có người trùng ngày.

```starter
def xac_suat_trung(k: int, n: int) -> float:
    ...
```

```tests
case(xac_suat_trung, 23, 365, expected=0.5072972343239854, tol=1e-9)
case(xac_suat_trung, 1, 365, expected=0.0, tol=1e-12, label="một mình thì không trùng ai")
case(xac_suat_trung, 2, 365, expected=1 / 365, tol=1e-12)
case(xac_suat_trung, 367, 365, expected=1.0, tol=1e-12, label="đông hơn số ngày thì chắc chắn trùng")
case(xac_suat_trung, 5, 5, expected=1 - 120 / 3125, tol=1e-12)
case(xac_suat_trung, 1000, 10**6, expected=0.3932671, tol=1e-6, label="1.000 mã trong một triệu ô", hidden=True)
```

```hint
Tính thẳng "có ít nhất một cặp trùng" thì phải xét quá nhiều trường hợp. Hãy tính điều ngược lại: **không ai trùng ai**.
```

```hint
Mời từng người vào phòng. Người thứ nhất chọn ngày nào cũng được. Người thứ hai phải tránh 1 ngày, người thứ ba phải tránh 2 ngày, và cứ thế. Nhân các xác suất lại.
```

````solution
```python
def xac_suat_trung(k: int, n: int) -> float:
    khong_trung = 1.0
    for i in range(k):
        khong_trung *= max(n - i, 0) / n
    return 1 - khong_trung
```

Kết quả làm nhiều người ngạc nhiên vì ta hay nghĩ "có ai trùng với *mình* không", trong khi câu hỏi là về *mọi cặp*. Với 23 người đã có 253 cặp.

Người làm dữ liệu gặp nghịch lý này khi dùng mã băm: chia khách vào một triệu ô thì chỉ cần khoảng một nghìn khách là đã có 39% khả năng hai người chung ô. Quy tắc nhẩm: va chạm bắt đầu đáng lo khi số phần tử cỡ $\sqrt{n}$.
````
