## Trực giác

Quán cà phê ở [bài trước](/lesson/chuoi-thoi-gian) có hai người làm dự báo, và họ cãi nhau.

Người thứ nhất nói: "Quá khứ của chính nó là đủ. Mai bán bao nhiêu thì nhìn hôm nay, hôm qua và thứ này tuần trước, cộng trừ chút ít." Đó là tinh thần của **ARIMA**, trường phái thống kê có từ những năm 1970.

Người thứ hai nói: "Cứ kẻ một cái bảng. Mỗi hàng là một ngày. Cột là: cùng thứ tuần trước bán mấy ly, có khuyến mãi không, còn mấy ngày nữa tới Tết. Rồi ném vào mô hình như [bài đoán giá nhà](/lesson/du-an-du-lieu-bang)." Đó là **dự báo bằng máy học**.

Cả hai đều đúng, và cả hai đều có cái bẫy riêng. Trong bài này bạn tự viết phần lõi của từng bên, rồi cho chúng thi trên cùng 12 lần backtest với các mốc đơn giản của bài trước.

```video
{
  "title": "Time Series 2 | ARIMA - Lý thuyết và minh họa",
  "source": "Eureka! Uni",
  "youtubeId": "j8Ovi6q5hYo",
  "searchQuery": "Eureka Uni Time Series 2 ARIMA - Lý thuyết và minh họa",
  "length": "19:16",
  "lang": "vi",
  "note": "ARIMA bằng tiếng Việt, từ chuỗi dừng tới cách chọn p, d, q."
}
```

## Nền tảng toán học

### Chuỗi dừng và bước ngẫu nhiên

Học từ quá khứ chỉ có ích khi tương lai vận hành giống quá khứ. Chuỗi mà trung bình, độ dao động và tự tương quan không đổi theo thời gian gọi là **chuỗi dừng** (stationary). Ví dụ ngược lại nổi tiếng nhất là **bước ngẫu nhiên** (random walk), kiểu người say rượu đi bộ:

$$
y_t = y_{t-1} + \varepsilon_t
\tag{1}
$$

- $\varepsilon_t$: bước chân ngẫu nhiên, trung bình 0, độc lập với mọi bước khác. Mọi ký hiệu là một con số.

Dự báo tốt nhất cho ngày mai chỉ là "bằng hôm nay". Giá cổ phiếu rất gần với kiểu này. Tệ hơn, hai bước ngẫu nhiên *không liên quan gì nhau* trông vẫn rất giống nhau. Bạn sẽ thấy điều đó ở phần code.

Nhìn hình mà vẫn phân vân chuỗi đã dừng chưa thì dùng **kiểm định ADF** (augmented Dickey–Fuller), hàm `adfuller` trong `statsmodels`. Ý tưởng rất đời thường: hồi quy mức thay đổi $y_t - y_{t-1}$ theo mức cũ $y_{t-1}$. Chuỗi dừng mà đang cao thì có xu hướng đi xuống, nên hệ số âm rõ rệt. Bước ngẫu nhiên thì chẳng nhớ mình đang ở đâu, hệ số quanh 0. Giả thuyết gốc là "chưa dừng", nên p **nhỏ** mới là tin tốt.

### Sai phân: nhìn mức thay đổi thay vì nhìn mức

$$
\nabla y_t = y_t - y_{t-1},
\qquad
\nabla_7 y_t = y_t - y_{t-7}
\tag{2}
$$

Lấy hiệu của hai ngày liền nhau thì xu hướng biến mất. Lấy hiệu với cùng thứ tuần trước thì mùa vụ theo tuần biến mất. Hiệu của bước ngẫu nhiên là nhiễu thuần túy, tức là đã dừng. Làm trên $\log y_t$ thì hiệu chính là tỉ lệ phần trăm thay đổi.

### AR và MA

**AR(p)**, tự hồi quy, chỉ là [hồi quy tuyến tính](/lesson/hoi-quy-tuyen-tinh) lên quá khứ của chính mình:

$$
y_t = c + \sum_{k=1}^{p} \phi_k\, y_{t-k} + \varepsilon_t
\tag{3}
$$

- $\boldsymbol{\phi}$: $(p)$, hệ số cho từng ngày cũ. Xếp $n - p$ ngày thành ma trận đặc trưng $(n - p) \times (p + 1)$ rồi giải bình phương tối thiểu như thường.

**MA(q)** nhìn vào *cú sốc* của những ngày trước thay vì giá trị:

$$
y_t = c + \varepsilon_t + \sum_{k=1}^{q} \theta_k\, \varepsilon_{t-k}
\tag{4}
$$

