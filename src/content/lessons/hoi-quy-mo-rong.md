## Trực giác

Bạn mở quán trà sữa và muốn đoán trước vài con số. Hồi quy tuyến tính bạn đã biết, cứ thế mà dùng. Rồi bạn gặp bốn chuyện kỳ cục:

1. **Đoán số ly bán mỗi giờ.** Sáng sớm trời lạnh, mô hình đoán bán được *âm* 0,3 ly.
2. **Hứa giờ giao hàng.** Mô hình đoán trung bình 25 phút, bạn hứa 25 phút, và gần một nửa số khách bực mình vì phải chờ lâu hơn. Cái bạn cần không phải trung bình, mà là con số *9 trên 10 đơn không vượt quá*.
3. **Một đơn 400 ly cho đám cưới.** Chỉ một dòng dữ liệu mà cả đường hồi quy bị kéo lệch.
4. **Có 300 cột giống nhau na ná.** [Lasso](/lesson/overfitting-va-danh-gia-mo-hinh) chọn cột này tuần này, tuần sau lại chọn cột khác.

Cả bốn chuyện có chung một gốc. Bình phương sai số ngầm nói rằng: nhãn là số thực tùy ý, sai lên hay sai xuống đều tệ như nhau, và sai số có hình quả chuông. Khi đời thật không như vậy, **đổi hàm mất mát** hoặc **đổi cách nối giữa đường thẳng và dự đoán** là đủ. Phần còn lại của hồi quy tuyến tính vẫn giữ nguyên: đơn giản, nhanh, đọc được.

```video
{
  "title": "Máy Học Ứng Dụng - Bài 22.  Mô hình Hồi Qui Ridge và Lasso: Phương Pháp Khắc Phục Overfitting",
  "source": "OVNE-Giáo Dục Việt",
  "youtubeId": "W3vDMIXp-Zs",
  "searchQuery": "OVNE-Giáo Dục Việt Máy Học Ứng Dụng - Bài 22 Mô hình Hồi Qui Ridge và Lasso Phương Pháp Khắc Phục Overfitting",
  "length": "29:39",
  "lang": "vi",
  "note": "Ôn lại Ridge và Lasso bằng tiếng Việt trước khi ghép hai cái thành elastic net."
}
```

## Nền tảng toán học

### Mô hình tuyến tính tổng quát

**Mô hình tuyến tính tổng quát** (generalized linear model, GLM) gồm ba mảnh ghép:

$$
\eta_i = b + \mathbf{x}_i^\top \mathbf{w},
\qquad
\mu_i = g^{-1}(\eta_i),
\qquad
y_i \sim \mathrm{P}(\mu_i)
\tag{1}
$$

- $\mathbf{x}_i, \mathbf{w}$: $(d)$. $\eta_i$ (đọc "ê-ta"): điểm tuyến tính, một số thực tùy ý.
- $\mu_i$ (đọc "muy"): giá trị trung bình cần đoán. $g$: **hàm nối** (link function), biến khoảng giá trị của $\mu$ thành cả trục số.
- $\mathrm{P}$: phân phối của nhãn.

Bạn đã dùng hai trường hợp riêng của nó mà không gọi tên:

| Nhãn là | Phân phối | $\mu = g^{-1}(\eta)$ | Tên quen |
|---|---|---|---|
| số thực bất kỳ | chuẩn | $\eta$ | hồi quy tuyến tính |
| có hoặc không | Bernoulli | $1 / (1 + e^{-\eta})$ | [hồi quy logistic](/lesson/hoi-quy-logistic-va-cross-entropy) |
| số đếm 0, 1, 2... | Poisson | $e^{\eta}$ | hồi quy Poisson |
| số tiền, thời gian (dương) | Gamma | $e^{\eta}$ | hồi quy Gamma |

### Hồi quy Poisson: khi nhãn là số đếm

[Phân phối Poisson](/lesson/phan-phoi-xac-suat) đếm số lần một việc xảy ra trong một khoảng thời gian. Lấy âm logarit của xác suất, bỏ phần không phụ thuộc $\mathbf{w}$, ta có loss:

$$
\mathcal{L}(\mathbf{w}) = \frac{1}{n}\sum_{i=1}^{n} \bigl(\mu_i - y_i \log \mu_i\bigr),
\qquad
\nabla_{\mathbf{w}} \mathcal{L} = \frac{1}{n}\mathbf{X}^\top(\boldsymbol{\mu} - \mathbf{y})
\tag{2}
$$

- $\mathbf{X}$: $(n \times d)$. $\boldsymbol{\mu} = e^{\mathbf{X}\mathbf{w} + b}$ và $\mathbf{y}$: $(n)$. Gradient: $(d)$.

Gradient lại là "dự đoán trừ sự thật", y hệt hồi quy tuyến tính và logistic. Điều này đúng với mọi GLM dùng hàm nối chuẩn, không phải trùng hợp.

Hai cái lợi thấy ngay. Dự đoán luôn dương, vì là $e$ mũ. Và mỗi hệ số đọc được theo kiểu **nhân**: $w = 0{,}5$ ở cột "cuối tuần" nghĩa là cuối tuần đông gấp $e^{0{,}5} \approx 1{,}65$ lần ngày thường.

Nếu quán A mở 4 tiếng còn quán B mở 12 tiếng thì phải tính theo *mỗi giờ*. Gọi $h$ là số giờ mở cửa, hãy cộng $\log h$ vào $\eta$ với hệ số cố định bằng 1. Phần này tên là **offset**.

