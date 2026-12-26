## Trực giác

Một nhóm xây mô hình đoán giá thuê căn hộ. Mô hình đoán lệch trung bình 40 triệu mỗi tháng, trong khi phần lớn căn có giá thuê dưới 30 triệu. Họ thử ba loại mô hình trong hai tuần, kết quả vẫn vậy. Cuối cùng có người vẽ thử biểu đồ diện tích, và thấy vài căn hộ rộng 8.500 m². Người nhập liệu đã gõ `8500` thay vì `85.00`.

Hai tuần làm việc, sửa trong năm phút. Không mô hình nào sửa được dữ liệu sai giúp bạn, nên trước khi huấn luyện bất cứ thứ gì, hãy ngồi xuống nhìn dữ liệu. Việc này có tên riêng là **EDA** (exploratory data analysis, khám phá dữ liệu). Bốn câu hỏi đầu tiên gần như dự án nào cũng giống nhau:

1. **Một hàng là gì?** Một căn hộ, một tin đăng, hay một lượt xem? Có hàng nào bị trùng không?
2. **Cột nào thiếu dữ liệu, và vì sao thiếu?**
3. **Giá trị nào vô lý?** Diện tích âm, 999 tuổi, ngày sinh ở tương lai.
4. **Các cột liên hệ với nhau ra sao?** Có cột nào biết trước đáp án không?

Công cụ để trả lời là **pandas**. Nếu bạn từng dùng Excel thì đã quen với thứ chính của nó: **DataFrame**, một cái bảng có tên cột. Khác Excel ở chỗ mọi thao tác đều là code, nên tháng sau có file mới chỉ cần chạy lại, và ai cũng xem lại được bạn đã làm gì. Lấy riêng một cột ra thì được một **Series**. Nhãn của các hàng gọi là **index**. Bên dưới, mỗi cột là một mảng NumPy như ở [bài trước](/lesson/numpy-va-vectorization).

```video
{
  "title": "Làm Quen với Pandas và DataFrame | Tự Học Data Science #1",
  "source": "CodeXplore",
  "youtubeId": "HPGYTWYM13s",
  "searchQuery": "CodeXplore Làm Quen với Pandas và DataFrame Tự Học Data Science 1",
  "length": "42:45",
  "lang": "vi",
  "note": "Làm quen với pandas và DataFrame từ đầu, bằng tiếng Việt."
}
```

## Nền tảng toán học

### Trung bình dễ bị kéo lệch, trung vị thì không

Năm căn hộ rộng 45, 60, 70, 80, 85 m². **Trung bình** là cộng hết rồi chia đều: 68. **Trung vị** (median) là căn đứng giữa sau khi xếp từ nhỏ tới lớn: 70. Hai con số gần nhau, cái nào cũng dùng được.

Giờ gõ nhầm 85 thành 8500. Trung bình nhảy lên 1.751. Trung vị vẫn là 70. Một người gõ sai là đủ làm hỏng trung bình, còn muốn làm hỏng trung vị thì phải sai gần một nửa số căn. Vì vậy khi nói về thu nhập hay giá nhà, báo chí nghiêm túc dùng trung vị.

Còn để đo dữ liệu tản mát tới đâu, ta dùng **độ lệch chuẩn**, đã gặp ở hai bài trước:

$$
\begin{aligned}
\bar{x} &= \frac{1}{n} \sum_{i=1}^{n} x_i \\[1.4em]
s &= \sqrt{\frac{1}{n-1} \sum_{i=1}^{n} (x_i - \bar{x})^2}
\end{aligned}
\tag{1}
$$

- $x_1, \dots, x_n$: các giá trị trong cột, $n$ là số hàng.
- $\bar{x}$ (đọc "x ngang") là trung bình, $s$ là độ lệch chuẩn. Cả hai là một con số. pandas chia cho $n - 1$, NumPy mặc định chia cho $n$.

