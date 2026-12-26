---
title: Chia dữ liệu để backtest
level: vừa
track: ml-tu-dau
lesson: chuoi-thoi-gian
minutes: 15
---

Viết `chia_backtest(n, H, so_lan, dem=0, toi_da=None)` trả về list các cặp `(hoc, thi)`, mỗi cái là một `range` vị trí, theo thứ tự thời gian:

- Có `so_lan` cặp. Các đoạn `thi` dài đúng `H`, liền nhau, và đoạn cuối kết thúc ở `n`.
- Đoạn `hoc` nằm trước đoạn `thi` và cách nó `dem` vị trí (khoảng đệm, để tránh rò rỉ khi đặc trưng nhìn vài ngày).
- `hoc` bắt đầu từ `0`. Nếu có `toi_da` thì chỉ giữ `toi_da` vị trí gần nhất.
- Nếu cặp đầu tiên có đoạn `hoc` rỗng thì ném `ValueError`.

```example
chia_backtest(10, 2, 3)
# → [(range(0, 4), range(4, 6)), (range(0, 6), range(6, 8)), (range(0, 8), range(8, 10))]
```

```starter
def chia_backtest(n: int, H: int, so_lan: int, dem: int = 0,
                  toi_da: int | None = None) -> list[tuple]:
    ...
```

```tests
case(chia_backtest, 10, 2, 3, expected=[(range(0, 4), range(4, 6)), (range(0, 6), range(6, 8)), (range(0, 8), range(8, 10))])
case(chia_backtest, 10, 2, 2, 1, expected=[(range(0, 5), range(6, 8)), (range(0, 7), range(8, 10))], label="chừa một ngày đệm")
case(chia_backtest, 100, 10, 2, 0, 30, expected=[(range(50, 80), range(80, 90)), (range(60, 90), range(90, 100))], label="cửa sổ học trượt theo")
case(chia_backtest, 10, 5, 2, raises=ValueError, label="không còn gì để học")
case(chia_backtest, 365, 28, 4, 7, 90, expected=[(range(156, 246), range(253, 281)), (range(184, 274), range(281, 309)), (range(212, 302), range(309, 337)), (range(240, 330), range(337, 365))], hidden=True)
```

```hint
Đoạn `thi` thứ `i` (đếm từ 0) bắt đầu ở `n - H * (so_lan - i)`.
```

````solution
```python
def chia_backtest(n: int, H: int, so_lan: int, dem: int = 0,
                  toi_da: int | None = None) -> list[tuple]:
    cap = []
    for i in range(so_lan):
        dau = n - H * (so_lan - i)
        het = dau - dem
        tu = 0 if toi_da is None else max(0, het - toi_da)
        if het <= tu:
            raise ValueError("không đủ dữ liệu để học")
        cap.append((range(tu, het), range(dau, dau + H)))
    return cap
```

scikit-learn có sẵn `TimeSeriesSplit(n_splits, test_size, gap, max_train_size)` làm đúng việc này.
````
