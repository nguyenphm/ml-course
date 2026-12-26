---
title: Ngưỡng cho máy mở cửa
level: vừa
track: ml-tu-dau
lesson: hoc-bieu-dien
minutes: 20
---

Máy mở cửa so ảnh mới với ảnh đã cất và ra một điểm giống nhau. Điểm **lớn hơn hoặc bằng** ngưỡng thì mở. Bạn có hai danh sách điểm đo thử: `nguoi_nha` (cùng một người, đáng được mở) và `nguoi_la` (hai người khác nhau, không được mở).

Viết `chon_nguong(nguoi_nha, nguoi_la, toi_da)`. Chỉ xét các ngưỡng là **một điểm có trong `nguoi_nha`**. Chọn ngưỡng **thấp nhất** sao cho tỉ lệ mở nhầm cho người lạ không vượt `toi_da`. Trả về bộ đôi `(ngưỡng, tỉ lệ từ chối nhầm người nhà)`. Không ngưỡng nào đạt thì trả về `(float("inf"), 1.0)`, tức khóa luôn cửa.

```example
chon_nguong([0.9, 0.8, 0.7, 0.6, 0.5], [0.65, 0.4, 0.3, 0.2, 0.1], 0.0)
# → (0.7, 0.4)
```

```starter
def chon_nguong(nguoi_nha: list[float], nguoi_la: list[float],
                toi_da: float) -> tuple[float, float]:
    ...
```

```tests
case(chon_nguong, [0.9, 0.8, 0.7, 0.6, 0.5], [0.65, 0.4, 0.3, 0.2, 0.1], 0.0, expected=(0.7, 0.4), tol=1e-9)
case(chon_nguong, [0.9, 0.8, 0.7, 0.6, 0.5], [0.65, 0.4, 0.3, 0.2, 0.1], 0.2, expected=(0.5, 0.0), tol=1e-9, label="cho phép nhầm một phần năm")
case(chon_nguong, [0.5, 0.6], [0.9, 0.95], 0.1, expected=(float("inf"), 1.0), label="không ngưỡng nào đạt")
case(chon_nguong, [0.9, 0.8, 0.8, 0.3], [0.8, 0.2], 0.49, expected=(0.9, 0.75), tol=1e-9, label="người lạ đúng bằng ngưỡng cũng được mở", hidden=True)
case(chon_nguong, [0.9, 0.8, 0.8, 0.3], [0.8, 0.2], 0.5, expected=(0.3, 0.0), tol=1e-9, label="vừa chạm mức cho phép", hidden=True)
```

```hint
Ngưỡng càng cao thì càng ít người lạ lọt qua. Vậy cứ đi từ ngưỡng thấp lên, gặp ngưỡng đầu tiên đạt yêu cầu thì dừng.
```

````solution
```python
def chon_nguong(nguoi_nha: list[float], nguoi_la: list[float],
                toi_da: float) -> tuple[float, float]:
    for nguong in sorted(set(nguoi_nha)):
        mo_nham = sum(x >= nguong for x in nguoi_la) / len(nguoi_la)
        if mo_nham <= toi_da:
            tu_choi = sum(x < nguong for x in nguoi_nha) / len(nguoi_nha)
            return nguong, tu_choi
    return float("inf"), 1.0
```

Chỉ cần thử các điểm có trong `nguoi_nha`, vì tỉ lệ từ chối nhầm chỉ đổi khi ngưỡng đi qua một trong các điểm đó. Muốn tin được mức "mở nhầm dưới 0,1%" thì phải đo trên vài nghìn cặp người lạ, vài chục cặp thì con số ấy không có nghĩa gì.
````