- $\boldsymbol{\theta}$: $(q)$. Nếu hôm qua bán vọt lên do một đoàn khách lạ, MA cho phép hôm nay chỉ giữ lại một phần cú sốc đó.

Ghép lại thành **ARIMA(p, d, q)**: sai phân $d$ lần, rồi dùng $p$ hạng AR và $q$ hạng MA. **SARIMA** thêm bộ $(P, D, Q)_m$ làm y như vậy nhưng nhảy theo chu kỳ $m$. **SARIMAX** thêm các cột bên ngoài như ngày lễ, khuyến mãi. Chọn $p, q$ bằng [backtest](/lesson/chuoi-thoi-gian) hoặc AIC, một điểm số phạt mô hình nhiều tham số. San bằng mũ ở bài trước thật ra là ARIMA(0, 1, 1).

**Prophet** của Meta đi hướng khác: cộng một đường xu hướng gấp khúc, vài đường hình sin cho mùa vụ và một danh sách ngày lễ, rồi khớp như hồi quy. Nó dễ dùng và dễ giải thích cho người ngoài nghề. Nhưng đừng mặc định là nó chính xác hơn: hãy cho nó thi backtest cùng mốc "bằng tuần trước" như mọi mô hình khác.

### Khi các chuỗi kéo nhau đi

Từ đầu tới giờ ta chỉ nhìn một chuỗi. Ngoài đời, giá xăng tuần này kéo phí giao hàng tuần sau. **VAR** (vector autoregression) là AR cho nhiều chuỗi cùng lúc: mỗi chuỗi nhìn vào quá khứ của *mọi* chuỗi.

$$
\mathbf{y}_t = \mathbf{c} + \boldsymbol{\Phi}\,\mathbf{y}_{t-1} + \boldsymbol{\varepsilon}_t
$$

- $\mathbf{y}_t$, $\mathbf{c}$, $\boldsymbol{\varepsilon}_t$: $(k)$, mỗi chuỗi một số. $\boldsymbol{\Phi}$: $(k \times k)$, hàng $i$ cột $j$ cho biết chuỗi $j$ hôm trước ảnh hưởng tới chuỗi $i$ hôm nay bao nhiêu.

Ba cái tên khác bạn sẽ gặp khi đọc về kinh tế và tài chính:

| Tên | Trả lời câu hỏi | Ý chính |
|---|---|---|
| **Granger** | Quá khứ của A có giúp đoán B không? | So sai số khi có và khi không có quá khứ của A. Tên đầy đủ là "nhân quả Granger" nhưng nó chỉ nói về khả năng dự báo, không nói A gây ra B |
| **Đồng tích hợp** (cointegration) | Hai chuỗi lang thang có bị buộc vào nhau không? | Người say dắt chó: mỗi bên đi lung tung, nhưng khoảng cách giữa hai bên không bao giờ vượt quá sợi dây. Khi đó hiệu của hai chuỗi là chuỗi dừng |
| **GARCH** | Ngày mai dao động mạnh hay yếu? | Đoán phương sai thay vì đoán mức: $\sigma_t^2 = \omega + \alpha\,\varepsilon_{t-1}^2 + \beta\,\sigma_{t-1}^2$. Ngày biến động mạnh thường kéo theo ngày biến động mạnh |

```video
{
  "title": "Vector Auto Regression : Time Series Talk",
  "source": "ritvikmath",
  "youtubeId": "UQQHSbeIaB0",
  "searchQuery": "ritvikmath Vector Auto Regression Time Series Talk",
  "length": "7:38",
  "lang": "en",
  "note": "VAR trong bảy phút, bắt đầu từ AR rồi thêm chuỗi thứ hai."
}
```

### Biến dự báo thành một cái bảng

Muốn đoán trước $h$ ngày, đặt mỗi ngày $t$ thành một hàng:

$$
\hat{y}_{t} = f\big(\underbrace{y_{t-h},\, y_{t-h-1},\, \dots}_{\mathrm{lag}},\ \underbrace{\mathbf{c}_t}_{\mathrm{calendar}}\big)
\tag{5}
$$

- Phần *lag* là các giá trị cũ, cái mới nhất cũng phải cách ít nhất $h$ ngày. $\mathbf{c}_t$: vector các thứ biết trước về ngày $t$, như thứ mấy, lễ, khuyến mãi.
- $f$: mô hình bất kỳ. Ma trận đặc trưng có shape (số ngày $\times$ số cột).

Có một cái bẫy: cây quyết định trả lời bằng trung bình của những mẫu đã thấy, nên **không bao giờ đoán cao hơn mức cao nhất từng thấy**. Quán đang lớn thì nó đoán thiếu. Cách chữa là đổi đích: thay vì đoán số ly, đoán *tỉ lệ* so với trung bình 28 ngày gần nhất rồi nhân ngược lại.

