## Trực giác

Bạn mở một quán cà phê. Mỗi tối phải ủ lạnh cà phê cho ngày mai. Ủ ít thì trưa đã hết, khách bỏ sang quán khác. Ủ nhiều thì đổ đi. Câu hỏi "mai bán bao nhiêu ly?" chính là **dự báo chuỗi thời gian** (time series forecasting).

Dữ liệu này khác mọi bảng bạn đã gặp ở một điểm: **thứ tự các hàng có nghĩa**. Hôm nay giống hôm qua, và giống thứ bảy tuần trước. Xáo trộn các hàng lên là mất sạch thông tin. Nhìn vào sổ bán hàng, bạn sẽ thấy bốn thứ trộn vào nhau:

| Thành phần | Trong quán cà phê |
|---|---|
| **Xu hướng** (trend) | quán ngày càng đông |
| **Mùa vụ** (seasonality) | thứ bảy đông, thứ ba vắng; mùa nóng bán chạy |
| **Sự kiện** | Tết nghỉ, ngày khuyến mãi, mưa to |
| **Nhiễu** | có hôm tự nhiên vắng, không ai biết vì sao |

Dự báo giỏi là tách được ba phần đầu, và **thành thật về phần cuối**. Không ai đoán trúng từng ngày. Cái cần là biết mình thường lệch bao nhiêu.

Bài này dùng sổ bán hàng mô phỏng của một quán trong ba năm, 2023 tới 2025. Ngày Tết và ngày lễ là thật, còn số ly do máy sinh ra.

```video
{
  "title": "Time Series Analysis: EDA, Stationarity, Autocorrelation, Decomposition Forecasting",
  "source": "Chuc Nguyen Van",
  "youtubeId": "XFUAuJG6xSE",
  "searchQuery": "Chuc Nguyen Van Time Series Analysis EDA Stationarity Autocorrelation Decomposition Forecasting",
  "length": "23:33",
  "lang": "vi",
  "note": "Tổng quan phân tích và dự báo chuỗi thời gian bằng tiếng Việt."
}
```

## Nền tảng toán học

Gọi $y_t$ là số ly bán ngày $t$, với $t = 1, \dots, n$. Cả chuỗi là vector $\mathbf{y}$: $(n)$.

### Tách chuỗi ra từng phần

$$
y_t = T_t \times S_t \times R_t,
\qquad
T_t = \frac{1}{7}\sum_{j=-3}^{3} y_{t+j}
\tag{1}
$$

- $T_t$: xu hướng, là trung bình trượt 7 ngày quanh $t$. Đủ một tuần thì thứ bảy đông và thứ ba vắng bù cho nhau.
- $S_t$: hệ số mùa vụ, ví dụ thứ bảy bằng 1,24 nghĩa là đông hơn trung bình 24%. $R_t$: phần còn lại, quanh 1. Mỗi cái một con số cho mỗi ngày.

Dùng phép nhân khi mùa vụ phình theo quy mô: quán đông gấp đôi thì thứ bảy cũng hơn gấp đôi số ly. Nếu mức chênh cố định thì dùng phép cộng $y_t = T_t + S_t + R_t$. Lấy $\log$ hai vế là phép nhân thành phép cộng.

Cách tách này dễ hiểu nhưng có hai điểm yếu: một ngày bất thường kéo lệch cả tuần quanh nó, và hệ số thứ bảy bị coi là không bao giờ đổi. Khi làm việc thật, người ta hay dùng **STL**, có sẵn trong thư viện `statsmodels`. Nó vẫn tách ra ba phần, nhưng cho mùa vụ đổi từ từ theo năm tháng, và khi bật `robust=True` thì tự giảm trọng số của ngày bất thường.

### Tự tương quan: chuỗi giống chính nó sau k ngày tới đâu?

$$
r_k = \frac{\sum_{t=k+1}^{n} (y_t - \bar{y})(y_{t-k} - \bar{y})}{\sum_{t=1}^{n} (y_t - \bar{y})^2}
\tag{2}
$$

