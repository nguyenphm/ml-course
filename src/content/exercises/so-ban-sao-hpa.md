---
title: Kubernetes muốn bao nhiêu bản sao?
level: vừa
track: mle
lesson: docker-cloud-kubernetes
minutes: 20
---

Viết lại quy tắc của bộ tự co giãn (HPA). `chuoi_ban_sao(muc_ban, bat_dau, nham, it_nhat, nhieu_nhat, cho)`:

- `muc_ban`: danh sách mức bận đo được ở mỗi lần kiểm tra (0.7 là 70%). `bat_dau`: số bản sao lúc đầu. `nham`: mức bận mong muốn.
- Mỗi lần kiểm tra, **đề nghị** bằng $\lceil n \times u / u^{*} \rceil$ với $n$ là số bản sao hiện có. Nếu $|u / u^{*} - 1| \le 0{,}1$ thì đề nghị bằng $n$. Đề nghị luôn được kẹp trong khoảng từ `it_nhat` tới `nhieu_nhat`.
- Đề nghị lớn hơn hoặc bằng $n$: đổi theo ngay.
- Đề nghị nhỏ hơn $n$: số bản sao mới bằng **đề nghị lớn nhất trong `cho` lần kiểm tra gần nhất**, tính cả lần này, nhưng không vượt quá $n$.
- Trả về danh sách số bản sao sau mỗi lần kiểm tra.

```example
chuoi_ban_sao([1.05, 0.7, 0.1, 0.1, 0.1], 4, 0.7, 1, 20, 3)
# → [6, 6, 6, 6, 1]
```

```starter
import math


def chuoi_ban_sao(muc_ban: list[float], bat_dau: int, nham: float,
                  it_nhat: int, nhieu_nhat: int, cho: int) -> list[int]:
    ...
```

```tests
case(chuoi_ban_sao, [1.05, 0.7, 0.1, 0.1, 0.1], 4, 0.7, 1, 20, 3, expected=[6, 6, 6, 6, 1])
case(chuoi_ban_sao, [0.74, 0.66], 5, 0.7, 1, 20, 1, expected=[5, 5], label="lệch dưới 10% thì để yên")
case(chuoi_ban_sao, [2.0, 2.0, 2.0], 4, 0.5, 2, 30, 5, expected=[16, 30, 30], label="không vượt quá số nhiều nhất")
case(chuoi_ban_sao, [0.0, 0.0], 5, 0.7, 2, 20, 1, expected=[2, 2], label="không xuống dưới số ít nhất")
case(chuoi_ban_sao, [0.35, 0.35, 1.4, 0.35, 0.35, 0.35], 8, 0.7, 1, 40, 3, expected=[4, 4, 8, 8, 8, 4], label="khách quay lại rồi lại vắng", hidden=True)
case(chuoi_ban_sao, [], 3, 0.7, 1, 10, 3, expected=[], label="chưa kiểm tra lần nào", hidden=True)
```

```hint
Giữ một danh sách `de_nghi`. Khi giảm: `min(n, max(de_nghi[-cho:]))`.
```

```hint
Sai số số thực có thể làm `math.ceil` nhảy lên một. Trong bài này các ca kiểm tra không rơi vào chỗ đó, nhưng code thật nên trừ một lượng nhỏ trước khi làm tròn.
```

````solution
```python
import math


def chuoi_ban_sao(muc_ban: list[float], bat_dau: int, nham: float,
                  it_nhat: int, nhieu_nhat: int, cho: int) -> list[int]:
    n, de_nghi, ra = bat_dau, [], []
    for u in muc_ban:
        can = n
        if abs(u / nham - 1) > 0.1:
            can = math.ceil(n * u / nham - 1e-9)
        can = max(it_nhat, min(nhieu_nhat, can))
        de_nghi.append(can)
        n = can if can >= n else min(n, max(de_nghi[-cho:]))
        ra.append(n)
    return ra
```

Tăng thì vội, giảm thì từ tốn. Thiếu bản sao là khách gặp lỗi ngay, còn thừa vài phút chỉ tốn ít tiền, nên hai chiều được đối xử khác nhau.
````