### Đoán phân vị thay vì đoán trung bình

Để có "con số mà 90% đơn không vượt quá", hãy phạt hai kiểu sai khác nhau. Gọi $\tau$ (đọc "tau") là mức phân vị muốn đoán:

$$
\rho_\tau(y, \hat{y}) = \begin{cases} \tau\,(y - \hat{y}) & y \ge \hat{y} \\ (1 - \tau)\,(\hat{y} - y) & y < \hat{y} \end{cases}
\tag{3}
$$

- $y, \hat{y}, \rho_\tau$: mỗi cái một con số. Hàm này tên là **pinball loss** (hay quantile loss).

Với $\tau = 0{,}9$, đoán thiếu bị phạt gấp 9 lần đoán dư, nên mô hình tự nâng dự đoán lên. Nâng tới đâu? Tăng $\hat{y}$ thêm một chút thì mọi mẫu nằm dưới (tỉ lệ $F$) mỗi mẫu tốn thêm $1 - \tau$, mọi mẫu nằm trên (tỉ lệ $1 - F$) mỗi mẫu bớt được $\tau$. Hai bên cân bằng khi

$$
(1 - \tau)\,F = \tau\,(1 - F)
\quad\Longleftrightarrow\quad
F = \tau
\tag{4}
$$

Vậy dự đoán tốt nhất đúng là chỗ có $\tau$ phần dữ liệu nằm dưới. Với $\tau = 0{,}5$ ta được trung vị, và (3) chỉ còn là một nửa sai số tuyệt đối.

### Bớt nhạy với dòng dữ liệu lạ

Bình phương sai số của đơn 400 ly là một con số khổng lồ, nên mô hình cong mình chiều nó. **Huber loss** dùng bình phương khi sai ít, chuyển sang trị tuyệt đối khi sai nhiều:

$$
\ell_\delta(r) = \begin{cases} \tfrac{1}{2} r^2 & \lvert r \rvert \le \delta \\ \delta\,\bigl(\lvert r \rvert - \tfrac{1}{2}\delta\bigr) & \lvert r \rvert > \delta \end{cases}
\tag{5}
$$

- $r = y - \hat{y}$: phần dư, một con số. $\delta$ (đọc "đen-ta"): mốc bắt đầu coi là "sai nhiều".

Nhìn đạo hàm là hiểu ngay: với $r$ nhỏ là $r$, với $r$ lớn thì đứng yên ở $\pm\delta$. Dòng lạ nào cũng chỉ được kéo với một lực tối đa.

### Elastic net: L1 và L2 cùng lúc

$$
\mathcal{L}_{\mathrm{EN}}(\mathbf{w}) = \frac{1}{2n}\lVert \mathbf{y} - \mathbf{X}\mathbf{w} \rVert_2^2
+ \lambda\Bigl[\alpha \lVert \mathbf{w} \rVert_1 + \tfrac{1 - \alpha}{2}\lVert \mathbf{w} \rVert_2^2\Bigr]
\tag{6}
$$

- $\lambda$: mức phạt chung. $\alpha$ từ 0 tới 1: phần của L1. $\alpha = 1$ là lasso, $\alpha = 0$ là ridge.

L1 vẫn loại được cột thừa. L2 khiến những cột gần giống nhau được chia trọng số đều nhau thay vì chọn bừa một cột. Khi có nhiều nhóm cột tương quan, elastic net ổn định hơn lasso.

### Khoảng dự đoán có bảo đảm: conformal

Quantile regression cho một khoảng, nhưng khoảng đó chỉ đúng nếu mô hình đúng. **Conformal prediction** cho khoảng có bảo đảm với *bất kỳ* mô hình nào, và chỉ cần ba bước:

1. Cất riêng $n$ mẫu để hiệu chỉnh, mô hình không được thấy.
2. Tính phần dư tuyệt đối $s_i = \lvert y_i - \hat{f}(\mathbf{x}_i) \rvert$ trên đó.
3. Lấy $\hat{q}$ là phần tử nhỏ thứ $k$ trong các $s_i$, rồi trả về $\hat{f}(\mathbf{x}) \pm \hat{q}$, với

$$
k = \bigl\lceil (n + 1)(1 - \alpha) \bigr\rceil,
\qquad
P\bigl(y \in [\hat{f}(\mathbf{x}) - \hat{q},\ \hat{f}(\mathbf{x}) + \hat{q}]\bigr) \ge 1 - \alpha
\tag{7}
$$

- $\alpha$: tỉ lệ sai cho phép, ví dụ 0,1. $\lceil \cdot \rceil$: làm tròn lên. $\hat{q}$: một con số.

Vì sao đúng? Nếu mẫu mới tới từ cùng một nguồn với các mẫu hiệu chỉnh, thì phần dư của nó có khả năng xếp ở *bất kỳ* hạng nào trong $n + 1$ hạng như nhau. Xác suất nó nằm trong $k$ hạng đầu là $k / (n + 1) \ge 1 - \alpha$. Không cần phân phối chuẩn, không cần mô hình tốt. Mô hình tệ thì khoảng rộng ra, chứ không sai.

### Khi câu chuyện chưa kết thúc: dữ liệu bị cắt

