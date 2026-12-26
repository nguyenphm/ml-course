---
title: Phát hiện agent đi vòng quanh
level: dễ
track: mle
lesson: agent-va-cong-cu
minutes: 15
---

Agent bí thì hay gọi đi gọi lại một công cụ với cùng tham số. Viết `dang_lap(lich_su, toi_da)` trả về `True` khi lời gọi **mới nhất** đã xuất hiện **quá** `toi_da` lần trong cả lịch sử, tính cả lần này.

`lich_su` là list các tuple `(ten, doi_so)`, trong đó `doi_so` là dict. Hai lời gọi giống nhau khi cùng tên và cùng tham số, không phụ thuộc thứ tự các khóa. Giá trị trong `doi_so` có thể là list hoặc dict lồng nhau. Lịch sử rỗng thì trả về `False`.

```example
dang_lap([("tra_kho", {"mau": "C26"}), ("tra_kho", {"mau": "C26"}), ("tra_kho", {"mau": "C26"})], 2)
# → True
dang_lap([("tra_kho", {"mau": "C26"}), ("tra_kho", {"mau": "C26"}), ("tra_kho", {"mau": "E2"})], 2)
# → False
```

```starter
from typing import Any


def dang_lap(lich_su: list[tuple[str, dict[str, Any]]],
             toi_da: int) -> bool:
    ...
```

```tests
case(dang_lap, [("tra_kho", {"mau": "C26"})] * 3, 2, expected=True, label="ba lần giống hệt")
case(dang_lap, [("tra_kho", {"mau": "C26"}), ("tra_kho", {"mau": "C26"}), ("tra_kho", {"mau": "E2"})], 2, expected=False, label="lần cuối đã đổi tham số")
case(dang_lap, [("dat", {"ngay": "1/2", "gio": "8h"}), ("xem", {}), ("dat", {"gio": "8h", "ngay": "1/2"})], 1, expected=True, label="khác thứ tự khóa, có lời gọi khác xen giữa")
case(dang_lap, [("tim", {"tu": ["phanh", "xe"], "loc": {"gia": 5}})] * 2, 2, expected=False, label="mới hai lần, còn trong mức cho phép")
case(dang_lap, [("tim", {"tu": ["phanh", "xe"], "loc": {"gia": 5}})] * 3, 2, expected=True, label="tham số có list và dict lồng nhau")
case(dang_lap, [], 2, expected=False, label="chưa gọi gì")
case(dang_lap, [("a", {"x": 1}), ("b", {"x": 1})], 1, expected=False, label="khác tên công cụ", hidden=True)
```

```hint
So sánh hai dict bằng `==` thì Python đã bỏ qua thứ tự khóa và so được cả phần lồng bên trong. Tuple cũng so được bằng `==`.
```

````solution
```python
from typing import Any


def dang_lap(lich_su: list[tuple[str, dict[str, Any]]],
             toi_da: int) -> bool:
    if not lich_su:
        return False
    return lich_su.count(lich_su[-1]) > toi_da
```

`list.count` so sánh bằng `==`, đúng thứ ta cần. Khi lịch sử rất dài thì đổi mỗi lời gọi thành chuỗi bằng `json.dumps(doi_so, sort_keys=True)` rồi đếm bằng `Counter`.

Phát hiện ra rồi thì làm gì? Trả về cho mô hình một kết quả dạng "bạn đã thử đúng việc này 3 lần và đều thất bại, hãy đổi cách hoặc hỏi người dùng" thường có tác dụng hơn là chạy lại lần nữa.
````
