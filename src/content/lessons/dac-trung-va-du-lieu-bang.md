## Trực giác

Bạn nhờ một người bạn chưa từng đến thành phố này đoán giá thuê phòng. Bạn đưa cho họ đúng một mẩu giấy: "Bến Đá, 20/08, có máy lạnh, tầng 5". Họ sẽ hỏi lại: Bến Đá là khu đắt hay rẻ? Tháng 8 có gì đặc biệt? Tầng 5 có thang máy không?

Mô hình cũng y như vậy, chỉ khác là nó không biết hỏi. Nó chỉ biết nhân và cộng các con số. Chữ "Bến Đá" không nhân được với cái gì cả. Việc dịch thực tế thành những con số có ích gọi là **feature engineering** (kỹ thuật tạo đặc trưng), và mỗi con số đưa vào mô hình gọi là một **đặc trưng** (feature).

Phần này ít được quảng cáo nhưng thường quyết định kết quả. Trong bài, ta giữ nguyên **một** mô hình tuyến tính, chỉ đổi cách chuẩn bị cột, và sai số giảm từ 0,71 xuống 0,32 triệu đồng mỗi tháng.

Dữ liệu là 1.200 tin cho thuê nhà ở một thành phố tưởng tượng, tạo ra bằng công thức để học, không phải giá thật. Bản đã dọn sạch tên là `nha-tro-sach.csv`. Tới [bài dự án](/lesson/du-an-du-lieu-bang) bạn sẽ tự dọn từ bản thô.

Trước mỗi cột, hãy hỏi ba câu:

1. **Lúc cần dự đoán, tôi đã biết giá trị này chưa?** Nếu chưa thì bỏ, dù nó giúp điểm số đẹp tới đâu.
2. **Con số này có thật sự là số không?** Tầng 4 cao gấp đôi tầng 2, nhưng quận 4 không gấp đôi quận 2.
3. **Ô trống ở đây nghĩa là gì?** Quên ghi, hay không có gì để ghi?

```video
{
  "title": "Giới Thiệu Feature Engineering | Xử Lý Dữ Liệu Trong ML",
  "source": "Gà AI",
  "youtubeId": "fudtDJpLFTY",
  "searchQuery": "Gà AI Giới Thiệu Feature Engineering Xử Lý Dữ Liệu Trong ML",
  "length": "5:42",
  "lang": "vi",
  "note": "Giới thiệu nhanh feature engineering bằng tiếng Việt trong chưa tới 6 phút."
}
```

## Nền tảng toán học

### Nhóm có thứ tự và nhóm không có thứ tự

Nội thất có thứ tự rõ ràng: trống, cơ bản, đầy đủ. Ta được phép thay bằng 0, 1, 2 (gọi là **ordinal encoding**). Loại nhà thì không. Nếu gán phòng trọ = 1, căn hộ mini = 2, nhà nguyên căn = 3, mô hình tuyến tính sẽ hiểu nhà nguyên căn "gấp ba lần" phòng trọ, và căn hộ mini phải nằm đúng chính giữa.

Cách an toàn là **one-hot encoding**: mỗi giá trị thành một cột 0/1 riêng. Với cột nhóm có $K$ giá trị, cột thứ $k$ là:

$$
x_{ik} = \begin{cases} 1 & c_i = k \\ 0 & c_i \ne k \end{cases} \tag{1}
$$

- $c_i$: giá trị nhóm của dòng thứ $i$; kết quả $\mathbf{X}$: $(n \times K)$, mỗi hàng có đúng một số 1.

Lúc này mỗi loại nhà có trọng số riêng, không loại nào bị ép phải nằm giữa hai loại kia.

> Cộng mọi cột one-hot lại thì luôn được 1, trùng với cột toàn số 1 của bias. Hồi quy tuyến tính thuần sẽ có vô số nghiệm, như đã gặp ở [bài hệ phương trình](/lesson/he-phuong-trinh-va-hang). Bỏ bớt một cột, hoặc dùng ridge, là hết.

### Quá nhiều nhóm thì dùng trung bình của nhãn

Khu có 24 giá trị thì 24 cột vẫn ổn. Cột "mã phường" với vài nghìn giá trị thì không: mỗi cột chỉ có vài dòng khác 0, mô hình học thuộc lòng. **Target encoding** thay tên nhóm bằng trung bình nhãn của nhóm đó, kéo nhẹ về trung bình chung:

$$
\text{TE}(g) = \frac{\sum_{i:\, c_i = g} y_i + m\,\bar{y}}{n_g + m} \tag{2}
$$

- $n_g$: số dòng của nhóm $g$; $\bar{y}$: trung bình nhãn của cả tập huấn luyện; $m$: vô hướng, thường từ 5 tới 50.

