Bài này khác các bài trước. Không có khái niệm mới nào cần học thuộc. Bạn sẽ đi trọn một dự án nhỏ, theo đúng thứ tự một ML engineer làm ngoài đời, và ở mỗi bước ta dừng lại hỏi: vì sao làm vậy, làm khác đi thì hỏng chỗ nào.

Mỗi khối code có ghi "chạy tiếp từ khối phía trên" dùng lại biến của những khối trước nó, nên bạn cứ sửa ở trên rồi chạy ở dưới. Muốn làm thoải mái hơn, bấm **Mở bài này thành notebook** ở đầu bài để có cả bài dưới dạng các ô code.

```video
{
  "title": "[#1] Dự Đoán Giá Nhà Với Machine Learning (Linear Regression)",
  "source": "Gà AI",
  "youtubeId": "077gmH4-wwE",
  "searchQuery": "Gà AI [ 1] Dự Đoán Giá Nhà Với Machine Learning (Linear Regression)",
  "length": "11:57",
  "lang": "vi",
  "note": "Một dự án dự đoán giá nhà làm từ đầu bằng tiếng Việt, xem trước để hình dung các bước."
}
```

## Bước 1: Đặt câu hỏi cho đúng

Một trang đăng tin cho thuê nhà muốn thêm tính năng: khi chủ nhà điền thông tin xong, hiện ra "mức giá gợi ý". Trước khi mở máy viết code, hãy trả lời năm câu:

| Câu hỏi | Trả lời cho dự án này |
|---|---|
| Ai dùng, để làm gì? | Chủ nhà, để biết nên đặt giá bao nhiêu |
| Lúc dự đoán đã biết những gì? | Những gì chủ nhà vừa điền. **Chưa** biết tiền cọc, chưa biết bao lâu có người thuê |
| Đoán sai thì sao? | Cao quá thì nhà để trống, thấp quá thì mất tiền. Lệch 10% thì chưa ai phiền |
| Hiện giờ người ta làm thế nào? | Nhìn giá mỗi mét vuông của các phòng cùng khu rồi nhân lên |
| Thế nào là đủ tốt? | Ít nhất 80% số tin lệch không quá 15%, và phải hơn hẳn cách nhân tay ở trên |

Dòng cuối phải viết ra **trước** khi có kết quả. Có kết quả rồi mới đặt tiêu chí thì ai cũng thấy mình đạt.

Ta dùng hai con số để đo. **MAE** (sai lệch trung bình, tính bằng triệu đồng) để so các mô hình với nhau. **Tỉ lệ lệch không quá 15%** để nói chuyện với người không làm kỹ thuật.

## Bước 2: Nhìn dữ liệu trước khi tin nó

Dữ liệu gồm 1.245 tin đăng trong năm 2025 của một thành phố tưởng tượng. Giá được tạo bằng công thức cộng nhiễu, không phải giá thật, nhưng những chỗ bẩn thì giống hệt ngoài đời.

```python title="Bốn câu hỏi đầu tiên với một bảng lạ"
import pandas as pd

tho = pd.read_csv("data/nha-tro.csv", parse_dates=["ngay_dang"])
print("Số tin, số cột:", tho.shape)
ngay = tho["ngay_dang"].dt.date
print("Từ", ngay.min(), "tới", ngay.max())

so = ["dien_tich", "cach_trung_tam", "tang", "tuoi_nha", "gia"]
print("\n", tho[so].agg(["min", "median", "max"]).round(1))

print("\nSố tên khu:", tho["khu"].nunique())
print([k for k in tho["khu"].unique() if "sen" in k.lower()])

giong = [c for c in tho.columns if c not in ("ma_tin", "ngay_dang")]
print("Tin giống hệt một tin khác:", tho.duplicated(subset=giong).sum())
```

```output
Số tin, số cột: (1245, 15)
Từ 2025-01-01 tới 2025-12-15

         dien_tich  cach_trung_tam  tang  tuoi_nha     gia
min           9.0             0.3   0.0       0.0     0.9
median       26.0             5.1   3.0      12.0     3.3
max        4450.0            16.0  10.0      25.0  3400.0

Số tên khu: 57
['Bàu Sen', 'Gò Sen', 'gò sen', 'bàu sen']
Tin giống hệt một tin khác: 41
```