Khi có hàng nghìn chuỗi cùng loại, như doanh số từng món ở từng quán, mạng nơ-ron bắt đầu đáng công vì nó học chung một mô hình cho tất cả. Ba cái tên hay gặp: **DeepAR** dùng [LSTM](/lesson/mo-hinh-chuoi-rnn-lstm) và trả về cả một phân phối chứ không phải một con số; **N-BEATS** chỉ gồm các lớp nối đầy đủ, mỗi khối giải thích một phần rồi chuyển phần còn lại cho khối sau, giống tinh thần boosting; **TFT** (Temporal Fusion Transformer) nhận cả lịch khuyến mãi biết trước lẫn đặc điểm cố định của quán, và chỉ ra nó đang nhìn vào ngày nào.

## Trực quan hóa và video

![Ba hình. Trái: hai bước ngẫu nhiên độc lập nhưng nhìn như đi cùng nhau. Giữa: dự báo 28 ngày của mô hình máy học bám các đỉnh do khuyến mãi, còn cách chép tuần trước thì không. Phải: sai số của bảy cách, mô hình có lịch lễ và khuyến mãi thấp nhất.](/images/arima-va-du-bao-bang-ml.svg)

**Tự thử:** trả lời trước khi chạy code.

1. Chuỗi 5, 8, 12, 17. Tính sai phân bậc một và bậc hai.
2. AR(1) có $c = 20$, $\phi_1 = 0{,}9$. Hôm nay là 150. Đoán ngày mai và ngày kia. Đoán rất xa thì tiến về đâu?
3. Bạn cần dự báo trước 28 ngày. Cột "số ly hôm qua" có dùng được không?

````solution title="Đáp án phần Tự thử"
1. Bậc một: 3, 4, 5. Bậc hai: 1, 1. Chuỗi cong đều thì sai phân hai lần là hết.
2. Ngày mai $20 + 0{,}9 \times 150 = 155$. Ngày kia $20 + 0{,}9 \times 155 = 159{,}5$. Xa mãi thì tiến về $20 / (1 - 0{,}9) = 200$, trung bình dài hạn.
3. Không. Lúc đứng ở hôm nay để đoán ngày thứ 28, bạn chưa biết số của ngày thứ 27. Lag nhỏ nhất dùng được là 28.
````

```video
{
  "title": "Time Series Talk : ARIMA Model",
  "source": "ritvikmath",
  "youtubeId": "3UmyHed0iYE",
  "searchQuery": "ritvikmath Time Series Talk ARIMA Model",
  "length": "9:26",
  "lang": "en",
  "note": "Ý tưởng của ARIMA vẽ trên bảng, rất dễ theo dõi."
}
```

```video
{
  "title": "What are ARIMA Models",
  "source": "Aric LaBarr",
  "youtubeId": "dXND1OEBABI",
  "searchQuery": "Aric LaBarr What are ARIMA Models",
  "length": "5:07",
  "lang": "en",
  "note": "Chuỗi dừng là gì và vì sao cần nó."
}
```

```video
{
  "title": "Time Series Forecasting with XGBoost - Use python and machine learning to predict energy consumption",
  "source": "Rob Mulla",
  "youtubeId": "vV12dGe_Fho",
  "searchQuery": "Rob Mulla Time Series Forecasting with XGBoost - Use python and machine learning to predict energy consumption",
  "length": "23:09",
  "lang": "en",
  "note": "Dự báo điện tiêu thụ bằng XGBoost từ đầu tới cuối, có code."
}
```

```video
{
  "title": "Lag Features  | Feature Engineering for Time Series Forecasting",
  "source": "Soledad Galli | Data Scientist @ Train in Data",
  "youtubeId": "F8YeVV3DNKg",
  "searchQuery": "Soledad Galli Data Scientist Train in Data Lag Features Feature Engineering for Time Series Forecasting",
  "length": "8:42",
  "lang": "en",
  "note": "Các đặc trưng hay dùng khi biến chuỗi thời gian thành bảng."
}
```

## Code thực hành

### Hai người say và mối "liên hệ" giữa họ