Đọc bằng lời: coi như mỗi nhóm có sẵn $m$ dòng giả mang giá trung bình chung. Thử số: khu Bến Phà có 8 tin, trung bình 2,1 triệu, còn cả thành phố là 3,9 triệu. Với $m = 10$:

$$
\text{TE} = \frac{8 \times 2{,}1 + 10 \times 3{,}9}{8 + 10} = \frac{55{,}8}{18} = 3{,}1
$$

Tám tin là ít, nên ta chỉ tin một phần. Nhóm có 500 tin thì $m = 10$ gần như không ảnh hưởng. Đây là cùng một ý với [ước lượng MAP](/lesson/uoc-luong-mle-va-map): ít dữ liệu thì nghe theo niềm tin ban đầu.

Công thức (2) có dùng $y$, nên rất dễ làm lộ đáp án. Với mỗi dòng, phải tính từ những dòng **không phải nó**, thường là từ các phần khác của phép chia k-fold. scikit-learn có sẵn `TargetEncoder` làm đúng việc này.

Còn khi số nhóm vừa rất lớn vừa mọc thêm mỗi ngày, như mã quảng cáo hay địa chỉ trang web, người ta hay dùng **feature hashing**: đưa tên qua một [hàm băm](/lesson/cau-truc-du-lieu) để chọn một trong, chẳng hạn, 1.024 cột. Không phải giữ từ điển, và tên mới toanh vẫn có chỗ ngay. Cái giá là vài tên khác nhau phải ngồi chung một cột.

### Logarit khi mọi thứ thay đổi theo phần trăm

Người ta nói "có WC riêng thì đắt hơn khoảng 10%", không ai nói "đắt hơn đúng 300 nghìn" cho cả phòng 2 triệu lẫn căn hộ 9 triệu. Quan hệ kiểu nhân như vậy trở thành quan hệ cộng khi lấy logarit:

$$
\log \hat{y} = b + \sum_{j=1}^{d} w_j x_j
\quad\Longleftrightarrow\quad
\hat{y} = e^{b} \prod_{j=1}^{d} e^{w_j x_j} \tag{3}
$$

Mỗi đặc trưng giờ **nhân** giá lên một hệ số. Trọng số $w = 0{,}1$ của cột WC riêng nghĩa là nhân với $e^{0{,}1} \approx 1{,}105$, tức đắt hơn khoảng 10,5%, với mọi mức giá.

Diện tích cũng nên lấy log: từ 10 lên 20 m² đáng tiền hơn nhiều so với từ 90 lên 100 m². Nếu $\log \hat{y} = \dots + 0{,}6 \log A$ thì diện tích gấp đôi làm giá nhân với $2^{0{,}6} \approx 1{,}52$.

### Log hay căn bậc hai? Để dữ liệu chọn

Có cột lấy log thì vừa đẹp, có cột chỉ cần căn bậc hai, có cột để nguyên là tốt nhất. **Box–Cox** gom tất cả vào một công thức với một cái núm $\lambda$:

$$
x^{(\lambda)} = \begin{cases} \dfrac{x^{\lambda} - 1}{\lambda} & \lambda \ne 0 \\[0.9em] \log x & \lambda = 0 \end{cases}
$$

Núm ở 1 là giữ nguyên hình dáng, ở 0,5 là căn bậc hai, ở 0 là log, ở −1 là nghịch đảo. Máy thử nhiều giá trị rồi giữ $\lambda$ nào làm cột giống hình chuông nhất:

```python title="Ba cột, ba cái núm"
import numpy as np
from scipy import stats
from sklearn.preprocessing import PowerTransformer

rng = np.random.default_rng(0)
cot = {
    "thu nhập": rng.lognormal(1.0, 0.6, 2000),      # nhân nhiều thứ nhỏ
    "diện tích": rng.normal(5, 1, 2000) ** 2,       # bình phương của cạnh
    "chiều cao": rng.normal(162, 8, 2000),          # đã là hình chuông
}
for ten, x in cot.items():
    moi, lam = stats.boxcox(x)
    print(f"{ten:10s} núm = {lam:5.2f}, "
          f"độ lệch {stats.skew(x):5.2f} thành {stats.skew(moi):5.2f}")

# Lãi có thể âm: Box-Cox không nhận, Yeo-Johnson thì nhận
lai = rng.lognormal(1.0, 0.6, 2000) - 2
yj = PowerTransformer(method="yeo-johnson").fit(lai[:, None])
moi = yj.transform(lai[:, None])[:, 0]
print(f"lãi (có số âm) nhỏ nhất {lai.min():.2f}, "
      f"độ lệch {stats.skew(lai):.2f} thành {stats.skew(moi):.2f}")
```