- $\bar{y}$: trung bình của chuỗi. $r_k$: một con số từ $-1$ tới $1$ cho mỗi độ trễ $k$.

Đây là [hệ số tương quan](/lesson/thong-ke-suy-luan) giữa chuỗi và bản dời đi $k$ bước của chính nó. Vẽ $r_k$ theo $k$ là việc đầu tiên nên làm: đỉnh ở 7, 14, 21 là chữ ký của mùa vụ theo tuần.

### San bằng mũ: tin hôm qua hơn tháng trước

$$
\ell_t = \alpha\, y_t + (1 - \alpha)\, \ell_{t-1}
\tag{3}
$$

- $\ell_t$: mức hiện tại, một con số. $\alpha$ nằm giữa 0 và 1. Ngày cách đây $j$ bước có trọng số $\alpha (1 - \alpha)^j$, nhạt dần theo cấp số nhân.

Bạn đã gặp đúng công thức này trong [momentum và Adam](/lesson/toi-uu-voi-gradient-descent). $\alpha$ lớn thì phản ứng nhanh nhưng giật cục, $\alpha$ nhỏ thì êm nhưng chậm.

**Holt-Winters** làm điều tương tự cho cả ba phần: mức $\ell$, độ dốc $b$ và mùa vụ $s$ có chu kỳ $m$ (ở đây $m = 7$):

$$
\begin{aligned}
\ell_t &= \alpha\, \frac{y_t}{s_{t-m}} + (1 - \alpha)(\ell_{t-1} + b_{t-1}) \\[0.9em]
b_t &= \beta\,(\ell_t - \ell_{t-1}) + (1 - \beta)\, b_{t-1} \\[0.4em]
s_t &= \gamma\, \frac{y_t}{\ell_t} + (1 - \gamma)\, s_{t-m} \\[0.9em]
\hat{y}_{n+h} &= (\ell_n + h\, b_n)\, s_{n+h-m\lceil h/m \rceil}
\end{aligned}
\tag{4}
$$

- $h$: đoán trước mấy ngày. Chỉ số dưới dài dòng ở hàng cuối chỉ có nghĩa là "hệ số của đúng thứ đó, lần gần nhất".
- $\alpha, \beta, \gamma$: ba núm chỉnh, mỗi cái một con số. Đọc hàng đầu: bỏ mùa vụ khỏi số hôm nay, rồi trộn với mức mà hôm qua đã đoán.

### Chấm điểm dự báo

"Sai trung bình 30 ly" là tốt hay dở? Phải có mốc để so. Mốc tự nhiên nhất là cách đoán lười: chép lại số của tuần trước.

$$
\mathrm{rMAE} = \frac{\sum_{t} \lvert y_t - \hat{y}_t \rvert}{\sum_{t} \lvert y_t - \hat{y}_t^{\,\mathrm{naive}} \rvert}
\tag{5}
$$

- $\hat{y}_t$: dự báo của bạn. $\hat{y}_t^{\,\mathrm{naive}}$: dự báo của cách đoán lười. Cả hai tổng lấy trên cùng những ngày được chấm. rMAE là một con số, nhỏ hơn 1 mới là có ích.

Trong sách bạn sẽ gặp **MASE**, cùng ý này nhưng mẫu số tính trên đoạn dữ liệu huấn luyện. Còn MAPE (sai bao nhiêu phần trăm) thì dễ hiểu, nhưng nổ tung khi $y_t$ gần 0.

Quan trọng nhất: đừng chia train/test ngẫu nhiên. Hãy **đứng ở nhiều thời điểm trong quá khứ**, chỉ nhìn dữ liệu trước đó, đoán $H$ ngày kế, chấm, rồi tiến lên. Cách này gọi là **backtest** hay kiểm định cuốn chiếu.

## Trực quan hóa và video