Quán bán thẻ thành viên theo tháng. Khách ở lại được bao lâu? Khó ở chỗ gần nửa số khách **vẫn đang dùng**, nên ta chỉ biết họ ở lại *ít nhất* từng ấy tháng. Bỏ họ ra thì chỉ còn toàn người đã bỏ đi, kết quả thấp hơn sự thật. Coi như hôm nay họ bỏ đi thì cũng thấp hơn sự thật. Dữ liệu kiểu này gọi là **bị cắt** (censored), và ngành chuyên xử lý nó tên là **phân tích sống sót** (survival analysis), vì nó ra đời để theo dõi bệnh nhân.

Cách tính của **Kaplan–Meier** là đi theo từng mốc thời gian, và ở mỗi mốc chỉ hỏi những người *còn theo dõi được tới lúc đó*:

$$
\hat{S}(t) = \prod_{t_i \le t} \left( 1 - \frac{d_i}{n_i} \right)
\tag{8}
$$

- $t_i$: các mốc có người bỏ đi. $d_i$: số người bỏ đi đúng ở mốc đó. $n_i$: số người còn theo dõi được ngay trước mốc đó.
- $\hat{S}(t)$: phần khách còn ở lại sau thời gian $t$, một con số từ 0 tới 1.

Tính tay với năm khách. Ba người đã bỏ đi ở tháng 2, 3 và 5. Hai người vẫn đang dùng, một người mới dùng 3 tháng, một người đã 6 tháng.

| Mốc | Còn theo dõi | Bỏ đi | Còn lại sau mốc |
|---|---|---|---|
| tháng 2 | 5 | 1 | $\tfrac{4}{5} = 0{,}8$ |
| tháng 3 | 4 | 1 | $0{,}8 \cdot \tfrac{3}{4} = 0{,}6$ |
| tháng 5 | 2 | 1 | $0{,}6 \cdot \tfrac{1}{2} = 0{,}3$ |

Người mới dùng 3 tháng được đếm ở hai mốc đầu rồi lặng lẽ rời bảng. Không bỏ phí ai, cũng không bịa kết cục cho ai.

Muốn xem tuổi hay kênh đăng ký có làm khách bỏ đi nhanh hơn không thì dùng **hồi quy Cox**: tốc độ bỏ đi của mỗi người bằng một tốc độ nền nhân với $e^{\mathbf{x}^\top \mathbf{w}}$. Hệ số lại đọc theo kiểu nhân, y như Poisson.

## Trực quan hóa và video

![Hai hình. Trái: số ly bán mỗi giờ theo nhiệt độ, đường hồi quy tuyến tính xuống dưới 0 khi trời lạnh còn đường Poisson cong và luôn dương. Phải: thời gian giao hàng theo quãng đường, ba đường phân vị 10, 50, 90 phần trăm xòe ra như cánh quạt.](/images/hoi-quy-mo-rong.svg)

Hình phải cho thấy một điều mà đường trung bình không nói được: đơn càng xa thì thời gian không chỉ lâu hơn mà còn *khó đoán* hơn. Ba đường phân vị xòe ra chính là sự khó đoán đó.

**Tự thử:** trả lời trước khi chạy code.

1. Hồi quy Poisson cho $w = -0{,}22$ ở cột "trời mưa". Trời mưa thì số khách thay đổi bao nhiêu phần trăm?
2. Năm đơn giao mất 10, 12, 15, 20, 60 phút. Nếu phải đoán một con số cho cả năm, bình phương sai số chọn số nào, sai số tuyệt đối chọn số nào?
3. Có 99 mẫu hiệu chỉnh, muốn khoảng phủ 90%. Lấy phần dư nhỏ thứ mấy?

````solution title="Đáp án phần Tự thử"
1. $e^{-0{,}22} \approx 0{,}80$, vậy giảm khoảng 20%.
2. Bình phương chọn trung bình là 23,4. Trị tuyệt đối chọn trung vị là 15. Một đơn 60 phút kéo trung bình lên cao hơn bốn trên năm đơn.
3. $k = \lceil 100 \times 0{,}9 \rceil = 90$, tức phần dư nhỏ thứ 90.
````

```video
{
  "title": "Understanding Generalized Linear Models (Logistic, Poisson, etc.)",
  "source": "Simplistics (QuantPsych)",
  "youtubeId": "SqN-qlQOM5A",
  "searchQuery": "Simplistics QuantPsych Understanding Generalized Linear Models Logistic Poisson etc",
  "length": "20:19",
  "lang": "en",
  "note": "Ba mảnh ghép của GLM, giải thích rất ít công thức. Xem trước khi đọc công thức (1)."
}
```

```video
{
  "title": "Poisson regression - clearly explained",
  "source": "TileStats",
  "youtubeId": "Obpz_Uvo2rQ",
  "searchQuery": "TileStats Poisson regression - clearly explained",
  "length": "17:05",
  "lang": "en",
  "note": "Hồi quy Poisson từng bước, có đoạn đọc hệ số theo kiểu nhân và nói về overdispersion."
}
```

```video
{
  "title": "Quantile Regression - EXPLAINED!",
  "source": "CodeEmporium",
  "youtubeId": "JvIzB3hULCo",
  "searchQuery": "CodeEmporium Quantile Regression - EXPLAINED",
  "length": "12:29",
  "lang": "en",
  "note": "Quantile regression: vì sao pinball loss cho ra phân vị, vẽ bằng hình."
}
```