```output
thu nhập   núm =  0.03, độ lệch  1.83 thành  0.00
diện tích  núm =  0.38, độ lệch  0.64 thành -0.01
chiều cao  núm =  0.85, độ lệch  0.02 thành -0.00
lãi (có số âm) nhỏ nhất -1.64, độ lệch 1.75 thành 0.02
```

Ra 0,03 thì cứ dùng log cho dễ giải thích, ra 0,38 thì căn bậc hai cũng đủ tốt. **Yeo–Johnson** là bản mở rộng nhận cả số 0 lẫn số âm, và là mặc định của `PowerTransformer` trong scikit-learn. Nhớ `fit` trên tập huấn luyện thôi, như mọi phép biến đổi khác. Cây quyết định không cần bước này, vì nó chỉ hỏi "lớn hơn hay nhỏ hơn", mà lấy log hay lấy căn đều không đổi thứ tự.

### Đưa các cột số về cùng thang đo

Diện tích chạy từ 9 tới hơn 100, còn WC riêng chỉ là 0 hoặc 1. **Chuẩn hóa** (standardization) đưa mỗi cột về trung bình 0, độ lệch chuẩn 1:

$$
z_{ij} = \frac{x_{ij} - \mu_j}{\sigma_j} \tag{4}
$$

- $\mu_j, \sigma_j$: tính theo từng cột **trên tập huấn luyện**, rồi dùng lại nguyên si cho dữ liệu mới.

Cần chuẩn hóa khi mô hình dùng khoảng cách (KNN, SVM), dùng gradient descent, hoặc có phạt trọng số như ridge. Cây quyết định thì không cần, vì nó chỉ hỏi "lớn hơn hay nhỏ hơn".

### Tháng 12 đứng cạnh tháng 1

Nếu để tháng là số 1 tới 12, mô hình tưởng tháng 12 và tháng 1 cách nhau xa nhất. Hãy đặt 12 tháng lên một vòng tròn như mặt đồng hồ rồi lấy tọa độ:

$$
x_{\sin} = \sin\frac{2\pi t}{12},
\qquad
x_{\cos} = \cos\frac{2\pi t}{12} \tag{5}
$$

Khoảng cách giữa hai tháng liền nhau luôn là $2\sin(\pi/12) \approx 0{,}52$, kể cả từ tháng 12 sang tháng 1. Giờ trong ngày (chu kỳ 24) và thứ trong tuần (chu kỳ 7) cũng làm vậy.

### Ô trống cũng là thông tin

Có ba lý do khiến một ô bị trống:

| Kiểu thiếu | Ví dụ | Nên làm |
|---|---|---|
| Ngẫu nhiên hoàn toàn | Lỗi mạng làm rơi vài ô tuổi nhà | Điền trung vị là ổn |
| Phụ thuộc cột khác | Tin đăng từ điện thoại hay bỏ ô diện tích | Điền theo nhóm |
| Phụ thuộc chính giá trị bị thiếu | Nhà không có nội thất nên người đăng để trống | Coi "trống" là một nhóm riêng |

Cách làm chắc chắn nhất là vừa điền, vừa thêm một cột 0/1 cho biết "ô này vốn trống". Mô hình sẽ tự quyết định thông tin đó có đáng giá hay không.

### Khi hai cột phải đi cùng nhau

Ở phòng trọ không thang máy, càng lên cao càng rẻ. Ở căn hộ mini có thang máy, càng lên cao càng đắt. Một trọng số duy nhất cho cột "tầng" không thể vừa âm vừa dương. Hãy tạo **đặc trưng tương tác**: tầng nhân với cột 0/1 của từng loại nhà. Khi đó mỗi loại có một độ dốc riêng.

Mô hình tuyến tính cần bạn làm việc này bằng tay. Cây quyết định thì tự tìm ra tương tác, đổi lại cần nhiều dữ liệu hơn.

### Khi một lớp quá hiếm

Phát hiện gian lận: 2% giao dịch là gian lận. Mô hình luôn trả lời "không gian lận" đạt accuracy 98% và hoàn toàn vô dụng. Vấn đề không nằm ở mô hình mà ở chỗ hai kiểu sai có giá khác nhau.

Gọi $p$ là xác suất gian lận, $C_{FN}$ là thiệt hại khi bỏ lọt, $C_{FP}$ là chi phí kiểm tra nhầm. Báo động thì tốn trung bình $(1 - p)\,C_{FP}$, bỏ qua thì tốn $p\,C_{FN}$. Nên báo động khi vế sau lớn hơn vế trước, tức là khi:

$$
p > t^{*} = \frac{C_{FP}}{C_{FP} + C_{FN}} \tag{6}
$$

Bỏ lọt mất 100 nghìn, kiểm tra nhầm tốn 5 nghìn thì $t^{*} = 5/105 \approx 0{,}048$. Ngưỡng hợp lý là 4,8% chứ không phải 50%. Thường chỉ cần đổi ngưỡng là đủ, không cần nhân bản dữ liệu.

