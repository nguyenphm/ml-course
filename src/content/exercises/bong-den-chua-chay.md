---
title: Những bóng đèn chưa cháy
level: vừa
track: toan-ung-dung
lesson: uoc-luong-mle-va-map
minutes: 20
---

Bạn lắp nhiều bóng đèn rồi theo dõi. Khi hết đợt theo dõi, một số bóng **vẫn còn sáng**: bạn chỉ biết chúng sống *lâu hơn* thời gian đã theo dõi, chứ không biết lâu tới đâu.

Giả sử tuổi thọ tuân theo phân phối mũ. Viết `tuoi_tho(gio, da_chay)`: `gio[i]` là số giờ đã theo dõi bóng `i`, `da_chay[i]` là `True` nếu nó đã cháy đúng vào lúc đó. Trả về ước lượng hợp lý cực đại của **tuổi thọ trung bình**. Nếu chưa bóng nào cháy thì trả về `math.inf`.

```example
tuoi_tho([100, 200, 300, 300], [True, True, False, False])
# → 450.0
```

```starter
import math


def tuoi_tho(gio: list[float], da_chay: list[bool]) -> float:
    ...
```

```tests
import math

case(tuoi_tho, [100, 200, 300, 300], [True, True, False, False], expected=450.0, tol=1e-9)
case(tuoi_tho, [10, 20, 30], [True, True, True], expected=20.0, tol=1e-9, label="cháy hết thì là trung bình cộng")
case(tuoi_tho, [500, 500], [False, False], expected=math.inf, label="chưa bóng nào cháy")
case(tuoi_tho, [1000] * 99 + [1], [False] * 99 + [True], expected=99_001.0, tol=1e-6, label="100 bóng, một bóng cháy sớm")
```

```hint
Bóng đã cháy lúc $t$ góp vào likelihood mật độ $\frac{1}{m} e^{-t/m}$. Bóng còn sáng góp xác suất sống quá $t$, tức là $e^{-t/m}$.
```

```hint
Nhân tất cả lại rồi lấy log: $-k \log m - \frac{1}{m} \sum t_i$, với $k$ là số bóng đã cháy còn tổng thì lấy trên **mọi** bóng. Đạo hàm theo $m$ rồi cho bằng 0.
```

````solution
```python
import math


def tuoi_tho(gio: list[float], da_chay: list[bool]) -> float:
    k = sum(da_chay)
    return sum(gio) / k if k else math.inf
```

Kết quả gọn tới bất ngờ: *tổng số giờ của mọi bóng*, chia cho *số bóng đã cháy*.

Hai cách làm sai rất hay gặp. Bỏ các bóng chưa cháy đi: trong ví dụ sẽ ra 150 giờ, thấp hơn ba lần. Coi bóng chưa cháy như vừa cháy: ra 225 giờ, vẫn thấp. Cả hai đều quên rằng "chưa cháy" cũng là một thông tin.

Dữ liệu kiểu này gọi là dữ liệu **bị cắt phải** (right-censored), và ngành chuyên về nó tên là phân tích sống còn. Khách hàng *chưa* rời đi, máy móc *chưa* hỏng, đơn hàng *chưa* giao xong đều là những bóng đèn còn sáng.
````