```video
{
  "title": "Conformal Prediction – How to Put an Error Bar on Any Model",
  "source": "DataMListic",
  "youtubeId": "6V5zQpQ1dtQ",
  "searchQuery": "DataMListic Conformal Prediction How to Put an Error Bar on Any Model",
  "length": "10:56",
  "lang": "en",
  "note": "Conformal prediction trong 11 phút, đúng ba bước ở trên."
}
```

```video
{
  "title": "Hồi quy logistic và hồi quy poisson | Logistic Regression | TS.BS.Vũ Duy Kiên",
  "source": "TS.BS. Vũ Duy Kiên | Nghiên cứu khoa học",
  "youtubeId": "1lDmUQ_uniA",
  "searchQuery": "TS BS Vũ Duy Kiên Nghiên cứu khoa học Hồi quy logistic và hồi quy poisson Logistic Regression TS BS Vũ Duy Kiên",
  "length": "4:53",
  "lang": "vi",
  "note": "Khi nào dùng hồi quy logistic, khi nào dùng Poisson, nhìn từ nghiên cứu y khoa."
}
```

## Code thực hành

### Hồi quy Poisson từ đầu

Cách giải là [phương pháp Newton](/lesson/ham-loi-va-lagrange): mỗi bước chia gradient cho độ cong. Với (2), ma trận Hessian là $\mathbf{X}^\top \mathrm{diag}(\boldsymbol{\mu}) \mathbf{X}$, shape $(d \times d)$, nên chỉ vài bước là xong:

```python title="Số ly bán mỗi giờ: tuyến tính và Poisson"
import numpy as np
from sklearn.linear_model import LinearRegression, PoissonRegressor

rng = np.random.default_rng(0)
n = 1500                                        # 1.500 giờ mở cửa, mô phỏng
nhiet = rng.uniform(16, 38, n)                  # độ C
cuoi_tuan = rng.integers(0, 2, n)
trung_binh = np.exp(0.9 + 0.09 * (nhiet - 28) + 0.5 * cuoi_tuan)
so_ly = rng.poisson(trung_binh)                 # nhãn là số đếm
X = np.column_stack([nhiet - 28, cuoi_tuan])


def poisson(X: np.ndarray, y: np.ndarray, buoc: int = 10) -> np.ndarray:
    """Newton cho công thức (2). Trả về (b, w1, ..., wd)."""
    A = np.column_stack([np.ones(len(X)), X])   # (n, d + 1)
    w = np.zeros(A.shape[1])
    w[0] = np.log(y.mean())                     # điểm xuất phát hợp lý
    for _ in range(buoc):
        mu = np.exp(A @ w)                      # (n,), luôn dương
        gradient = A.T @ (mu - y)
        hessian = A.T @ (mu[:, None] * A)       # (d + 1, d + 1)
        w -= np.linalg.solve(hessian, gradient)
    return w


w = poisson(X, so_ly)
sk = PoissonRegressor(alpha=0, tol=1e-8, max_iter=1000).fit(X, so_ly)
print("hệ số tự viết:", w.round(3))
cua_sk = [sk.intercept_, *sk.coef_]
print("khớp sklearn: ", np.allclose(w, cua_sk, atol=1e-4))
print(f"cuối tuần đông gấp {np.exp(w[2]):.2f} lần, "
      f"nóng thêm 1 độ thì tăng {np.exp(w[1]) - 1:.1%}")

thang = LinearRegression().fit(X, so_ly)
print("\nnhiệt độ     thật  tuyến tính  Poisson")
for t in (17, 24, 31, 37):
    x = np.array([[t - 28, 0]])
    print(f"{t} độ C {np.exp(0.9 + 0.09 * (t - 28)):9.1f}"
          f"{thang.predict(x)[0]:11.1f}{np.exp(w[0] + x[0] @ w[1:]):10.1f}")
```

```output
hệ số tự viết: [0.893 0.089 0.515]
khớp sklearn:  True
cuối tuần đông gấp 1.67 lần, nóng thêm 1 độ thì tăng 9.3%

nhiệt độ     thật  tuyến tính  Poisson
17 độ C       0.9       -0.3       0.9
24 độ C       1.7        1.7       1.7
31 độ C       3.2        3.8       3.2
37 độ C       5.5        5.5       5.4
```

### Hứa giờ giao hàng bằng phân vị

```python title="Pinball loss: từ trung vị tới mốc 90%"
import numpy as np
from sklearn.linear_model import LinearRegression, QuantileRegressor

rng = np.random.default_rng(0)
n = 1200
km = rng.uniform(0.5, 10, n)
phut = 8 + 3 * km + rng.gamma(2, 0.6 * km)      # xa thì thất thường hơn
X, X_moi, y, y_moi = km[:800, None], km[800:, None], phut[:800], phut[800:]


def pinball(y: np.ndarray, y_hat: np.ndarray, tau: float) -> float:
    r = y - y_hat
    # Công thức (3) viết gọn: lấy số lớn hơn trong hai nhánh
    return float(np.mean(np.maximum(tau * r, (tau - 1) * r)))


# Đoán bằng một hằng số: hằng số nào có pinball thấp nhất?
thu = np.linspace(phut.min(), phut.max(), 2000)
tot = thu[np.argmin([pinball(phut, t, 0.9) for t in thu])]
print(f"hằng số tốt nhất {tot:.1f}, "
      f"phân vị 90%: {np.quantile(phut, 0.9):.1f}")

tb = LinearRegression().fit(X, y).predict(X_moi)
print(f"hứa theo trung bình: đúng hẹn {np.mean(y_moi <= tb):.0%}")
for tau in (0.5, 0.9):
    m = QuantileRegressor(quantile=tau, alpha=0).fit(X, y)
    hua = m.predict(X_moi)
    print(f"tau = {tau}: phút = {m.intercept_:.1f} + {m.coef_[0]:.1f} km, "
          f"đúng hẹn {np.mean(y_moi <= hua):.0%}")
```