![Ba hình. Trên: số ly bán mỗi ngày trong ba năm cùng đường trung bình trượt, có ba khoảng trống ngày Tết. Dưới trái: tự tương quan có đỉnh ở 7, 14, 21 ngày. Dưới phải: sơ đồ backtest, mỗi hàng học trên quá khứ rồi đoán đoạn kế tiếp.](/images/chuoi-thoi-gian.svg)

**Tự thử:** trả lời trước khi chạy code.

1. Trung bình trượt hôm nay là 200 ly. Hệ số thứ bảy là 1,24, thứ ba là 0,90. Đoán hai ngày đó bán bao nhiêu?
2. $\alpha = 0{,}2$, mức hôm qua 200, hôm nay bán 250. Mức mới là bao nhiêu? Con số 250 đó còn trọng số bao nhiêu sau 10 ngày?
3. Đồng nghiệp chia ngẫu nhiên 80% ngày để học, 20% để chấm, và được sai số rất thấp. Vì sao con số đó không đáng tin?

````solution title="Đáp án phần Tự thử"
1. $200 \times 1{,}24 = 248$ ly và $200 \times 0{,}90 = 180$ ly.
2. $0{,}2 \times 250 + 0{,}8 \times 200 = 210$. Sau 10 ngày, trọng số là $0{,}2 \times 0{,}8^{10} \approx 0{,}021$.
3. Khi đoán ngày 15, mô hình đã được xem ngày 14 và ngày 16. Ngoài đời không ai có số của ngày mai để đoán hôm nay.
````

```video
{
  "title": "What is Time Series Decomposition",
  "source": "Aric LaBarr",
  "youtubeId": "0ar9extHObg",
  "searchQuery": "Aric LaBarr What is Time Series Decomposition",
  "length": "4:54",
  "lang": "en",
  "note": "Tách chuỗi thành xu hướng, mùa vụ và phần còn lại, gọn trong 5 phút."
}
```

```video
{
  "title": "What are Exponential Smoothing Models",
  "source": "Aric LaBarr",
  "youtubeId": "hAD5vVz07ZA",
  "searchQuery": "Aric LaBarr What are Exponential Smoothing Models",
  "length": "4:59",
  "lang": "en",
  "note": "San bằng mũ: vì sao quá khứ xa thì nhạt dần."
}
```

```video
{
  "title": "What is Holt Winters Method? - Time Series Forecasting",
  "source": "Egor Howell",
  "youtubeId": "LM6ynZc-KGI",
  "searchQuery": "Egor Howell What is Holt Winters Method - Time Series Forecasting",
  "length": "10:24",
  "lang": "en",
  "note": "Holt-Winters từng phương trình một, kèm code."
}
```

```video
{
  "title": "Trích xuất đặc trưng cho dữ liệu time-series (phổ biến trong Data Science)",
  "source": "AI VIET NAM",
  "youtubeId": "70jDCujWem8",
  "searchQuery": "AI VIET NAM Trích xuất đặc trưng cho dữ liệu time-series phổ biến trong Data Science",
  "length": "1:07:51",
  "lang": "vi",
  "note": "Buổi học dài của AI VIET NAM về chuỗi thời gian, hợp để xem lại sau khi làm xong bài."
}
```

## Code thực hành

### Dọn sổ trước đã

```python title="Ngày trống, ngày gõ nhầm, ngày nghỉ Tết"
import pandas as pd

df = pd.read_csv("data/ca-phe-theo-ngay.csv", parse_dates=["ngay"])
df = df.set_index("ngay")
print(df.head(3))

du_ngay = pd.date_range(df.index.min(), df.index.max())
print("thiếu hẳn dòng:", len(du_ngay.difference(df.index)))
print("có dòng nhưng quên ghi số:", df["so_ly"].isna().sum())
print("nghỉ bán (0 ly):", (df["so_ly"] == 0).sum())
la = df["so_ly"] > 5 * df["so_ly"].rolling(29, center=True,
                                           min_periods=10).median()
print(df.loc[la, ["so_ly"]])


def lam_sach(df: pd.DataFrame) -> tuple[pd.Series, pd.Series]:
    """Trả về (số thật để chấm điểm, số đã lấp để mô hình học)."""
    that = df["so_ly"].astype(float)
    that = that.where(that.between(1, 1000))    # bỏ số gõ nhầm, ngày nghỉ
    day = that.copy()
    for tuan in (1, 2, 3):                      # lấp bằng cùng thứ tuần cũ
        day = day.fillna(day.shift(7 * tuan))
    return that, day


that, day = lam_sach(df)
print("còn trống sau khi lấp:", day.isna().sum())
```