### Tìm giá trị bất thường

**Outlier** là giá trị nằm xa hẳn phần còn lại. Cách hay được dạy là **luật 3 sigma**: tính $z_i = (x_i - \bar{x}) / s$, tức là xem điểm đó cách trung bình mấy độ lệch chuẩn, rồi nghi ngờ điểm nào có $\lvert z_i \rvert > 3$.

Nghe hợp lý, nhưng nó có một lỗ hổng: chính cái outlier khổng lồ làm $s$ phình to, nên chia cho $s$ xong thì nó trông lại bình thường. Người ta chứng minh được rằng với mọi bộ dữ liệu có $n$ điểm:

$$
\max_i \lvert z_i \rvert \le \frac{n - 1}{\sqrt{n}}
\tag{2}
$$

Với $n = 10$, vế phải khoảng 2,85. Nghĩa là trong 10 điểm, **không điểm nào** vượt nổi mức 3, dù nó lớn tới một tỉ. Cái chuông báo động này không bao giờ kêu.

**Vì sao có (2)?** Phần này đọc sau cũng được. Gọi $e$ là độ lệch của điểm xa nhất so với trung bình. Tổng mọi độ lệch luôn bằng 0, nên $n - 1$ điểm còn lại phải có tổng độ lệch là $-e$. Muốn tổng bình phương của chúng nhỏ nhất thì phải chia đều, mỗi điểm nhận $-e/(n-1)$, và tổng bình phương khi đó là $e^2/(n-1)$. Vậy:

$$
(n-1)\,s^2 \;\ge\; e^2 + \frac{e^2}{n-1} = \frac{n}{n-1}\,e^2
$$

Chuyển vế để có $\lvert e \rvert / s$, ta được đúng (2).

Cách ổn định hơn dùng **tứ phân vị**. Xếp dữ liệu từ nhỏ tới lớn: $Q_1$ là mốc mà 25% số điểm nằm dưới, $Q_3$ là mốc mà 75% số điểm nằm dưới. Khoảng giữa hai mốc là chỗ ở của một nửa dữ liệu. Điểm nào văng ra xa hơn 1,5 lần bề rộng đó thì đáng nghi. Tức là nằm ngoài đoạn từ $L$ tới $H$:

$$
\begin{aligned}
\operatorname{IQR} &= Q_3 - Q_1 \\
L &= Q_1 - 1{,}5 \operatorname{IQR} \\
H &= Q_3 + 1{,}5 \operatorname{IQR}
\end{aligned}
\tag{3}
$$

- $Q_1$, $Q_3$, $\operatorname{IQR}$, $L$, $H$: mỗi cột có một bộ riêng, đều là một con số.

Đáng nghi chưa phải là sai. Căn penthouse giá 200 triệu là dữ liệu thật. Xóa nó đi là dạy mô hình rằng penthouse không tồn tại.

### Gộp theo nhóm

"Giá trung bình của từng quận" là câu hỏi bạn sẽ viết hàng trăm lần. Ý tưởng: chia các hàng thành từng nhóm, tính trong từng nhóm, rồi ghép kết quả lại. pandas gọi việc này là `groupby`.

Có một cái bẫy số học hay gặp. Quận A có 1 căn giá 10 triệu, quận B có 9 căn giá 20 triệu. Trung bình của hai quận là $(10 + 20)/2 = 15$, nhưng trung bình của 10 căn là $(10 + 180)/10 = 19$. Muốn đi từ trung bình nhóm về trung bình chung thì phải nhân với cỡ nhóm:

$$
\bar{x} = \sum_{g} \frac{n_g}{n} \, \bar{x}_g
\tag{4}
$$

- $n_g$: số hàng của nhóm $g$. $\bar{x}_g$: trung bình của nhóm $g$. Gom cả $G$ nhóm lại thì được danh sách $(G)$ số.

### Tương quan

