## Trực giác

Ngân hàng vừa từ chối hồ sơ vay của chị Lan. Mô hình nói: "xác suất trả được nợ 32%, dưới ngưỡng 60%". Bây giờ có ba người cùng hỏi một chữ "vì sao":

- **Chị Lan:** vì sao là *tôi*? Tôi phải làm gì để lần sau được duyệt?
- **Giám đốc:** nói chung mô hình này dựa vào *cái gì*? Có dựa vào thứ gì không nên dựa không?
- **Kỹ sư, tức là bạn:** nó học thật, hay chỉ đang ăn gian nhờ một cột bị lộ đáp án?

Ba câu hỏi, ba loại câu trả lời. Câu của giám đốc cần **giải thích toàn cục** (global): nhìn cả mô hình. Câu của chị Lan cần **giải thích cục bộ** (local): nhìn đúng một trường hợp, cộng thêm "đổi gì thì kết quả đổi", gọi là **phản thực tế** (counterfactual).

Kỹ sư thì cần cả hai. Trong [một bài báo nổi tiếng](https://arxiv.org/abs/1602.04938), nhóm tác giả cố tình huấn luyện một mô hình phân biệt chó husky với chó sói trên bộ ảnh mà con sói nào cũng đứng trên nền tuyết. Mô hình đoán khá đúng. Khi vẽ ra vùng ảnh nó dựa vào, họ thấy nó chẳng nhìn con vật nào cả. Nó nhìn tuyết. Điểm số không nói cho bạn biết chuyện đó, phần giải thích thì có.

Mấy năm trước, muốn giải thích được thì phải dùng mô hình đơn giản. Ngày nay có những công cụ giải thích được cả rừng cây lẫn mạng nơ-ron. Bài này tự viết bốn công cụ hay dùng nhất: **permutation importance**, **partial dependence**, **LIME** và **SHAP**.

```video
{
  "title": "XAI (Explainable AI): Sử dụng SHAP (SHapley Additive exPlanations) để đánh giá mô hình học máy.",
  "source": "Chuc Nguyen Van",
  "youtubeId": "o_ge6sYJ1rM",
  "searchQuery": "Chuc Nguyen Van XAI Explainable AI Sử dụng SHAP SHapley Additive exPlanations để đánh giá mô hình học máy",
  "length": "16:36",
  "lang": "vi",
  "note": "Thầy Nguyễn Văn Chức chạy SHAP trên một mô hình thật và đọc từng loại biểu đồ. Xem để biết đích đến trước khi vào công thức."
}
```

## Nền tảng toán học

### Mô hình tự giải thích được

Với [hồi quy tuyến tính](/lesson/hoi-quy-tuyen-tinh), không cần công cụ nào cả. Dự đoán là tổng của từng phần, nên phần đóng góp của cột $j$ so với một trường hợp trung bình là

$$
\phi_j = w_j\,(x_j - \bar{x}_j)
\tag{1}
$$

- $\mathbf{x}$: $(d)$, trường hợp đang xét. $\bar{x}_j$: trung bình cột $j$. $w_j$, $\phi_j$ (đọc "phi"): mỗi cái một con số.

Phòng rộng hơn trung bình 10 m², mỗi m² thêm 0,05 triệu, vậy diện tích đẩy giá lên 0,5 triệu. Cây quyết định nông cũng đọc được: đi theo đường từ gốc xuống lá là ra lý do. Khó là ở chỗ 200 cây cộng lại, hay một mạng nơ-ron.

### Xáo một cột xem hỏng tới đâu

[Bài về cây](/lesson/cay-quyet-dinh-va-ensemble) đã dùng **permutation importance**. Viết thành công thức:

$$
\mathrm{PI}_j = \frac{1}{R}\sum_{r=1}^{R} L\bigl(\mathbf{y}, \hat{f}(\mathbf{X}^{(j, r)})\bigr) - L\bigl(\mathbf{y}, \hat{f}(\mathbf{X})\bigr)
\tag{2}
$$

- $\mathbf{X}$: $(n \times d)$ và $\mathbf{y}$: $(n)$, dữ liệu mô hình **chưa thấy**. $\mathbf{X}^{(j,r)}$: bảng đó sau khi xáo cột $j$ lần thứ $r$.
- $L$: hàm lỗi, ví dụ sai số tuyệt đối trung bình. $R$: số lần xáo. $\mathrm{PI}_j$: một con số, lỗi tăng thêm bao nhiêu.

Nó trả lời "mô hình cần cột này tới mức nào", nhưng không nói cột đó đẩy kết quả lên hay xuống.

### Kéo một cột, nhìn dự đoán chạy theo

Muốn biết lên hay xuống, hãy ép cột $j$ bằng một giá trị $v$ cho **mọi** dòng, giữ nguyên các cột còn lại, rồi lấy trung bình dự đoán. Kéo $v$ từ nhỏ tới lớn được một đường, tên là **partial dependence** (PDP):

$$
\mathrm{PDP}_j(v) = \frac{1}{n}\sum_{i=1}^{n} \hat{f}\bigl(v,\ \mathbf{x}_{i, -j}\bigr)
\tag{3}
$$

- $\mathbf{x}_{i,-j}$: $(d - 1)$, các cột còn lại của dòng $i$. $\mathrm{PDP}_j(v)$: một con số.

Lấy trung bình thì gọn, nhưng dễ che mất chuyện. Nếu nửa số quán bán chạy hơn khi trời nóng còn nửa kia bán chậm đi, đường trung bình nằm ngang, và bạn tưởng nhiệt độ vô dụng. Vì vậy hãy vẽ thêm **ICE**: mỗi dòng một đường riêng, không lấy trung bình.

### Chia thưởng công bằng

SHAP dựa trên một bài toán chia tiền từ năm 1953 của nhà toán học Lloyd Shapley. Ba bạn An, Bình, Chi cùng làm một dự án:

| Nhóm làm | Tiền kiếm được (triệu) |
|---|---|
| không ai | 0 |
| An | 4 |
| Bình | 2 |
| Chi | 0 |
| An và Bình | 6 |
| An và Chi | 8 |
| Bình và Chi | 2 |
| cả ba | 12 |

Cả ba kiếm được 12 triệu. Chia thế nào? Chi một mình chẳng kiếm được đồng nào, nhưng đi cùng An thì từ 4 thành 8. Cách của Shapley: tưởng tượng ba người lần lượt bước vào phòng, ghi lại **mỗi người làm số tiền tăng thêm bao nhiêu lúc bước vào**, rồi lấy trung bình trên mọi thứ tự có thể.

| Thứ tự vào | An thêm | Bình thêm | Chi thêm |
|---|---|---|---|
| An, Bình, Chi | 4 | 2 | 6 |
| An, Chi, Bình | 4 | 4 | 4 |
| Bình, An, Chi | 4 | 2 | 6 |
| Bình, Chi, An | 10 | 2 | 0 |
| Chi, An, Bình | 8 | 4 | 0 |
| Chi, Bình, An | 10 | 2 | 0 |
| **Trung bình** | **6,67** | **2,67** | **2,67** |

Cộng lại đúng 12. Không cần liệt kê thứ tự, ta gộp những thứ tự giống nhau lại:

$$
\phi_j = \sum_{S \subseteq D \setminus \{j\}} \frac{\lvert S \rvert!\,(d - \lvert S \rvert - 1)!}{d!}\,\bigl[v(S \cup \{j\}) - v(S)\bigr]
\tag{4}
$$

- $D$: tập tất cả người chơi, có $d$ người. $S$: nhóm đã ở trong phòng trước khi $j$ vào, chạy qua mọi nhóm không có $j$.
- $v(S)$: tiền mà nhóm $S$ kiếm được. $\lvert S \rvert$: số người trong nhóm. $\phi_j$: phần của $j$, một con số.
- Phân số là xác suất để đúng nhóm $S$ vào trước $j$ khi xếp hàng ngẫu nhiên.

### Từ chia tiền sang giải thích dự đoán

Giờ cho mỗi **đặc trưng** là một người chơi, còn "tiền" là dự đoán của mô hình. Nhóm $S$ "có mặt" nghĩa là ta biết giá trị của các cột trong $S$. Các cột vắng mặt thì chưa biết, nên lấy từ một nhóm dòng nền rồi tính trung bình:

$$
v(S) = \frac{1}{m}\sum_{i=1}^{m} \hat{f}\bigl(\mathbf{x}_S,\ \mathbf{b}_{i, \bar{S}}\bigr),
\qquad
\sum_{j=1}^{d} \phi_j = \hat{f}(\mathbf{x}) - \frac{1}{m}\sum_{i=1}^{m} \hat{f}(\mathbf{b}_i)
\tag{5}
$$

- $\mathbf{x}$: $(d)$, trường hợp cần giải thích. $\mathbf{b}_i$: $(d)$, dòng nền thứ $i$ trong $m$ dòng. $\bar{S}$: các cột không nằm trong $S$.
- Vế phải nói: tổng các phần đóng góp đúng bằng *dự đoán cho trường hợp này trừ dự đoán trung bình*. Không thừa không thiếu.

Tính chất "cộng lại vừa khít" là lý do SHAP được dùng rộng rãi. Với mô hình tuyến tính, công thức (4) rút gọn về đúng (1). Cái giá là phải xét $2^d$ nhóm: 10 cột là 1.024 nhóm, 30 cột là hơn một tỉ. Thư viện `shap` có thuật toán riêng cho cây (**TreeSHAP**) tính chính xác mà không phải liệt kê, còn mô hình khác thì lấy mẫu gần đúng.

### LIME: ghé sát lại thì cái gì cũng thẳng

Trái đất tròn, nhưng sân nhà bạn phẳng. **LIME** dùng đúng ý đó: quanh một điểm $\mathbf{x}$, mô hình phức tạp tới đâu cũng gần giống một mô hình tuyến tính. Tạo nhiều điểm lân cận, hỏi mô hình, rồi khớp một đường thẳng, trong đó điểm gần được tính nặng hơn:

$$
\min_{b, \mathbf{w}} \sum_{i=1}^{m} \pi_i \bigl(\hat{f}(\mathbf{z}_i) - b - \mathbf{w}^\top \mathbf{z}_i\bigr)^2 + \lambda \lVert \mathbf{w} \rVert_2^2,
\qquad
\pi_i = e^{-\lVert \mathbf{z}_i - \mathbf{x} \rVert^2 / h^2}
\tag{6}
$$

- $\mathbf{z}_i$: $(d)$, điểm lân cận thứ $i$. $\pi_i$ (đọc "pi"): trọng số của nó. $h$: bán kính "sân nhà", càng nhỏ càng cục bộ.
- $\mathbf{w}$: $(d)$, chính là lời giải thích: quanh đây, mỗi cột tăng một đơn vị thì dự đoán đổi bao nhiêu.

LIME nhanh và dùng được cho ảnh lẫn văn bản, nhưng kết quả thay đổi theo $h$ và theo các điểm được bốc.

### Mạng nơ-ron: đi dọc đường rồi cộng đạo hàm

Với mạng nơ-ron, có sẵn một thứ rẻ tiền: đạo hàm của dự đoán theo từng đầu vào. Vẽ độ lớn của nó lên ảnh thì được **saliency map**, chỗ nào sáng là chỗ mạng nhạy nhất. Nhưng đạo hàm chỉ nói chuyện *ngay tại chỗ đang đứng*. Khi điểm đã bão hòa, nhích thêm chẳng đổi gì, đạo hàm bằng 0, dù chính cột đó vừa đẩy điểm lên cao.

**Integrated gradients** sửa bằng cách đi từ một điểm gốc trung tính (ảnh đen, câu rỗng) tới điểm đang xét, và cộng đạo hàm dọc đường:

$$
\mathrm{IG}_j = (x_j - x'_j) \int_0^1 \frac{\partial f}{\partial x_j}\bigl( \mathbf{x}' + \alpha (\mathbf{x} - \mathbf{x}') \bigr) \, d\alpha
$$

- $\mathbf{x}, \mathbf{x}'$: $(d)$, điểm đang xét và điểm gốc. $\alpha$: đi được bao nhiêu phần đường, từ 0 tới 1. $\mathrm{IG}_j$: công của cột $j$, một con số.

Cộng mọi $\mathrm{IG}_j$ thì được đúng $f(\mathbf{x}) - f(\mathbf{x}')$, không thừa không thiếu, giống tính chất của giá trị Shapley. Với ảnh, người ta hay dùng **Grad-CAM** hơn, vì nó cho ra từng vùng thay vì từng điểm ảnh lấm tấm. Bạn sẽ tự viết nó ở [dự án ảnh](/lesson/du-an-anh).

### Đổi gì thì được duyệt?

Chị Lan không cần biết $\phi_j$. Chị cần một câu làm được: "nếu trả bớt 10,5 triệu nợ thẻ, hồ sơ sẽ được duyệt". Đó là bài toán tìm điểm gần nhất ở bên kia ranh giới:

$$
\mathbf{x}' = \operatorname*{arg\,min}_{\mathbf{z}} \ \mathrm{dist}(\mathbf{x}, \mathbf{z})
\quad \text{sao cho} \quad \hat{f}(\mathbf{z}) \ge t
\tag{7}
$$

- $t$: ngưỡng duyệt. $\mathrm{dist}$: tổng chi phí để đổi, một con số. Chỉ được đổi những cột **đổi được**: nợ thì được, tuổi thì không.

## Trực quan hóa và video

![Hai hình. Trái: đường partial dependence nằm gần ngang, trong khi các đường ICE tách thành hai nhóm, quán bán đồ đá tăng theo nhiệt độ còn quán bán đồ nóng giảm. Phải: thác nước Shapley của một căn hộ mini, đi từ giá trung bình 4,15 triệu qua từng đóng góp để tới dự đoán 7,99 triệu.](/images/giai-thich-mo-hinh.svg)

Hình phải là cách trình bày hay gặp nhất, tên là **waterfall** (thác nước). Bắt đầu từ giá trung bình, mỗi cột đẩy lên hoặc kéo xuống một đoạn, và đoạn cuối dừng đúng ở dự đoán.

**Tự thử:** trả lời trước khi chạy code.

1. Trong ví dụ chia thưởng, nếu Chi làm gì cũng không khiến nhóm nào kiếm thêm được đồng nào thì $\phi_{\text{Chi}}$ bằng bao nhiêu?
2. Dự đoán trung bình là 3,9 triệu, dự đoán cho phòng này là 3,1 triệu. Bốn cột có SHAP là $+0{,}4$, $-0{,}9$, $+0{,}2$ và một số bị che. Số đó là bao nhiêu?
3. PDP của cột "nhiệt độ" nằm ngang. Có thể kết luận mô hình không dùng nhiệt độ không?

````solution title="Đáp án phần Tự thử"
1. Bằng 0. Người không làm tăng tiền của bất kỳ nhóm nào thì không được chia, đó là một trong các điều kiện công bằng mà Shapley đặt ra.
2. Tổng phải bằng $3{,}1 - 3{,}9 = -0{,}8$. Vậy số bị che là $-0{,}8 - (0{,}4 - 0{,}9 + 0{,}2) = -0{,}5$.
3. Không. Có thể hai nhóm phản ứng ngược nhau rồi triệt tiêu, như hình trái. Vẽ ICE, hoặc tính permutation importance: nếu xáo cột này mà lỗi tăng thì mô hình có dùng.
````

```video
{
  "title": "SHAP values for beginners | What they mean and their applications",
  "source": "A Data Odyssey",
  "youtubeId": "MQ6fFDwjuco",
  "searchQuery": "A Data Odyssey SHAP values for beginners What they mean and their applications",
  "length": "7:07",
  "lang": "en",
  "note": "Giải thích SHAP cho người mới trong 7 phút, có đủ các loại biểu đồ hay gặp."
}
```

```video
{
  "title": "Shapley Values : Data Science Concepts",
  "source": "ritvikmath",
  "youtubeId": "NBg7YirBTN8",
  "searchQuery": "ritvikmath Shapley Values Data Science Concepts",
  "length": "15:03",
  "lang": "en",
  "note": "ritvikmath tính Shapley bằng tay với một ví dụ nhỏ, giống bảng An, Bình, Chi ở trên."
}
```

```video
{
  "title": "Explainable AI explained! | #3 LIME",
  "source": "DeepFindr",
  "youtubeId": "d6j6bofhj2M",
  "searchQuery": "DeepFindr Explainable AI explained 3 LIME",
  "length": "13:59",
  "lang": "en",
  "note": "LIME từ ý tưởng tới công thức (6), kèm ví dụ trên dữ liệu bảng."
}
```

```video
{
  "title": "Partial Dependence Plots (Opening the Black Box)",
  "source": "ritvikmath",
  "youtubeId": "uQQa3wQgG_s",
  "searchQuery": "ritvikmath Partial Dependence Plots Opening the Black Box",
  "length": "10:54",
  "lang": "en",
  "note": "Partial dependence plot được dựng từng bước trên giấy."
}
```

## Code thực hành

### PDP và ICE từ đầu

```python title="Đường trung bình nằm ngang đang giấu điều gì?"
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.inspection import partial_dependence

rng = np.random.default_rng(0)
n = 1000                                        # 1.000 ngày bán, mô phỏng
nhiet = rng.uniform(18, 38, n)                  # độ C
ban_da = rng.integers(0, 2, n)                  # 1: quán đồ đá, 0: đồ nóng
chieu = np.where(ban_da == 1, 1.0, -1.0)        # hai loại quán ngược chiều
doanh_thu = 30 + 0.8 * chieu * (nhiet - 28) + rng.normal(0, 2, n)
X = np.column_stack([nhiet, ban_da])
model = RandomForestRegressor(100, min_samples_leaf=5, random_state=0)
model.fit(X, doanh_thu)


def ice(X: np.ndarray, j: int, cac_v: np.ndarray) -> np.ndarray:
    """Mỗi hàng là một đường ICE, shape: (n, số giá trị thử)."""
    ket_qua = np.empty((len(X), len(cac_v)))
    for k, v in enumerate(cac_v):
        X_doi = X.copy()
        X_doi[:, j] = v                         # ép cột j bằng v ở mọi dòng
        ket_qua[:, k] = model.predict(X_doi)
    return ket_qua


cac_v = np.array([20.0, 24, 28, 32, 36])
duong = ice(X, 0, cac_v)
pdp = duong.mean(axis=0)                        # công thức (3)
print("nhiệt độ:     ", cac_v)
print("PDP:          ", pdp.round(1))
print("ICE đồ đá:    ", duong[ban_da == 1].mean(axis=0).round(1))
print("ICE đồ nóng:  ", duong[ban_da == 0].mean(axis=0).round(1))
sk = partial_dependence(model, X, [0], custom_values={0: cac_v},
                        method="brute")["average"][0]
print("khớp sklearn: ", np.allclose(pdp, sk))
```

```output
nhiệt độ:      [20. 24. 28. 32. 36.]
PDP:           [29.4 30.3 29.5 29.4 30.6]
ICE đồ đá:     [23.  27.1 29.1 32.9 36.5]
ICE đồ nóng:   [36.3 33.8 30.  25.5 24.2]
khớp sklearn:  True
```

### Shapley đúng theo công thức

Ta giải thích giá của **một** căn hộ mini trong bộ dữ liệu thuê nhà. Năm cột thì chỉ có 32 nhóm, tính được chính xác:

```python title="Công thức (4) và (5) cho một tin đăng"
from itertools import combinations
from math import factorial

import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.model_selection import train_test_split

df = pd.read_csv("data/nha-tro-sach.csv").dropna(subset=["dien_tich"])
X = pd.DataFrame({
    "diện tích": df["dien_tich"],
    "cách trung tâm": df["cach_trung_tam"],
    "tầng": df["tang"].astype(float),
    "căn hộ mini": (df["loai"] == "căn hộ mini").astype(float),
    "nguyên căn": (df["loai"] == "nhà nguyên căn").astype(float),
})
X_tr, X_te, y_tr, y_te = train_test_split(X, df["gia"], random_state=0)
model = GradientBoostingRegressor(n_estimators=150, random_state=0)
model.fit(X_tr.values, y_tr)
nen = X_tr.values[:100]                         # 100 dòng nền


def v(x: np.ndarray, S: tuple[int, ...]) -> float:
    """Dự đoán trung bình khi chỉ biết các cột trong S, công thức (5)."""
    Z = nen.copy()
    Z[:, list(S)] = x[list(S)]                  # cột có mặt lấy từ x
    return float(model.predict(Z).mean())


def shapley(x: np.ndarray) -> np.ndarray:
    d = len(x)
    nhom = [S for k in range(d + 1) for S in combinations(range(d), k)]
    gia_tri = {S: v(x, S) for S in nhom}        # 2^d nhóm
    phi = np.zeros(d)
    for j in range(d):
        for S in nhom:
            if j not in S:
                w = factorial(len(S)) * factorial(d - len(S) - 1)
                them = gia_tri[tuple(sorted(S + (j,)))] - gia_tri[S]
                phi[j] += w / factorial(d) * them
    return phi


x = X_te.loc[1103].values                       # một căn hộ mini
phi = shapley(x)
goc = model.predict(nen).mean()
print(f"trung bình của 100 tin nền: {goc:.2f} triệu")
for ten, gia_tri, p in zip(X.columns, x, phi):
    print(f"  {ten:15s} = {gia_tri:5.1f}   {p:+.2f}")
du_doan = model.predict(x[None])[0]
print(f"cộng lại: {goc + phi.sum():.2f}, mô hình đoán: {du_doan:.2f}, "
      f"giá thật: {y_te.loc[1103]}")
```

```output
trung bình của 100 tin nền: 4.15 triệu
  diện tích       =  45.9   +2.15
  cách trung tâm  =   0.7   +1.49
  tầng            =   2.0   -0.16
  căn hộ mini     =   1.0   +0.41
  nguyên căn      =   0.0   -0.05
cộng lại: 7.99, mô hình đoán: 7.99, giá thật: 7.7
```

Đọc như kể chuyện: một tin bất kỳ khoảng 4,15 triệu. Căn này rộng 45,9 m² nên cộng 2,15. Nó gần sát trung tâm, thêm 1,49. Là căn hộ mini, thêm 0,41. Cộng hết lại ra đúng con số mô hình đưa ra. Để ý cột cuối: "không phải nhà nguyên căn" cũng có đóng góp, dù rất nhỏ. Cột bằng 0 vẫn là một thông tin.

### LIME từ đầu

```python tiep title="Công thức (6) quanh đúng tin đăng đó"
do_lech = X_tr.values.std(axis=0)               # thang đo của từng cột
rng = np.random.default_rng(0)
for h in (0.5, 2.0):                            # sân nhỏ, sân lớn
    Z = x + rng.normal(size=(3000, len(x))) * do_lech * h
    khoang_cach = (((Z - x) / do_lech) ** 2).sum(axis=1)
    pi = np.exp(-khoang_cach / (h**2 * len(x)))  # điểm gần nặng hơn
    A = np.column_stack([np.ones(len(Z)), (Z - x) / do_lech])
    phat = 1e-3 * np.eye(A.shape[1])
    y_z = model.predict(Z)                      # hỏi mô hình
    he_so = np.linalg.solve(A.T @ (pi[:, None] * A) + phat,
                            A.T @ (pi * y_z))
    print(f"bán kính h = {h}")
    for ten, w, s in zip(X.columns[:3], he_so[1:4], do_lech[:3]):
        print(f"  {ten:15s} tăng 1 đơn vị: {w / s:+.3f} triệu")
```

```output
bán kính h = 0.5
  diện tích       tăng 1 đơn vị: +0.070 triệu
  cách trung tâm  tăng 1 đơn vị: -0.078 triệu
  tầng            tăng 1 đơn vị: -0.063 triệu
bán kính h = 2.0
  diện tích       tăng 1 đơn vị: +0.075 triệu
  cách trung tâm  tăng 1 đơn vị: -0.128 triệu
  tầng            tăng 1 đơn vị: -0.004 triệu
```

Hai bán kính cho hai câu trả lời khác nhau về độ lớn. Không câu nào sai: "quanh ngay đây" và "trong cả khu này" là hai câu hỏi khác nhau. Khi trình bày LIME, luôn nói rõ bạn dùng bán kính nào.

### Thư viện SHAP

Trên máy bạn, cài bằng `pip install shap`. `TreeExplainer` tính đúng công thức (4) cho mô hình cây, nhanh hơn liệt kê hàng nghìn lần. Khối này chạy tiếp ngay sau khối Shapley ở trên:

```python no-run title="Đối chiếu với thư viện shap"
import shap

f32 = np.float32                 # sklearn so ngưỡng ở độ chính xác này
giai_thich = shap.TreeExplainer(model, data=nen.astype(f32))
cua_shap = giai_thich.shap_values(x[None].astype(f32))[0]
print("tự viết:", phi.round(3))
print("shap:   ", cua_shap.round(3))
print("khớp nhau:", np.allclose(phi, cua_shap, atol=1e-6))

tat_ca = giai_thich.shap_values(X_tr.values.astype(f32))  # (n, 5)
trung_binh = np.abs(tat_ca).mean(axis=0)        # độ quan trọng toàn cục
for i in trung_binh.argsort()[::-1]:
    print(f"  {X.columns[i]:15s} {trung_binh[i]:.2f} triệu")
# shap.plots.beeswarm(giai_thich(X_tr.values)) vẽ mọi dòng trên một hình
```

```output
tự viết: [ 2.149  1.488 -0.158  0.413 -0.049]
shap:    [ 2.149  1.488 -0.158  0.413 -0.049]
khớp nhau: True
  diện tích       1.28 triệu
  cách trung tâm  0.46 triệu
  căn hộ mini     0.40 triệu
  tầng            0.10 triệu
  nguyên căn      0.05 triệu
```

Lấy trung bình trị tuyệt đối của SHAP trên nhiều dòng là ra một bảng xếp hạng toàn cục. Như vậy một công cụ trả lời được cả câu của chị Lan lẫn câu của giám đốc.

### Khi điểm đã bão hòa, đạo hàm nói dối

Một máy báo rủi ro có ba cảm biến. Hai cảm biến đầu kêu to là điểm lên sát trần ngay:

```python title="Đạo hàm tại chỗ và integrated gradients"
import numpy as np


def rui_ro(x: np.ndarray) -> float:
    return 1 - np.exp(-4 * x[0] - 4 * x[1]) + 0.1 * x[2]


def dao_ham(x: np.ndarray, h: float = 1e-5) -> np.ndarray:
    buoc = np.eye(3) * h
    return np.array([(rui_ro(x + b) - rui_ro(x - b)) / (2 * h)
                     for b in buoc])


x, goc = np.ones(3), np.zeros(3)         # cả ba cùng kêu, gốc là im lặng
doc_duong = (np.arange(200) + 0.5) / 200  # 200 chặng, lấy điểm giữa
trung_binh = np.mean([dao_ham(goc + a * (x - goc)) for a in doc_duong],
                     axis=0)
ig = (x - goc) * trung_binh

print("đạo hàm tại chỗ:     ", dao_ham(x).round(3))
print("integrated gradients:", ig.round(3))
print(f"cộng lại {ig.sum():.3f}, "
      f"điểm tăng thật {rui_ro(x) - rui_ro(goc):.3f}")
```

```output
đạo hàm tại chỗ:      [0.001 0.001 0.1  ]
integrated gradients: [0.5 0.5 0.1]
cộng lại 1.100, điểm tăng thật 1.100
```

Đạo hàm tại chỗ bảo cảm biến thứ ba quan trọng nhất. Integrated gradients chỉ đúng hai thủ phạm chính, và các phần cộng lại khớp với mức điểm tăng thật.

### Phản thực tế: đổi ít nhất để được duyệt

```python title="Chị Lan cần làm gì để hồ sơ được duyệt?"
import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier

rng = np.random.default_rng(0)
n = 4000                                        # hồ sơ vay mô phỏng
thu_nhap = rng.gamma(6, 3, n)                   # triệu mỗi tháng
no_the = rng.gamma(2, 6, n)                     # triệu đồng nợ thẻ
nam_lam = rng.integers(0, 15, n)                # số năm đi làm
diem = 0.18 * thu_nhap - 0.13 * no_the + 0.1 * nam_lam - 1.6
tra_duoc = rng.random(n) < 1 / (1 + np.exp(-diem))
X = np.column_stack([thu_nhap, no_the, nam_lam])
# Ràng buộc: thu nhập tăng thì điểm không giảm, nợ tăng thì không tăng
model = HistGradientBoostingClassifier(
    monotonic_cst=[1, -1, 1], learning_rate=0.05, random_state=0)
model.fit(X, tra_duoc)

lan = np.array([15.0, 16.0, 3.0])               # hồ sơ của chị Lan
nguong = 0.6
print(f"xác suất hiện tại: {model.predict_proba(lan[None])[0, 1]:.2f}")

# Thử mọi cách: tăng thu nhập tối đa 6 triệu, trả bớt tối đa 16 triệu nợ
tang, tra = np.meshgrid(np.arange(0, 6.5, 0.5), np.arange(0, 16.5, 0.5))
thu = np.column_stack([lan[0] + tang.ravel(), lan[1] - tra.ravel(),
                       np.full(tang.size, lan[2])])
dat = model.predict_proba(thu)[:, 1] >= nguong
# Tăng lương 1 triệu mỗi tháng khó gấp 4 lần trả bớt 1 triệu nợ
chi_phi = 4 * tang.ravel() + tra.ravel()
for ten, duoc_doi in (("chỉ trả nợ", tang.ravel() == 0),
                      ("đổi cả hai", np.ones(len(thu), bool))):
    i = np.where(dat & duoc_doi, chi_phi, np.inf).argmin()
    print(f"{ten}: thu nhập {thu[i, 0]:.1f}, nợ thẻ {thu[i, 1]:.1f}, "
          f"xác suất {model.predict_proba(thu[i:i + 1])[0, 1]:.2f}")
```

```output
xác suất hiện tại: 0.32
chỉ trả nợ: thu nhập 15.0, nợ thẻ 5.5, xác suất 0.60
đổi cả hai: thu nhập 16.5, nợ thẻ 12.0, xác suất 0.62
```

Câu trả lời giờ là một việc làm được. Nhớ loại những gợi ý vô lý kiểu "hãy trẻ đi 5 tuổi".

Dòng `monotonic_cst` là một mẹo đáng nhớ. Không có nó, mô hình học theo nhiễu và đôi khi cho rằng *ít nợ hơn* thì điểm lại *thấp hơn*, một điều không ai giải thích nổi với khách. XGBoost và LightGBM cũng có tùy chọn này.

## Bẫy thường gặp trong production

### Hai cột cùng thông tin che cho nhau

```python title="Thêm một cột thừa làm diện tích trông vô dụng"
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.inspection import permutation_importance

rng = np.random.default_rng(0)
n = 1500
m2 = rng.uniform(10, 80, n)
xa = rng.uniform(0, 15, n)
gia = 1 + 0.08 * m2 - 0.1 * xa + rng.normal(0, 0.5, n)
feet2 = m2 * 10.764 + rng.normal(0, 5, n)       # diện tích, đơn vị khác
for ten, X in (("m2, xa", np.column_stack([m2, xa])),
               ("m2, xa, feet2", np.column_stack([m2, xa, feet2]))):
    rung = RandomForestRegressor(100, max_features=1, min_samples_leaf=3,
                                 random_state=0).fit(X[:1000], gia[:1000])
    pi = permutation_importance(rung, X[1000:], gia[1000:], n_repeats=10,
                                scoring="neg_mean_absolute_error",
                                random_state=0).importances_mean
    print(f"{ten:14s}", pi.round(2))
```

```output
m2, xa         [1.52 0.19]
m2, xa, feet2  [0.62 0.18 0.62]
```

Xáo cột m² thì mô hình vẫn còn cột feet² để dựa vào, nên lỗi tăng ít hẳn đi. Đừng vội kết luận "diện tích không còn quan trọng". Hãy nhóm các cột tương quan cao rồi xáo **cả nhóm cùng lúc**.

### Nhầm "mô hình dựa vào" với "nguyên nhân"

SHAP cho biết số lần khách gọi tổng đài đẩy xác suất rời mạng lên. Vậy chặn số tổng đài thì khách ở lại? Tất nhiên không: khách gọi *vì* đang bực mình. Mọi công cụ trong bài này giải thích **mô hình**, không giải thích thế giới. Muốn biết can thiệp có tác dụng hay không, bạn cần thí nghiệm, sẽ học ở [bài về A/B test và nhân quả](/lesson/ab-test-va-nhan-qua).

### Giải thích một mô hình tồi

Mô hình có $R^2 = 0{,}1$ vẫn cho ra biểu đồ SHAP đầy màu sắc. Lời giải thích đó mô tả chính xác một mô hình vô dụng. Luôn báo điểm trên dữ liệu chưa thấy **trước**, rồi mới tới phần giải thích.

### Đổi nhóm nền là đổi câu chuyện

SHAP trả lời câu "so với ai?". Lấy nền là toàn thành phố thì "căn hộ mini" đẩy giá lên. Lấy nền chỉ gồm căn hộ mini thì đóng góp của cột đó bằng 0. Ghi rõ nhóm nền trong báo cáo, và giữ nguyên nó giữa các tuần, nếu không biểu đồ sẽ nhảy dù mô hình không đổi.

### Vẽ PDP ở nơi không có dữ liệu

Ép mọi dòng thành "phòng trọ, 100 m²" là hỏi mô hình về một thứ không tồn tại. Mô hình vẫn trả lời, và trả lời bừa. Chỉ vẽ trong khoảng từ phân vị 5% tới 95% của cột, và đánh dấu mật độ dữ liệu dưới trục.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "shap-cong-lai",
    "prompt": "SHAP của một hồ sơ: thu nhập +0,12, nợ thẻ −0,25, số năm đi làm −0,04. Dự đoán trung bình là 0,58. Mô hình đoán hồ sơ này bao nhiêu?",
    "options": [
      { "text": "0,17, vì chỉ cần cộng ba con số đóng góp rồi lấy trị tuyệt đối", "explanation": "Ba con số mới là phần chênh so với trung bình, còn phải cộng với 0,58." },
      { "text": "0,41, vì lấy trung bình 0,58 rồi cộng thêm cả ba phần đóng góp", "explanation": "Đúng: 0,58 + 0,12 − 0,25 − 0,04 = 0,41. Đây là tính chất cộng lại vừa khít ở công thức (5).", "correct": true },
      { "text": "0,33, vì chỉ lấy phần đóng góp lớn nhất của cột nợ thẻ để trừ", "explanation": "Phải cộng mọi cột. Bỏ sót hai cột kia thì tổng không khớp với dự đoán." },
      { "text": "Không tính được, vì còn phải biết trọng số của từng cột trong mô hình", "explanation": "SHAP đã gộp hết chuyện bên trong mô hình. Chỉ cần dự đoán trung bình và các phần đóng góp." }
    ]
  },
  {
    "id": "hai-cot-trung",
    "prompt": "Permutation importance của \"tuổi\" và \"năm sinh\" đều gần 0, nhưng bỏ cả hai cột thì lỗi tăng 20%. Vì sao?",
    "options": [
      { "text": "Permutation importance chạy trên tập train nên không phản ánh đúng", "explanation": "Chạy trên tập nào thì chuyện che cho nhau vẫn xảy ra." },
      { "text": "Mô hình bị overfitting vào hai cột này nên xáo chúng không ảnh hưởng gì", "explanation": "Nếu overfitting vào chúng thì xáo lên lỗi phải tăng mạnh chứ không đứng yên." },
      { "text": "Xáo cột này thì mô hình còn cột kia mang cùng thông tin, nên lỗi gần như giữ nguyên", "explanation": "Đúng. Hai cột che cho nhau. Xáo cả hai cùng lúc mới thấy thông tin này đáng giá.", "correct": true },
      { "text": "Số lần xáo quá ít, tăng lên 1.000 lần thì hai cột sẽ hiện ra là quan trọng", "explanation": "Xáo nhiều lần chỉ làm con số bớt dao động quanh giá trị gần 0 đó." }
    ]
  },
  {
    "id": "pdp-ngang",
    "prompt": "PDP của \"số giờ dùng ứng dụng mỗi ngày\" nằm ngang, nhưng permutation importance của nó cao thứ hai. Bước tiếp theo nào đúng nhất?",
    "options": [
      { "text": "Bỏ cột này, vì đường nằm ngang chứng tỏ nó không ảnh hưởng tới dự đoán", "explanation": "Permutation importance cao nghĩa là mô hình có dùng cột này." },
      { "text": "Tính lại PDP trên tập train, vì tập test quá nhỏ nên đường bị phẳng", "explanation": "Hai công cụ chạy trên cùng dữ liệu mà mâu thuẫn, cỡ dữ liệu không phải lý do chính." },
      { "text": "Tin PDP và coi permutation importance là nhiễu, vì PDP có hình vẽ rõ ràng", "explanation": "Có hình không có nghĩa là đúng hơn. PDP là trung bình, dễ che mất hai chiều ngược nhau." },
      { "text": "Vẽ ICE rồi tách theo nhóm khách, vì có thể hai nhóm phản ứng ngược chiều", "explanation": "Đúng. Hai chiều ngược nhau triệt tiêu khi lấy trung bình, nhưng xáo cột thì cả hai nhóm đều bị đoán sai.", "correct": true }
    ]
  },
  {
    "id": "nhan-qua",
    "prompt": "SHAP cho thấy khách nhận email khuyến mãi có xác suất mua cao hơn. Trưởng phòng muốn gửi email cho tất cả mọi người. Bạn nói gì?",
    "options": [
      { "text": "SHAP chỉ nói mô hình dựa vào cột này, cần A/B test mới biết email có làm người ta mua hay không", "explanation": "Đúng. Rất có thể trước giờ email chỉ gửi cho khách vốn hay mua, nên cột này đi kèm với mua chứ không gây ra mua.", "correct": true },
      { "text": "Nên gửi, vì SHAP dựa trên lý thuyết trò chơi nên kết luận nhân quả là chắc chắn", "explanation": "Lý thuyết trò chơi chỉ bảo đảm cách chia đóng góp là công bằng, không nói gì về nhân quả." },
      { "text": "Nên gửi cho nhóm có SHAP dương lớn nhất trước rồi mở rộng dần ra", "explanation": "Vẫn đang coi SHAP là tác dụng của email. SHAP dương chỉ nói mô hình đoán cao hơn cho họ." },
      { "text": "Không gửi, vì SHAP dương nghĩa là những khách này đã mua rồi, không cần nhắc nữa", "explanation": "SHAP dương không có nghĩa là khách đã mua, chỉ là mô hình đoán xác suất cao hơn." }
    ]
  },
  {
    "id": "ban-do-dao-ham-den",
    "prompt": "Mạng tin chắc 99,9% rằng ảnh này là mèo, nhưng saliency map của nó gần như đen kịt. Vì sao?",
    "options": [
      { "text": "Mạng không dùng điểm ảnh nào cả, nó chỉ đoán theo lớp nào hay gặp nhất.", "explanation": "Nếu vậy thì ảnh nào nó cũng đoán như nhau. Bản đồ đen không chứng minh được điều đó." },
      { "text": "Ảnh đã được chuẩn hóa, nên đạo hàm theo từng điểm ảnh luôn phải gần bằng 0.", "explanation": "Chuẩn hóa chỉ đổi thang đo của đầu vào, không làm đạo hàm biến mất." },
      { "text": "Mạng học hỏng vì vanishing gradient, phải dạy lại với learning rate lớn hơn.", "explanation": "Mạng vẫn đoán đúng và rất chắc. Đạo hàm nhỏ ở đây là theo đầu vào, sau khi học xong, không phải theo trọng số lúc đang học." },
      { "text": "Điểm đã bão hòa: nhích điểm ảnh một chút chẳng đổi gì, dù chính chúng đã đẩy điểm lên cao.", "explanation": "Đạo hàm chỉ nói về ngay tại chỗ đang đứng. Integrated gradients đi từ ảnh đen tới ảnh thật và cộng đạo hàm dọc đường, nên thấy được phần công đó.", "correct": true }
    ]
  }
]
```

### Bài tập

Viết hàm `shapley_tro_choi(v, d)` tính giá trị Shapley của trò chơi có `d` người, với `v` là hàm nhận một `frozenset` các số thứ tự người chơi và trả về tiền. Kiểm tra bằng ví dụ An, Bình, Chi, rồi kiểm tra tổng các phần bằng `v` của cả nhóm.

````solution title="Lời giải"
```python title="Trung bình trên mọi thứ tự bước vào phòng"
from collections.abc import Callable
from itertools import permutations

import numpy as np


def shapley_tro_choi(v: Callable[[frozenset], float], d: int) -> np.ndarray:
    phi = np.zeros(d)
    thu_tu = list(permutations(range(d)))      # d! thứ tự
    for hang in thu_tu:
        trong_phong = frozenset()
        for j in hang:                         # từng người bước vào
            sau = trong_phong | {j}
            phi[j] += v(sau) - v(trong_phong)  # tiền tăng thêm
            trong_phong = sau
    return phi / len(thu_tu)


tien = {(): 0, (0,): 4, (1,): 2, (2,): 0, (0, 1): 6, (0, 2): 8,
        (1, 2): 2, (0, 1, 2): 12}
phi = shapley_tro_choi(lambda S: tien[tuple(sorted(S))], 3)
print("An, Bình, Chi:", phi.round(2), "tổng:", round(phi.sum(), 2))
```

```output
An, Bình, Chi: [6.67 2.67 2.67] tổng: 12.0
```

Cách này dễ hiểu hơn công thức (4) nhưng chậm hơn: $d!$ thứ tự so với $2^d$ nhóm. Với 10 người là 3.628.800 so với 1.024.
````

Luyện thêm có chấm tự động: [giá trị Shapley](/practice/gia-tri-shapley), [đường partial dependence](/practice/duong-phu-thuoc), [permutation importance](/practice/do-quan-trong-hoan-vi). Tiếp theo là khi dữ liệu không hợp với đường thẳng và bình phương sai số: [hồi quy mở rộng](/lesson/hoi-quy-mo-rong).