```python title="Tương quan giả giữa hai bước ngẫu nhiên"
import numpy as np

rng = np.random.default_rng(0)
buoc = rng.normal(size=(1000, 2, 500))          # 1.000 cặp, 500 bước
vi_tri = buoc.cumsum(axis=2)                    # công thức (1)


def tuong_quan(A: np.ndarray) -> np.ndarray:
    return np.array([np.corrcoef(a)[0, 1] for a in A])


r_muc, r_hieu = tuong_quan(vi_tri), tuong_quan(np.diff(vi_tri, axis=2))
print("Hai chuỗi hoàn toàn độc lập, mà |tương quan| > 0,5:")
print(f"  so mức:      {np.mean(np.abs(r_muc) > 0.5):.0%} số cặp")
print(f"  so sai phân: {np.mean(np.abs(r_hieu) > 0.5):.0%} số cặp")
```

```output
Hai chuỗi hoàn toàn độc lập, mà |tương quan| > 0,5:
  so mức:      42% số cặp
  so sai phân: 0% số cặp
```

Hơn 40% số cặp "liên quan chặt với nhau" dù chẳng dính dáng gì. Mọi thứ cùng tăng theo thời gian đều trông như có liên hệ. Trước khi tin một tương quan giữa hai chuỗi, hãy tính nó trên sai phân.

### Giá xăng có giúp đoán phí giao hàng?

```python title="VAR và phép thử kiểu Granger"
import numpy as np

rng = np.random.default_rng(0)
n = 300                                         # số tuần
xang, phi = np.zeros(n), np.zeros(n)            # mức thay đổi mỗi tuần
for t in range(1, n):                           # xăng kéo phí, một chiều
    xang[t] = 0.5 * xang[t - 1] + rng.normal()
    phi[t] = 0.2 * phi[t - 1] + 0.7 * xang[t - 1] + rng.normal()

X = np.column_stack([np.ones(n - 1), xang[:-1], phi[:-1]])  # tuần trước
hoc, thi = slice(0, 200), slice(200, None)


def do(ten: str, dich: np.ndarray, cot: list[int]) -> None:
    b = np.linalg.lstsq(X[hoc][:, cot], dich[1:][hoc], rcond=None)[0]
    sai = dich[1:][thi] - X[thi][:, cot] @ b
    print(f"{ten:34s} sai số {np.sqrt(np.mean(sai**2)):.2f}, "
          f"hệ số {b[1:].round(2)}")


do("phí giao, chỉ nhìn phí cũ:", phi, [0, 2])
do("phí giao, thêm giá xăng cũ:", phi, [0, 1, 2])
do("giá xăng, chỉ nhìn giá xăng cũ:", xang, [0, 1])
do("giá xăng, thêm phí giao cũ:", xang, [0, 1, 2])
```

```output
phí giao, chỉ nhìn phí cũ:         sai số 1.26, hệ số [0.42]
phí giao, thêm giá xăng cũ:        sai số 0.95, hệ số [0.72 0.19]
giá xăng, chỉ nhìn giá xăng cũ:    sai số 1.04, hệ số [0.54]
giá xăng, thêm phí giao cũ:        sai số 1.04, hệ số [ 0.55 -0.03]
```

Thêm giá xăng thì đoán phí giao tốt hơn hẳn. Chiều ngược lại thì không được gì, và hệ số của phí giao gần bằng 0. Đúng như cách dữ liệu được tạo ra. Hai dòng có đủ cả hai cột chính là hai hàng của $\boldsymbol{\Phi}$: VAR chỉ là vài bài bình phương tối thiểu đặt cạnh nhau.

### AR từ đầu bằng bình phương tối thiểu

```python title="Công thức (2) và (3)"
import numpy as np
import pandas as pd

df = pd.read_csv("data/ca-phe-theo-ngay.csv", parse_dates=["ngay"])
that = df["so_ly"].astype(float)
that = that.where(that.between(1, 1000))
day = that.copy()
for tuan in (1, 2, 3):
    day = day.fillna(day.shift(7 * tuan))
that, day = that.to_numpy(), day.to_numpy()


def hoc_ar(z: np.ndarray, p: int) -> np.ndarray:
    """Trả về (c, phi_1, ..., phi_p)."""
    lag = [z[p - k : len(z) - k] for k in range(1, p + 1)]
    X = np.column_stack([np.ones(len(z) - p), *lag])  # (n - p, p + 1)
    return np.linalg.lstsq(X, z[p:], rcond=None)[0]


def doan_ar(z: np.ndarray, w: np.ndarray, H: int) -> np.ndarray:
    z = list(z)
    for _ in range(H):                          # đoán xong thì coi là thật
        z.append(w[0] + sum(w[k] * z[-k] for k in range(1, len(w))))
    return np.array(z[-H:])


# Kiểm tra trên chuỗi biết trước đáp án: phi = 0,7
rng = np.random.default_rng(0)
x = [0.0]
for e in rng.normal(size=3000):
    x.append(0.7 * x[-1] + e)
print("tìm lại hệ số 0,7:", hoc_ar(np.array(x), 1).round(2))

H, n = 28, len(day)
goc = [n - H * k for k in range(12, 0, -1)]
print("sai số 12 lần backtest (ly/ngày)")
for p in (1, 7, 14, 28):
    sai = []
    for g in goc:
        z = np.log(day[:g])                     # log để làm việc với tỉ lệ
        sai.append(np.abs(np.exp(doan_ar(z, hoc_ar(z, p), H))
                          - that[g : g + H]))
    print(f"  AR({p:2d}): {np.nanmean(sai):.1f}")
```