Diện tích tăng thì giá có tăng theo không? **Hệ số tương quan** $r$ trả lời bằng một số từ $-1$ tới $1$: gần 1 là cùng tăng cùng giảm, gần $-1$ là ngược chiều, gần 0 là không thấy quan hệ dạng đường thẳng.

$$
r = \frac{\sum_{i=1}^{n} (x_i - \bar{x})(y_i - \bar{y})}{\sqrt{\sum_{i=1}^{n} (x_i - \bar{x})^2} \, \sqrt{\sum_{i=1}^{n} (y_i - \bar{y})^2}}
\tag{5}
$$

Đọc phần tử số: với mỗi căn, lấy độ lệch của diện tích nhân độ lệch của giá. Căn rộng hơn trung bình *và* đắt hơn trung bình thì tích dương. Cộng lại mà dương lớn thì hai cột đi cùng nhau. Mẫu số chỉ để ép kết quả về đoạn từ $-1$ tới $1$.

Để ý chữ "đường thẳng". Nếu $y = x^2$ và $x$ trải đều hai bên số 0, $r$ bằng đúng 0 dù biết $x$ là biết chắc $y$. Vì vậy luôn vẽ ra nhìn trước khi tin một con số tương quan.

## Trực quan hóa và video

![Bốn biểu đồ EDA. Giá thuê lệch phải với đuôi dài; log của giá thuê gần đối xứng; diện tích và giá tăng cùng nhau nhưng có vài điểm diện tích lớn gấp 100 lần; tỉ lệ thiếu diện tích cao nhất ở nhóm giá rẻ.](/images/eda-thue-nha.svg)

Bốn biểu đồ này vẽ từ 400 căn hộ mô phỏng, bằng đoạn code ở cuối phần Code thực hành. Đọc lần lượt:

- **Giá thuê.** Đa số rẻ, một ít rất đắt, nên biểu đồ kéo một cái đuôi dài sang phải. Trung bình cao hơn trung vị.
- **Log của giá thuê.** Lấy logarit thì cái đuôi thu lại, biểu đồ gần đối xứng. Nhiều mô hình học dạng này dễ hơn, và sai số trên thang log đọc được như sai số theo phần trăm.
- **Diện tích và giá.** Một đám chính, cùng vài điểm văng rất xa bên phải: chính là những căn bị gõ nhầm.
- **Tỉ lệ thiếu diện tích.** Căn càng rẻ thì người đăng càng hay bỏ trống. Bỏ trống ở đây cũng là một thông tin. Xóa hết các hàng thiếu thì dữ liệu còn lại nghiêng về phía căn đắt.

**Tự thử:** tới đoạn code đó, bấm **Sửa** rồi đổi từng thứ một.

1. Bỏ `set_xscale("log")` ở biểu đồ thứ ba. Còn thấy quan hệ giữa diện tích và giá không?
2. Đổi `bins=30` thành 5, rồi thành 200. Hình dạng thay đổi theo ra sao?
3. Xóa mọi hàng thiếu diện tích, rồi so trung vị giá trước và sau.

````solution title="Đáp án phần Tự thử"
1. Gần như không. Trục ngang phải kéo dài tới hơn 8.000 m² để chứa vài căn gõ nhầm, nên cả đám căn hộ thật bị ép thành một vệt dọc sát lề trái. Vài điểm lỗi đủ làm hỏng cả biểu đồ.
2. Với 5 cột thì chỉ còn thấy "nhiều căn rẻ, ít căn đắt", mất hết chi tiết. Với 200 cột thì mỗi cột chỉ có vài căn, biểu đồ lởm chởm và khó nhận ra hình dạng. Không có con số đúng duy nhất, nên hãy thử vài mức trước khi kết luận.
3. Thêm `print(df["price"].median(), df.dropna(subset=["area"])["price"].median())` vào cuối. Còn 333 trên 400 căn, và trung vị giá tăng từ 13,0 lên 13,9 triệu. Căn rẻ hay thiếu diện tích hơn, nên xóa hàng thiếu là lặng lẽ bỏ bớt căn rẻ.
````