Chỉ vài dòng đã lộ ra bốn vấn đề:

- Diện tích lớn nhất hơn 4.000 m². Ai đó gõ `2250` thay vì `22.50`.
- Giá lớn nhất hàng nghìn triệu mỗi tháng. Vài người ghi giá theo nghìn đồng.
- Có 57 tên khu trong khi thành phố chỉ có 24. Cùng một khu mà viết hoa viết thường, thừa dấu cách.
- 41 tin là tin đăng lại. Nếu bản gốc rơi vào tập train còn bản chép rơi vào tập test, mô hình được chấm trên bài nó đã thuộc.

```python tiep title="Dọn dẹp, mỗi vấn đề một dòng"
def lam_sach(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df["khu"] = df["khu"].str.strip().str.title()
    df.loc[df["dien_tich"] > 500, "dien_tich"] /= 100      # thiếu dấu phẩy
    df.loc[df["gia"] > 500, ["gia", "tien_coc"]] /= 1000   # ghi nghìn đồng
    return df.drop_duplicates(subset=giong).reset_index(drop=True)


df = lam_sach(tho)
print("Còn lại:", len(df), "tin,", df["khu"].nunique(), "khu")
print("Đã bỏ:", len(tho) - len(df), "tin trùng")
print("Giá từ", df["gia"].min(), "tới", df["gia"].max(), "triệu")
print("Diện tích từ", df["dien_tich"].min(), "tới", df["dien_tich"].max())
```

```output
Còn lại: 1200 tin, 24 khu
Đã bỏ: 45 tin trùng
Giá từ 0.9 tới 14.3 triệu
Diện tích từ 9.0 tới 152.8
```

Lúc nãy đếm được 41 tin trùng, giờ bỏ tới 45. Bốn tin còn lại chỉ khác bản gốc ở cách viết hoa tên khu, nên phải sửa tên xong mới lộ ra. Thứ tự dọn dẹp cũng quan trọng.

Hai điều nên tập thành thói quen. Một, ghi việc dọn dẹp thành **hàm**, đừng sửa tay trong Excel: tháng sau có dữ liệu mới, bạn chỉ cần chạy lại. Hai, mỗi ngưỡng như 500 phải giải thích được. Ở đây không có phòng nào rộng quá 500 m² hay giá quá 500 triệu mỗi tháng, nên ngưỡng này an toàn.

## Bước 3: Chia dữ liệu theo thời gian

Khi chạy thật, mô hình luôn học từ quá khứ và đoán cho tương lai. Vậy lúc thử cũng phải như thế. Chia ngẫu nhiên sẽ để mô hình học giá tháng 11 rồi đoán giá tháng 10, một điều không bao giờ xảy ra ngoài đời.

```python tiep title="Quá khứ để học, tương lai để thi"
train = df[df["ngay_dang"] < "2025-07-01"]
val = df[df["ngay_dang"].between("2025-07-01", "2025-09-30")]
test = df[df["ngay_dang"] >= "2025-10-01"]
for ten, phan in (("train", train), ("val", val), ("test", test)):
    giua = phan["gia"].median()
    print(f"{ten:5s} {len(phan):4d} tin, giá trung vị {giua}")
```

```output
train  623 tin, giá trung vị 3.3
val    323 tin, giá trung vị 3.3
test   254 tin, giá trung vị 3.2
```

- **train** (tháng 1 tới 6): mô hình học ở đây.
- **val** (tháng 7 tới 9): ta thử nghiệm và so sánh ở đây, bao nhiêu lần cũng được.
- **test** (tháng 10 tới 12): cất đi. Chỉ mở đúng một lần, ở bước 7.

## Bước 4: Mô hình nền

Trước khi dùng thuật toán nào, hãy đo những cách đơn giản nhất. Chúng gọi là **baseline** (mô hình nền). Không có chúng, câu "MAE bằng 0,4" không có nghĩa gì cả.