```output
            so_ly  mua_mm  khuyen_mai  nghi_le
ngay                                          
2023-01-01  226.0     0.0           0        1
2023-01-02  134.0     0.0           0        0
2023-01-03  134.0     0.0           0        0
thiếu hẳn dòng: 0
có dòng nhưng quên ghi số: 7
nghỉ bán (0 ly): 18
             so_ly
ngay              
2024-07-18  2540.0
còn trống sau khi lấp: 0
```

Chú ý ba loại "không có số" khác nhau. *Quên ghi* thì cần lấp. *Gõ nhầm* thì cần bỏ. *Nghỉ Tết* thì bằng 0 thật, nhưng không phải vì khách không muốn uống. Để số 0 đó lại, mô hình sẽ tưởng quán sắp sập tiệm.

### Tách xu hướng và mùa vụ

```python title="Công thức (1) và (2) tự viết"
import numpy as np
import pandas as pd

df = pd.read_csv("data/ca-phe-theo-ngay.csv", parse_dates=["ngay"])
y = df.set_index("ngay")["so_ly"].astype(float)
y = y.where(y.between(1, 1000))
for tuan in (1, 2, 3):
    y = y.fillna(y.shift(7 * tuan))

xu_huong = y.rolling(7, center=True).mean()
ti_le = y / xu_huong
mua_vu = ti_le.groupby(y.index.dayofweek).mean()
mua_vu /= mua_vu.mean()                         # cho trung bình đúng bằng 1
con_lai = ti_le / mua_vu.loc[y.index.dayofweek].to_numpy()

print("hệ số từng thứ:")
thu = ["hai", "ba", "tư", "năm", "sáu", "bảy", "CN"]
for ten, he_so in zip(thu, mua_vu):
    print(f"  {ten:4s} {he_so:.2f} {'#' * round(he_so * 20)}")
dau, cuoi = xu_huong["2023-06"].mean(), xu_huong["2025-06"].mean()
print(f"xu hướng: 6/2023 {dau:.0f} ly/ngày, 6/2025 {cuoi:.0f} ly/ngày")
print(f"phần còn lại lệch khoảng {con_lai.std():.0%}")


def tu_tuong_quan(y: np.ndarray, k: int) -> float:
    lech = y - y.mean()
    return float((lech[k:] * lech[:-k]).sum() / (lech**2).sum())


r = {k: tu_tuong_quan(y.to_numpy(), k) for k in range(1, 15)}
print("tự tương quan:", " ".join(f"{k}:{v:.2f}" for k, v in r.items()))
```

```output
hệ số từng thứ:
  hai  0.90 ##################
  ba   0.89 ##################
  tư   0.89 ##################
  năm  0.93 ###################
  sáu  1.05 #####################
  bảy  1.22 ########################
  CN   1.11 ######################
xu hướng: 6/2023 214 ly/ngày, 6/2025 317 ly/ngày
phần còn lại lệch khoảng 10%
tự tương quan: 1:0.66 2:0.44 3:0.32 4:0.31 5:0.40 6:0.59 7:0.73 8:0.58 9:0.38 10:0.29 11:0.27 12:0.37 13:0.57 14:0.70
```

Đỉnh ở độ trễ 7 và 14 cao hơn cả hôm qua (độ trễ 1). Muốn đoán thứ bảy thì nhìn thứ bảy tuần trước, đừng nhìn thứ sáu.

