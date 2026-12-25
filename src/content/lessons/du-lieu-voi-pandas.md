## Trực giác

Hãy hình dung một nhóm xây mô hình dự đoán giá thuê căn hộ. Trên tập kiểm tra, sai số trung bình là 40 triệu đồng mỗi tháng, trong khi phần lớn căn hộ có giá thuê dưới 30 triệu. Họ thử ba kiến trúc mô hình trong hai tuần, sai số không giảm. Cuối cùng có người vẽ biểu đồ diện tích và thấy vài căn hộ rộng 8.500 m². Người nhập liệu đã gõ `8500` thay vì `85.00`.

Không mô hình nào sửa được dữ liệu sai giúp bạn. Vì vậy trước khi huấn luyện, ML Engineer luôn làm **EDA** (exploratory data analysis, khám phá dữ liệu): đặt câu hỏi cho dữ liệu bằng thống kê và biểu đồ. Bốn câu hỏi đầu tiên hầu như không đổi giữa các dự án:

1. **Một hàng là gì?** Một căn hộ, một lần đăng tin, hay một lần xem nhà? Có hàng nào trùng không?
2. **Cột nào thiếu dữ liệu, và vì sao thiếu?**
3. **Giá trị nào vô lý?** Diện tích âm, tuổi 999, ngày sinh ở tương lai.
4. **Các cột liên hệ với nhau và với nhãn ra sao?** Có cột nào biết trước đáp án không?

Công cụ để trả lời là **pandas**. Đối tượng chính của nó, **DataFrame**, là một bảng có tên cột, mỗi cột có kiểu dữ liệu riêng. Có thể xem nó như nhiều mảng NumPy một chiều cùng độ dài, chung một bộ nhãn hàng gọi là **index**. Một cột đơn lẻ gọi là **Series**.

## Nền tảng toán học

### Trung bình dễ bị kéo lệch, trung vị thì không

Cho cột $\mathbf{x} \in \mathbb{R}^{n}$. Trung bình và độ lệch chuẩn mẫu là

$$
\bar{x} = \frac{1}{n} \sum_{i=1}^{n} x_i,
\qquad
s = \sqrt{\frac{1}{n-1} \sum_{i=1}^{n} (x_i - \bar{x})^2}
\tag{1}
$$

- $\mathbf{x}$: $(n)$; $\bar{x}, s$: vô hướng. pandas chia cho $n - 1$, khác với mặc định của NumPy.

**Trung vị** (median) là giá trị đứng giữa sau khi sắp xếp. Với năm căn hộ rộng 45, 60, 70, 80, 85 m², cả trung bình (68) lẫn trung vị (70) đều hợp lý. Đổi 85 thành 8500 thì trung bình nhảy lên 1751, còn trung vị vẫn là 70. Cần làm hỏng gần một nửa số dữ liệu mới kéo được trung vị đi tùy ý; với trung bình, một giá trị là đủ.

### Tìm outlier bằng IQR, và vì sao luật 3 sigma hay thất bại

**Outlier** là giá trị nằm xa hẳn phần còn lại. Cách quen thuộc là tính z-score $z_i = (x_i - \bar{x})/s$ rồi loại điểm có $\lvert z_i \rvert > 3$. Cách này có một điểm yếu: outlier làm tăng chính $\bar{x}$ và $s$ dùng để phát hiện nó. Có thể chứng minh rằng với mọi bộ dữ liệu $n$ điểm,

$$
\max_i \lvert z_i \rvert \le \frac{n - 1}{\sqrt{n}}
\tag{2}
$$

Vì sao? Đặt $e$ là độ lệch của điểm xa nhất so với $\bar{x}$. Tổng mọi độ lệch bằng 0, nên $n - 1$ điểm còn lại có tổng độ lệch là $-e$. Theo bất đẳng thức Cauchy-Schwarz, tổng bình phương của chúng ít nhất là $e^2/(n-1)$. Do đó $(n-1)s^2 \ge e^2 + e^2/(n-1) = e^2 n/(n-1)$, và rút $\lvert e \rvert / s$ ra được (2).