```video
{
  "title": "Ứng dụng Python Siêu dễ: Làm Báo cáo & Phân tích Doanh số Bán hàng với Python, Pandas, và Matplotlib",
  "source": "BoringPPL - Xây dựng portfolio Data và Product",
  "youtubeId": "VH2JgqlN2so",
  "searchQuery": "BoringPPL - Xây dựng portfolio Data và Product Ứng dụng Python Siêu dễ: Làm Báo cáo & Phân tích Doanh số Bán hàng với Python, Pandas, và Matplotlib",
  "length": "38:50",
  "lang": "vi",
  "note": "Phân tích doanh số bán hàng với pandas và Matplotlib, một ví dụ sát với việc đi làm."
}
```

```video
{
  "title": "Python Pandas Tutorial (Part 1): Getting Started with Data Analysis - Installation and Loading Data",
  "source": "Corey Schafer",
  "youtubeId": "ZyhVh-qRZPA",
  "searchQuery": "Corey Schafer Python Pandas Tutorial (Part 1): Getting Started with Data Analysis - Installation and Loading Data",
  "length": "23:01",
  "lang": "en",
  "note": "Bài đầu trong loạt pandas nổi tiếng nhất trên YouTube, đi từ cài đặt tới đọc dữ liệu."
}
```

```video
{
  "title": "Quantiles and Percentiles, Clearly Explained!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "IFKQLDmRK0Y",
  "searchQuery": "StatQuest with Josh Starmer Quantiles and Percentiles, Clearly Explained",
  "length": "6:30",
  "lang": "en",
  "note": "Phân vị là gì, giải thích trong 6 phút."
}
```

## Code thực hành

### Nhìn trước khi tin

File thật thì đọc bằng `pd.read_csv("ten-file.csv")`. Ở công ty, dữ liệu thường nằm trong cơ sở dữ liệu, và cách lấy ra có ở [nhóm bài SQL](/lesson/co-so-du-lieu-va-select). Ở đây ta để sẵn nội dung trong code cho bạn thấy dữ liệu gốc bẩn thế nào.

```python title="Bốn câu hỏi đầu tiên cho một cái bảng lạ"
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

Chỉ vài dòng mà lộ ra năm vấn đề: một hàng trùng, hai ô thiếu, cột giá bị đọc thành chữ vì có ô ghi "20 triệu", `Q1` với `q1 ` (thừa dấu cách) bị coi là hai quận, và diện tích lớn nhất gấp hơn 100 lần trung vị. Bạn có thấy đủ cả năm trước khi đọc câu này không?

### Dọn dẹp, và đếm xem đã sửa bao nhiêu

```python title="Mỗi bước dọn đều báo cáo nó đã sửa gì"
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

Đoạn `r"(\d+(?:\.\d+)?)"` là **regex** (biểu thức chính quy), một thứ tiếng nhỏ để mô tả mẫu chữ cần tìm. Đọc từ trái sang: `\d+` là một hay nhiều chữ số, `(?:\.\d+)?` là "có thể kèm thêm dấu chấm và phần lẻ". Nó nhặt được `11.5` trong "11.5" và `20` trong "20 triệu". Bạn chưa cần thuộc, biết có công cụ này để tra khi cần là đủ.

Ngưỡng 1.000 m² đến từ hiểu biết về căn hộ cho thuê, không phải từ công thức nào. Kiến thức kiểu đó thường đáng tin hơn mọi luật tự động, nên hãy nói chuyện với người trong nghề.

### groupby làm gì bên trong

```python title="Tự gộp nhóm, rồi so với groupby"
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

### Luật 3 sigma và IQR, thử trên 10 căn

```python title="Chuông nào kêu?"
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