### Holt-Winters và backtest

```python title="So sáu cách đoán, đứng ở 12 thời điểm khác nhau"
import numpy as np
import pandas as pd

df = pd.read_csv("data/ca-phe-theo-ngay.csv", parse_dates=["ngay"])
that = df["so_ly"].astype(float)
that = that.where(that.between(1, 1000))
day = that.copy()
for tuan in (1, 2, 3):
    day = day.fillna(day.shift(7 * tuan))
that, day = that.to_numpy(), day.to_numpy()


def holt_winters(y: np.ndarray, H: int, a: float, b: float, g: float,
                 m: int = 7) -> np.ndarray:
    muc = y[:m].mean()
    doc = (y[m : 2 * m].mean() - muc) / m
    s = list(y[:m] / muc)                       # hệ số mùa vụ ban đầu
    for t in range(m, len(y)):                  # công thức (4)
        muc_cu = muc
        muc = a * y[t] / s[t - m] + (1 - a) * (muc + doc)
        doc = b * (muc - muc_cu) + (1 - b) * doc
        s.append(g * y[t] / muc + (1 - g) * s[t - m])
    h = np.arange(1, H + 1)
    return (muc + h * doc) * np.array(s[-m:])[(h - 1) % m]


def lap(tuan: np.ndarray, H: int) -> np.ndarray:
    return np.tile(tuan, H // 7 + 1)[:H]


cach = {
    "chép tuần trước": lambda y, H: lap(y[-7:], H),
    "như hôm qua": lambda y, H: np.full(H, y[-1]),
    "trung bình 28 ngày": lambda y, H: np.full(H, y[-28:].mean()),
    "TB cùng thứ, 4 tuần": lambda y, H: lap(
        y[-28:].reshape(4, 7).mean(axis=0), H),
    "Holt-Winters nhạy": lambda y, H: holt_winters(y, H, 0.5, 0.05, 0.3),
    "Holt-Winters êm": lambda y, H: holt_winters(y, H, 0.1, 0.01, 0.05),
}
H, n, moc = 28, len(day), None
goc = [n - H * k for k in range(12, 0, -1)]     # 12 lần đứng lại rồi đoán
print("sai số (ly/ngày)     tuần 1  tuần 4  cả 4 tuần  rMAE")
for ten, doan in cach.items():
    sai = np.array([np.abs(doan(day[:g], H) - that[g : g + H])
                    for g in goc])              # (12, 28)
    ca = np.nanmean(sai)
    moc = moc or ca                             # cách đầu tiên làm mốc
    print(f"{ten:20s} {np.nanmean(sai[:, :7]):6.1f} "
          f"{np.nanmean(sai[:, 21:]):7.1f} {ca:10.1f} {ca / moc:5.2f}")
```

```output
sai số (ly/ngày)     tuần 1  tuần 4  cả 4 tuần  rMAE
chép tuần trước        33.7    43.6       35.8  1.00
như hôm qua            40.6    49.3       45.3  1.27
trung bình 28 ngày     40.5    42.2       40.7  1.14
TB cùng thứ, 4 tuần    30.5    35.4       31.1  0.87
Holt-Winters nhạy      33.3    53.1       40.5  1.13
Holt-Winters êm        28.8    37.5       29.6  0.83
```

Ba điều nên nhớ từ bảng này:

- "Trung bình cùng thứ của 4 tuần gần nhất" chỉ là một dòng code mà gần bằng mô hình tốt nhất. Luôn chạy nó trước, và đừng khoe mô hình nào thua nó.
- Cùng là Holt-Winters, chỉnh cho nhạy quá thì tệ hẳn: một ngày mưa to đủ làm nó tin quán sắp ế.
- Càng đoán xa càng sai. Báo cáo sai số phải nói rõ là đoán trước mấy ngày.

### Dự báo phải đi kèm khoảng

