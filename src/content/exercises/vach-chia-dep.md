---
title: Vạch chia đẹp
level: vừa
track: python-co-ban
lesson: truc-quan-hoa-du-lieu
minutes: 30
---

Dữ liệu chạy từ 0 tới 97. Không ai muốn thấy trục chia ở 0, 19,4, 38,8... Mọi thư viện vẽ đều chọn bước **đẹp**: 1, 2 hoặc 5 nhân với một lũy thừa của 10 (…, 0,1, 0,2, 0,5, 1, 2, 5, 10, 20, 50, …).

Viết `vach_chia(thap, cao, toi_da)`:

- Chọn bước đẹp **nhỏ nhất** sao cho số vạch nằm trong đoạn `[thap, cao]` không quá `toi_da`.
- Vạch là các bội số của bước nằm trong đoạn đó, tính cả hai đầu.
- Trả về danh sách vạch tăng dần, mỗi vạch làm tròn 10 chữ số để bỏ đuôi lẻ của số thực.

Cho biết `thap < cao` và `toi_da >= 2`.

```example
vach_chia(0, 97, 6)
# → [0, 20, 40, 60, 80]
vach_chia(0.13, 0.42, 5)
# → [0.2, 0.3, 0.4]
```

```starter
def vach_chia(thap: float, cao: float, toi_da: int) -> list[float]:
    ...
```

```tests
case(vach_chia, 0, 97, 6, expected=[0, 20, 40, 60, 80], tol=1e-9)
case(vach_chia, 0.13, 0.42, 5, expected=[0.2, 0.3, 0.4], tol=1e-9)
case(vach_chia, 0, 10, 11, expected=[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], tol=1e-9, label="vừa khít 11 vạch")
case(vach_chia, 0, 10, 10, expected=[0, 2, 4, 6, 8, 10], tol=1e-9, label="thiếu một chỗ thì nhảy sang bước 2")
case(vach_chia, -37, 52, 5, expected=[-20, 0, 20, 40], tol=1e-9, label="có số âm")
case(vach_chia, 1200, 9800, 5, expected=[2000, 4000, 6000, 8000], tol=1e-9, hidden=True)
case(vach_chia, 0, 0.3, 4, expected=[0.0, 0.1, 0.2, 0.3], tol=1e-9, label="0,3 không được rơi mất vì sai số", hidden=True)
case(vach_chia, 99, 101, 2, expected=[100], tol=1e-9, label="chỉ còn một vạch", hidden=True)
```

```hint
Các bước đẹp xếp thành một dãy tăng dần: với `mu` chạy từ rất nhỏ tới lớn, lần lượt `1 * 10**mu`, `2 * 10**mu`, `5 * 10**mu`. Thử từng bước cho tới khi số vạch vừa đủ ít.
```

```hint
Vạch đầu là `ceil(thap / buoc)`, vạch cuối là `floor(cao / buoc)`. Nhưng `0.3 / 0.1` ra `2.9999999999999996`, nên trừ hoặc cộng thêm `1e-9` trước khi làm tròn.
```

````solution
```python
import math


def vach_chia(thap: float, cao: float, toi_da: int) -> list[float]:
    mu = math.floor(math.log10((cao - thap) / toi_da)) - 1
    while True:
        for he_so in (1, 2, 5):
            buoc = he_so * 10.0**mu
            dau = math.ceil(thap / buoc - 1e-9)
            cuoi = math.floor(cao / buoc + 1e-9)
            if cuoi - dau + 1 <= toi_da:
                return [round(k * buoc, 10) for k in range(dau, cuoi + 1)]
        mu += 1
```

`(cao - thap) / toi_da` là bước nhỏ nhất có thể dùng được, nên bắt đầu thử từ một bậc thấp hơn nó là chắc chắn không bỏ sót. Vòng lặp chạy nhiều nhất vài lượt.

Để ý cách tạo vạch: nhân `k * buoc` thay vì cộng dồn `buoc`. Cộng 0,1 mười lần không ra đúng 1, còn nhân thì sai số không tích lại. Bài [số thực và ổn định số](/lesson/so-thuc-va-on-dinh-so) kể kỹ chuyện này.
````