`z` lớn nhất chạm đúng cái trần trong (2), không cao hơn được nữa. Căn 8.500 m² nằm sờ sờ ở đó mà luật 3 sigma không thấy.

### Điền ô trống mà không nhìn trộm đề thi

Khi xây mô hình, ta chia dữ liệu làm hai: **tập train** để mô hình học, **tập test** cất đi để thi. Con số dùng để điền ô trống cũng là thứ *học từ dữ liệu*, nên chỉ được tính từ tập train.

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

Cột `area_missing` cho mô hình biết ô nào là số thật, ô nào do ta điền. Khi bỏ trống cũng là một thông tin, như ở biểu đồ thứ tư, cột này thường rất có ích.

### Ghép hai bảng

```python title="validate chặn chuyện đẻ thêm hàng"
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

`merge` ghép hai bảng theo một cột chung. Bảng tra cứu có hai dòng Q1, nên mỗi căn ở Q1 bị ghép hai lần, và 3 hàng thành 5. Thêm `validate="many_to_one"` là nói với pandas: "bảng bên phải mỗi quận chỉ được có một dòng, không đúng thì báo lỗi". SQL cũng mắc đúng lỗi này khi [nối bảng](/lesson/sql-noi-bang), mà không có ai báo giúp.

### Xoay bảng: dạng dài và dạng rộng

Cùng một dữ liệu có hai cách kê:

- **Dạng dài**: mỗi hàng một lần ghi nhận (quán A, thứ Hai, 100 nghìn). Hợp để lưu, lọc, gộp nhóm và đưa vào mô hình.
- **Dạng rộng**: mỗi quán một hàng, mỗi ngày một cột. Hợp để người đọc nhìn và so sánh.

`pivot_table` đi từ dài sang rộng, `melt` đi ngược lại:

```python title="pivot_table và melt"
import pandas as pd

# Dạng dài: mỗi hàng một lần bán
dai = pd.DataFrame({
    "quan": ["A", "A", "A", "B", "B", "A"],
    "thu": ["T2", "T2", "T3", "T2", "T3", "T3"],
    "tien": [100, 50, 80, 60, 90, 20],
})
rong = dai.pivot_table(index="quan", columns="thu", values="tien",
                       aggfunc="sum")
print(rong)

# melt đi ngược lại: từ bảng rộng về dạng dài
lai = rong.reset_index().melt(id_vars="quan", value_name="tien")
print(lai)
print("tổng tiền giữ nguyên:", lai["tien"].sum() == dai["tien"].sum())
```

```output
thu    T2   T3
quan          
A     150  100
B      60   90
  quan thu  tien
0    A  T2   150
1    B  T2    60
2    A  T3   100
3    B  T3    90
tổng tiền giữ nguyên: True
```

Quán A bán hai lần vào thứ Hai, 100 và 50, nên ô đó cần một cách gộp. Mặc định `pivot_table` lấy **trung bình**, tức 75, và không nói gì với bạn. Hãy luôn ghi rõ `aggfunc`. Còn `pivot` (không có `_table`) thì báo lỗi ngay khi một ô có hai giá trị, tiện khi bạn tin chắc mỗi ô chỉ có một.

### Nhìn sang hàng bên cạnh: `rolling`, `shift`, `transform`

Ba công cụ này đều **giữ nguyên số hàng**, khác với `groupby(...).mean()` vốn gộp nhiều hàng thành một. Nhờ vậy kết quả gắn thẳng thành cột mới được. Dữ liệu là số ly bán mỗi ngày của một quán cà phê, do mình tạo ra:

```python title="Cột mới từ các hàng lân cận"
import pandas as pd

df = pd.read_csv("data/ca-phe-theo-ngay.csv", parse_dates=["ngay"])
df = df[df["so_ly"] < 2000]                  # bỏ một ngày gõ nhầm số
df["thu"] = df["ngay"].dt.dayofweek          # 0 là thứ Hai
df["thang"] = df["ngay"].dt.strftime("%Y-%m")