```python title="Khoảng dự báo lấy từ chính các lần sai trong quá khứ"
import numpy as np
import pandas as pd

df = pd.read_csv("data/ca-phe-theo-ngay.csv", parse_dates=["ngay"])
that = df["so_ly"].astype(float)
that = that.where(that.between(1, 1000))
day = that.copy()
for tuan in (1, 2, 3):
    day = day.fillna(day.shift(7 * tuan))
that, day = that.to_numpy(), day.to_numpy()


def doan(y: np.ndarray, H: int = 7) -> np.ndarray:
    return y[-28:].reshape(4, 7).mean(axis=0)[:H]


n = len(day)
goc = range(400, n - 6, 7)                      # đứng lại mỗi tuần một lần
# Số thật gấp mấy lần dự báo? Mỗi hàng là một tuần
ti_le = np.array([that[g : g + 7] / doan(day[:g]) for g in goc])
cu, moi = ti_le[:-26], ti_le[-26:]              # nửa năm cuối để kiểm tra
thap, cao = np.nanquantile(cu, [0.1, 0.9])
trong = (moi >= thap) & (moi <= cao)
print(f"80% số lần, số thật nằm trong {thap:.2f} tới {cao:.2f} lần dự báo")
print(f"kiểm tra trên nửa năm cuối: {trong[~np.isnan(moi)].mean():.0%}")
d = doan(day)
print("tuần tới, thứ năm đầu tiên:",
      f"{d[0]:.0f} ly, khoảng 80%: {d[0] * thap:.0f} tới {d[0] * cao:.0f}")
```

```output
80% số lần, số thật nằm trong 0.84 tới 1.19 lần dự báo
kiểm tra trên nửa năm cuối: 87%
tuần tới, thứ năm đầu tiên: 233 ly, khoảng 80%: 195 tới 278
```

Không cần giả định phân phối nào: cứ xem trước đây mình hay sai bao nhiêu. Đây chính là ý của [conformal prediction](/lesson/hoi-quy-mo-rong).

## Bẫy thường gặp trong production

### Bán hết hàng không có nghĩa là chỉ có từng đó người mua

Hôm qua bán 200 ly vì 3 giờ chiều đã hết cà phê. Ghi 200 vào sổ rồi cho mô hình học, nó sẽ khuyên ủ đủ 200 ly, và quán hết hàng mãi mãi. Hãy ghi thêm giờ hết hàng, và coi các ngày đó là "ít nhất 200", đừng coi là "đúng 200".

### Dùng thứ mà lúc dự báo chưa có

Lượng mưa hôm nay giúp giải thích số ly hôm nay. Nhưng tối qua bạn đâu biết hôm nay mưa bao nhiêu. Với mỗi cột, hãy tự hỏi: "Vào lúc bấm nút dự báo, mình có con số này chưa?" Ngày lễ và lịch khuyến mãi thì có. Thời tiết thì chỉ có *bản tin dự báo* thời tiết, và nó cũng sai.

### Chỉ kiểm tra trên một đoạn

Chấm đúng tháng 12 rồi kết luận mô hình A thắng B. Có thể A chỉ may mắn không gặp ngày lễ nào. Đứng ở ít nhất 10 thời điểm rải đều cả năm, rồi xem A thắng mấy lần trên 10.

### MAPE đẩy bạn về phía đoán thấp

Đoán 0 thì MAPE nhiều nhất là 100%. Đoán gấp ba thì MAPE là 200%. Tối ưu theo MAPE sẽ được mô hình luôn đoán thiếu. Dùng MAE và rMAE, hoặc tốt hơn là quy ra tiền như bài tập bên dưới.

### Tết không rơi vào cùng một ngày dương lịch