Với $n = 10$, vế phải bằng khoảng 2,85. Nghĩa là trong 10 điểm, **không điểm nào** vượt được ngưỡng 3, dù nó lớn tới một tỉ. Quy tắc dựa trên tứ phân vị ổn định hơn. Gọi $Q_1$, $Q_3$ là các mốc 25% và 75%. Một điểm bị nghi là outlier khi nó nằm ngoài khoảng sau:

$$
\operatorname{IQR} = Q_3 - Q_1,
\qquad
x_i \notin \big[\, Q_1 - 1.5 \operatorname{IQR}, \; Q_3 + 1.5 \operatorname{IQR} \,\big]
\tag{3}
$$

- $Q_1, Q_3, \operatorname{IQR}$: vô hướng, tính riêng cho từng cột.

Quy tắc (3) chỉ **đánh dấu** điểm cần xem lại. Một căn penthouse giá 200 triệu là dữ liệu thật, và xóa nó đi là dạy mô hình rằng penthouse không tồn tại.

### Group by là chia tập chỉ số

Một cột phân loại chia các hàng thành những nhóm rời nhau. Gọi $I_g$ là tập chỉ số hàng thuộc nhóm $g$, trung bình của nhóm và trung bình chung liên hệ với nhau qua

$$
\bar{x}_g = \frac{1}{\lvert I_g \rvert} \sum_{i \in I_g} x_i,
\qquad
\bar{x} = \sum_{g} \frac{\lvert I_g \rvert}{n} \, \bar{x}_g
\tag{4}
$$

- $\bar{x}_g$: vô hướng cho mỗi nhóm. Gom cả $G$ nhóm lại được vector shape $(G)$.

Trung bình chung là trung bình **có trọng số** của các nhóm. Lấy trung bình cộng đơn giản của các $\bar{x}_g$ chỉ đúng khi mọi nhóm to bằng nhau. Đây là lỗi thường gặp khi tổng hợp báo cáo hai lần.

### Tương quan chỉ đo quan hệ đường thẳng

$$
r = \frac{\sum_{i=1}^{n} (x_i - \bar{x})(y_i - \bar{y})}{\sqrt{\sum_{i=1}^{n} (x_i - \bar{x})^2} \, \sqrt{\sum_{i=1}^{n} (y_i - \bar{y})^2}} \in [-1, 1]
\tag{5}
$$

- $\mathbf{x}, \mathbf{y}$: $(n)$; $r$: vô hướng.

$r = 0$ không có nghĩa là hai biến không liên quan: với $x$ đối xứng quanh 0 và $y = x^2$, $r$ bằng 0 dù $y$ được quyết định hoàn toàn bởi $x$. Luôn vẽ biểu đồ phân tán trước khi tin vào một con số tương quan.

## Trực quan hóa và video

![Bốn biểu đồ EDA. Giá thuê lệch phải với đuôi dài; log của giá thuê gần đối xứng; diện tích và giá tăng cùng nhau nhưng có vài điểm diện tích lớn gấp 100 lần; tỉ lệ thiếu diện tích cao nhất ở nhóm giá rẻ.](/images/eda-thue-nha.svg)