Bạn sẽ còn nghe nhắc tới **SMOTE**: tạo thêm mẫu hiếm bằng cách lấy hai mẫu hiếm gần nhau rồi chọn một điểm ở giữa. Nó sửa được tỉ lệ lớp nhưng không thêm thông tin mới, và khiến mô hình đoán xác suất của lớp hiếm cao hơn thật. Hãy thử theo thứ tự: đổi ngưỡng, rồi `class_weight`, cuối cùng mới tới SMOTE. Nếu dùng, chỉ làm trên phần train của từng fold. Làm trước khi chia thì điểm "ở giữa" mang thông tin của tập test sang tập train.

## Trực quan hóa và video

![Hai hình. Trái: sai số giảm dần từ 0,71 xuống 0,32 triệu khi lần lượt thêm loại nhà, khu, logarit, mùa và tương tác. Phải: giá so với tầng trệt theo số tầng, căn hộ mini tăng dần tới 12% còn phòng trọ giảm dần tới âm 8%.](/images/dac-trung-tung-buoc.svg)

Hình trái là kết quả của khối code thứ ba bên dưới. Bước nhảy lớn nhất tới từ hai việc rất rẻ: cho mô hình biết đây là khu nào, và lấy logarit.

```video
{
  "title": "One-Hot, Label, Target and K-Fold Target Encoding, Clearly Explained!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "589nCGeWG1w",
  "searchQuery": "StatQuest with Josh Starmer One-Hot, Label, Target and K-Fold Target Encoding, Clearly Explained",
  "length": "15:23",
  "lang": "en",
  "note": "One-hot, target và k-fold target encoding, giải thích bằng ví dụ rất nhỏ."
}
```

```video
{
  "title": "Data Leakage Explained Visually | How Models Cheat Without You Realizing",
  "source": "Schovia",
  "youtubeId": "xzCXqYlV2HE",
  "searchQuery": "Schovia Data Leakage Explained Visually How Models Cheat Without You Realizing",
  "length": "10:31",
  "lang": "en",
  "note": "Rò rỉ dữ liệu bằng hình ảnh: vì sao điểm số quá đẹp là dấu hiệu đáng lo."
}
```

```video
{
  "title": "Hướng Dẫn Các Bước Tiền Xử Lý Dữ Liệu bằng Scikit-Learn",
  "source": "CodeXplore",
  "youtubeId": "VsXKtjddXWY",
  "searchQuery": "CodeXplore Hướng Dẫn Các Bước Tiền Xử Lý Dữ Liệu bằng Scikit-Learn",
  "length": "44:00",
  "lang": "vi",
  "note": "Tiền xử lý từng bước bằng scikit-learn, làm theo trên máy được."
}
```

```video
{
  "title": "Handling Imbalanced Dataset in Machine Learning: Easy Explanation for Data Science Interviews",
  "source": "Emma Ding",
  "youtubeId": "GR-OW5asKlk",
  "searchQuery": "Emma Ding Handling Imbalanced Dataset in Machine Learning: Easy Explanation for Data Science Interviews",
  "length": "13:44",
  "lang": "en",
  "note": "Xử lý dữ liệu lệch lớp, trình bày theo kiểu trả lời phỏng vấn."
}
```

```video
{
  "title": "What is Box Cox Transformation? - Time Series Analysis in Python",
  "source": "Egor Howell",
  "youtubeId": "YGb9GeRMBg4",
  "searchQuery": "Egor Howell What is Box Cox Transformation - Time Series Analysis in Python",
  "length": "6:52",
  "lang": "en",
  "note": "Box–Cox chọn cái núm lambda ra sao, kèm code Python ngắn."
}
```

## Code thực hành

```python title="Nhìn cột trước khi biến đổi"
import pandas as pd

df = pd.read_csv("data/nha-tro-sach.csv", parse_dates=["ngay_dang"])
print(df[["khu", "loai", "dien_tich", "noi_that", "gia"]].head(3))

trong = (df.isna().mean() * 100).round(1)
print("\nPhần trăm ô trống:", trong[trong > 0].to_dict())

# Với phòng trọ, bỏ trống ô nội thất có nghĩa gì?
tro = df[df["loai"] == "phòng trọ"]
nhom = tro["noi_that"].fillna("(không ghi)")
print("\nGiá trung vị của phòng trọ, triệu/tháng")
print(tro.groupby(nhom)["gia"].median())
```