```output
hằng số tốt nhất 46.7, phân vị 90%: 46.7
hứa theo trung bình: đúng hẹn 59%
tau = 0.5: phút = 7.8 + 4.1 km, đúng hẹn 51%
tau = 0.9: phút = 8.2 + 5.4 km, đúng hẹn 91%
```

Mốc 90% dốc hơn mốc 50%: đi xa thì phải cộng dự phòng nhiều hơn. Bạn cũng có thể đổi loss của [gradient boosting](/lesson/cay-quyet-dinh-va-ensemble) thành quantile: `HistGradientBoostingRegressor(loss="quantile", quantile=0.9)`.

### Conformal: khoảng dự đoán cho mô hình bất kỳ

```python title="Công thức (7), thử với ba mức tin cậy"
import numpy as np
from sklearn.datasets import make_friedman1
from sklearn.ensemble import RandomForestRegressor

X, y = make_friedman1(n_samples=3000, noise=1.5, random_state=0)
hoc, chinh, moi = slice(0, 1000), slice(1000, 1500), slice(1500, 3000)
rung = RandomForestRegressor(100, random_state=0).fit(X[hoc], y[hoc])

s_hoc = np.abs(y[hoc] - rung.predict(X[hoc]))   # phần dư trên tập đã học
s = np.sort(np.abs(y[chinh] - rung.predict(X[chinh])))  # tập hiệu chỉnh
sai_moi = np.abs(y[moi] - rung.predict(X[moi]))
for alpha in (0.2, 0.1, 0.05):
    k = int(np.ceil((len(s) + 1) * (1 - alpha)))
    q = s[k - 1]                                # phần dư nhỏ thứ k
    q_sai = np.quantile(s_hoc, 1 - alpha)       # làm tắt: dùng tập đã học
    print(f"muốn phủ {1 - alpha:.0%}: conformal ±{q:.2f}, "
          f"phủ thật {np.mean(sai_moi <= q):.1%} | "
          f"làm tắt ±{q_sai:.2f}, phủ {np.mean(sai_moi <= q_sai):.1%}")
```

```output
muốn phủ 80%: conformal ±2.99, phủ thật 79.4% | làm tắt ±1.06, phủ 36.5%
muốn phủ 90%: conformal ±3.70, phủ thật 90.3% | làm tắt ±1.36, phủ 45.6%
muốn phủ 95%: conformal ±4.49, phủ thật 94.9% | làm tắt ±1.67, phủ 53.1%
```

Cột "làm tắt" là lỗi rất hay gặp: lấy phần dư trên chính tập huấn luyện. Rừng cây gần như thuộc lòng tập đó, nên khoảng quá hẹp và tự tin hão.

### Một đơn hàng lạ và một nhóm cột na ná

```python title="Huber với dữ liệu lạ, elastic net với cột trùng"
import numpy as np
from sklearn.linear_model import (ElasticNet, HuberRegressor, Lasso,
                                  LinearRegression)

rng = np.random.default_rng(0)
x = rng.uniform(0, 10, 100)
y = 5 + 2 * x + rng.normal(0, 1, 100)           # độ dốc thật là 2
y[np.argsort(x)[-4:]] += 60                     # 4 đơn đám cưới
print("độ dốc thật 2.00")
for ten, m in (("bình phương", LinearRegression()),
               ("Huber", HuberRegressor(epsilon=1.35))):
    print(f"  {ten:12s} {m.fit(x[:, None], y).coef_[0]:.2f}")

goc = rng.normal(size=(200, 2))                 # hai thông tin thật
X = np.column_stack([goc[:, [0]] + 0.05 * rng.normal(size=(200, 3)),
                     goc[:, [1]], rng.normal(size=(200, 6))])
t = 3 * goc[:, 0] - 2 * goc[:, 1] + rng.normal(size=200)
print("ba cột đầu gần như trùng nhau, học trên hai nửa dữ liệu:")
for ten, m in (("lasso", Lasso(alpha=0.1)),
               ("elastic net", ElasticNet(alpha=0.1, l1_ratio=0.5))):
    for nua in (slice(0, 100), slice(100, 200)):
        w = m.fit(X[nua], t[nua]).coef_[:4] + 0  # cộng 0 để bỏ dấu của -0
        print(f"  {ten:12s}", w.round(2))
```

```output
độ dốc thật 2.00
  bình phương  3.14
  Huber        2.00
ba cột đầu gần như trùng nhau, học trên hai nửa dữ liệu:
  lasso        [ 1.08  0.9   0.85 -1.85]
  lasso        [ 0.    1.53  1.38 -2.14]
  elastic net  [ 0.96  0.93  0.95 -1.8 ]
  elastic net  [ 0.87  1.04  1.01 -2.08]
```

Lasso đổi ý giữa hai nửa dữ liệu về chuyện cột nào quan trọng, dù ba cột gần như một. Elastic net chia đều, và hai lần học cho kết quả giống nhau hơn. Nếu bạn định giải thích hệ số cho người khác nghe, sự ổn định đó rất đáng giá.