```python tiep title="Ba cách đoán không cần học máy"
import numpy as np


def cham(y: pd.Series, doan: np.ndarray) -> str:
    lech = np.abs(np.asarray(doan) - y)
    dat = (lech / y <= 0.15).mean()
    return f"MAE {lech.mean():.3f} triệu, lệch không quá 15%: {dat:.0%}"


def nhan_tay(hoc: pd.DataFrame, moi: pd.DataFrame) -> np.ndarray:
    """Cách người môi giới hay làm: giá mỗi m2 của khu, nhân diện tích."""
    don_gia = hoc["gia"] / hoc["dien_tich"]
    theo_khu = don_gia.groupby([hoc["khu"], hoc["loai"]]).median()
    chung = don_gia.groupby(hoc["loai"]).median()      # khi khu chưa có tin
    cap = zip(moi["khu"], moi["loai"])
    gia_m2 = np.array([theo_khu.get((k, l), chung[l]) for k, l in cap])
    return gia_m2 * moi["dien_tich"].fillna(hoc["dien_tich"].median())


y_val = val["gia"]
giua = np.full(len(val), train["gia"].median())
theo_loai = train.groupby("loai")["gia"].median()
print("Luôn đoán trung vị    ", cham(y_val, giua))
print("Trung vị theo loại    ", cham(y_val, val["loai"].map(theo_loai)))
print("Giá mỗi m2 × diện tích", cham(y_val, nhan_tay(train, val)))
```

```output
Luôn đoán trung vị     MAE 1.692 triệu, lệch không quá 15%: 18%
Trung vị theo loại     MAE 0.876 triệu, lệch không quá 15%: 42%
Giá mỗi m2 × diện tích MAE 0.650 triệu, lệch không quá 15%: 58%
```

Cách nhân tay cho 58% số tin lệch không quá 15%. Đó là mốc phải vượt.

## Bước 5: Đặc trưng và mô hình

Ta dùng lại những gì đã học ở [bài đặc trưng](/lesson/dac-trung-va-du-lieu-bang): log diện tích, log giá, one-hot cho nhóm, cột 0/1 cho từng tiện ích trong phần mô tả. Rồi so ba mô hình trên cùng bộ đặc trưng.

```python tiep title="Ba mô hình, cùng một bộ đặc trưng"
from sklearn.compose import ColumnTransformer, TransformedTargetRegressor
from sklearn.ensemble import (HistGradientBoostingRegressor,
                              RandomForestRegressor)
from sklearn.impute import SimpleImputer
from sklearn.linear_model import Ridge
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

TIEN_ICH = ["máy lạnh", "ban công", "gần trường", "giờ tự do", "chỗ để xe",
            "an ninh", "gần chợ", "mới sơn"]
NHOM = ["khu", "loai", "noi_that"]
SO = ["log_dt", "dien_tich", "cach_trung_tam", "tang", "wc_rieng",
      "gac_lung", "tuoi_nha"] + TIEN_ICH


def dac_trung(df: pd.DataFrame) -> pd.DataFrame:
    X = df.copy()
    X["log_dt"] = np.log(X["dien_tich"])
    for t in TIEN_ICH:
        X[t] = X["mo_ta"].str.contains(t).astype(int)
    X["tang_tro"] = X["tang"] * (X["loai"] == "phòng trọ")
    X["tang_mini"] = X["tang"] * (X["loai"] == "căn hộ mini")
    X["xa_nha"] = X["cach_trung_tam"] * (X["loai"] == "nhà nguyên căn")
    X["mua_nhap_hoc"] = X["ngay_dang"].dt.month.isin([8, 9]).astype(int)
    X["so_ngay"] = (X["ngay_dang"] - pd.Timestamp("2025-01-01")).dt.days
    return X


def mo_hinh(so: list[str], loi):
    """loi: mô hình ở cuối. Mọi bước chuẩn bị nằm trong cùng một khối."""
    dien = SimpleImputer(strategy="median", add_indicator=True)
    xu_ly = ColumnTransformer(
        [("so", make_pipeline(dien, StandardScaler()), so),
         ("nhom", OneHotEncoder(handle_unknown="ignore",
                                sparse_output=False), NHOM)]
    )
    return TransformedTargetRegressor(
        make_pipeline(xu_ly, loi), func=np.log, inverse_func=np.exp
    )


X_train, X_val = dac_trung(train), dac_trung(val)
y_train = train["gia"]
for ten, loi in (
    ("Ridge", Ridge(1.0)),
    ("Random forest", RandomForestRegressor(200, random_state=0)),
    ("Gradient boosting", HistGradientBoostingRegressor(random_state=0)),
):
    m = mo_hinh(SO, loi).fit(X_train, y_train)
    print(f"{ten:18s}", cham(y_val, m.predict(X_val)))
```

