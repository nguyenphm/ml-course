---
title: Holt-Winters
level: khó
track: ml-tu-dau
lesson: chuoi-thoi-gian
minutes: 30
---

Viết `holt_winters(y, m, a, b, g, H)` dự báo `H` bước tiếp theo bằng Holt-Winters **dạng cộng** với chu kỳ `m`. `y` có ít nhất `2 * m` phần tử.

Khởi tạo:

- Mức $\ell$ là trung bình của `m` phần tử đầu.
- Độ dốc $b$ là (trung bình `m` phần tử kế tiếp trừ trung bình `m` phần tử đầu) chia cho `m`.
- Mùa vụ $s_t = y_t - \ell$ với `m` phần tử đầu.

Rồi với mỗi $t = m, m+1, \dots, n-1$ (đếm từ 0):

$$
\begin{aligned}
\ell_t &= \alpha\,(y_t - s_{t-m}) + (1 - \alpha)(\ell_{t-1} + b_{t-1}) \\[0.4em]
b_t &= \beta\,(\ell_t - \ell_{t-1}) + (1 - \beta)\, b_{t-1} \\[0.4em]
s_t &= \gamma\,(y_t - \ell_t) + (1 - \gamma)\, s_{t-m}
\end{aligned}
$$

Dự báo bước thứ $h$ (từ 1 tới $H$) là $\ell + h\,b$ cộng hệ số mùa vụ mới nhất của đúng vị trí đó trong chu kỳ.

```example
holt_winters([1, 3, 2, 4, 3, 5], 2, 0.5, 0.5, 0.5, 2)
# → [3.8965, 6.0723]
```

```starter
def holt_winters(y: list[float], m: int, a: float, b: float, g: float,
                 H: int) -> list[float]:
    ...
```

```tests
case(holt_winters, [1, 3, 2, 4, 3, 5], 2, 0.5, 0.5, 0.5, 2, expected=[3.896484375, 6.072265625], tol=1e-9)
case(holt_winters, [10, 20, 30] * 3, 3, 0.3, 0.1, 0.2, 5, expected=[10, 20, 30, 10, 20], tol=1e-9, label="chỉ có mùa vụ")
case(holt_winters, [5.0] * 8, 4, 0.5, 0.5, 0.5, 3, expected=[5, 5, 5], tol=1e-9, label="không đổi")
case(holt_winters, [4, 8, 6, 12, 9, 13], 2, 0.4, 0.2, 0.3, 3, expected=[11.41319392, 16.62415296, 14.29407456], tol=1e-7, label="ba núm khác nhau", hidden=True)
```

```hint
Giữ một list `s` dài dần. Tại bước `t`, hệ số mùa vụ cũ của đúng vị trí là `s[t - m]`.
```

```hint
Cập nhật mức trước, nhưng nhớ cất mức cũ lại vì độ dốc cần cả hai. Khi dự báo, `m` hệ số cuối của `s` được dùng quay vòng.
```

````solution
```python
def holt_winters(y: list[float], m: int, a: float, b: float, g: float,
                 H: int) -> list[float]:
    muc = sum(y[:m]) / m
    doc = (sum(y[m : 2 * m]) / m - muc) / m
    s = [v - muc for v in y[:m]]
    for t in range(m, len(y)):
        cu = muc
        muc = a * (y[t] - s[t - m]) + (1 - a) * (cu + doc)
        doc = b * (muc - cu) + (1 - b) * doc
        s.append(g * (y[t] - muc) + (1 - g) * s[t - m])
    cuoi = s[-m:]
    return [muc + h * doc + cuoi[(h - 1) % m] for h in range(1, H + 1)]
```

Trong thực tế, ba núm $\alpha, \beta, \gamma$ được chọn bằng backtest, hoặc để thư viện `statsmodels` tìm bằng cách giảm sai số một bước.
````