Mô hình học mùa vụ theo ngày trong năm sẽ đặt Tết sai chỗ. Tết 2023 là 22/1, 2024 là 10/2, 2025 là 29/1. Tạo riêng một cột "còn bao nhiêu ngày nữa tới Tết". Giỗ Tổ Hùng Vương và Trung thu cũng tính theo lịch âm.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "tuong-quan-24",
    "prompt": "Số cuốc xe theo từng **giờ** có tự tương quan cao nhất ở độ trễ 24 và 168. Bạn rút ra điều gì?",
    "options": [
      { "text": "Dữ liệu bị lặp, cần bỏ bớt các dòng trùng", "explanation": "Lặp theo nhịp sinh hoạt không phải là dòng trùng." },
      { "text": "Có mùa vụ theo ngày và theo tuần, cùng giờ thì giống nhau", "explanation": "Đúng. 24 giờ là một ngày, 168 giờ là một tuần. Hãy so với cùng giờ hôm qua và tuần trước.", "correct": true },
      { "text": "Nên dùng cửa sổ trung bình 24 + 168 = 192 giờ", "explanation": "Hai chu kỳ này lồng nhau, cộng lại không có ý nghĩa gì." },
      { "text": "Chuỗi là nhiễu thuần túy, không dự báo được", "explanation": "Nhiễu thuần túy có tự tương quan gần 0 ở mọi độ trễ." }
    ]
  },
  {
    "id": "chia-ngau-nhien",
    "prompt": "Vì sao `train_test_split(shuffle=True)` cho sai số đẹp giả tạo trên chuỗi thời gian?",
    "options": [
      { "text": "Vì tập test nhỏ hơn tập học nên sai số dao động nhiều hơn", "explanation": "Dao động nhiều thì có lúc cao lúc thấp, không phải luôn đẹp." },
      { "text": "Vì scikit-learn không đọc được cột ngày", "explanation": "Cột ngày không liên quan tới chuyện chia tập." },
      { "text": "Vì mô hình được thấy cả ngày trước lẫn ngày sau của ngày cần đoán", "explanation": "Đúng. Lúc chạy thật chỉ có quá khứ, nên phải chia theo thời gian.", "correct": true },
      { "text": "Vì xáo trộn làm mất mùa vụ nên bài toán dễ hơn", "explanation": "Mất mùa vụ làm bài toán khó hơn, chứ không dễ hơn." }
    ]
  },
  {
    "id": "nen-moc",
    "prompt": "Mô hình LSTM của nhóm có rMAE là 1,3 trên backtest 12 lần. Nên hiểu sao?",
    "options": [
      { "text": "Sai 1,3%, rất tốt, nên đưa vào dùng", "explanation": "rMAE không phải phần trăm, nó là tỉ số so với cách đoán lười." },
      { "text": "Tốt hơn cách đoán lười 30%", "explanation": "Ngược lại, lớn hơn 1 là tệ hơn." },
      { "text": "Cần huấn luyện lâu hơn vì rMAE phải bằng 0 mới dùng được", "explanation": "Bằng 0 là đoán trúng tuyệt đối, không ai đạt được." },
      { "text": "Còn thua cả cách chép số của tuần trước, chưa nên dùng", "explanation": "Đúng. Hãy bắt đầu lại từ mốc đơn giản rồi thêm từng thứ một.", "correct": true }
    ]
  },
  {
    "id": "het-hang",
    "prompt": "Mặt hàng A bán 50 cái mỗi ngày, đều tăm tắp suốt hai tháng. Trước khi khen dự báo quá chuẩn, cần kiểm tra gì?",
    "options": [
      { "text": "Kho mỗi ngày nhập đúng 50 cái và có hay hết sớm không", "explanation": "Đúng. Số bán có thể chỉ phản ánh số nhập, còn nhu cầu thật cao hơn.", "correct": true },
      { "text": "Mô hình có dùng đủ ba năm dữ liệu hay không", "explanation": "Nhiều dữ liệu hơn cũng vẫn là số bị chặn ở 50." },
      { "text": "Mùa vụ theo tuần đã được tách ra hay chưa", "explanation": "Đều tăm tắp cả tuần, kể cả cuối tuần, chính là dấu hiệu đáng ngờ." },
      { "text": "Sai số có tính bằng MAPE hay không", "explanation": "Đổi thước đo không cho biết số liệu có bị chặn hay không." }
    ]
  }
]
```

### Bài tập

Thiếu một ly thì mất lời 15 nghìn. Thừa một ly thì phí 5 nghìn tiền nguyên liệu. Mỗi tối nên ủ bằng **đúng dự báo**, hay nhiều hơn? Dùng các lần sai trong quá khứ để tìm hệ số nhân tốt nhất, rồi tính xem tiết kiệm được bao nhiêu tiền một tháng so với ủ đúng dự báo.

````solution title="Lời giải"
```python title="Dự báo để ra quyết định"
import numpy as np
import pandas as pd

