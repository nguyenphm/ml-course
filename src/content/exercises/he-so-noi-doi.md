---
title: Hệ số nói dối
level: dễ
track: python-co-ban
lesson: truc-quan-hoa-du-lieu
minutes: 15
---

Một hình cột có trục tung bắt đầu từ `goc` thay vì 0. Cột đầu ứng với giá trị `cu`, cột sau ứng với `moi`. Người xem so **chiều cao** hai cột, nên cảm nhận mức tăng khác với mức tăng thật.

Edward Tufte đề nghị đo độ gian của một hình bằng tỉ số:

$$
\text{lie factor} = \frac{(h_2 - h_1) / h_1}{(v_2 - v_1) / v_1}
$$

$h_1, h_2$ là chiều cao hai cột **trên hình**, $v_1, v_2$ là hai giá trị thật.

Viết `he_so_noi_doi(cu, moi, goc)` trả về tỉ số này, làm tròn 2 chữ số. Hai giá trị bằng nhau thì trả về `1.0`. Nếu `goc` lớn hơn hoặc bằng một trong hai giá trị thì cột biến mất, hãy ném `ValueError`.

```example
he_so_noi_doi(100, 120, 0)
# → 1.0
he_so_noi_doi(100, 120, 90)
# → 10.0
```

```starter
def he_so_noi_doi(cu: float, moi: float, goc: float) -> float:
    ...
```

```tests
case(he_so_noi_doi, 100, 120, 0, expected=1.0)
case(he_so_noi_doi, 100, 120, 90, expected=10.0)
case(he_so_noi_doi, 91, 92, 90, expected=91.0, label="độ chính xác 91% và 92%, trục từ 90%")
case(he_so_noi_doi, 50, 50, 40, expected=1.0, label="không đổi gì")
case(he_so_noi_doi, 100, 80, 60, expected=2.5, label="số đi xuống")
case(he_so_noi_doi, 100, 120, 100, raises=ValueError, label="cột đầu không còn chiều cao")
case(he_so_noi_doi, 120, 100, 110, raises=ValueError, label="cột sau nằm dưới trục", hidden=True)
case(he_so_noi_doi, 193.6, 276.0, 185, expected=22.51, tol=0.011, hidden=True)
```

```hint
Chiều cao trên hình là giá trị trừ đi `goc`. Thay vào công thức rồi rút gọn thử: rất nhiều thứ triệt tiêu.
```

````solution
```python
def he_so_noi_doi(cu: float, moi: float, goc: float) -> float:
    if goc >= min(cu, moi):
        raise ValueError("trục bắt đầu cao hơn cả cột")
    if cu == moi:
        return 1.0
    tren_hinh = (moi - cu) / (cu - goc)
    that = (moi - cu) / cu
    return round(tren_hinh / that, 2)
```

Rút gọn ra chỉ còn `cu / (cu - goc)`. Độ gian không phụ thuộc cột sau, chỉ phụ thuộc bạn đã cắt mất bao nhiêu phần chân của cột đầu. Trục bắt đầu ở 90 mà cột đầu là 91 thì 90/91 cái cột đã bị giấu, và mức tăng trông to gấp 91 lần.
````