Bốn biểu đồ này được vẽ bằng đoạn code ở mục [Bốn biểu đồ nên vẽ đầu tiên](#bon-bieu-do-nen-ve-dau-tien), trên dữ liệu mô phỏng 400 căn hộ. Đọc theo thứ tự trái sang phải, trên xuống dưới:

- **Giá thuê** lệch phải: đa số rẻ, một ít rất đắt. Trung bình cao hơn trung vị.
- **Log của giá thuê** gần đối xứng. Nhiều mô hình học nhãn dạng này dễ hơn, và sai số trên thang log có nghĩa là sai số theo phần trăm.
- **Diện tích và giá:** một cụm chính, cùng vài điểm nằm rất xa bên phải. Trục hoành dùng thang log; trên thang thường, các điểm đó ép cả cụm chính thành một vạch.
- **Tỉ lệ thiếu diện tích** không đều giữa các mức giá. Căn càng rẻ, người đăng càng hay bỏ trống. Dữ liệu thiếu kiểu này mang thông tin, nên xóa hết các hàng thiếu sẽ làm mẫu lệch về phía căn đắt.

**Tự thử:** copy đoạn code đó về máy và chạy với các thay đổi sau.

1. Bỏ `set_xscale("log")` ở biểu đồ thứ ba. Bạn còn thấy quan hệ giữa diện tích và giá không?
2. Đổi `bins=30` thành 5, rồi thành 200. Kết luận nào về hình dạng phân phối thay đổi theo?
3. Xóa mọi hàng thiếu diện tích rồi so sánh trung vị giá trước và sau.

### Video tham khảo

```video
{
  "title": "Pandas Tutorial (Part 1): Getting Started with Data Analysis",
  "source": "Corey Schafer",
  "youtubeId": "ZyhVh-qRZPA",
  "searchQuery": "Corey Schafer Python Pandas Tutorial Part 1 getting started with data analysis"
}
```

```video
{
  "title": "Quantiles and Percentiles, Clearly Explained",
  "source": "StatQuest",
  "youtubeId": "IFKQLDmRK0Y",
  "searchQuery": "StatQuest Quantiles and Percentiles Clearly Explained"
}
```

## Code thực hành

### Đọc và kiểm tra trước khi tin

File thật nằm trên đĩa và đọc bằng `pd.read_csv("rent.csv")`. Ở đây ta nhúng nội dung vào chuỗi để chạy được ngay.

```python title="Bốn câu hỏi đầu tiên cho một bảng"
import io

import pandas as pd

CSV = """id,district,area,rooms,price
1,Q1,45,1,18
2,q1 ,60,2,25
3,Thủ Đức,70,2,12
4,Thủ Đức,,2,11.5
5,Q7,80,3,20 triệu
5,Q7,80,3,20 triệu
6,Q7,8500,3,22
7,Thủ Đức,55,1,9
8,,65,2,14
"""

df = pd.read_csv(io.StringIO(CSV))  # StringIO giả làm một file
print("shape:", df.shape)  # (số hàng, số cột)
print("số hàng trùng hoàn toàn:", df.duplicated().sum())
print("số ô thiếu:", df.isna().sum().to_dict())
print("price là số?", pd.api.types.is_numeric_dtype(df["price"]))
print("các quận:", df["district"].unique().tolist())
print(df["area"].describe().round(1).to_string())  # thống kê nhanh
```

```output
shape: (9, 5)
số hàng trùng hoàn toàn: 1
số ô thiếu: {'id': 0, 'district': 1, 'area': 1, 'rooms': 0, 'price': 0}
price là số? False
các quận: ['Q1', 'q1 ', 'Thủ Đức', 'Q7', nan]
count       8.0
mean     1119.4
std      2982.2
min        45.0
25%        58.8
50%        67.5
75%        80.0
max      8500.0
```

Chỉ vài dòng đã lộ ra năm vấn đề: một hàng trùng, hai ô thiếu, cột giá bị đọc thành chữ vì có ô ghi "20 triệu", "Q1" và "q1 " bị coi là hai quận, và `max` của diện tích lớn gấp hơn 100 lần trung vị.

### Làm sạch bằng một hàm có đếm

```python title="Mỗi bước làm sạch đều báo cáo nó đã sửa gì"
import io

import pandas as pd

CSV = """id,district,area,rooms,price
1,Q1,45,1,18
2,q1 ,60,2,25
3,Thủ Đức,70,2,12
4,Thủ Đức,,2,11.5
5,Q7,80,3,20 triệu
5,Q7,80,3,20 triệu
6,Q7,8500,3,22
7,Thủ Đức,55,1,9
8,,65,2,14
"""


def clean(raw: pd.DataFrame) -> pd.DataFrame:
    """Trả về bảng mới đã làm sạch, không sửa bảng gốc."""
    df = raw.drop_duplicates()  # bỏ hàng trùng hoàn toàn
    print("bỏ hàng trùng:", len(raw) - len(df))

    # Chuỗi: cắt khoảng trắng, thống nhất hoa thường, gắn nhãn ô thiếu
    district = df["district"].str.strip().str.title().fillna("Không rõ")

    # Giá: lấy phần số đầu tiên trong chuỗi rồi đổi sang float
    number = df["price"].str.extract(r"(\d+(?:\.\d+)?)", expand=False)
    price = number.astype("float64")

    # Diện tích vô lý: coi như thiếu, để bước sau quyết định cách điền
    bad_area = df["area"] > 1000
    print("diện tích vô lý:", bad_area.sum())
    area = df["area"].mask(bad_area)  # chỗ True trở thành NaN

    return df.assign(district=district, price=price, area=area)


df = clean(pd.read_csv(io.StringIO(CSV)))
print(df.to_string(index=False))
```

```output
bỏ hàng trùng: 1
diện tích vô lý: 1
 id district  area  rooms  price
  1       Q1  45.0      1   18.0
  2       Q1  60.0      2   25.0
  3  Thủ Đức  70.0      2   12.0
  4  Thủ Đức   NaN      2   11.5
  5       Q7  80.0      3   20.0
  6       Q7   NaN      3   22.0
  7  Thủ Đức  55.0      1    9.0
  8 Không rõ  65.0      2   14.0
```

Ngưỡng 1000 m² đến từ hiểu biết về căn hộ cho thuê, không phải từ thống kê. Kiến thức nghiệp vụ như vậy thường đáng tin hơn mọi quy tắc tự động.

### Group by từ đầu, đối chiếu với pandas

```python title="Công thức (4) bằng NumPy và bằng groupby"
import numpy as np
import pandas as pd

df = pd.DataFrame(
    {
        "district": ["Q1", "Q1", "Q7", "Q7", "Q7", "Thủ Đức"],
        "price": [18.0, 26.0, 20.0, 22.0, 24.0, 9.0],
    }
)

# Từ đầu: đổi tên nhóm thành số 0..G-1, rồi cộng dồn theo nhóm
names, group = np.unique(df["district"].to_numpy(str), return_inverse=True)
count = np.bincount(group)  # |I_g|, shape: (G,)
total = np.bincount(group, weights=df["price"])  # tổng, shape: (G,)
group_mean = total / count
print(dict(zip(names.tolist(), group_mean.tolist())))

# pandas: chia nhóm, tính nhiều thống kê cùng lúc, đặt tên cột kết quả
table = df.groupby("district")["price"].agg(n="size", mean="mean")
print(table.to_string())
print("khớp:", np.allclose(table["mean"], group_mean))

# Trung bình chung là trung bình CÓ TRỌNG SỐ của các nhóm
print("trung bình chung:", round(df["price"].mean(), 3))
print("có trọng số:", round((group_mean * count).sum() / count.sum(), 3))
print("không trọng số (sai):", round(group_mean.mean(), 3))
```

```output
{'Q1': 22.0, 'Q7': 22.0, 'Thủ Đức': 9.0}
          n  mean
district         
Q1        2  22.0
Q7        3  22.0
Thủ Đức   1   9.0
khớp: True
trung bình chung: 19.833
có trọng số: 19.833
không trọng số (sai): 17.667
```

### Outlier: z-score so với IQR

```python title="Công thức (2) và (3) trên 10 điểm"
import numpy as np
import pandas as pd

area = pd.Series([45, 50, 55, 60, 62, 65, 70, 75, 80, 8500.0])  # n = 10

z = (area - area.mean()) / area.std()  # Series.std chia cho n - 1
print("z lớn nhất:", round(z.max(), 4))
print("chặn trên:", round((len(area) - 1) / np.sqrt(len(area)), 4))
print("3 sigma bắt được:", area[z.abs() > 3].tolist())

q1, q3 = area.quantile([0.25, 0.75])  # mốc 25% và 75%
iqr = q3 - q1
outside = (area < q1 - 1.5 * iqr) | (area > q3 + 1.5 * iqr)  # | là "hoặc"
print("IQR bắt được:", area[outside].tolist())
```

```output
z lớn nhất: 2.846
chặn trên: 2.846
3 sigma bắt được: []
IQR bắt được: [8500.0]
```

### Điền giá trị thiếu mà không nhìn trộm tập kiểm tra

Giá trị dùng để điền là một **tham số học từ dữ liệu**, giống như trọng số của mô hình. Nó chỉ được tính từ tập train.

```python title="Học trung vị trên train, dùng cho cả hai tập"
import numpy as np
import pandas as pd
from sklearn.impute import SimpleImputer

train = pd.DataFrame({"area": [45.0, 60.0, np.nan, 80.0]})
test = pd.DataFrame({"area": [np.nan, 200.0, 220.0]})

median = train["area"].median()  # bỏ qua NaN, chỉ dùng train
for part in (train, test):
    part["area_missing"] = part["area"].isna()  # giữ dấu vết đã thiếu
    part["area_filled"] = part["area"].fillna(median)
print("trung vị của train:", median)
print(test.to_string(index=False))

# scikit-learn: fit trên train, transform trên test
imputer = SimpleImputer(strategy="median").fit(train[["area"]])
filled = imputer.transform(test[["area"]])[:, 0]  # shape: (3,)
print("khớp sklearn:", np.allclose(filled, test["area_filled"]))
```

```output
trung vị của train: 60.0
 area  area_missing  area_filled
  NaN          True         60.0
200.0         False        200.0
220.0         False        220.0
khớp sklearn: True
```

Cột `area_missing` cho mô hình biết giá trị nào là thật, giá trị nào được điền. Khi việc thiếu mang thông tin, như ở biểu đồ thứ tư, cột này thường hữu ích.

### Gộp bảng có kiểm tra

```python title="validate chặn việc nhân bản hàng"
import pandas as pd

rent = pd.DataFrame({"id": [1, 2, 3], "district": ["Q1", "Q7", "Q1"]})
info = pd.DataFrame(
    {"district": ["Q1", "Q7", "Q1"], "metro": [True, False, True]}
)  # bảng tra cứu bị trùng dòng Q1

bad = rent.merge(info, on="district", how="left")
print("trước:", len(rent), "hàng | sau:", len(bad), "hàng")

try:
    rent.merge(info, on="district", how="left", validate="many_to_one")
except pd.errors.MergeError as error:
    print("Bị chặn:", type(error).__name__)

lookup = info.drop_duplicates("district")  # sửa bảng tra cứu trước
good = rent.merge(lookup, on="district", how="left", validate="many_to_one")
print("sau khi sửa:", len(good), "hàng")
```

```output
trước: 3 hàng | sau: 5 hàng
Bị chặn: MergeError
sau khi sửa: 3 hàng
```

### Bốn biểu đồ nên vẽ đầu tiên

**matplotlib** là thư viện vẽ nền tảng. `plt.subplots(2, 2)` tạo một hình gồm bốn khung, mỗi khung là một đối tượng `ax` với các hàm vẽ riêng.

```python no-run title="EDA cho dữ liệu thuê nhà mô phỏng"
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

rng = np.random.default_rng(7)
n = 400
area = rng.normal(65, 18, n).clip(20)  # m2, không nhỏ hơn 20
noise = rng.normal(0, 0.35, n)
price = np.exp(1.2 + 0.022 * area + noise)  # triệu đồng mỗi tháng
df = pd.DataFrame({"area": area, "price": price})

# Cài lỗi giống thực tế: căn rẻ hay thiếu diện tích, vài căn sai đơn vị
df["quartile"] = pd.qcut(df["price"], 4, labels=["Q1", "Q2", "Q3", "Q4"])
rates = {"Q1": 0.35, "Q2": 0.15, "Q3": 0.08, "Q4": 0.03}
missing_rate = df["quartile"].map(rates).astype(float)
df.loc[rng.random(n) < missing_rate, "area"] = np.nan
df.loc[rng.choice(n, 5, replace=False), "area"] *= 100

fig, axes = plt.subplots(2, 2, figsize=(7, 6.6), layout="constrained")
axes[0, 0].hist(df["price"], bins=30)
axes[0, 0].set(title="Giá thuê (triệu)", ylabel="số căn")

axes[0, 1].hist(np.log(df["price"]), bins=30)
axes[0, 1].set(title="Log của giá thuê")

axes[1, 0].scatter(df["area"], df["price"], s=12, alpha=0.6)
axes[1, 0].set_xscale("log")  # để cụm chính không bị ép lại
axes[1, 0].set(title="Diện tích (m²) và giá", ylabel="giá (triệu)")

rate = df.groupby("quartile", observed=True)["area"].apply(
    lambda column: column.isna().mean() * 100  # phần trăm ô thiếu
)
axes[1, 1].bar(rate.index.astype(str), rate)
axes[1, 1].set(title="% thiếu diện tích", xlabel="nhóm giá, rẻ → đắt")

fig.savefig("eda.svg")
```

## Bẫy thường gặp trong production

### Data leakage khi tiền xử lý trên toàn bộ dữ liệu

Gọi `df["area"].fillna(df["area"].median())` rồi mới chia train/test nghĩa là tập test đã góp phần tạo ra dữ liệu train. **Data leakage** là khi mô hình được thấy thông tin mà lúc dự đoán thật nó không có. Với trung vị thì mức rò rỉ thường nhỏ, nhưng cùng thói quen đó với **target encoding** (thay tên quận bằng giá trung bình của quận) thì điểm đánh giá có thể đẹp hơn hẳn thực tế. Quy tắc: chia tập trước, `fit` trên train, `transform` ở mọi nơi khác.

### Hai chuỗi tiếng Việt trông giống hệt mà khác nhau

```python title="NFC và NFD"
import unicodedata

import pandas as pd

composed = unicodedata.normalize("NFC", "Thủ Đức")  # chữ có dấu là 1 ký tự
decomposed = unicodedata.normalize("NFD", "Thủ Đức")  # dấu tách riêng
print(composed, decomposed, "| bằng nhau:", composed == decomposed)
print("độ dài:", len(composed), len(decomposed))

s = pd.Series([composed, decomposed])
print("số nhóm:", s.nunique(), "->", s.str.normalize("NFC").nunique())
```

```output
Thủ Đức Thủ Đức | bằng nhau: False
độ dài: 7 10
số nhóm: 2 -> 1
```

Tên file trên một số máy macOS và văn bản trích từ PDF là những nguồn hay có dạng NFD. Hậu quả là `groupby` tách một quận thành hai và `merge` mất hàng. Chuẩn hóa về NFC ngay khi đọc dữ liệu.

### Hàng biến mất trong groupby và phép gán không có tác dụng

- `df.groupby("district")` mặc định **bỏ hẳn** các hàng có `district` bị thiếu. Tổng theo nhóm khi đó nhỏ hơn tổng chung mà không có cảnh báo. Dùng `dropna=False`, hoặc gắn nhãn "Không rõ" như hàm `clean` ở trên.
- `df[df["area"] > 1000]["area"] = 0` không sửa `df`. Từ pandas 3, phép chọn đầu tiên luôn cho ra một bảng tách biệt, nên bạn chỉ sửa bảng tạm. Viết `df.loc[df["area"] > 1000, "area"] = 0`.

### Ép kiểu lỗi thành NaN rồi quên đếm

`pd.to_numeric(col, errors="coerce")` biến mọi ô không đọc được thành NaN. Một ngày đẹp trời, hệ thống nguồn đổi dấu thập phân từ `12.5` sang `12,5`, toàn bộ cột thành NaN, bước điền trung vị lấp đầy bằng một hằng số cũ, và mô hình vẫn chạy bình thường với một đặc trưng đã chết. Luôn so số NaN trước và sau khi ép kiểu, dừng pipeline nếu tăng quá ngưỡng.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "hang-tang",
    "prompt": "Bảng giao dịch có 1.000.000 hàng. Sau `tx.merge(customers, on=\"customer_id\", how=\"left\")` còn 1.030.000 hàng, và tổng doanh thu tăng 3%. Nguyên nhân?",
    "options": [
      { "text": "Left join tự thêm hàng cho khách hàng chưa có giao dịch", "explanation": "Left join chỉ giữ các khóa của bảng bên trái. Khách không có giao dịch sẽ không xuất hiện; đó là hành vi của right join hoặc outer join." },
      { "text": "Bảng `customers` có một số `customer_id` lặp lại", "explanation": "Đúng. Mỗi giao dịch của khách bị lặp được ghép với từng dòng trùng, nên cả hàng lẫn doanh thu bị nhân lên. `validate=\"many_to_one\"` sẽ báo lỗi ngay.", "correct": true },
      { "text": "Có `customer_id` bị thiếu trong bảng giao dịch", "explanation": "Hàng có khóa bị thiếu vẫn được left join giữ lại. Số hàng chỉ tăng nếu bảng bên phải khớp khóa đó nhiều hơn một lần." }
    ]
  },
  {
    "id": "simpson",
    "prompt": "Trên toàn bộ dữ liệu, tương quan giữa diện tích và giá là $r = -0.3$. Nhưng trong từng quận, $r$ đều khoảng $+0.8$. Diễn giải nào hợp lý?",
    "options": [
      { "text": "Một trong hai phép tính sai, vì tương quan chung phải nằm giữa các tương quan trong nhóm", "explanation": "Không có quy tắc đó. Trung bình chung là trung bình có trọng số của các nhóm, còn tương quan thì không." },
      { "text": "Diện tích không ảnh hưởng tới giá, vì vậy có thể bỏ cột này", "explanation": "Trong từng quận quan hệ rất mạnh. Bỏ cột diện tích là bỏ đi một tín hiệu tốt." },
      { "text": "Quận trung tâm có căn nhỏ nhưng đắt, quận xa có căn lớn nhưng rẻ", "explanation": "Đúng. Khác biệt giữa các quận lấn át quan hệ bên trong từng quận. Đây là nghịch lý Simpson, và nó cho thấy cần đưa quận vào phân tích.", "correct": true },
      { "text": "Cần nhiều dữ liệu hơn để $r$ chung chuyển sang dương", "explanation": "Thêm dữ liệu cùng phân phối chỉ làm ước lượng $-0.3$ chắc chắn hơn. Vấn đề nằm ở cấu trúc nhóm." }
    ]
  },
  {
    "id": "luong-thieu",
    "prompt": "Cột `income` thiếu 25%. Khách thiếu `income` có tỉ lệ vỡ nợ cao gấp đôi. Cách xử lý nào hợp lý nhất cho mô hình dự đoán vỡ nợ?",
    "options": [
      { "text": "Xóa mọi hàng thiếu `income`", "explanation": "Mất 25% dữ liệu, lại đúng vào nhóm rủi ro cao. Khi chạy thật, khách thiếu `income` vẫn tới và mô hình chưa từng thấy ai như họ." },
      { "text": "Điền trung vị của tập train và thêm cột đánh dấu đã thiếu", "explanation": "Đúng. Mô hình giữ được mọi hàng, và cột đánh dấu cho nó học rằng việc bỏ trống `income` là một tín hiệu rủi ro.", "correct": true },
      { "text": "Điền trung bình của toàn bộ dữ liệu, gồm cả tập test", "explanation": "Có hai vấn đề: thông tin tập test rò rỉ vào train, và dấu vết của việc thiếu bị xóa mất." },
      { "text": "Điền 0", "explanation": "Số 0 là một mức thu nhập có nghĩa. Mô hình tuyến tính sẽ coi các khách này là người không có thu nhập, và không phân biệt được với người thật sự có thu nhập bằng 0." }
    ]
  },
  {
    "id": "ba-sigma",
    "prompt": "Một hệ thống giám sát kiểm tra từng nhóm 8 cảm biến, báo động khi có cảm biến với $\\lvert z \\rvert > 3$ (độ lệch chuẩn mẫu, tính trong chính nhóm đó). Suốt một năm không có báo động nào, kể cả khi một cảm biến hỏng trả về 99999. Vì sao?",
    "options": [
      { "text": "Với $n = 8$, $\\lvert z \\rvert$ không thể vượt $7/\\sqrt{8} \\approx 2.47$", "explanation": "Đúng, theo bất đẳng thức (2). Báo động này về mặt toán học không bao giờ kêu. Dùng quy tắc IQR, hoặc tính trung bình và độ lệch chuẩn từ dữ liệu lịch sử bình thường.", "correct": true },
      { "text": "99999 vượt quá giới hạn của `float64`", "explanation": "`float64` biểu diễn được tới khoảng $10^{308}$." },
      { "text": "z-score chỉ dùng được cho dữ liệu phân phối chuẩn", "explanation": "z-score tính được cho mọi dữ liệu. Phân phối chuẩn chỉ cần khi muốn diễn giải ngưỡng 3 thành xác suất 0,3%." }
    ]
  }
]
```

### Bài tập

Căn hộ ở các quận khác nhau có diện tích điển hình khác nhau, nên điền một trung vị chung là khá thô. Viết hai hàm:

- `fit_medians(train, group, column)`: học trung vị của từng nhóm và trung vị chung, chỉ từ `train`.
- `fill(df, medians, overall, group, column)`: trả về bảng mới, điền ô thiếu bằng trung vị của nhóm. Nhóm chưa từng thấy trong `train` thì dùng trung vị chung.

Kiểm tra rằng `df` gốc không bị sửa.

````solution title="Lời giải"
`Series.map` tra từng tên nhóm trong bảng trung vị. Nhóm lạ cho kết quả NaN, nên một lần `fillna` nữa với trung vị chung sẽ xử lý nốt.

```python title="Điền giá trị thiếu theo nhóm"
import numpy as np
import pandas as pd


