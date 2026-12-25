---
title: Chia tập ổn định theo mã khách
level: vừa
track: mle
lesson: pipeline-va-experiment-tracking
minutes: 12
---

Chia ngẫu nhiên thì mỗi lần thêm dữ liệu, một khách có thể nhảy từ test sang train. Viết `chia_tap(ma, phan_test=20)` trả về `"test"` hoặc `"train"` chỉ dựa vào mã khách:

1. Lấy `hashlib.sha256` của mã (mã hóa UTF-8), đọc 8 ký tự hex đầu thành số nguyên.
2. Lấy phần dư khi chia 100. Nhỏ hơn `phan_test` thì là `"test"`.

```starter
import hashlib


def chia_tap(ma: str, phan_test: int = 20) -> str:
    ...
```

```tests
case(chia_tap, "KH-001", expected="train")
case(chia_tap, "KH-006", expected="test")
case(chia_tap, "KH-001", 100, expected="test", label="phan_test = 100 thì ai cũng vào test")
case(lambda: sum(chia_tap(f"KH-{i}") == "test" for i in range(10_000)) / 10_000, check=lambda t: 0.18 < t < 0.22 or f"tỉ lệ test là {t:.1%}", label="10.000 khách: khoảng 20% vào test")
case(lambda: all(chia_tap(f"KH-{i}", 30) == "test" for i in range(2000) if chia_tap(f"KH-{i}", 20) == "test"), expected=True, label="tăng test lên 30% thì ai đang ở test vẫn ở test", hidden=True)
```

```hint
`int(hashlib.sha256(ma.encode()).hexdigest()[:8], 16)`.
```

````solution
```python
import hashlib


def chia_tap(ma: str, phan_test: int = 20) -> str:
    so = int(hashlib.sha256(ma.encode()).hexdigest()[:8], 16)
    return "test" if so % 100 < phan_test else "train"
```

Đừng dùng hàm `hash()` có sẵn của Python cho chuỗi: mỗi lần khởi động chương trình nó cho kết quả khác.
````