```output
       khu            loai  dien_tich noi_that  gia
0  Bến Phà  nhà nguyên căn       40.1   cơ bản  3.2
1   Nhà Ga     căn hộ mini       54.9   đầy đủ  5.5
2  Cây Gòn       phòng trọ       21.1    trống  1.8

Phần trăm ô trống: {'dien_tich': 3.2, 'noi_that': 12.7, 'tuoi_nha': 17.2}

Giá trung vị của phòng trọ, triệu/tháng
noi_that
(không ghi)    2.30
cơ bản         2.40
trống          2.40
đầy đủ         3.05
Name: gia, dtype: float64
```

Nhóm "không ghi" có giá thấp nhất, thấp hơn cả nhóm ghi rõ là trống. Điền đại giá trị phổ biến nhất vào đó là xóa mất một tín hiệu.

```python title="One-hot và target encoding viết bằng tay"
import numpy as np
import pandas as pd

khu = np.array(["Bến Đá"] * 2 + ["Gò Sen"] * 3 + ["Bến Phà"])
gia = np.array([5.0, 6.0, 4.0, 4.4, 3.6, 1.5])

cot = np.unique(khu)                              # K = 3 giá trị khác nhau
one_hot = (khu[:, None] == cot).astype(int)       # so (6, 1) với (3,)
print(cot)
print(one_hot, one_hot.shape)

m, chung = 2, gia.mean()                    # 2 dòng giả mang giá chung
bang = pd.Series(gia).groupby(khu).agg(["sum", "count", "mean"])
bang["TE"] = (bang["sum"] + m * chung) / (bang["count"] + m)
print("\nTrung bình chung:", round(chung, 2))
print(bang.round(2))
```

```output
['Bến Phà' 'Bến Đá' 'Gò Sen']
[[0 1 0]
 [0 1 0]
 [0 0 1]
 [0 0 1]
 [0 0 1]
 [1 0 0]] (6, 3)

Trung bình chung: 4.08
          sum  count  mean    TE
Bến Phà   1.5      1   1.5  3.22
Bến Đá   11.0      2   5.5  4.79
Gò Sen   12.0      3   4.0  4.03
```

Bến Phà chỉ có một tin giá 1,5 triệu, nên target encoding kéo nó về 3,22. Gò Sen có ba tin thì gần như giữ nguyên.

Giờ là phần chính. Ta giữ nguyên mô hình ridge và chỉ đổi các cột:

```python title="Thêm dần đặc trưng, cùng một mô hình"
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer, TransformedTargetRegressor
from sklearn.impute import SimpleImputer
from sklearn.linear_model import Ridge
from sklearn.model_selection import KFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

df = pd.read_csv("data/nha-tro-sach.csv", parse_dates=["ngay_dang"])
df = df[df["ngay_dang"] < "2025-10-01"]          # để dành ba tháng cuối
df["log_dt"] = np.log(df["dien_tich"])
df["mua_nhap_hoc"] = df["ngay_dang"].dt.month.isin([8, 9]).astype(int)
df["may_lanh"] = df["mo_ta"].str.contains("máy lạnh").astype(int)
df["ban_cong"] = df["mo_ta"].str.contains("ban công").astype(int)
df["tang_tro"] = df["tang"] * (df["loai"] == "phòng trọ")
df["tang_mini"] = df["tang"] * (df["loai"] == "căn hộ mini")


def mo_hinh(so: list[str], nhom: list[str], log_gia: bool):
    """Cột số: điền rồi chuẩn hóa. Cột nhóm: one-hot. Sau đó là ridge."""
    cot_so = make_pipeline(
        SimpleImputer(strategy="median", add_indicator=True),
        StandardScaler(),
    )
    cot_nhom = OneHotEncoder(handle_unknown="ignore")
    xu_ly = ColumnTransformer(
        [("so", cot_so, so), ("nhom", cot_nhom, nhom)]
    )
    m = make_pipeline(xu_ly, Ridge(alpha=1.0))
    if not log_gia:
        return m
    return TransformedTargetRegressor(m, func=np.log, inverse_func=np.exp)


so = ["dien_tich", "cach_trung_tam", "tang", "wc_rieng", "gac_lung",
      "tuoi_nha"]
nhom = ["loai", "noi_that"]
them = so + ["log_dt", "mua_nhap_hoc", "may_lanh", "ban_cong"]
cac_buoc = [
    ("chỉ các cột số", so, [], False),
    ("+ loại nhà, nội thất", so, nhom, False),
    ("+ khu", so, nhom + ["khu"], False),
    ("+ log diện tích, log giá", so + ["log_dt"], nhom + ["khu"], True),
    ("+ mùa, tiện ích", them, nhom + ["khu"], True),
    ("+ tầng × loại nhà", them + ["tang_tro", "tang_mini"],
     nhom + ["khu"], True),
]
cv = KFold(5, shuffle=True, random_state=0)
for ten, a, b, log_gia in cac_buoc:
    diem = cross_val_score(mo_hinh(a, b, log_gia), df, df["gia"], cv=cv,
                           scoring="neg_mean_absolute_error")
    print(f"{ten:26s} MAE = {-diem.mean():.3f} triệu")
```