```output
tìm lại hệ số 0,7: [-0.03  0.7 ]
sai số 12 lần backtest (ly/ngày)
  AR( 1): 58.0
  AR( 7): 36.2
  AR(14): 32.2
  AR(28): 30.5
```

AR(1) chỉ nhớ hôm qua nên không biết gì về cuối tuần. Cho nó nhìn đủ 7 rồi 14, 28 ngày thì nó tự học ra nhịp tuần, không cần ai nói cho nó biết một tuần có 7 ngày.

### SARIMAX: thêm lịch lễ và khuyến mãi

```python no-run title="statsmodels, chạy trên máy của bạn hoặc Colab"
import numpy as np
import pandas as pd
from statsmodels.tsa.statespace.sarimax import SARIMAX

df = pd.read_csv("data/ca-phe-theo-ngay.csv", parse_dates=["ngay"],
                 index_col="ngay").asfreq("D")
y = df["so_ly"].astype(float)
y = np.log(y.where(y.between(1, 1000)))         # ô trống cứ để trống
lich = df[["khuyen_mai", "nghi_le"]].astype(float)
H = 28
for ten, X in (("SARIMA", None), ("SARIMAX có lịch", lich)):
    sai, trong = [], []
    for k in (12, 9, 6, 3):                     # 4 mốc rải đều năm cuối
        g = len(y) - H * k
        m = SARIMAX(y[:g], exog=None if X is None else X[:g],
                    order=(1, 0, 1), seasonal_order=(0, 1, 1, 7))
        kq = m.fit(disp=False)
        doan = kq.get_forecast(H, exog=None if X is None else X[g : g + H])
        that = np.exp(y[g : g + H])
        khoang = np.exp(doan.conf_int(alpha=0.2).to_numpy())  # khoảng 80%
        co = that.notna().to_numpy()
        sai += list(np.abs(np.exp(doan.predicted_mean) - that)[co])
        trong += list(((that >= khoang[:, 0]) & (that <= khoang[:, 1]))[co])
    print(f"{ten:16s} sai {np.mean(sai):.1f} ly, "
          f"khoảng 80% phủ được {np.mean(trong):.0%}")
for cot in lich:
    print(f"{cot}: số ly gấp {np.exp(kq.params[cot]):.2f} lần ngày thường")
```

```output
SARIMA           sai 30.1 ly, khoảng 80% phủ được 83%
SARIMAX có lịch  sai 24.3 ly, khoảng 80% phủ được 85%
khuyen_mai: số ly gấp 1.35 lần ngày thường
nghi_le: số ly gấp 1.26 lần ngày thường
```

Có thêm lịch, sai số giảm rõ rệt. Và mô hình còn trả lời được câu hỏi của chủ quán: khuyến mãi tăng bao nhiêu khách? Số thật dùng để sinh dữ liệu là 1,35 và 1,25, nó tìm ra gần đúng.

### Biến chuỗi thành bảng, công thức (5)