df = pd.read_csv("data/ca-phe-theo-ngay.csv", parse_dates=["ngay"])
that = df["so_ly"].astype(float)
that = that.where(that.between(1, 1000))
day = that.copy()
for tuan in (1, 2, 3):
    day = day.fillna(day.shift(7 * tuan))
that, day = that.to_numpy(), day.to_numpy()

goc = range(400, len(day) - 6, 7)
du_bao = np.concatenate([day[g - 28 : g].reshape(4, 7).mean(axis=0)
                         for g in goc])
so_that = np.concatenate([that[g : g + 7] for g in goc])
co = ~np.isnan(so_that)
du_bao, so_that = du_bao[co], so_that[co]


def mat_tien(he_so: float, chon: slice) -> float:
    lech = so_that[chon] - he_so * du_bao[chon]
    # Nghìn đồng mỗi ngày: thiếu một ly mất 15, thừa một ly mất 5
    return np.where(lech > 0, 15 * lech, -5 * lech).mean()


hoc = slice(None, -365)                         # chọn hệ số trên quá khứ
cac_he_so = np.arange(0.9, 1.41, 0.01)
tot = cac_he_so[np.argmin([mat_tien(k, hoc) for k in cac_he_so])]
print(f"hệ số tốt nhất trên quá khứ: {tot:.2f}")
print(f"phân vị 75% của số thật / dự báo: "
      f"{np.quantile(so_that[hoc] / du_bao[hoc], 0.75):.2f}")
for ngay in (365, 180):
    a = mat_tien(1.0, slice(-ngay, None))
    b = mat_tien(tot, slice(-ngay, None))
    print(f"{ngay} ngày cuối: ủ đúng dự báo mất {a:.0f} nghìn/ngày, "
          f"ủ dư mất {b:.0f} nghìn/ngày")
```

```output
hệ số tốt nhất trên quá khứ: 1.07
phân vị 75% của số thật / dự báo: 1.07
365 ngày cuối: ủ đúng dự báo mất 288 nghìn/ngày, ủ dư mất 244 nghìn/ngày
180 ngày cuối: ủ đúng dự báo mất 213 nghìn/ngày, ủ dư mất 207 nghìn/ngày
```

Thiếu đau gấp ba lần thừa, nên ủ dư là đúng. Mức tối ưu là phân vị $15 / (15 + 5) = 75\%$ của nhu cầu, chính là thứ mà [pinball loss](/lesson/hoi-quy-mo-rong) tìm ra. Tính trên trọn năm cuối, ủ dư đỡ được khoảng 1,3 triệu đồng mỗi tháng. Dự báo "ở giữa" hiếm khi là con số nên dùng để quyết định.

Hàng cuối là lời nhắc: chấm riêng nửa cuối năm, lúc quán đang vào mùa vắng, thì khoản lợi gần như biến mất. Muốn kết luận về cả năm thì phải chấm trên trọn một chu kỳ.
````

Luyện thêm có chấm tự động: [tự tương quan](/practice/tu-tuong-quan), [Holt-Winters](/practice/holt-winters), [chia backtest](/practice/chia-backtest). Tiếp theo: [ARIMA và dự báo bằng máy học](/lesson/arima-va-du-bao-bang-ml).