### Đường cong mà vẫn là mô hình tuyến tính

Nhu cầu điện trong ngày lên xuống theo giờ, không đường thẳng nào theo kịp. **Spline** cắt trục giờ thành vài khúc, mỗi khúc một đoạn cong bậc ba, nối nhau trơn tru. Với mô hình, đó chỉ là thêm vài cột:

```python title="Spline: thêm cột để đường thẳng biết uốn"
import numpy as np
from sklearn.linear_model import Ridge
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures, SplineTransformer

rng = np.random.default_rng(0)
gio = rng.uniform(0, 24, 600)
dien = (50 + 12 * np.exp(-((gio - 11) / 2.5) ** 2)     # đỉnh buổi trưa
        + 20 * np.exp(-((gio - 19.5) / 1.5) ** 2)      # đỉnh buổi tối
        + rng.normal(0, 2, 600))
kieu = {
    "đường thẳng": PolynomialFeatures(1),
    "đa thức bậc 5": PolynomialFeatures(5),
    "spline 12 khúc": SplineTransformer(n_knots=13, degree=3),
}
for ten, bien_doi in kieu.items():
    m = make_pipeline(bien_doi, Ridge(1e-3))
    diem = cross_val_score(m, gio[:, None] / 24, dien, cv=5,
                           scoring="neg_mean_absolute_error")
    print(f"{ten:15s} sai trung bình {-diem.mean():.2f}")
```

```output
đường thẳng     sai trung bình 4.48
đa thức bậc 5   sai trung bình 4.02
spline 12 khúc  sai trung bình 1.68
```

Nhiễu có độ lệch chuẩn 2 nên sai số tuyệt đối trung bình thấp nhất có thể là $2\sqrt{2/\pi} \approx 1{,}60$. Spline gần chạm tới đó. Khi mỗi cột có một spline riêng rồi cộng lại, mô hình có tên là **GAM** (generalized additive model): cong được mà vẫn vẽ ra giấy để giải thích được.

### Khách ở lại bao lâu, khi nhiều người chưa bỏ đi?

Dựng 2.000 khách mà ta **biết trước** sự thật, rồi giả vờ chỉ thấy được phần đã xảy ra tới hôm nay. So ba cách tính.

```python title="Kaplan–Meier theo công thức (8)"
import numpy as np

rng = np.random.default_rng(0)
n = 2000
that = rng.exponential(10, n)  # số tháng ở lại thật, trung bình 10
theo_doi = rng.uniform(0, 24, n)  # mỗi khách đăng ký cách đây bao lâu
bo_di = that <= theo_doi  # True: đã thấy họ bỏ đi
thay = np.minimum(that, theo_doi)  # số tháng ta nhìn thấy được


def kaplan_meier(thang: np.ndarray, da_bo: np.ndarray) -> tuple:
    """Trả về các mốc và phần khách còn ở lại sau mỗi mốc."""
    moc = np.unique(thang[da_bo])  # chỉ các mốc có người bỏ đi
    con_lai = 1.0
    duong = []
    for t in moc:
        dang_theo = (thang >= t).sum()  # còn theo dõi được tới t
        con_lai *= 1 - ((thang == t) & da_bo).sum() / dang_theo
        duong.append(con_lai)
    return moc, np.array(duong)


moc, S = kaplan_meier(thay, bo_di)
print(f"còn đang dùng: {1 - bo_di.mean():.0%} số khách")
print("còn lại sau 6 tháng:")
print(f"  sự thật                      {(that > 6).mean():.3f}")
print(f"  chỉ tính người đã bỏ đi      {(thay[bo_di] > 6).mean():.3f}")
print(f"  coi như ai cũng đã bỏ đi     {(thay > 6).mean():.3f}")
print(f"  Kaplan-Meier                 {S[moc <= 6][-1]:.3f}")
print(f"trung vị: sự thật {np.median(that):.1f} tháng, "
      f"Kaplan-Meier {moc[S <= 0.5][0]:.1f} tháng")
```

```output
còn đang dùng: 40% số khách
còn lại sau 6 tháng:
  sự thật                      0.557
  chỉ tính người đã bỏ đi      0.347
  coi như ai cũng đã bỏ đi     0.412
  Kaplan-Meier                 0.560
trung vị: sự thật 7.0 tháng, Kaplan-Meier 7.1 tháng
```

Hai cách "tự nhiên" nhất đều báo khách bỏ đi nhanh hơn hẳn sự thật. Tin chúng thì bạn sẽ tưởng gói thẻ thất bại và bỏ một thứ đang chạy tốt. Trong công việc, thư viện `lifelines` có sẵn cả Kaplan–Meier lẫn Cox. Tự viết lại từ đầu ở [bài tập khách còn ở lại](/practice/khach-con-o-lai).

## Bẫy thường gặp trong production

### Lấy log rồi mũ ngược lại, tổng bị hụt

```python title="Tổng tiền dự đoán thấp hơn tổng tiền thật"
import numpy as np
from sklearn.linear_model import GammaRegressor, LinearRegression

rng = np.random.default_rng(0)
n = 5000
X = rng.uniform(0, 2, (n, 1))
tien = np.exp(1 + X[:, 0] + rng.normal(0, 0.8, n))  # chi tiêu, lệch phải
qua_log = LinearRegression().fit(X, np.log(tien))
doan = np.exp(qua_log.predict(X))
gamma = GammaRegressor(alpha=0).fit(X, tien).predict(X)
print(f"tổng thật {tien.sum():.0f}")
print(f"qua log   {doan.sum():.0f} ({doan.sum() / tien.sum() - 1:+.1%})")
print(f"Gamma     {gamma.sum():.0f} ({gamma.sum() / tien.sum() - 1:+.1%})")
```