```python title="Ridge và gradient boosting trên cùng 12 lần backtest"
import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.linear_model import Ridge
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

df = pd.read_csv("data/ca-phe-theo-ngay.csv", parse_dates=["ngay"],
                 index_col="ngay")
that = df["so_ly"].astype(float)
that = that.where(that.between(1, 1000))
day = that.copy()
for tuan in (1, 2, 3):
    day = day.fillna(day.shift(7 * tuan))
H = 28

# 1. Đích: gấp mấy lần trung bình 28 ngày, tính tới trước đó 28 ngày
muc = day.shift(H).rolling(28).mean()
# 2. Đặc trưng: chỉ dùng thứ đã biết trước 28 ngày
X = pd.DataFrame(index=df.index)
for k in range(4):                              # cùng thứ, 4 tuần gần nhất
    X[f"cung_thu_{k}"] = day.shift(H + 7 * k) / muc
X["tuan_gan"] = day.shift(H).rolling(7).mean() / muc
for thu in range(7):
    X[f"thu_{thu}"] = (X.index.dayofweek == thu).astype(float)
goc_nam = 2 * np.pi * X.index.dayofyear / 365.25
X["sin_nam"], X["cos_nam"] = np.sin(goc_nam), np.cos(goc_nam)
X["khuyen_mai"], X["le"] = df["khuyen_mai"], df["nghi_le"]
tet = pd.to_datetime(["2023-01-22", "2024-02-10", "2025-01-29"])
cach = np.array([(X.index - t).days for t in tet])  # số ngày tới từng Tết
X["truoc_tet"] = ((cach >= -14) & (cach < -2)).any(axis=0).astype(float)
X["sau_tet"] = ((cach >= 4) & (cach < 12)).any(axis=0).astype(float)

du = muc.notna() & X.notna().all(axis=1)
ridge = make_pipeline(StandardScaler(), Ridge(1.0))
boosting = HistGradientBoostingRegressor(max_iter=150, learning_rate=0.05,
                                         random_state=0)
mo_hinh = {"Ridge, đoán tỉ lệ": (ridge, True),
           "Boosting, đoán tỉ lệ": (boosting, True),
           "Boosting, đoán số ly": (boosting, False)}
sai_moc, sai = [], {ten: [] for ten in mo_hinh}
for k in range(12, 0, -1):
    g = len(df) - H * k
    hoc = np.flatnonzero(du[:g] & that[:g].notna())
    thi = slice(g, g + H)
    sai_moc += list(np.abs(np.tile(day[g - 7 : g], 4) - that[thi]))
    for ten, (m, ti_le) in mo_hinh.items():
        Z = X if ti_le else X.assign(muc=muc)   # đoán số ly thì cần cả mức
        dich = np.log(that / muc) if ti_le else that
        doan = m.fit(Z.iloc[hoc], dich.iloc[hoc]).predict(Z[thi])
        doan = np.exp(doan) * muc[thi] if ti_le else doan
        sai[ten] += list(np.abs(doan - that[thi]))
print(f"{'chép tuần trước':22s} {np.nanmean(sai_moc):.1f}")
for ten, s in sai.items():
    print(f"{ten:22s} {np.nanmean(s):.1f}   rMAE "
          f"{np.nanmean(s) / np.nanmean(sai_moc):.2f}")
```

```output
chép tuần trước        35.8
Ridge, đoán tỉ lệ      22.4   rMAE 0.63
Boosting, đoán tỉ lệ   25.6   rMAE 0.72
Boosting, đoán số ly   27.4   rMAE 0.77
```

Mô hình thắng ở đây là [Ridge](/lesson/overfitting-va-danh-gia-mo-hinh), một mô hình tuyến tính, nhờ đặc trưng tốt. Với chưa tới 1.000 ngày để học, boosting không có đủ dữ liệu để phát huy.

### Cây không biết ngoại suy

```python title="Đoán tiếp một đường thẳng"
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression

ngay = np.arange(100).reshape(-1, 1)
ban = 50 + 2 * ngay.ravel()                     # mỗi ngày thêm đúng 2 ly
toi = np.array([[100], [150], [200]])
for m in (LinearRegression(), RandomForestRegressor(random_state=0)):
    print(f"{type(m).__name__:22s}", m.fit(ngay, ban).predict(toi).round(0))
print(f"{'số thật':22s}", 50.0 + 2 * toi.ravel())
```

```output
LinearRegression       [250. 350. 450.]
RandomForestRegressor  [246. 246. 246.]
số thật                [250. 350. 450.]
```

Rừng cây đứng khựng lại ở mức cao nhất từng thấy. Nhớ điều này mỗi khi dùng XGBoost cho dữ liệu đang tăng trưởng.

## Bẫy thường gặp trong production

### Lag quá ngắn so với tầm dự báo

Đây là lỗi rò rỉ phổ biến nhất của cách làm bảng. Cần đoán trước 28 ngày mà vẫn để cột "số ly hôm qua" thì backtest rất đẹp, vì lúc chấm cột đó đã có sẵn. Tới lúc chạy thật, nó trống. Quy tắc: lag nhỏ nhất phải bằng tầm dự báo $h$. Cần nhiều tầm thì huấn luyện mỗi tầm một mô hình.

### Thế giới đổi luật giữa chừng

Dịch bệnh, đối thủ mở ngay bên cạnh, đổi giá. Mọi mô hình học từ quá khứ đều sai cho tới khi có đủ dữ liệu mới. Cần có người được quyền chỉnh tay dự báo, và một cảnh báo khi sai số tuần này vượt xa bình thường.

### Mười nghìn mặt hàng, mười nghìn mô hình ARIMA

