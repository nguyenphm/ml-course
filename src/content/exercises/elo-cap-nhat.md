---
title: Xếp hạng mô hình bằng Elo
level: dễ
track: ml-tu-dau
lesson: danh-gia-llm
minutes: 20
---

Người dùng so từng cặp câu trả lời giấu tên. Viết `cap_nhat_elo(tran, K, dau)` tính điểm Elo sau khi đi qua các trận **theo thứ tự**.

Mỗi trận là `(a, b, s)`: `s` bằng 1 nếu `a` thắng, 0 nếu `b` thắng, 0,5 nếu hòa. Mô hình xuất hiện lần đầu thì có điểm `dau`. Sau mỗi trận:

$$
p = \frac{1}{1 + 10^{(R_b - R_a)/400}}, \qquad R_a \leftarrow R_a + K(s - p), \qquad R_b \leftarrow R_b - K(s - p)
$$

Trả về dict từ tên tới điểm.

```example
cap_nhat_elo([("Sao", "Tre", 1)], 32, 1000.0)
# → {"Sao": 1016.0, "Tre": 984.0}
```

```starter
def cap_nhat_elo(tran: list[tuple[str, str, float]], K: float = 32,
                 dau: float = 1000.0) -> dict[str, float]:
    ...
```

```tests
case(cap_nhat_elo, [("Sao", "Tre", 1)], 32, 1000.0, expected={"Sao": 1016.0, "Tre": 984.0}, tol=1e-9)
case(cap_nhat_elo, [("Sao", "Tre", 1), ("Tre", "Gạo", 0.5), ("Gạo", "Sao", 1)], 32, 1000.0, expected={"Sao": 999.2298601853573, "Tre": 984.736306793522, "Gạo": 1016.0338330211207}, tol=1e-9, label="ba mô hình, có trận hòa")
case(cap_nhat_elo, [("A", "B", 1)] * 30, 32, 1000.0, check=lambda R: abs(R["A"] - 1200.5536833389638) < 1e-6 and abs(R["A"] + R["B"] - 2000) < 1e-9, label="thắng mãi thì điểm tăng chậm dần")
case(cap_nhat_elo, [("A", "B", 0)], 10, 1500.0, expected={"A": 1495.0, "B": 1505.0}, tol=1e-9, label="đổi K và điểm ban đầu")
case(cap_nhat_elo, [], 32, 1000.0, expected={}, label="chưa đấu trận nào", hidden=True)
```

```hint
Tính `p` từ điểm **trước** trận rồi mới cập nhật cả hai bên. `R.get(a, dau)` cho điểm hiện tại hoặc điểm ban đầu.
```

````solution
```python
def cap_nhat_elo(tran: list[tuple[str, str, float]], K: float = 32,
                 dau: float = 1000.0) -> dict[str, float]:
    R: dict[str, float] = {}
    for a, b, s in tran:
        ra, rb = R.get(a, dau), R.get(b, dau)
        p = 1 / (1 + 10 ** ((rb - ra) / 400))
        R[a] = ra + K * (s - p)
        R[b] = rb - K * (s - p)
    return R
```

Thắng đối thủ yếu hơn thì $p$ đã gần 1, nên $s - p$ nhỏ và điểm gần như không tăng. Elo phụ thuộc thứ tự các trận, nên bảng xếp hạng mô hình thường dùng Bradley–Terry, khớp mọi trận cùng một lúc.
````
