Chị chủ quán cà phê đưa bạn cuốn sổ ba năm và hỏi: "Quán có ổn không em?". Bạn cộng lại rồi chia: trung bình 236 ly mỗi ngày. Con số nghe rất ổn.

Rồi bạn vẽ nó ra. Ba giây sau, bạn thấy có một ngày quán bán được 2.540 ly.

Mắt người tìm ra điều lạ nhanh hơn mọi bảng số. Bài này dạy cách tận dụng con mắt đó: chọn đúng loại hình, vẽ cho gọn, và nhận ra khi nào một cái hình đang lừa mình.

## Nhìn trước khi tin

```python title="Ba con số tóm tắt, rồi một cái hình"
import matplotlib.pyplot as plt
import pandas as pd

ca_phe = pd.read_csv("data/ca-phe-theo-ngay.csv", parse_dates=["ngay"])
ly = ca_phe["so_ly"]
print(f"trung bình {ly.mean():.0f} ly, trung vị {ly.median():.0f}, "
      f"độ lệch chuẩn {ly.std():.0f}")

fig, ax = plt.subplots(figsize=(7, 3), layout="constrained")
ax.plot(ca_phe["ngay"], ly, lw=0.8)
ax.set(title="Số ly bán mỗi ngày", ylabel="ly")
ax.annotate("gõ thừa số 0?", (pd.Timestamp("2024-07-18"), 2540),
            xytext=(-95, -12), textcoords="offset points",
            arrowprops={"arrowstyle": "->"})
plt.show()
```

```output
trung bình 236 ly, trung vị 230, độ lệch chuẩn 95
```

Bấm Chạy để xem hình. Ba con số tóm tắt không nói cho bạn điều nào sau đây:

- Có một ngày 2.540 ly. Nhiều khả năng ai đó gõ thừa số 0 của 254.
- Mỗi năm có một đoạn rơi thẳng xuống 0. Đó là những ngày nghỉ Tết.
- Quán đang lớn lên, và mùa nóng bán chạy hơn mùa lạnh.

(Sổ này là dữ liệu mô phỏng, cùng cuốn với bài [chuỗi thời gian](/lesson/chuoi-thoi-gian).)

Còn một lý do nữa để luôn vẽ hình. Bốn bộ dữ liệu dưới đây có trung bình, độ lệch chuẩn, hệ số tương quan và cả đường thẳng khớp nhất giống hệt nhau:

```python title="Bốn đám điểm, một bộ số"
import matplotlib.pyplot as plt
import numpy as np


def nan(x: np.ndarray, y: np.ndarray, r: float = 0.7) -> np.ndarray:
    """Giữ dáng của y, ép trung bình 5, độ lệch 1, tương quan r với x."""
    zx = (x - x.mean()) / x.std()
    rieng = y - y.mean()
    rieng -= (rieng @ zx) / len(x) * zx  # bỏ phần dính tới x
    return 5 + r * zx + np.sqrt(1 - r**2) * rieng / rieng.std()


rng = np.random.default_rng(3)
x = np.linspace(0, 10, 60)
DANG = {
    "đám mây": rng.normal(size=60),
    "đường cong": -(x - 5) ** 2,
    "một điểm lạc": np.where(np.arange(60) == 50, 9.0, 0.05 * x),
    "hai nhóm": np.where(np.arange(60) % 2, 1.0, -1.0) + x / 50,
}
fig, cac_o = plt.subplots(2, 2, figsize=(7, 5), layout="constrained",
                          sharex=True)
for ax, (ten, dang) in zip(cac_o.flat, DANG.items()):
    y = nan(x, dang)
    doc, chan = np.polyfit(x, y, 1)
    print(f"{ten:13s} trung bình {y.mean():.2f}  độ lệch {y.std():.2f}  "
          f"tương quan {np.corrcoef(x, y)[0, 1]:.2f}  y = {doc:.2f}x "
          f"+ {chan:.2f}")
    ax.scatter(x, y, s=14)
    ax.plot(x, doc * x + chan, color="tab:red", lw=1)
    ax.set_title(ten)
plt.show()
```

```output
đám mây       trung bình 5.00  độ lệch 1.00  tương quan 0.70  y = 0.24x + 3.81
đường cong    trung bình 5.00  độ lệch 1.00  tương quan 0.70  y = 0.24x + 3.81
một điểm lạc  trung bình 5.00  độ lệch 1.00  tương quan 0.70  y = 0.24x + 3.81
hai nhóm      trung bình 5.00  độ lệch 1.00  tương quan 0.70  y = 0.24x + 3.81
```