Nhiều mặt hàng chỉ có vài tháng dữ liệu, học riêng thì nhiễu lấn át. Một mô hình bảng chung cho tất cả, có thêm cột "mặt hàng", "nhóm hàng", "giá", thường tốt hơn vì hàng mới học được từ hàng cũ. Nhớ đoán tỉ lệ thay vì đoán số lượng, để hàng bán 5 cái và hàng bán 5.000 cái cùng thang đo.

### Khoảng dự báo giả định nhiễu có hình quả chuông

SARIMAX tính khoảng từ giả định đó. Dữ liệu bán hàng thường có đuôi dài: vài ngày vọt hẳn lên. Hãy kiểm tra độ phủ như trong code ở trên, hoặc dùng khoảng lấy từ sai số backtest.

### Bỏ qua mốc vì đã có mô hình lớn

Gần đây có các mô hình chuỗi thời gian huấn luyện sẵn như Chronos hay TimesFM, dự báo được ngay mà không cần học thêm. Chúng đáng thử, nhất là khi chuỗi ngắn. Nhưng chúng không biết lịch khuyến mãi của quán bạn. Luôn đặt chúng cạnh "chép tuần trước" và Ridge trong cùng một bảng.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "tuong-quan-gia",
    "prompt": "Trong 10 năm, số tiệm cà phê và số điện thoại bán ra tương quan 0,95. Kiểm tra gì trước khi viết báo cáo?",
    "options": [
      { "text": "Lấy thêm 10 năm dữ liệu nữa để tương quan ổn định hơn", "explanation": "Hai thứ cùng tăng thì càng lâu càng tương quan cao, dù chẳng liên quan." },
      { "text": "Tính tương quan giữa mức thay đổi từng năm của hai chuỗi", "explanation": "Đúng. Bỏ xu hướng chung đi mà vẫn còn liên hệ thì mới đáng nói tiếp.", "correct": true },
      { "text": "Chuẩn hóa cả hai chuỗi về trung bình 0 và độ lệch chuẩn 1", "explanation": "Tương quan không đổi khi chuẩn hóa như vậy." },
      { "text": "Đổi sang tương quan hạng Spearman cho bền", "explanation": "Hai chuỗi cùng tăng thì hạng cũng tăng cùng nhau, kết quả vẫn rất cao." }
    ]
  },
  {
    "id": "cay-ngoai-suy",
    "prompt": "Doanh số tăng đều 3% mỗi tháng. XGBoost dự báo sáu tháng tới gần như phẳng lì. Sửa thế nào?",
    "options": [
      { "text": "Tăng số cây từ 500 lên 5.000 để mô hình học kỹ xu hướng", "explanation": "Thêm cây vẫn chỉ lấy trung bình của các giá trị từng thấy." },
      { "text": "Thêm cột \"tháng thứ mấy kể từ đầu\" để cây biết thời gian", "explanation": "Mọi tháng tương lai rơi vào cùng một lá với tháng cuối cùng đã thấy." },
      { "text": "Đổi đích sang tỉ lệ so với mức gần nhất, rồi nhân ngược lại", "explanation": "Đúng. Tỉ lệ 1,03 đã xuất hiện nhiều lần trong quá khứ nên cây đoán được.", "correct": true },
      { "text": "Bỏ dữ liệu cũ, chỉ giữ ba tháng gần nhất", "explanation": "Đích vẫn là số tuyệt đối, cây vẫn không vượt được mức cao nhất đã thấy." }
    ]
  },
  {
    "id": "lag-1",
    "prompt": "Backtest dự báo 14 ngày cho rMAE 0,45, còn chạy thật thì 1,2. Đặc trưng quan trọng nhất là \"doanh số hôm qua\". Vì sao?",
    "options": [
      { "text": "Dữ liệu chạy thật có phân phối khác nên cần huấn luyện lại", "explanation": "Có thể, nhưng chênh lệch lớn thế này trước hết phải nghi rò rỉ." },
      { "text": "Mô hình quá phức tạp nên overfitting vào tập huấn luyện", "explanation": "Backtest chấm trên dữ liệu chưa thấy, overfitting thuần túy sẽ lộ ra ở đó." },
      { "text": "Cần chuẩn hóa cột \"doanh số hôm qua\" trước khi đưa vào", "explanation": "Chuẩn hóa không làm cột này xuất hiện vào lúc dự báo." },
      { "text": "Khi đoán trước 14 ngày thì chưa có số của \"hôm qua\"", "explanation": "Đúng. Backtest đã lén dùng số thật. Lag nhỏ nhất phải là 14.", "correct": true }
    ]
  },
  {
    "id": "random-walk",
    "prompt": "Giá một cổ phiếu có tự tương quan rất cao ở độ trễ 1, nhưng mức thay đổi mỗi ngày có tự tương quan gần 0. Kết luận nào đúng?",
    "options": [
      { "text": "Gần với bước ngẫu nhiên, đoán \"bằng hôm nay\" là khó thắng", "explanation": "Đúng. Tự tương quan cao của giá không có nghĩa là kiếm lời được.", "correct": true },
      { "text": "Tự tương quan cao nên AR(1) sẽ dự báo giá rất tốt để đầu tư", "explanation": "AR(1) sẽ học ra hệ số gần 1, tức là chép lại giá hôm nay." },
      { "text": "Mức thay đổi không có quy luật nên dữ liệu bị lỗi", "explanation": "Đó là điều bình thường ở thị trường có nhiều người cạnh tranh." },
      { "text": "Cần sai phân thêm lần nữa để tự tương quan tăng lên", "explanation": "Sai phân thừa chỉ tạo ra tự tương quan âm giả tạo." }
    ]
  }
]
```

### Bài tập

Nhóm đặc trưng nào đáng công nhất? Lần lượt bỏ từng nhóm khỏi mô hình Ridge ở trên (cùng thứ, mùa trong năm, khuyến mãi, lễ và Tết) rồi xem sai số tăng bao nhiêu. Cách này gọi là **ablation**.

````solution title="Lời giải"
```python title="Bỏ từng nhóm đặc trưng"
import numpy as np
import pandas as pd
from sklearn.linear_model import Ridge
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