def fit_medians(
    train: pd.DataFrame, group: str, column: str
) -> tuple[pd.Series, float]:
    """Học trung vị theo nhóm và trung vị chung từ tập train."""
    return train.groupby(group)[column].median(), train[column].median()


def fill(
    df: pd.DataFrame, medians: pd.Series, overall: float,
    group: str, column: str,
) -> pd.DataFrame:
    """Điền ô thiếu; nhóm lạ dùng trung vị chung."""
    by_group = df[group].map(medians).fillna(overall)  # shape: (n,)
    return df.assign(**{column: df[column].fillna(by_group)})


train = pd.DataFrame(
    {
        "district": ["Q1", "Q1", "Q7", "Q7", "Q7"],
        "area": [40.0, 50.0, 80.0, np.nan, 90.0],
    }
)
test = pd.DataFrame(
    {"district": ["Q1", "Q7", "Q9"], "area": [np.nan, np.nan, np.nan]}
)

medians, overall = fit_medians(train, "district", "area")
filled = fill(test, medians, overall, "district", "area")
print(filled.to_string(index=False))
print("test gốc còn thiếu:", test["area"].isna().sum())
```

```output
district  area
      Q1  45.0
      Q7  85.0
      Q9  65.0
test gốc còn thiếu: 3
```

Trong thực tế nên đặt thêm ngưỡng số mẫu tối thiểu: nhóm chỉ có một hai căn hộ thì trung vị của nó không đáng tin, và trung vị chung là lựa chọn an toàn hơn.
````

### Mang theo sang bài sau

- Nhìn dữ liệu trước khi nhìn mô hình. Bốn biểu đồ đầu tiên thường đáng giá hơn một tuần tinh chỉnh.
- Mọi con số tính ra từ dữ liệu (trung vị, trung bình, độ lệch chuẩn) chỉ được học từ tập train.
- Mỗi bước làm sạch phải đếm được nó đã thay đổi bao nhiêu hàng.

Bài tiếp theo, [Hệ sinh thái MLE và dự án tái lập được](/lesson/he-sinh-thai-mle), đưa những đoạn code này vào một dự án mà người khác chạy lại được.