# rolling: trung bình của 7 hàng gần nhất, tính cả hàng này
df["tb7"] = df["so_ly"].rolling(7).mean()
# shift: lấy số của hàng đứng trước
df["hom_qua"] = df["so_ly"].shift(1)
# transform: trung bình của nhóm, trả về đúng số hàng ban đầu
df["tb_thu"] = df.groupby("thu")["so_ly"].transform("mean")
cot = ["ngay", "thu", "so_ly", "hom_qua", "tb7", "tb_thu"]
print(df[cot].iloc[4:9].to_string(index=False, float_format="%.1f"))

dau_nam = df[df["ngay"] < "2023-05-01"]      # bốn tháng đầu
bang = dau_nam.pivot_table(index="thang", columns="thu",
                           values="so_ly", aggfunc="mean")
print(bang.round(0).astype(int))
```

```output
      ngay  thu  so_ly  hom_qua   tb7  tb_thu
2023-01-05    3  195.0    131.0   NaN   218.8
2023-01-06    4  158.0    195.0   NaN   243.5
2023-01-07    5  187.0    158.0 166.4   284.2
2023-01-08    6  220.0    187.0 165.6   260.8
2023-01-09    0  164.0    220.0 169.9   210.9
thu        0    1    2    3    4    5    6
thang                                     
2023-01  113  113  129  166  121  139  153
2023-02  174  169  149  158  184  216  210
2023-03  162  168  171  163  193  233  212
2023-04  170  168  182  190  208  273  218
```

- `rolling(7)` cần đủ 7 hàng mới tính được, nên sáu hàng đầu là `NaN`.
- `shift(1)` kéo số của hàng trước xuống. Ngày 6 tháng 1 nhận 195, đúng số ly của ngày 5.
- `transform("mean")` trả về cho mỗi hàng con số trung bình của nhóm nó. Chia `so_ly` cho cột này là biết hôm đó đắt hay ế so với chính thứ ấy trong tuần.

Bảng xoay ở cuối cho thấy ngay hai chuyện: tháng 1 ế hẳn vì nghỉ Tết, và từ tháng 2 trở đi cuối tuần (cột 5 và 6) đông hơn. Đọc cả nghìn hàng số thì không thấy.

Có một cái bẫy ở đây. `rolling(7)` và `shift(1)` đếm theo **hàng**, không theo ngày. Bộ dữ liệu này thiếu vài ngày, nên "hàng trước" có lúc là hôm kia. Khi khoảng cách thời gian quan trọng, hãy đặt cột ngày làm chỉ mục rồi dùng `rolling("7D")`, hoặc điền đủ các ngày thiếu trước. [Bài chuỗi thời gian](/lesson/chuoi-thoi-gian) làm kỹ việc này.

### Bốn biểu đồ nên vẽ đầu tiên

**Matplotlib** là thư viện vẽ hình cơ bản nhất của Python. `plt.subplots(2, 2)` mở một tờ giấy chia bốn khung, mỗi khung là một `ax` để vẽ vào. Chữ `lambda column: ...` là cách viết nhanh một hàm không cần đặt tên: nhận `column`, trả về biểu thức phía sau dấu hai chấm.

```python title="EDA cho dữ liệu thuê nhà mô phỏng"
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