df = pd.read_csv("data/ca-phe-theo-ngay.csv", parse_dates=["ngay"],
                 index_col="ngay")
that = df["so_ly"].astype(float)
that = that.where(that.between(1, 1000))
day = that.copy()
for tuan in (1, 2, 3):
    day = day.fillna(day.shift(7 * tuan))
H, lich = 28, df.index
muc = day.shift(H).rolling(28).mean()
goc_nam = 2 * np.pi * lich.dayofyear.to_numpy() / 365.25
tet = pd.to_datetime(["2023-01-22", "2024-02-10", "2025-01-29"])
cach = np.array([(lich - t).days for t in tet])
nhom = {
    "cùng thứ": [(day.shift(H + 7 * k) / muc).to_numpy() for k in range(4)]
    + [(lich.dayofweek == t).astype(float) for t in range(7)],
    "mùa trong năm": [np.sin(goc_nam), np.cos(goc_nam)],
    "khuyến mãi": [df["khuyen_mai"].to_numpy()],
    "lễ và Tết": [df["nghi_le"].to_numpy(),
                  ((cach >= -14) & (cach < -2)).any(axis=0),
                  ((cach >= 4) & (cach < 12)).any(axis=0)],
}


def sai_so(bo: str | None) -> float:
    X = np.column_stack([c for ten, cot in nhom.items() if ten != bo
                         for c in cot]).astype(float)
    dung = ~np.isnan(X).any(axis=1) & that.notna() & muc.notna()
    sai = []
    for k in range(12, 0, -1):
        g = len(df) - H * k
        hoc, thi = np.flatnonzero(dung[:g]), slice(g, g + H)
        m = make_pipeline(StandardScaler(), Ridge(1.0))
        m.fit(X[hoc], np.log(that / muc).iloc[hoc])
        doan = np.exp(m.predict(X[thi])) * muc[thi]
        sai += list(np.abs(doan - that[thi]))
    return np.nanmean(sai)


day_du = sai_so(None)
print(f"đủ mọi nhóm: {day_du:.1f}")
for ten in nhom:
    s = sai_so(ten)
    print(f"bỏ {ten:14s} {s:.1f}  ({s - day_du:+.1f})")
```

```output
đủ mọi nhóm: 22.4
bỏ cùng thứ       35.8  (+13.4)
bỏ mùa trong năm  26.6  (+4.2)
bỏ khuyến mãi     26.9  (+4.5)
bỏ lễ và Tết      24.2  (+1.8)
```

Nhịp tuần đáng công nhất, bỏ nó đi thì trở về đúng mức "chép tuần trước". Rồi tới lịch khuyến mãi và mùa trong năm. Bài học này lặp lại ở nhiều dự án dự báo: đi hỏi phòng kinh doanh lịch khuyến mãi thường có lãi hơn đổi sang mô hình phức tạp hơn.
````

Luyện thêm có chấm tự động: [sai phân và cộng ngược](/practice/sai-phan), [học hệ số AR](/practice/hoc-ar), [bảng đặc trưng trễ](/practice/bang-dac-trung-tre). Tiếp theo là một bài toán có mặt ở mọi ứng dụng: [hệ gợi ý](/lesson/he-goi-y).