Hàm `nan` giữ nguyên dáng của từng đám rồi co giãn cho khớp các con số. Với đám đầu tiên, đường thẳng đỏ là một tóm tắt tốt. Với đám thứ hai, mối quan hệ là đường cong. Đám thứ ba thẳng tắp và có đúng một điểm lạc. Đám thứ tư là hai nhóm bị trộn vào nhau. Bốn câu chuyện khác hẳn, mà bảng số không phân biệt được. Người đầu tiên bày trò này là nhà thống kê Francis Anscombe, năm 1973, với [bộ tứ mang tên ông](https://en.wikipedia.org/wiki/Anscombe%27s_quartet).

## Một hình gồm những gì

Matplotlib rối vì có hai cách gọi lẫn lộn trên mạng. Hãy dùng một cách duy nhất:

```python no-run title="Khung sườn cho mọi hình"
fig, ax = plt.subplots(figsize=(7, 3), layout="constrained")
ax.plot(x, y)
ax.set(title="Điều muốn nói", xlabel="tháng", ylabel="ly mỗi ngày")
fig.savefig("hinh.png", dpi=200)
```

`fig` là tờ giấy, `ax` là một khung vẽ trên tờ giấy đó. Mọi thứ đều gọi qua `ax`. Cách kia là `plt.plot(...)`, vẽ vào "khung đang dùng gần nhất", và sẽ vẽ nhầm chỗ ngay khi bạn có hai khung. `layout="constrained"` tự chừa chỗ để chữ không đè lên nhau.

| Muốn | Gọi |
|---|---|
| Đường, chấm | `ax.plot`, `ax.scatter` |
| Cột, cột nằm ngang | `ax.bar`, `ax.barh` |
| Histogram, hộp | `ax.hist`, `ax.boxplot` |
| Bảng màu | `ax.imshow`, `ax.hist2d` |
| Đường mốc, ghi chú | `ax.axhline`, `ax.axvline`, `ax.annotate` |
| Trục log | `ax.set_yscale("log")` |

**Seaborn** là lớp vỏ bên ngoài matplotlib, tiện khi dữ liệu đã nằm trong bảng pandas. Bạn chỉ cần nói cột nào làm trục nào. Bên trong vẫn là `fig` và `ax`:

```python no-run title="Vẽ thẳng từ bảng bằng seaborn"
import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns

tro = pd.read_csv("data/nha-tro-sach.csv")
fig, (trai, phai) = plt.subplots(1, 2, figsize=(9, 3))
sns.boxplot(data=tro, x="gia", y="loai", ax=trai)
sns.histplot(data=tro, x="gia", hue="loai", multiple="stack", ax=phai)

# mỗi mức nội thất một khung, tự chia sẵn
sns.relplot(data=tro, x="dien_tich", y="gia", col="noi_that", s=12)
plt.show()
```

```output

```

```video
{
  "title": "Hướng Dẫn Trực Quan Hoá Dữ Liệu với Matplotlib và Python",
  "source": "CodeXplore",
  "youtubeId": "Ak7GamuoIr4",
  "searchQuery": "CodeXplore Hướng Dẫn Trực Quan Hoá Dữ Liệu với Matplotlib và Python",
  "length": "1:08:00",
  "lang": "vi",
  "note": "Matplotlib từ đầu, giảng tiếng Việt. Xem dần từng phần, vừa xem vừa gõ theo."
}
```

```video
{
  "title": "Learn Matplotlib in 30 Minutes - Python Matplotlib Tutorial",
  "source": "Tech With Tim",
  "youtubeId": "7Lc2AxiM17o",
  "searchQuery": "Tech With Tim Learn Matplotlib in 30 Minutes - Python Matplotlib Tutorial",
  "length": "30:51",
  "lang": "en",
  "note": "Matplotlib trong nửa tiếng: đường, cột, tròn, nhiều khung trong một hình."
}
```

## Chọn hình theo câu hỏi

Đừng hỏi "vẽ hình gì cho đẹp?". Hãy hỏi "mình đang muốn biết điều gì?", vì mỗi câu hỏi có một hai loại hình hợp với nó:

![Tám hình nhỏ, mỗi hình trả lời một câu hỏi bằng dữ liệu của khóa học. Hàng trên: histogram cho câu hỏi giá phòng phân bố ra sao, hộp cho câu hỏi nhóm nào đắt hơn, đường cho câu hỏi thay đổi thế nào theo thời gian, chấm cho câu hỏi hai thứ có đi cùng nhau không. Hàng dưới: cột nằm ngang cho câu hỏi ai nhiều ai ít, cột chồng cho câu hỏi thành phần thay đổi ra sao, bảng màu cho câu hỏi hai chiều cùng lúc, đường tích lũy cho câu hỏi bao nhiêu phần trăm nằm dưới một mốc.](/images/truc-quan-hoa-du-lieu.svg)

Có một thứ tự nên nhớ. Hai nhà nghiên cứu Cleveland và McGill từng cho người ta nhìn hình rồi đoán con số. Mắt đọc **vị trí** chính xác nhất, rồi tới **chiều dài**, rồi tới **góc**, và kém nhất là **diện tích**. Vì vậy cột và chấm luôn dễ đọc hơn hình tròn và bong bóng. Hình tròn chỉ nên dùng khi có hai ba phần, và một phần áp đảo hẳn.

```video
{
  "title": "How To Choose The Right Graph (Types of Graphs and When To Use Them)",
  "source": "UNDATABLE",
  "youtubeId": "o7F-tbBl_hA",
  "searchQuery": "UNDATABLE How To Choose The Right Graph Types of Graphs and When To Use Them",
  "length": "5:03",
  "lang": "en",
  "note": "Chọn loại biểu đồ theo điều bạn muốn nói, trong năm phút."
}
```

### Một cột số: dữ liệu phân bố ra sao?

**Histogram** chia trục số thành các khoảng bằng nhau rồi đếm xem mỗi khoảng có bao nhiêu dòng. Số khoảng do bạn chọn, và nó thay đổi câu chuyện:

```python title="Giá phòng trọ: 5 cột, 40 cột, rồi tô theo loại"
import matplotlib.pyplot as plt
import pandas as pd

tro = pd.read_csv("data/nha-tro-sach.csv")
LOAI = ["phòng trọ", "căn hộ mini", "nhà nguyên căn"]

fig, cac_o = plt.subplots(2, 2, figsize=(7, 5.6), layout="constrained")
for ax, so_cot in zip(cac_o[0], (5, 40)):
    ax.hist(tro["gia"], bins=so_cot)
    ax.set(title=f"{so_cot} cột", xlabel="giá (triệu/tháng)")
cac_o[0, 0].set_ylabel("số phòng")

theo_loai = [tro.loc[tro["loai"] == ten, "gia"] for ten in LOAI]
cac_o[1, 0].hist(theo_loai, bins=40, stacked=True, label=LOAI)
cac_o[1, 0].legend(fontsize=8)
cac_o[1, 0].set(title="40 cột, tô theo loại nhà", ylabel="số phòng")

for ten, gia in zip(LOAI, theo_loai):
    gia = gia.sort_values()
    phan = [(i + 1) / len(gia) for i in range(len(gia))]
    cac_o[1, 1].step(gia, phan, where="post", label=ten)
    duoi_4 = (gia <= 4).mean()
    print(f"{ten:15s} {len(gia):4d} tin, {duoi_4:4.0%} có giá từ 4 triệu "
          f"trở xuống, trung vị {gia.median():.1f}")
cac_o[1, 1].axvline(4, color="gray", ls=":")
cac_o[1, 1].set(title="Đường tích lũy", ylabel="phần từ đó trở xuống")
plt.show()
```

```output
phòng trọ        667 tin,  96% có giá từ 4 triệu trở xuống, trung vị 2.4
căn hộ mini      401 tin,  24% có giá từ 4 triệu trở xuống, trung vị 5.0
nhà nguyên căn   132 tin,   1% có giá từ 4 triệu trở xuống, trung vị 8.4
```

Với 5 cột, bạn chỉ thấy "càng đắt càng ít". Với 40 cột, một cái bướu hiện ra ở khoảng 2 tới 3 triệu, theo sau là một cái đuôi dài. Tô màu theo loại nhà thì hiểu ngay: đây là **ba cái chợ khác nhau** xếp chồng lên nhau. Lấy một giá trung bình cho cả ba thì chẳng nói lên điều gì. Quy tắc: thử ít nhất ba số cột khác nhau trước khi kết luận.

Hình cuối là **đường tích lũy** (ECDF). Ở mỗi mức giá, nó cho biết bao nhiêu phần có giá từ đó trở xuống. Nó không cần chọn số cột, và trả lời thẳng câu người thuê nhà muốn hỏi: có 4 triệu thì chọn được 96% số phòng trọ, 24% căn hộ mini và 1% nhà nguyên căn. Chỗ nào đường dốc đứng là chỗ có nhiều phòng nhất.

**Box plot** gọn hơn nữa. Cái hộp chứa một nửa số dòng nằm giữa, vạch trong hộp là trung vị, hai râu kéo tới dòng xa nhất còn trong tầm 1,5 lần chiều dài hộp, ai xa hơn thì vẽ thành chấm. Nó hợp để xếp hai chục nhóm cạnh nhau. Đổi lại, nó giấu số bướu: một đám và hai đám có thể cho ra cùng một cái hộp.

**Đường mật độ** (KDE, viết tắt của kernel density estimation) là histogram không còn các cạnh. Đặt lên mỗi phòng một cái chuông nhỏ, rồi cộng hết các chuông lại. Chỗ nào nhiều phòng thì các chuông chồng lên nhau thành bướu cao:

$$
\hat{p}(x) = \frac{1}{n} \sum_{i=1}^{n} \frac{1}{h\sqrt{2\pi}} \exp\left( -\frac{(x - x_i)^2}{2h^2} \right)
$$

- $x_i$: giá của phòng thứ $i$, $n$: số phòng. $h$: **bề rộng** của mỗi chuông (bandwidth), do bạn chọn.

$h$ đóng đúng vai của số cột. Chuông hẹp quá thì đường lởm chởm, mỗi phòng một đỉnh. Chuông rộng quá thì ba cái chợ nhòe thành một:

```python title="Đường mật độ tự viết: cộng các chuông nhỏ"
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

gia = pd.read_csv("data/nha-tro-sach.csv")["gia"].to_numpy()
luoi = np.linspace(-3, 18, 500)


def mat_do(x: np.ndarray, du_lieu: np.ndarray, h: float) -> np.ndarray:
    z = (x[:, None] - du_lieu[None, :]) / h      # (500, n)
    chuong = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)
    return chuong.mean(axis=1) / h               # (500,)


def so_dinh(y: np.ndarray) -> int:
    return int(((y[1:-1] > y[:-2]) & (y[1:-1] > y[2:])).sum())


# Quy tắc Silverman: một điểm xuất phát hợp lý cho h
q1, q3 = np.percentile(gia, [25, 75])
do_rong = min(gia.std(ddof=1), (q3 - q1) / 1.34)
silverman = 0.9 * do_rong * len(gia) ** -0.2

fig, ax = plt.subplots(figsize=(7, 3.4), layout="constrained")
ax.hist(gia, bins=40, density=True, color="lightgray")
for h in (0.05, silverman, 1.5):
    y = mat_do(luoi, gia, h)
    ax.plot(luoi, y, label=f"h = {h:.2f}")
    am = y[luoi < 0].sum() / y.sum()
    print(f"h = {h:.2f}: {so_dinh(y):2d} đỉnh, "
          f"{am:.1%} diện tích nằm ở giá âm")
ax.set(xlabel="giá (triệu/tháng)", ylabel="mật độ")
ax.legend()
plt.show()
```

```output
h = 0.05: 40 đỉnh, 0.0% diện tích nằm ở giá âm
h = 0.47:  2 đỉnh, 0.0% diện tích nằm ở giá âm
h = 1.50:  1 đỉnh, 3.7% diện tích nằm ở giá âm
```

Để ý cột cuối: chuông không biết rằng giá phòng không thể âm, nên nó tràn sang bên trái số 0. Gặp dữ liệu có biên như giá tiền, tỉ lệ hay thời gian chờ, hãy cắt trục ở biên, hoặc vẽ mật độ của $\log$ giá. Trong pandas, `tro["gia"].plot.kde()` làm việc này bằng một dòng, còn seaborn có `kdeplot`.

```video
{
  "title": "What is kernel density estimation? And how to build a KDE plot in Python? | Seaborn KDEplot",
  "source": "Kimberly Fessel",
  "youtubeId": "DCgPRaIDYXA",
  "searchQuery": "Kimberly Fessel What is kernel density estimation And how to build a KDE plot in Python Seaborn KDEplot",
  "length": "9:13",
  "lang": "en",
  "note": "Đường mật độ là gì và cách vẽ nó trong Python bằng seaborn."
}
```

### Khi các chấm đè lên nhau

```python title="10.382 lượt đánh giá trông như năm vạch kẻ"
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

dg = pd.read_csv("data/danh-gia.csv")
dg["tb_quan"] = dg.groupby("quan")["sao"].transform("mean")
vi_tri = dg[["tb_quan", "sao"]].drop_duplicates()
print(f"{len(dg):,} lượt đánh giá chỉ nằm ở {len(vi_tri)} vị trí")

rng = np.random.default_rng(0)
xe_dich = dg["sao"] + rng.uniform(-0.35, 0.35, len(dg))
fig, cac_o = plt.subplots(1, 3, figsize=(8, 3), layout="constrained",
                          sharey=True)
cac_o[0].scatter(dg["tb_quan"], dg["sao"], s=8)
cac_o[0].set(title="chấm bình thường", ylabel="số sao khách cho")
cac_o[1].scatter(dg["tb_quan"], xe_dich, s=4, alpha=0.08)
cac_o[1].set(title="xê dịch, làm mờ", xlabel="điểm trung bình của quán")
cac_o[2].hist2d(dg["tb_quan"], dg["sao"], cmap="viridis",
                bins=[np.arange(2.8, 4.8, 0.2), np.arange(0.5, 6)])
cac_o[2].set(title="đếm theo ô")
plt.show()
```

```output
10,382 lượt đánh giá chỉ nằm ở 476 vị trí
```

Nhìn hình đầu, bạn sẽ tưởng 1 sao cũng nhiều như 5 sao. Thật ra 1 sao chỉ có 64 lượt, còn 4 sao có 3.939 lượt. Hơn mười nghìn chấm đang đè lên nhau ở 476 vị trí. Tên của lỗi này là **overplotting**. Có hai cách chữa: xê dịch mỗi chấm một chút rồi làm mờ, hoặc bỏ chấm, chia ô và đếm. Dữ liệu càng nhiều thì cách thứ hai càng đáng dùng.

### Nhiều nhóm: đừng nhồi vào một khung

Mười đường mười màu trong một khung thì không ai đọc nổi, dân trong nghề gọi là đĩa mì Ý. Hãy cho mỗi nhóm một khung nhỏ, dùng chung trục, và vẽ mọi nhóm khác thành nền xám:

```python title="Ba năm, ba khung, chung một trục"
import matplotlib.pyplot as plt
import pandas as pd

df = pd.read_csv("data/ca-phe-theo-ngay.csv", parse_dates=["ngay"])
df.loc[df["so_ly"] > 1000, "so_ly"] = None  # ngày gõ nhầm
df.loc[df["so_ly"] == 0, "so_ly"] = None  # quán nghỉ Tết
df["muot"] = df["so_ly"].rolling(14, min_periods=5, center=True).mean()
df["nam"], df["thu"] = df["ngay"].dt.year, df["ngay"].dt.dayofyear
bang = df.pivot(index="thu", columns="nam", values="muot")

fig, cac_o = plt.subplots(1, 3, figsize=(8, 2.8), layout="constrained",
                          sharey=True)
for ax, nam in zip(cac_o, bang.columns):
    ax.plot(bang, color="lightgray", lw=1)  # cả ba năm làm nền
    ax.plot(bang[nam], color="tab:blue", lw=2)
    ax.set(title=str(nam), ylim=(0, None), xlabel="ngày thứ mấy")
    dinh = bang[nam].idxmax()
    print(f"{nam}: đông nhất quanh ngày {dinh} của năm, "
          f"{bang[nam].max():.0f} ly mỗi ngày")
cac_o[0].set_ylabel("ly mỗi ngày")
plt.show()
```

```output
2023: đông nhất quanh ngày 141 của năm, 227 ly mỗi ngày
2024: đông nhất quanh ngày 159 của năm, 295 ly mỗi ngày
2025: đông nhất quanh ngày 167 của năm, 329 ly mỗi ngày
```

Kiểu này gọi là **small multiples**. Mắt chỉ cần học cách đọc một khung rồi áp dụng cho mọi khung. Ở đây bạn thấy ngay hai điều: năm sau cao hơn năm trước, và cả ba năm có cùng dáng, hụt xuống quanh Tết rồi đông nhất vào cuối tháng 5 tới giữa tháng 6. Chú ý hai dòng `None` ở đầu: bỏ ngày gõ nhầm và ngày nghỉ Tết *trước* khi làm mượt, nếu không một ngày 2.540 ly sẽ nâng cả hai tuần quanh nó lên.

### Khi nào dùng thang log?

Trên trục thường, mỗi vạch *cộng* thêm một lượng. Trên **thang log**, mỗi vạch *nhân* lên một số lần: 1, 10, 100, 1.000. Dùng nó khi các con số chênh nhau hàng trăm lần (lương, dân số, lượt xem), hoặc khi bạn quan tâm tới *tỉ lệ* tăng: thứ gì tăng đều 5% mỗi tháng sẽ là một đường thẳng. Hai điều cần nhớ: ghi rõ "thang log" trên trục, và số 0 không có chỗ trên thang này.

## Hình nói dối như thế nào

Phần này để bạn không bị lừa, và cũng để bạn không vô tình lừa người khác.

```video
{
  "title": "How to spot a misleading graph - Lea Gaslowitz",
  "source": "TED-Ed",
  "youtubeId": "E91bGT9BjYk",
  "searchQuery": "TED-Ed How to spot a misleading graph - Lea Gaslowitz",
  "length": "4:10",
  "lang": "en",
  "note": "Ba cách một đồ thị đánh lừa người xem, bằng ví dụ có thật."
}
```

### Cột không bắt đầu từ 0

```python title="Cùng ba con số, hai cái trục"
import matplotlib.pyplot as plt
import pandas as pd

df = pd.read_csv("data/ca-phe-theo-ngay.csv", parse_dates=["ngay"])
df = df[df["so_ly"].between(1, 1000)]
tb = df.groupby(df["ngay"].dt.year)["so_ly"].mean()
that = tb[2025] / tb[2023]

fig, cac_o = plt.subplots(1, 2, figsize=(7, 3), layout="constrained")
for ax, day in zip(cac_o, (185, 0)):
    ax.bar(tb.index.astype(str), tb)
    ax.set(ylim=(day, 285), title=f"trục bắt đầu từ {day}")
    ve = (tb[2025] - day) / (tb[2023] - day)
    print(f"trục từ {day:3d}: cột 2025 cao gấp {ve:4.1f} lần cột 2023, "
          f"số thật gấp {that:.2f} lần")
plt.show()
```

```output
trục từ 185: cột 2025 cao gấp 10.5 lần cột 2023, số thật gấp 1.43 lần
trục từ   0: cột 2025 cao gấp  1.4 lần cột 2023, số thật gấp 1.43 lần
```

Doanh số tăng 43%, nhưng hình bên trái cho cảm giác quán đông gấp mười. Người xem so chiều cao của cột, nên **cột luôn phải bắt đầu từ 0**. Đường và chấm thì khác. Ở đó mắt đọc vị trí và độ dốc, nên cắt trục được, miễn là ghi rõ. Nhiệt độ cơ thể vẽ từ 0 độ thì sốt 40 độ trông cũng như bình thường.

### Hai trục tung

Bạn từng thấy hình có một trục bên trái, một trục bên phải, và hai đường quấn lấy nhau như thể đường này kéo đường kia. Thử lấy hai đường **không dính gì tới nhau** xem sao:

```python title="Hai đường ngẫu nhiên, vẫn trông như một cặp"
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(1)
buoc = rng.normal(size=(2000, 2, 250))  # 2000 cặp, mỗi đường 250 ngày
cap = buoc.cumsum(axis=2)  # mỗi ngày nhích lên xuống ngẫu nhiên
r = np.array([np.corrcoef(a, b)[0, 1] for a, b in cap])
for nguong in (0.5, 0.8):
    print(f"tương quan mạnh hơn {nguong}: {(abs(r) > nguong).mean():.0%} "
          "số cặp")

dau = r.argmax()
r_buoc = abs(np.corrcoef(*buoc[dau])[0, 1])
print(f"cặp giống nhau nhất: {r[dau]:.2f}, nhưng mức thay đổi mỗi ngày "
      f"thì {r_buoc:.2f}")
fig, trai = plt.subplots(figsize=(7, 2.8), layout="constrained")
phai = trai.twinx()  # trục tung thứ hai ở bên phải
trai.plot(cap[dau, 0], color="tab:blue")
phai.plot(cap[dau, 1], color="tab:orange")
trai.set(title="Hai đường không dính gì tới nhau", xlabel="ngày")
plt.show()
```

```output
tương quan mạnh hơn 0.5: 41% số cặp
tương quan mạnh hơn 0.8: 7% số cặp
cặp giống nhau nhất: 0.96, nhưng mức thay đổi mỗi ngày thì 0.00
```

Hai trong năm cặp ngẫu nhiên có tương quan mạnh hơn 0,5. Lý do là đường nào trôi dần theo thời gian cũng có đoạn đi lên, đoạn đi xuống, và hai đường như vậy rất dễ tình cờ trôi cùng hướng. Thêm trục thứ hai, kéo giãn cho vừa, là chúng dính vào nhau. Cách kiểm tra nhanh: so **mức thay đổi từng ngày** thay vì so hai đường. Ở cặp trên, tương quan từ 0,96 rơi về 0.

### Vài chiêu khác

| Chiêu | Vì sao lừa được | Cách chữa |
|---|---|---|
| Vẽ tổng cộng dồn | Tổng cộng dồn *không bao giờ* đi xuống, kể cả khi quán đang ế dần | Vẽ số của từng kỳ |
| Chỉ vẽ ba tháng đẹp nhất | Người xem không biết trước đó có gì | Vẽ cả quãng dài, tô đậm đoạn đang nói |
| Tăng gấp đôi, vẽ hình tròn có bán kính gấp đôi | Diện tích thành gấp bốn | Dùng cột |
| "Quận A có nhiều tai nạn nhất" | Quận A cũng đông dân nhất | Chia cho dân số |
| Trung bình không kèm số mẫu | Trung bình của 3 người đứng cạnh trung bình của 3.000 người | Ghi `n`, vẽ thêm [khoảng tin cậy](/lesson/thong-ke-suy-luan) |

## Màu là để nói, không phải để trang trí

Có ba loại bảng màu cho ba loại dữ liệu. **Nhóm rời nhau** (loại nhà, tên quận) thì mỗi nhóm một màu khác hẳn, đừng quá sáu bảy nhóm. **Từ ít tới nhiều** thì dùng một dải sáng dần. **Có điểm giữa** (lãi và lỗ, tương quan âm và dương) thì dùng hai màu gặp nhau ở màu trắng.

Với loại thứ hai, có một cái bẫy lâu đời là bảng màu cầu vồng. Hãy tính độ sáng mà mắt cảm nhận:

```python title="Cầu vồng sáng tối lộn xộn"
import matplotlib.pyplot as plt
import numpy as np


def do_sang(rgb: np.ndarray) -> np.ndarray:
    """Độ sáng mắt người cảm nhận (L*), 0 là đen, 100 là trắng."""
    tuyen_tinh = np.where(rgb <= 0.04045, rgb / 12.92,
                          ((rgb + 0.055) / 1.055) ** 2.4)
    y = tuyen_tinh @ [0.2126, 0.7152, 0.0722]
    return np.where(y > 0.008856, 116 * np.cbrt(y) - 16, 903.3 * y)


muc = np.linspace(0, 1, 9)
fig, cac_o = plt.subplots(2, 1, figsize=(7, 1.8), layout="constrained")
for ax, ten in zip(cac_o, ("viridis", "jet")):
    sang = do_sang(plt.get_cmap(ten)(muc)[:, :3])
    print(f"{ten:8s}", " ".join(f"{s:4.0f}" for s in sang),
          "  luôn sáng dần:", bool((np.diff(sang) > 0).all()))
    ax.imshow(np.linspace(0, 1, 256)[None], cmap=ten, aspect="auto")
    ax.set(yticks=[], xticks=[], ylabel=ten)
plt.show()
```

```output
viridis    15   26   36   45   54   64   73   82   91   luôn sáng dần: True
jet        13   32   55   90   90   95   71   54   25   luôn sáng dần: False
```

`viridis` sáng dần đều từ 15 lên 91, nên số lớn hơn luôn trông sáng hơn. Còn `jet` chói nhất ở giữa rồi tối lại, nên mắt bạn sẽ dán vào vùng vàng dù ở đó chẳng có gì. In đen trắng thì nó vô nghĩa hoàn toàn.

Thêm một điều: khoảng [1 trong 12 nam giới](https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/color-blindness) khó phân biệt một số màu, hay gặp nhất là đỏ với xanh lá. Đừng để màu gánh một mình. Ghi tên ngay cạnh đường, dùng nét đứt, hoặc đổi hình của chấm. Và mẹo rẻ nhất để hình trông có nghề: **tô xám hết, chỉ tô màu đúng thứ bạn đang nói tới**.

## Biến hình thành thứ người khác bấm được

Chị chủ nhà trọ không mở notebook. Chị muốn một trang web có thanh kéo. **Streamlit** biến một file Python thành trang web, không cần viết dòng HTML nào:

```python no-run title="xem_tro.py"
import matplotlib.pyplot as plt
import pandas as pd
import streamlit as st


@st.cache_data  # đọc file một lần, dùng lại cho mọi lần bấm
def doc() -> pd.DataFrame:
    return pd.read_csv("data/nha-tro-sach.csv")


tro = doc()
st.title("Tìm phòng vừa túi tiền")
loai = st.selectbox("Loại nhà", sorted(tro["loai"].unique()))
gia = st.slider("Giá tối đa (triệu/tháng)", 1.0, 15.0, 4.0, 0.5)

hop = tro[(tro["loai"] == loai) & (tro["gia"] <= gia)]
st.metric("Số phòng hợp", len(hop))

fig, ax = plt.subplots(figsize=(6, 3), layout="constrained")
ax.scatter(hop["cach_trung_tam"], hop["gia"], s=10, alpha=0.5)
ax.set(xlabel="cách trung tâm (km)", ylabel="giá (triệu/tháng)")
st.pyplot(fig)
st.dataframe(hop.nsmallest(20, "gia")[["khu", "dien_tich", "gia"]])
```

Cài bằng `pip install streamlit`, rồi chạy `streamlit run xem_tro.py`, trình duyệt sẽ tự mở. Cách nó hoạt động đơn giản tới mức lạ: mỗi lần ai đó kéo thanh trượt, **cả file chạy lại từ đầu**, và `gia` nhận giá trị mới. Vì vậy phần nặng như đọc file hay nạp mô hình phải nằm trong hàm có `@st.cache_data` hoặc `@st.cache_resource`, nếu không mỗi cú kéo là một lần chờ.

App cũng [kiểm thử được](/lesson/go-loi-va-kiem-thu), không cần ngồi bấm bằng tay:

```python no-run title="thu_app.py"
from streamlit.testing.v1 import AppTest

app = AppTest.from_file("xem_tro.py").run()
print("số lỗi:", len(app.exception))
print("lúc mới mở:", app.metric[0].value, "phòng")
app.selectbox[0].select("phòng trọ").run()
app.slider[0].set_value(2.0).run()
print("phòng trọ tới 2 triệu:", app.metric[0].value, "phòng")
```

```output
số lỗi: 0
lúc mới mở: 95 phòng
phòng trọ tới 2 triệu: 186 phòng
```

Cùng loại này còn có **Gradio**, tiện khi bạn chỉ muốn khoe một hàm hay một mô hình: `gr.Interface(fn=doan, inputs=["number", "number"], outputs="text").launch()` là đủ một trang có ô nhập và nút bấm. Cần phục vụ nhiều người dùng thật thì mới tới [FastAPI](/lesson/serving-va-toi-uu-inference).

### Trước khi gửi hình đi

1. Tiêu đề nói **kết luận** ("Khách tăng 43% sau hai năm"), không nói tên cột ("Biểu đồ so_ly theo nam").
2. Hai trục đều có tên và đơn vị.
3. Cột bắt đầu từ 0.
4. Tên nhóm ghi ngay cạnh đường, đỡ phải liếc qua liếc lại bảng chú thích.
5. Có ghi nguồn, khoảng thời gian và số mẫu.
6. Thử thu nhỏ còn nửa màn hình điện thoại. Còn đọc được không?

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "chon-hinh",
    "prompt": "Bạn muốn biết \"bao nhiêu phần trăm đơn được giao trong vòng 30 phút?\" và so giữa năm chi nhánh. Hình nào trả lời thẳng nhất?",
    "options": [
      { "text": "Hình tròn cho mỗi chi nhánh, mỗi phần là một khoảng thời gian", "explanation": "Mắt so góc giữa năm hình tròn rất kém, và bạn phải chọn trước các khoảng." },
      { "text": "Năm đường nối thời gian giao của từng đơn theo thứ tự ngày", "explanation": "Hình này trả lời \"thay đổi theo ngày ra sao\", còn phần trăm thì phải tự đếm." },
      { "text": "Đường tích lũy của năm chi nhánh trên cùng một khung", "explanation": "Đúng. Kẻ một đường dọc ở 30 phút là đọc được năm con số phần trăm.", "correct": true },
      { "text": "Cột cao bằng thời gian giao trung bình của mỗi chi nhánh", "explanation": "Trung bình không cho biết bao nhiêu phần trăm nằm dưới 30 phút." }
    ]
  },
  {
    "id": "cat-truc",
    "prompt": "Một báo cáo có hai cột: \"Độ chính xác cũ 91%, mới 92%\", trục tung chạy từ 90% tới 92,5%. Nhận xét nào đúng?",
    "options": [
      { "text": "Cột mới cao gấp đôi cột cũ, trong khi số thật chỉ hơn một điểm", "explanation": "Đúng. Từ 90, cột cũ cao 1 và cột mới cao 2. Hãy vẽ bằng chấm kèm khoảng tin cậy, hoặc để trục từ 0.", "correct": true },
      { "text": "Trục như vậy là đúng, vì nếu bắt đầu từ 0 thì không thấy chênh lệch", "explanation": "Không thấy chênh lệch lớn chính là sự thật. Muốn phóng to thì dùng chấm, đừng dùng cột." },
      { "text": "Lỗi nằm ở chỗ dùng hai màu khác nhau cho hai cột", "explanation": "Màu không làm sai tỉ lệ. Cái trục mới làm sai." },
      { "text": "Không có vấn đề gì vì trục có ghi số đầy đủ", "explanation": "Người xem so chiều cao trước, đọc số trên trục sau, và nhiều người không đọc." }
    ]
  },
  {
    "id": "cong-don",
    "prompt": "Slide ghi \"Tổng số người dùng đăng ký tăng liên tục 24 tháng\". Bạn nên hỏi thêm điều gì trước tiên?",
    "options": [
      { "text": "Hình này vẽ bằng thư viện nào, có tự động cập nhật không", "explanation": "Không liên quan tới nội dung." },
      { "text": "Vì sao không dùng thang log cho trục tung", "explanation": "Có thể hữu ích, nhưng chưa chạm vào vấn đề chính." },
      { "text": "Có thể đổi sang hình tròn cho dễ nhìn không", "explanation": "Hình tròn không diễn tả được thay đổi theo thời gian." },
      { "text": "Mỗi tháng có bao nhiêu người mới, bao nhiêu người còn dùng", "explanation": "Đúng. Tổng cộng dồn luôn đi lên. Số người mới mỗi tháng có thể đang giảm mà hình này không cho thấy.", "correct": true }
    ]
  },
  {
    "id": "de-len",
    "prompt": "Bạn vẽ 500.000 điểm bằng `ax.scatter` và được một mảng xanh đặc. Nên làm gì?",
    "options": [
      { "text": "Tăng kích thước hình lên gấp đôi rồi vẽ lại", "explanation": "Nửa triệu chấm trên tờ giấy gấp đôi vẫn là một mảng đặc." },
      { "text": "Chia thành ô rồi tô màu theo số điểm rơi vào mỗi ô", "explanation": "Đúng. `hist2d` hoặc `hexbin` cho thấy chỗ nào dày, chỗ nào thưa, và file cũng nhẹ đi nhiều.", "correct": true },
      { "text": "Chỉ vẽ 100 điểm đầu tiên của bảng cho thoáng", "explanation": "Những dòng đầu bảng thường cùng một ngày hay một nhóm. Muốn bớt thì phải lấy ngẫu nhiên." },
      { "text": "Đổi sang bảng màu cầu vồng cho dễ phân biệt", "explanation": "Mọi chấm vẫn đè lên nhau, chỉ là nhiều màu hơn." }
    ]
  }
]
```

### Bài tập

Bạn có thời gian phản hồi (mili giây) của hai phiên bản máy chủ. Trung bình của hai bên gần như bằng nhau. Viết hàm `phan_tram_tren(x, moc)` trả về phần trăm số lượt chậm hơn `moc`, rồi vẽ hai đường tích lũy trên cùng một khung, trục hoành thang log. Bản nào tốt hơn?

````solution title="Lời giải"
```python title="Trung bình bằng nhau, trải nghiệm khác hẳn"
import matplotlib.pyplot as plt
import numpy as np