print("Phần trăm căn thiếu diện tích theo nhóm giá:")
print(rate.round(0).astype(int).to_string())
plt.show()
```

```output
Phần trăm căn thiếu diện tích theo nhóm giá:
quartile
Q1    36
Q2    21
Q3     7
Q4     3
```

Bấm Chạy, bốn hình hiện ngay dưới khung code. Thử đổi `bins=30` ở hai hình trên thành 5, rồi thành 200, và xem cùng một dữ liệu trông khác nhau thế nào.

## Bẫy thường gặp trong production

### Nhìn trộm đề thi khi dọn dữ liệu

Viết `df["area"].fillna(df["area"].median())` rồi mới chia train/test, thế là tập test đã góp phần tạo ra dữ liệu train. Lỗi này gọi là **data leakage** (rò rỉ dữ liệu): mô hình được thấy thứ mà lúc chạy thật nó không có. Với trung vị thì rò rỉ ít. Nhưng cùng thói quen đó, thay tên quận bằng giá trung bình của quận, thì điểm thi có thể đẹp hơn hẳn thực tế. Quy tắc: chia tập trước, học con số trên train, rồi áp dụng cho mọi nơi khác. [Bài về đặc trưng](/lesson/dac-trung-va-du-lieu-bang) sẽ nói kỹ.

### Hai chữ "Thủ Đức" trông giống hệt mà khác nhau

```python title="Cùng một chữ, hai cách mã hóa"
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

Máy tính có hai cách lưu chữ có dấu: gộp chữ và dấu thành một ký tự (**NFC**), hoặc tách dấu ra riêng (**NFD**). Tên file trên một số máy Mac và chữ chép từ PDF hay ở dạng tách rời. Hậu quả là `groupby` chia một quận thành hai, và `merge` mất hàng mà không báo gì. Hãy đưa hết về NFC ngay khi đọc dữ liệu vào.

### Hàng biến mất, và phép gán không có tác dụng

- `df.groupby("district")` mặc định **bỏ hẳn** những hàng có `district` bị trống. Tổng theo nhóm nhỏ hơn tổng chung mà không có cảnh báo. Dùng `dropna=False`, hoặc điền "Không rõ" như hàm `clean` ở trên.
- `df[df["area"] > 1000]["area"] = 0` không sửa được `df`. Dấu ngoặc đầu tiên đã tạo ra một bảng tạm, và bạn chỉ sửa bảng tạm đó. Viết `df.loc[df["area"] > 1000, "area"] = 0`.

### Ép kiểu lỗi thành ô trống rồi quên đếm