```output
chỉ các cột số             MAE = 0.708 triệu
+ loại nhà, nội thất       MAE = 0.587 triệu
+ khu                      MAE = 0.479 triệu
+ log diện tích, log giá   MAE = 0.361 triệu
+ mùa, tiện ích            MAE = 0.334 triệu
+ tầng × loại nhà          MAE = 0.322 triệu
```

`ColumnTransformer` cho mỗi nhóm cột một cách xử lý, còn `make_pipeline` nối các bước thành một khối. Nhờ gói chung như vậy, `cross_val_score` tính lại trung vị, trung bình, độ lệch chuẩn trong từng lần chia, chỉ trên phần huấn luyện. `TransformedTargetRegressor` thì lo cột giá: lấy log trước khi huấn luyện, rồi lấy $e$ mũ của dự đoán để trả về triệu đồng như cũ.

Giờ thử làm một việc sai để biết mặt nó. Đoạn dưới dùng `RandomForestRegressor`, tức là hỏi 100 cây quyết định rồi lấy trung bình. [Bài 2.6](/lesson/cay-quyet-dinh-va-ensemble) giải thích kỹ, ở đây cứ coi nó là một mô hình có sẵn:

```python title="Một cột làm lộ đáp án"
import pandas as pd
from sklearn.compose import make_column_transformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import KFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder

df = pd.read_csv("data/nha-tro-sach.csv").dropna(subset=["dien_tich"])
nhom = ["khu", "loai", "noi_that"]
so = ["dien_tich", "cach_trung_tam", "tang", "wc_rieng", "gac_lung"]
cv = KFold(5, shuffle=True, random_state=0)


def sai_so(cot: list[str]) -> float:
    one_hot = OneHotEncoder(handle_unknown="ignore")
    m = make_pipeline(
        make_column_transformer((one_hot, nhom), remainder="passthrough"),
        RandomForestRegressor(100, random_state=0),
    )
    diem = cross_val_score(m, df[nhom + cot], df["gia"], cv=cv,
                           scoring="neg_mean_absolute_error")
    return -diem.mean()


print(f"Không có tien_coc: {sai_so(so):.3f} triệu")
print(f"Có tien_coc:       {sai_so(so + ['tien_coc']):.3f} triệu")
print("tien_coc / gia:", (df["tien_coc"] / df["gia"]).round(1).unique())
```

```output
Không có tien_coc: 0.471 triệu
Có tien_coc:       0.135 triệu
tien_coc / gia: [1. 2.]
```

Sai số giảm còn chưa tới một phần ba chỉ nhờ một cột. Đó không phải tin vui. Tiền cọc bằng một hoặc hai tháng tiền nhà, nên nó **chính là** đáp án viết theo cách khác. Lúc người dùng hỏi "phòng này nên cho thuê bao nhiêu" thì chưa ai biết tiền cọc cả.

```python title="Lớp hiếm: đổi ngưỡng theo chi phí"
import numpy as np
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split

# 20.000 giao dịch mô phỏng, 2% là gian lận
X, y = make_classification(20_000, 10, n_informative=5, weights=[0.98],
                           class_sep=0.8, flip_y=0, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)
p = LogisticRegression().fit(X_tr, y_tr).predict_proba(X_te)[:, 1]

BO_LOT, NHAM = 100, 5                             # nghìn đồng mỗi lần sai


def bao_cao(ten: str, bao: np.ndarray) -> None:
    lot = ((y_te == 1) & ~bao).sum()
    nham = ((y_te == 0) & bao).sum()
    dung = (bao == y_te).mean()
    print(f"{ten:18s} accuracy {dung:.1%}, bỏ lọt {lot:3d}, "
          f"báo nhầm {nham:3d}, thiệt hại {lot * BO_LOT + nham * NHAM}")


bao_cao("Không báo ai", np.zeros(len(p), bool))
bao_cao("Ngưỡng 0,5", p >= 0.5)
bao_cao("Ngưỡng 0,048", p >= NHAM / (NHAM + BO_LOT))
```

```output
Không báo ai       accuracy 98.0%, bỏ lọt 100, báo nhầm   0, thiệt hại 10000
Ngưỡng 0,5         accuracy 99.0%, bỏ lọt  49, báo nhầm   2, thiệt hại 4910
Ngưỡng 0,048       accuracy 95.0%, bỏ lọt  15, báo nhầm 235, thiệt hại 2675
```

Accuracy **giảm** từ 99% xuống 95%, còn thiệt hại giảm gần một nửa. Nếu chỉ nhìn accuracy, bạn sẽ chọn sai.

## Bẫy thường gặp trong production