```output
Ridge              MAE 0.403 triệu, lệch không quá 15%: 83%
Random forest      MAE 0.537 triệu, lệch không quá 15%: 61%
Gradient boosting  MAE 0.475 triệu, lệch không quá 15%: 72%
```

Mô hình đơn giản nhất thắng. Đừng vội kết luận là ridge luôn tốt hơn: ta chỉ có hơn 600 tin để học, và giá trong bộ dữ liệu này vốn được tạo theo kiểu nhân các hệ số, đúng dạng mà ridge trên log giá biểu diễn được. Với vài chục nghìn tin thật, gradient boosting thường vượt lên. Bài học đáng giữ là: **luôn thử mô hình đơn giản, và để số liệu quyết định.**

## Bước 6: Đọc lỗi

Đây là bước người mới hay bỏ qua, và là bước mang lại nhiều cải tiến nhất. Thay vì đổi thuật toán, ta hỏi: mô hình sai **ở đâu**?

```python tiep title="Sai số nằm ở nhóm nào?"
m = mo_hinh(SO, Ridge(1.0)).fit(X_train, y_train)
bang = X_val.assign(lech=(m.predict(X_val) / y_val - 1) * 100)

print("Lệch trung bình (%), dương là đoán cao hơn thật")
print("\nTheo tháng:", bang.groupby(bang["ngay_dang"].dt.month)["lech"]
      .mean().round(1).to_dict())
tang = np.where(bang["tang"] <= 2, "tầng 0 tới 2", "tầng 3 trở lên")
print("\nTheo loại nhà và tầng:")
print(bang.pivot_table("lech", "loai", tang).round(1))

xa = bang["cach_trung_tam"] > 7
nha = bang["loai"] == "nhà nguyên căn"
print("\nNhà nguyên căn, gần / xa trung tâm:",
      bang[nha].groupby(xa[nha])["lech"].mean().round(1).tolist())
```

```output
Lệch trung bình (%), dương là đoán cao hơn thật

Theo tháng: {7: -0.5, 8: -5.0, 9: -7.7}

Theo loại nhà và tầng:
                tầng 0 tới 2  tầng 3 trở lên
loai                                        
căn hộ mini             -4.3            -5.7
nhà nguyên căn          -0.1             NaN
phòng trọ               -8.4            -1.0

Nhà nguyên căn, gần / xa trung tâm: [1.5, -4.2]
```

Bảng số này kể ba câu chuyện:

1. **Tháng 8 và 9 bị đoán thấp hẳn, tháng 9 còn nặng hơn tháng 8.** Có hai lời giải thích. Một là mùa sinh viên nhập học: giá nhích lên, rồi sẽ hạ xuống. Hai là giá thuê tăng dần theo thời gian: sẽ không hạ, và các tháng sau còn lệch tiếp. Mô hình chưa có cột nào nói về thời gian nên mù với cả hai.
2. **Phòng trọ ở tầng cao bị đoán cao hơn so với phòng trọ tầng thấp, còn căn hộ mini thì ngược lại.** Một trọng số chung cho cột tầng không đủ. Cần đặc trưng tương tác.
3. **Nhà nguyên căn ở xa bị đoán thấp hơn nhà gần.** Người thuê cả căn ít ngại xa hơn người thuê phòng.

Mỗi câu chuyện là một ý tưởng để thử. Riêng mùa nhập học thì chưa dạy được, vì tập train không có tháng 8 hay tháng 9 nào. Còn giá tăng dần thì học được từ sáu tháng đầu năm, bằng cột `so_ngay` đếm số ngày từ 1/1/2025:

```python tiep title="Từ lỗi thành đặc trưng, đo lại từng bước"
buoc = [
    ("Ridge ban đầu", []),
    ("+ tầng theo loại nhà", ["tang_tro", "tang_mini"]),
    ("+ xa trung tâm × nhà", ["tang_tro", "tang_mini", "xa_nha"]),
    ("+ số ngày", ["tang_tro", "tang_mini", "xa_nha", "so_ngay"]),
]
for ten, them in buoc:
    m = mo_hinh(SO + them, Ridge(1.0)).fit(X_train, y_train)
    print(f"{ten:22s}", cham(y_val, m.predict(X_val)))
```