```output
tổng thật 59877
qua log   43818 (-26.8%)
Gamma     59865 (-0.0%)
```

Dự đoán trên thang log rồi lấy $e$ mũ cho ra **trung vị**, không phải trung bình. Với dữ liệu lệch phải, trung vị thấp hơn trung bình. Đoán từng khách thì ổn, nhưng cộng lại để lập ngân sách thì hụt. Dùng hồi quy Gamma hoặc Poisson, hoặc nhân thêm hệ số sửa ước lượng trên tập train.

### Phương sai lớn hơn trung bình

Poisson giả định phương sai bằng trung bình. Đời thật thường "vón cục" hơn: một nhóm bạn kéo tới cùng lúc, và phương sai gấp 5 lần trung bình. Hiện tượng này tên là **overdispersion**. Dự đoán trung bình vẫn dùng được, nhưng khoảng tin cậy của hệ số bị hẹp hão. Kiểm tra bằng cách tính trung bình của $(y - \mu)^2 / \mu$: gần 1 là ổn, trên 2 thì chuyển sang **negative binomial** hoặc dùng [bootstrap](/lesson/thong-ke-suy-luan).

### Hàm mũ ở ngoài vùng đã học

Poisson với dữ liệu từ 16 tới 38 độ. Cảm biến hỏng gửi về 80 độ, mô hình lấy $e$ mũ một số lớn, trả lời hàng trăm ly mỗi giờ, và hệ thống đặt mua cả xe nguyên liệu. Hãy chặn đầu vào trong khoảng đã thấy trước khi dự đoán.

### Hai đường phân vị cắt nhau

Huấn luyện riêng mô hình 50% và mô hình 90% thì có lúc mốc 90% lại *thấp hơn* mốc 50%. Cách sửa nhanh là sắp xếp lại các mốc sau khi dự đoán. Cách chắc hơn là dùng thư viện huấn luyện mọi mốc cùng lúc.

### Bảo đảm của conformal chỉ là trung bình