**1. Biến đổi trước rồi mới chia dữ liệu.** Gọi `StandardScaler().fit(X)` hay tính target encoding trên toàn bộ bảng, rồi mới tách tập test, là đã để tập test góp phần vào huấn luyện. Luôn chia trước, và để mọi phép biến đổi nằm trong `Pipeline`.

**2. Dùng cột chỉ có sau khi mọi chuyện đã xong.** `tien_coc` lộ đáp án trực tiếp. `so_ngay_cho` (bao nhiêu ngày thì có người thuê) kín đáo hơn: nó có tương quan với việc đặt giá quá cao, nhưng lúc đăng tin thì chưa tồn tại. Với mỗi cột, hãy hỏi "giá trị này được ghi vào cơ sở dữ liệu lúc nào?". Cách viết câu SQL chỉ lấy thứ đã biết ở một ngày cho trước nằm ở [bài 0.19](/lesson/sql-cho-ml).

**3. Nhóm lạ xuất hiện khi chạy thật.** Tháng sau có một khu mới. One-hot không có cột cho nó. Để mặc định thì `OneHotEncoder` báo lỗi và dịch vụ sập, còn `handle_unknown="ignore"` cho ra toàn số 0, tức là dự đoán theo mức chung. Hãy chọn trước, đừng để tới lúc đó mới biết.

**4. Hai đoạn code tính cùng một đặc trưng.** Lúc huấn luyện, nhóm dữ liệu tính "số tin đăng 30 ngày qua" bằng SQL. Lúc phục vụ, nhóm backend viết lại bằng ngôn ngữ khác và lấy 30 ngày **kể cả hôm nay**. Mô hình nhận con số hơi lệch mà không ai hay. Lỗi này gọi là **training-serving skew**. Cách chữa: dùng chung một đoạn code, hoặc ghi lại đặc trưng lúc phục vụ rồi so với lúc huấn luyện.

**5. Cân bằng lớp rồi tin vào xác suất.** `class_weight="balanced"` hay nhân bản mẫu hiếm làm mô hình tưởng gian lận phổ biến hơn thật. Thứ tự xếp hạng vẫn dùng được, nhưng con số xác suất thì sai, và công thức (6) không còn đúng. Bài thiết kế hệ thống có [cách sửa](/lesson/thiet-ke-he-thong-ml?muc=xac-suat-lech-thi-sua-the-nao).

## Kiểm tra hiểu bài