```output
Ridge ban đầu          MAE 0.403 triệu, lệch không quá 15%: 83%
+ tầng theo loại nhà   MAE 0.387 triệu, lệch không quá 15%: 85%
+ xa trung tâm × nhà   MAE 0.372 triệu, lệch không quá 15%: 86%
+ số ngày              MAE 0.359 triệu, lệch không quá 15%: 88%
```

Bốn cột mới giảm sai số thêm 11%. Nhỏ hơn bước nhảy ở bước 5, nhưng rẻ và giải thích được.

Cột `so_ngay` có một điểm cần dè chừng: với ridge, nó là một đường thẳng kéo dài mãi về phía trước. Đoán cho vài tháng tới thì ổn. Đoán cho hai năm sau thì đừng tin, vì giá không tăng đều mãi.

## Bước 7: Chấm một lần trên tập test

Đã chọn xong mô hình thì huấn luyện lại trên train **cộng** val, vì càng nhiều dữ liệu càng tốt. Giờ dữ liệu đã có tháng 8 và 9 nên ta thêm cột `mua_nhap_hoc`. Thiếu nó, mô hình sẽ tưởng cú tăng của mùa nhập học là giá tăng đều, rồi đoán quá cao cho cuối năm. Rồi mở tập test, đúng một lần.

```python tiep title="Kết quả cuối, kèm khoảng tin cậy"
hoc = pd.concat([train, val])
cot = SO + ["tang_tro", "tang_mini", "xa_nha", "so_ngay", "mua_nhap_hoc"]
cuoi = mo_hinh(cot, Ridge(1.0)).fit(dac_trung(hoc), hoc["gia"])
doan, y_test = cuoi.predict(dac_trung(test)), test["gia"].to_numpy()
print("Nhân tay:", cham(test["gia"], nhan_tay(hoc, test)))
print("Mô hình: ", cham(test["gia"], doan))

# Bootstrap: nếu tập test là 254 tin khác thì con số dao động bao nhiêu?
rng = np.random.default_rng(0)
dat = np.abs(doan / y_test - 1) <= 0.15
lan = [dat[rng.integers(0, len(dat), len(dat))].mean() for _ in range(2000)]
thap, cao = np.quantile(lan, [0.025, 0.975])
print(f"Khoảng tin cậy 95% của tỉ lệ đạt: {thap:.0%} tới {cao:.0%}")
```

```output
Nhân tay: MAE 0.578 triệu, lệch không quá 15%: 64%
Mô hình:  MAE 0.304 triệu, lệch không quá 15%: 91%
Khoảng tin cậy 95% của tỉ lệ đạt: 87% tới 94%
```

Tiêu chí ở bước 1 là 80%, và phải hơn hẳn cách nhân tay. Cận dưới của khoảng tin cậy là 87%, nên ta kết luận là đạt cả hai.

Đạt rồi thì vẫn nên đọc lỗi thêm một lần. Lần này để biết mô hình yếu ở đâu, không phải để quay lại sửa:

```python tiep title="Sai số còn lại có trôi theo thời gian không?"
thang = test["ngay_dang"].dt.month.to_numpy()
ti_so = pd.Series(y_test / doan).groupby(thang).median()
print("Giá thật chia giá đoán, trung vị theo tháng:")
print(ti_so.round(2).to_dict())
```

```output
Giá thật chia giá đoán, trung vị theo tháng:
{10: 1.03, 11: 1.03, 12: 1.0}
```

Mô hình vẫn đoán thấp khoảng 3% trong tháng 10 và 11. Chín tháng dữ liệu, trong đó chỉ có một mùa nhập học, chưa đủ để tách hẳn "giá đang tăng" với "đang là mùa cao điểm". Chừng nào giá còn tăng thì mô hình còn cũ dần. Vì vậy mô hình nào chạy thật cũng phải được theo dõi và huấn luyện lại, chuyện của [bài 5.4](/lesson/giam-sat-va-drift).

Nếu kết quả test tệ thì sao? Thì ghi lại đúng như vậy. Quay về sửa mô hình rồi chấm lại trên cùng tập test nhiều lần là đang biến nó thành tập val, và con số cuối cùng không còn đáng tin.