`pd.to_numeric(col, errors="coerce")` biến mọi ô không đọc được thành ô trống. Một ngày đẹp trời, hệ thống nguồn đổi dấu thập phân từ `12.5` sang `12,5`. Cả cột thành ô trống, bước điền trung vị lấp đầy bằng một con số cũ, và mô hình vẫn chạy như không có gì, với một đặc trưng đã chết. Luôn đếm số ô trống trước và sau khi ép kiểu, tăng đột ngột thì dừng lại.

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
    "prompt": "Trên toàn bộ dữ liệu, tương quan giữa diện tích và giá là $r = -0{,}3$. Nhưng trong từng quận, $r$ đều khoảng $+0{,}8$. Diễn giải nào hợp lý?",
    "options": [
      { "text": "Một trong hai phép tính sai, vì tương quan chung phải nằm giữa các tương quan trong nhóm", "explanation": "Không có quy tắc đó. Trung bình chung là trung bình có trọng số của các nhóm, còn tương quan thì không." },
      { "text": "Diện tích không ảnh hưởng tới giá, vì vậy có thể bỏ cột này", "explanation": "Trong từng quận quan hệ rất mạnh. Bỏ cột diện tích là bỏ đi một tín hiệu tốt." },
      { "text": "Quận trung tâm có căn nhỏ nhưng đắt, quận xa có căn lớn nhưng rẻ", "explanation": "Đúng. Khác biệt giữa các quận lấn át quan hệ bên trong từng quận. Đây là nghịch lý Simpson, và nó cho thấy cần đưa quận vào phân tích.", "correct": true },
      { "text": "Cần nhiều dữ liệu hơn để $r$ chung chuyển sang dương", "explanation": "Thêm dữ liệu cùng phân phối chỉ làm ước lượng $-0{,}3$ chắc chắn hơn. Vấn đề nằm ở cấu trúc nhóm." }
    ]
  },
  {
    "id": "luong-thieu",
    "prompt": "Cột `income` thiếu 25%. Khách thiếu `income` có tỉ lệ vỡ nợ cao gấp đôi. Cách xử lý nào hợp lý nhất cho mô hình dự đoán vỡ nợ?",
    "options": [
      { "text": "Xóa mọi hàng thiếu `income`", "explanation": "Mất 25% dữ liệu, lại đúng vào nhóm rủi ro cao. Khi chạy thật, những khách như vậy vẫn tới, và mô hình chưa từng thấy ai giống họ." },
      { "text": "Điền trung vị của tập train và thêm cột đánh dấu đã thiếu", "explanation": "Đúng. Mô hình giữ được mọi hàng, và cột đánh dấu cho nó học rằng việc bỏ trống `income` là một tín hiệu rủi ro.", "correct": true },
      { "text": "Điền trung bình của toàn bộ dữ liệu, gồm cả tập test", "explanation": "Có hai vấn đề: thông tin tập test rò rỉ vào train, và dấu vết của việc thiếu bị xóa mất." },
      { "text": "Điền 0", "explanation": "Số 0 là một mức thu nhập có nghĩa. Mô hình sẽ tưởng những khách này không có thu nhập, và không phân biệt được với người thật sự thu nhập bằng 0." }
    ]
  },
  {
    "id": "ba-sigma",
    "prompt": "Một hệ thống giám sát kiểm tra từng nhóm 8 cảm biến, báo động khi có cảm biến với $\\lvert z \\rvert > 3$ (độ lệch chuẩn mẫu, tính trong chính nhóm đó). Suốt một năm không có báo động nào, kể cả khi một cảm biến hỏng trả về 99999. Vì sao?",
    "options": [
      { "text": "Với $n = 8$, $\\lvert z \\rvert$ không thể vượt $7/\\sqrt{8} \\approx 2{,}47$", "explanation": "Đúng, theo (2). Cái chuông này không bao giờ kêu được. Dùng quy tắc IQR, hoặc tính trung bình và độ lệch chuẩn từ dữ liệu lịch sử bình thường.", "correct": true },
      { "text": "99999 vượt quá giới hạn của `float64`", "explanation": "`float64` biểu diễn được tới khoảng $10^{308}$." },
      { "text": "z-score chỉ dùng được cho dữ liệu phân phối chuẩn", "explanation": "Tính $z$ được cho mọi loại dữ liệu. Vấn đề ở đây là con số đó có trần, không phải dữ liệu có hình dạng gì." }
    ]
  }
]
```

### Bài tập

Căn hộ ở mỗi quận có diện tích điển hình khác nhau, nên điền cùng một trung vị cho cả thành phố là hơi thô. Viết hai hàm:

- `fit_medians(train, group, column)`: học trung vị của từng nhóm và trung vị chung, chỉ từ `train`.
- `fill(df, medians, overall, group, column)`: trả về bảng mới, điền ô trống bằng trung vị của nhóm. Nhóm chưa từng thấy trong `train` thì dùng trung vị chung.

Kiểm tra rằng bảng `df` gốc không bị sửa.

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

**Làm với dữ liệu to hơn.** Mở trang [Notebook](/notebook), chọn mẫu "Khám phá một file CSV". Trong đó có sẵn một bảng 1.245 tin cho thuê phòng (dữ liệu mô phỏng) với đủ loại lỗi như trong bài. Hãy trả lời bốn câu hỏi ở đầu bài cho bảng đó trước khi học tiếp. Ngoài ra còn các bài có chấm tự động: [điền ô trống theo nhóm](/practice/dien-theo-nhom), [doanh thu theo tháng](/practice/doanh-thu-thang), [ghép bảng](/practice/ghep-bang).

Bài tiếp theo, [hệ sinh thái MLE](/lesson/he-sinh-thai-mle), nói về cách sắp xếp một dự án để người khác, và chính bạn sau ba tháng, chạy lại được.