```quiz id="dac-trung-va-du-lieu-bang"
[
  {
    "id": "ma-hoa-quan",
    "prompt": "Bạn mã hóa cột \"hướng nhà\" thành Đông = 1, Tây = 2, Nam = 3, Bắc = 4 rồi đưa vào hồi quy tuyến tính. Vấn đề là gì?",
    "options": [
      { "text": "Không có vấn đề, vì mô hình sẽ tự học ra ý nghĩa của từng con số", "explanation": "Mô hình tuyến tính chỉ có một trọng số cho cột này. Nó buộc phải coi Bắc cách Đông gấp ba lần khoảng cách từ Tây tới Đông." },
      { "text": "Mô hình bị ép hiểu bốn hướng nằm trên một đường thẳng cách đều nhau", "explanation": "Đúng. Thứ tự 1, 2, 3, 4 là do ta bịa ra. One-hot cho mỗi hướng một trọng số riêng.", "correct": true },
      { "text": "Các con số quá nhỏ, cần nhân lên cho cùng thang với diện tích", "explanation": "Đổi thang không sửa được chuyện thứ tự bịa ra. Nhân 100 thì bốn hướng vẫn thẳng hàng và cách đều." },
      { "text": "Phải dùng 0, 1, 2, 3 thay vì bắt đầu từ 1", "explanation": "Trừ đi 1 chỉ làm bias thay đổi. Vấn đề về thứ tự vẫn còn nguyên." }
    ]
  },
  {
    "id": "cot-hoan-tien",
    "prompt": "Bạn dự đoán đơn hàng nào sẽ bị trả lại. Cột \"tiền đã hoàn\" làm AUC tăng từ 0,74 lên 0,99. Nên làm gì?",
    "options": [
      { "text": "Giữ lại, vì đặc trưng mạnh như vậy rất hiếm", "explanation": "Tiền chỉ được hoàn sau khi đơn đã bị trả. Lúc cần dự đoán thì cột này luôn bằng 0, và mô hình sẽ đoán không đơn nào bị trả." },
      { "text": "Lấy logarit cột này cho bớt lệch rồi mới dùng", "explanation": "Đổi hình dạng không làm mất thông tin rò rỉ. Mọi đơn có giá trị khác 0 vẫn là đơn bị trả." },
      { "text": "Bỏ cột đó, vì nó chỉ có giá trị sau khi đơn đã bị trả", "explanation": "Đúng. Đây là thông tin của tương lai. AUC 0,99 trên giấy sẽ thành vô dụng khi chạy thật.", "correct": true },
      { "text": "Giữ lại nhưng tăng regularization để mô hình không phụ thuộc quá nhiều", "explanation": "Regularization làm trọng số nhỏ đi chứ không làm cột đó xuất hiện sớm hơn. Khi chạy thật nó vẫn chưa có." }
    ]
  },
  {
    "id": "log-gia",
    "prompt": "Mô hình dự đoán log của giá. Trọng số của cột \"có ban công\" là 0,03. Diễn giải nào đúng?",
    "options": [
      { "text": "Ban công làm giá tăng thêm 0,03 triệu, tức 30 nghìn đồng, ở mọi căn nhà", "explanation": "Đó là cách đọc khi dự đoán thẳng giá. Ở đây cộng 0,03 vào log của giá nghĩa là nhân giá lên." },
      { "text": "Có ban công thì giá cao hơn khoảng 3%, khi các đặc trưng khác giữ nguyên", "explanation": "Đúng. $e^{0{,}03} \\approx 1{,}0305$, và hệ số nhân này áp dụng cho mọi mức giá.", "correct": true },
      { "text": "Ban công giải thích được 3% phương sai của giá trên tập huấn luyện", "explanation": "Tỉ lệ phương sai được giải thích là $R^2$, tính cho cả mô hình, không đọc ra từ một trọng số." },
      { "text": "Trong số những căn đắt tiền, xác suất gặp một căn có ban công là 3%", "explanation": "Trọng số không phải xác suất. Nó cho biết dự đoán thay đổi ra sao khi cột đổi từ 0 sang 1." }
    ]
  },
  {
    "id": "chuan-hoa-truoc",
    "prompt": "Đồng nghiệp chuẩn hóa toàn bộ bảng dữ liệu, rồi chia train/test, rồi huấn luyện. Điểm test có đáng tin không?",
    "options": [
      { "text": "Có, vì chuẩn hóa không dùng tới nhãn nên không có gì rò rỉ", "explanation": "Rò rỉ không chỉ tới từ nhãn. Trung bình và độ lệch chuẩn đã được tính có cả tập test, nên mô hình được biết trước phân phối của dữ liệu mới." },
      { "text": "Có, miễn là tập test đủ lớn để không lệch khỏi trung bình chung", "explanation": "Tập test càng lớn thì càng ảnh hưởng nhiều tới trung bình chung. Kích thước không chữa được lỗi quy trình." },
      { "text": "Không hẳn: tập test đã góp phần tạo ra phép biến đổi", "explanation": "Đúng. Phải chia trước, rồi mới `fit` bộ chuẩn hóa trên train. Với chuẩn hóa thì sai lệch thường nhỏ, nhưng cùng thói quen đó với target encoding hay chọn đặc trưng thì sai lệch rất lớn.", "correct": true },
      { "text": "Không, vì phải chuẩn hóa riêng tập test bằng trung bình của chính tập test", "explanation": "Làm vậy thì cùng một căn nhà nhận hai con số khác nhau ở train và ở test. Phải dùng lại các con số của tập huấn luyện." }
    ]
  }
]
```

### Bài coding: thời gian trên vòng tròn

Viết `vong_tron(t, chu_ky)` trả về mảng $(n, 2)$ gồm sin và cos theo công thức (5). Rồi kiểm tra: 23 giờ phải gần 1 giờ sáng hơn là gần 19 giờ.

````solution
```python
import numpy as np


def vong_tron(t: np.ndarray, chu_ky: float) -> np.ndarray:
    goc = 2 * np.pi * t / chu_ky
    return np.stack([np.sin(goc), np.cos(goc)], axis=1)


a, b, c = vong_tron(np.array([23, 1, 19]), 24)
print("23h tới 1h: ", round(float(np.linalg.norm(a - b)), 3))
print("23h tới 19h:", round(float(np.linalg.norm(a - c)), 3))
```

```output
23h tới 1h:  0.518
23h tới 19h: 1.0
```

Chỉ dùng sin thì không đủ: 3 giờ sáng và 9 giờ sáng có cùng giá trị sin. Cần cả hai tọa độ mới xác định được một điểm trên vòng tròn.
````

Luyện thêm có chấm tự động: [one-hot](/practice/one-hot), [target encoding không rò rỉ](/practice/ma-hoa-muc-tieu), [TF-IDF cho chữ](/practice/tf-idf), [điền ô trống theo nhóm](/practice/dien-theo-nhom). Tiếp theo là ba cách phân loại dựa trên ba ý tưởng khác hẳn nhau: [KNN, naive Bayes và SVM](/lesson/knn-naive-bayes-svm).