def phan_tram_tren(x: np.ndarray, moc: float) -> float:
    return float((x > moc).mean() * 100)


rng = np.random.default_rng(5)
a = rng.lognormal(np.log(195), 0.25, 5000)
b = rng.lognormal(np.log(122), 0.25, 5000)
xui = rng.random(5000) < 0.05  # 5% số lượt của bản B bị kẹt đâu đó
b[xui] = rng.lognormal(np.log(1800), 0.3, xui.sum())

fig, ax = plt.subplots(figsize=(6, 3), layout="constrained")
for ten, x in (("bản A", a), ("bản B", b)):
    ax.step(np.sort(x), np.arange(1, len(x) + 1) / len(x), label=ten)
    print(f"{ten}: trung bình {x.mean():.0f} ms, "
          f"chậm hơn 1 giây {phan_tram_tren(x, 1000):.1f}% số lượt")
ax.set(xscale="log", xlabel="mili giây (thang log)",
       ylabel="phần từ đó trở xuống")
ax.legend()
plt.show()
```

```output
bản A: trung bình 203 ms, chậm hơn 1 giây 0.0% số lượt
bản B: trung bình 201 ms, chậm hơn 1 giây 4.4% số lượt
```

Trung bình hai bên ngang nhau, nhưng bản B có một nhóm nhỏ rất chậm. Bản A thì ai cũng chờ gần như nhau. Trên đường tích lũy, bản B lên rất nhanh lúc đầu rồi nằm ngang một đoạn dài: đó là những khách đang bực mình. Trung bình giấu họ đi, còn bài [phục vụ mô hình](/lesson/serving-va-toi-uu-inference) sẽ dùng phân vị 95 và 99 để lôi họ ra.
````

Luyện thêm có chấm tự động: [Hệ số nói dối](/practice/he-so-noi-doi), [Vạch chia đẹp](/practice/vach-chia-dep) và [Vẽ một triệu điểm](/practice/thu-gon-de-ve). Bài tiếp theo mở nắp những cái hộp bạn vẫn dùng hằng ngày: `dict`, hàng đợi, cây và đồ thị, trong bài [cấu trúc dữ liệu](/lesson/cau-truc-du-lieu).