![Hai hình. Trái: giá mô hình đoán so với giá thật trên tập test, các điểm bám sát đường chéo. Phải: tỉ lệ tin lệch không quá 15% của bốn cách làm: đoán trung vị 18%, giá mỗi mét vuông 58%, ridge ban đầu 83%, ridge sau khi đọc lỗi 88% trên tập val.](/images/du-an-gia-thue.svg)

Giờ đóng gói thành thứ dùng được: nhận thông tin một căn nhà, trả về giá gợi ý.

```python tiep title="Dùng thử như một chủ nhà"
# Trên tập test, 80% số tin có giá thật nằm giữa hai tỉ lệ này
tu, toi = np.quantile(y_test / doan, [0.1, 0.9])


def goi_y(tin: dict) -> str:
    # Ép về đúng kiểu dữ liệu như lúc huấn luyện, kể cả khi ô bị bỏ trống
    X = pd.DataFrame([tin]).astype(hoc[list(tin)].dtypes)
    gia = cuoi.predict(dac_trung(X))[0]
    return f"{gia:.1f} triệu (thường từ {gia * tu:.1f} tới {gia * toi:.1f})"


phong = dict(
    ngay_dang="2025-12-20", khu="Gò Sen", loai="phòng trọ", dien_tich=22.0,
    cach_trung_tam=3.0, tang=1, noi_that="cơ bản", wc_rieng=1, gac_lung=0,
    tuoi_nha=5.0, mo_ta="máy lạnh, an ninh",
)
print("Phòng 22 m2 ở Gò Sen:   ", goi_y(phong))
print("Cùng phòng, lên tầng 5: ", goi_y(phong | {"tang": 5}))
print("Cùng phòng, khu mới mở: ", goi_y(phong | {"khu": "Khu Chưa Có"}))
print("Quên điền diện tích:    ", goi_y(phong | {"dien_tich": None}))
```

```output
Phòng 22 m2 ở Gò Sen:    3.5 triệu (thường từ 3.2 tới 4.0)
Cùng phòng, lên tầng 5:  3.2 triệu (thường từ 3.0 tới 3.7)
Cùng phòng, khu mới mở:  3.2 triệu (thường từ 2.9 tới 3.7)
Quên điền diện tích:     4.1 triệu (thường từ 3.8 tới 4.7)
```

Hai dòng cuối là hai chuyện chắc chắn xảy ra khi chạy thật. Hệ thống không sập nhờ ba thứ: `handle_unknown="ignore"` cho khu lạ, bước điền ô trống nằm sẵn trong mô hình, và dòng `astype` ép dữ liệu về đúng kiểu. Bỏ dòng `astype` rồi chạy lại, bạn sẽ thấy lỗi mà rất nhiều dịch vụ gặp trong ngày đầu tiên.

## Bước 8: Viết kết luận

Một dự án chưa viết ra thì coi như chưa xong. Cần hai bản cho hai người đọc.

**Bản cho người không làm kỹ thuật**, tối đa năm câu:

> Tính năng gợi ý giá đoán lệch không quá 15% với khoảng 9 trong 10 tin đăng, so với 6 trong 10 nếu nhân giá mỗi mét vuông như hiện nay. Nó kém chính xác hơn vào tháng 8 và 9, vì ta mới có dữ liệu của một mùa nhập học. Giá thuê tăng dần nên mô hình phải học lại mỗi quý. Đề nghị bật thử cho 10% chủ nhà trong một tháng, đo xem nhà có được thuê nhanh hơn không. Cần gom thêm dữ liệu trước mùa nhập học tới.

Không có chữ "ridge", "one-hot" hay "MAE". Có con số, có so sánh với cách hiện tại, có điểm yếu, có đề nghị cụ thể.

**Bản cho đồng nghiệp**, gọi là **model card** (thẻ mô hình). Bạn sẽ cảm ơn chính mình sau ba tháng:

```text title="model-card.md"
Mô hình:       Ridge trên log giá, 20 cột số và 3 cột nhóm
Dữ liệu:       1.200 tin, 01/2025 tới 12/2025, sau khi bỏ 45 tin trùng
Huấn luyện:    01/2025 tới 09/2025
Đánh giá:      10/2025 tới 12/2025, 254 tin, chấm một lần
Dùng để:       gợi ý giá cho chủ nhà lúc đăng tin
Không dùng để: định giá mua bán, xét duyệt khoản vay
Không đưa vào: tien_coc, so_ngay_cho (chỉ có sau khi cho thuê)
Điểm yếu:      mùa nhập học, giá tăng dần theo thời gian, khu mới,
               nhà trên 100 m2 (chỉ 17 mẫu)
Huấn luyện lại: mỗi quý, hoặc khi tỉ lệ lệch dưới 15% tụt quá 5 điểm
```

```video
{
  "title": "Model Cards for Model Reporting",
  "source": "ZazenCodes",
  "youtubeId": "saAUB_MG2d0",
  "searchQuery": "ZazenCodes Model Cards for Model Reporting",
  "length": "13:30",
  "lang": "en",
  "note": "Vì sao cần model card, và một model card tốt gồm những gì."
}
```

## Làm tiếp một mình

Làm theo hướng dẫn chỉ là một nửa. Chọn **một** đề dưới đây và đi lại đúng tám bước, không nhìn bài. Dữ liệu đều công khai và miễn phí.