Khoảng phủ 90% là *tính trên tất cả khách*. Có thể khách nội thành được phủ 98% còn khách ngoại thành chỉ 60%. Hãy đo độ phủ theo từng nhóm, và hiệu chỉnh riêng cho nhóm quan trọng. Khi dữ liệu đổi theo thời gian, bảo đảm này cũng mất, nên phải hiệu chỉnh lại định kỳ.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "chon-loss",
    "prompt": "Kho cần quyết định nhập bao nhiêu hộp sữa. Thiếu một hộp thì mất lãi 8 nghìn, thừa một hộp thì lỗ 2 nghìn vì hết hạn. Nên huấn luyện mô hình với loss nào?",
    "options": [
      { "text": "Bình phương sai số, rồi cộng thêm 20% cho an toàn", "explanation": "Con số 20% là đoán mò. Mức dự phòng đúng phải tới từ chi phí thiếu và thừa." },
      { "text": "Pinball loss với mức phân vị 0,8, vì 8 / (8 + 2) = 0,8", "explanation": "Đúng. Đoán thiếu bị phạt gấp bốn lần đoán thừa, nên mức tốt nhất là chỗ 80% số ngày nhu cầu không vượt quá.", "correct": true },
      { "text": "Pinball loss với mức phân vị 0,5, vì trung vị ít bị dữ liệu lạ kéo lệch", "explanation": "Trung vị coi thiếu và thừa tệ như nhau, trong khi ở đây thiếu đắt gấp bốn lần." },
      { "text": "Huber loss, vì nhu cầu có những ngày tăng vọt bất thường", "explanation": "Huber giúp bớt nhạy với ngày lạ nhưng vẫn coi thiếu và thừa như nhau." }
    ]
  },
  {
    "id": "he-so-poisson",
    "prompt": "Hồi quy Poisson dự đoán số vụ tai nạn mỗi tháng, hệ số cột \"có đèn đường\" là −0,36. Diễn giải nào đúng?",
    "options": [
      { "text": "Có đèn đường thì mỗi tháng bớt được 0,36 vụ tai nạn", "explanation": "Hệ số nằm trên thang logarit nên tác dụng là nhân, không phải cộng trừ số vụ." },
      { "text": "Có đèn đường thì xác suất xảy ra tai nạn giảm 36 điểm phần trăm", "explanation": "Mô hình đoán số vụ trung bình, không đoán xác suất, và −0,36 không phải phần trăm." },
      { "text": "Nơi có đèn đường có số vụ bằng khoảng 0,70 lần nơi không có", "explanation": "Đúng: e mũ −0,36 xấp xỉ 0,70, các cột khác giữ nguyên. Vẫn chưa chắc đèn là nguyên nhân.", "correct": true },
      { "text": "Có đèn đường làm số vụ tai nạn giảm còn 36% so với trước đó", "explanation": "Phải lấy e mũ hệ số. Kết quả là còn khoảng 70%, tức giảm chừng 30%." }
    ]
  },
  {
    "id": "conformal-hep",
    "prompt": "Khoảng conformal của bạn hứa phủ 90%, chạy thật ba tháng đầu đạt 91%, tới tháng thứ tư chỉ còn 78%. Chuyện gì hợp lý nhất?",
    "options": [
      { "text": "Công thức chọn phần dư bị sai một đơn vị khi làm tròn lên", "explanation": "Lệch một hạng trong vài trăm mẫu chỉ đổi độ phủ vài phần nghìn, và phải sai ngay từ đầu." },
      { "text": "Mô hình bị overfitting nên độ phủ giảm dần theo thời gian", "explanation": "Mô hình không đổi trong bốn tháng. Overfitting đã nằm sẵn trong con số 91% của ba tháng đầu." },
      { "text": "Cần tăng số cây của rừng để phần dư trên tập hiệu chỉnh nhỏ lại", "explanation": "Phần dư nhỏ lại làm khoảng hẹp hơn, độ phủ trên dữ liệu mới còn tệ hơn." },
      { "text": "Dữ liệu đã đổi so với lúc hiệu chỉnh, nên phải lấy mẫu mới để hiệu chỉnh lại", "explanation": "Đúng. Bảo đảm chỉ đúng khi mẫu mới tới từ cùng một nguồn với mẫu hiệu chỉnh.", "correct": true }
    ]
  },
  {
    "id": "log-hut",
    "prompt": "Mô hình dự đoán log của doanh thu từng cửa hàng rất khớp, nhưng cộng dự đoán của 500 cửa hàng thì luôn thấp hơn sổ sách 15%. Vì sao?",
    "options": [
      { "text": "Lấy mũ của dự đoán trên thang log cho ra trung vị, thấp hơn trung bình khi dữ liệu lệch phải", "explanation": "Đúng. Từng cửa hàng thì hợp lý, nhưng muốn cộng lại đúng thì mỗi dự đoán phải là trung bình.", "correct": true },
      { "text": "Mô hình học chưa tới, cần thêm đặc trưng để đường log khớp sát hơn", "explanation": "Khớp sát hơn làm phần hụt nhỏ đi nhưng không hết, vì gốc rễ là phép mũ." },
      { "text": "Các cửa hàng nhỏ quá nhiều nên kéo tổng dự đoán xuống thấp", "explanation": "Số lượng cửa hàng nhỏ có mặt ở cả tổng thật lẫn tổng dự đoán nên không gây lệch một chiều." },
      { "text": "Dự đoán bị làm tròn khi đổi từ log về tiền, cộng 500 lần thì lệch nhiều", "explanation": "Sai số làm tròn của số thực nhỏ hơn 15% rất nhiều, và không lệch về một phía." }
    ]
  }
]
```

### Bài tập

Viết hàm `quantile_gd(X, y, tau, lr, so_buoc)` huấn luyện hồi quy phân vị tuyến tính bằng gradient descent với loss (3). Đạo hàm theo $\hat{y}$ là $-\tau$ khi $y > \hat{y}$ và $1 - \tau$ khi $y \le \hat{y}$. Vì đạo hàm không nhỏ dần khi tới gần đáy, hãy giảm learning rate theo $1/\sqrt{t}$. Kiểm tra: tỉ lệ mẫu nằm dưới đường phải gần $\tau$.

````solution title="Lời giải"
```python title="Hồi quy phân vị bằng gradient descent"
import numpy as np
from sklearn.linear_model import QuantileRegressor


def quantile_gd(X: np.ndarray, y: np.ndarray, tau: float, lr: float = 2.0,
                so_buoc: int = 20_000) -> np.ndarray:
    A = np.column_stack([np.ones(len(X)), X])        # (n, d + 1)
    w = np.zeros(A.shape[1])
    for t in range(1, so_buoc + 1):
        d_loss = np.where(y > A @ w, -tau, 1 - tau)  # đạo hàm theo y_hat
        w -= lr / np.sqrt(t) * (A.T @ d_loss) / len(y)
    return w


rng = np.random.default_rng(0)
X = rng.uniform(0, 5, (500, 1))
y = 4 + 2 * X[:, 0] + rng.gamma(2, 1 + 0.5 * X[:, 0])
for tau in (0.5, 0.9):
    w = quantile_gd(X, y, tau)
    sk = QuantileRegressor(quantile=tau, alpha=0).fit(X, y)
    duoi = np.mean(y <= w[0] + X[:, 0] * w[1])
    print(f"tau {tau}: tự viết {w.round(2)}, sklearn "
          f"[{sk.intercept_:.2f} {sk.coef_[0]:.2f}], nằm dưới {duoi:.0%}")
```

```output
tau 0.5: tự viết [5.64 2.84], sklearn [5.64 2.84], nằm dưới 50%
tau 0.9: tự viết [7.45 4.14], sklearn [7.47 4.13], nằm dưới 90%
```

Scikit-learn giải bài này bằng quy hoạch tuyến tính nên ra đúng đáy. Gradient descent chỉ tới gần, nhưng cách viết này dùng lại được cho mạng nơ-ron.
````

Luyện thêm có chấm tự động: [pinball loss](/practice/pinball-loss), [hồi quy Poisson](/practice/hoi-quy-poisson), [khoảng conformal](/practice/khoang-conformal). Tiếp theo là những cách gom nhóm mà K-Means không làm được: [GMM, DBSCAN và phân cụm phân cấp](/lesson/phan-cum-gmm-dbscan).