| Đề | Dữ liệu | Chỗ khó sẽ gặp |
|---|---|---|
| Đoán số xe đạp được thuê mỗi giờ | [Bike Sharing, UCI](https://archive.ics.uci.edu/dataset/275/bike+sharing+dataset) | Chu kỳ ngày và tuần, chia theo thời gian |
| Đoán khách nào sẽ mua gói tiền gửi | [Bank Marketing, UCI](https://archive.ics.uci.edu/dataset/222/bank+marketing) | Lớp hiếm, và cột `duration` làm lộ đáp án |
| Đoán giá nhà với 79 đặc trưng | [House Prices, Kaggle](https://www.kaggle.com/competitions/house-prices-advanced-regression-techniques) | Rất nhiều ô trống có ý nghĩa |

```video
{
  "title": "House Price Prediction in Python - Full Machine Learning Project",
  "source": "NeuralNine",
  "youtubeId": "Wqmtf9SA_kk",
  "searchQuery": "NeuralNine House Price Prediction in Python - Full Machine Learning Project",
  "length": "40:40",
  "lang": "en",
  "note": "Dự án dự đoán giá nhà trên dữ liệu California, code từng dòng, để so với cách làm của bạn."
}
```

Xong thì đưa lên GitHub: một notebook sạch, một file `README.md` có đoạn kết luận năm câu, và một `requirements.txt`. Người tuyển dụng đọc README trước, notebook sau.

## Kiểm tra hiểu bài

```quiz id="du-an-du-lieu-bang"
[
  {
    "id": "tieu-chi-truoc",
    "prompt": "Vì sao tiêu chí \"80% số tin lệch không quá 15%\" phải viết ra trước khi huấn luyện?",
    "options": [
      { "text": "Vì thư viện cần biết tiêu chí này thì mới chọn được hàm loss để tối ưu", "explanation": "Mô hình tối ưu hàm loss, không biết gì về tiêu chí này. Tiêu chí là để con người ra quyết định." },
      { "text": "Để kết quả không làm ta hạ thấp yêu cầu cho vừa với mô hình đang có", "explanation": "Đúng. Thấy 71% rồi mới nghĩ \"70% cũng ổn mà\" là chuyện rất dễ xảy ra, kể cả với người có kinh nghiệm.", "correct": true },
      { "text": "Vì huấn luyện xong thì mô hình đã cố định, không đo tiêu chí được nữa", "explanation": "Đo lúc nào cũng được. Vấn đề là đo rồi mới chọn vạch đích." },
      { "text": "Để biết nên chia tập test bao nhiêu phần trăm", "explanation": "Cỡ tập test nên đủ lớn để khoảng tin cậy hẹp, nhưng đó không phải lý do chính phải viết tiêu chí trước." }
    ]
  },
  {
    "id": "tin-dang-lai",
    "prompt": "Nếu quên bỏ 45 tin đăng lại và chia ngẫu nhiên, điều gì dễ xảy ra nhất?",
    "options": [
      { "text": "Mô hình huấn luyện chậm hơn đáng kể", "explanation": "Thêm 45 dòng vào 1.200 dòng gần như không ảnh hưởng tới tốc độ." },
      { "text": "Điểm test đẹp hơn thực tế, vì vài tin trong test đã có bản sao trong train", "explanation": "Đúng. Mô hình được chấm bằng câu hỏi nó đã thấy đáp án. Đây là rò rỉ dữ liệu qua dòng trùng lặp.", "correct": true },
      { "text": "Điểm test xấu hơn thực tế, vì các bản sao làm dữ liệu huấn luyện nhiễu hơn", "explanation": "Bản sao giống hệt bản gốc nên không gây nhiễu. Nó làm bài thi dễ đi." },
      { "text": "Không ảnh hưởng gì, vì mỗi bản sao có mã tin khác nên được tính là tin mới", "explanation": "Mã tin không nằm trong đặc trưng. Mọi cột mô hình nhìn thấy đều giống nhau, kể cả giá." }
    ]
  },
  {
    "id": "ridge-thang",
    "prompt": "Ridge thắng gradient boosting trong dự án này. Đồng nghiệp đề nghị từ nay công ty chỉ dùng ridge cho mọi bài toán dữ liệu bảng. Bạn trả lời sao?",
    "options": [
      { "text": "Đồng ý, vì kết luận này có số liệu chứ không phải cảm tính", "explanation": "Bằng chứng này chỉ có giá trị cho bộ dữ liệu nhỏ này, nơi giá đúng là tích của các hệ số." },
      { "text": "Phản đối, vì gradient boosting luôn tốt hơn trên dữ liệu bảng", "explanation": "\"Luôn\" cũng sai như đề nghị kia. Số liệu của chính dự án này là phản ví dụ." },
      { "text": "Không: mô hình nào thắng còn tùy cỡ và dạng của dữ liệu", "explanation": "Đúng. Dự án sau vẫn phải thử cả hai. Thứ nên giữ lại là quy trình: có baseline, thử mô hình đơn giản, chọn bằng tập val.", "correct": true },
      { "text": "Không, vì ridge không xử lý được cột nhóm như khu vực hay loại nhà", "explanation": "One-hot đã giải quyết việc đó, và mô hình trong bài đang chạy với ba cột nhóm." }
    ]
  },
  {
    "id": "sua-sau-test",
    "prompt": "Kết quả test là 78%, thiếu một chút so với tiêu chí 80%. Việc nào giữ được sự trung thực?",
    "options": [
      { "text": "Đổi seed tới khi được 80%, rồi ghi seed đó vào báo cáo", "explanation": "Đó là chọn con số may mắn nhất. Chạy trên dữ liệu mới sẽ lại về quanh 78%." },
      { "text": "Bỏ vài tin khó khỏi tập test vì chúng là ngoại lệ", "explanation": "Người dùng thật vẫn đăng những tin khó đó. Bỏ chúng đi chỉ làm bản báo cáo đẹp hơn." },
      { "text": "Thêm đặc trưng rồi chấm lại trên cùng tập test cho tới khi đạt", "explanation": "Mỗi lần chấm lại là một lần học từ tập test. Vài lần như vậy thì nó chỉ còn là tập val thứ hai." },
      { "text": "Báo cáo 78% kèm khoảng tin cậy, cải tiến xong thì chấm bằng tin mới", "explanation": "Đúng. Cải tiến chỉ dựa vào train và val, rồi chấm bằng tin đăng của những tháng tới. Đó là tập test mới, chưa ai nhìn thấy.", "correct": true }
    ]
  }
]
```

Làm xong dự án này là bạn đã đi hết một vòng đầy đủ của Machine Learning cổ điển. Luyện thêm bằng nhóm bài [ML từ đầu](/practice).

Phần còn lại của Module 2 là 11 bài chuyên đề, mở đầu bằng [dò siêu tham số](/lesson/chon-mo-hinh-va-do-sieu-tham-so). Chọn bài nào giống việc của bạn thì học: dự báo doanh số, đọc bình luận, tìm gian lận, gom nhóm khách. Riêng [hệ gợi ý](/lesson/he-goi-y) thì nên học, vì Module 3 có một bài dựng tiếp lên nó. Muốn sang deep learning ngay thì đi tới [mạng nơ-ron và backpropagation](/lesson/mang-neural-va-backpropagation).
