## Trực giác

Có người đưa cho bạn một trái lạ và hỏi: xoài hay cam? Ba người bạn của bạn trả lời theo ba kiểu.

- **An** lục trong giỏ ra năm trái giống nó nhất. Bốn trái là xoài, vậy đây là xoài. Đó là **k-nearest neighbors** (KNN, k láng giềng gần nhất).
- **Bình** đếm manh mối: xoài thường vàng, thường dài, thường nặng hơn 300 g. Nhân các khả năng lại, bên nào lớn hơn thì chọn. Đó là **naive Bayes**.
- **Chi** kẻ một vạch trên bàn, bên này là xoài, bên kia là cam, sao cho vạch cách xa cả hai bên nhất có thể. Trái mới rơi vào bên nào thì là loại đó. Đó là **support vector machine** (SVM, máy vector hỗ trợ).

Ba ý tưởng này có trước deep learning từ lâu, và vẫn đáng học vì hai lẽ. Một, chúng vẫn được dùng: tìm kiếm bằng vector trong [RAG](/lesson/rag-va-ai-agent) chính là KNN, còn naive Bayes vẫn là mốc so sánh đầu tiên cho bài toán phân loại văn bản. Hai, mỗi thuật toán dạy một bài học không lỗi thời: khoảng cách phụ thuộc thang đo, giả định sai vẫn có ích, và nên chừa một khoảng an toàn quanh ranh giới.

```video
{
  "title": "StatQuest: K-nearest neighbors, Clearly Explained",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "HVXime0nQeI",
  "searchQuery": "StatQuest with Josh Starmer StatQuest: K-nearest neighbors, Clearly Explained",
  "length": "5:30",
  "lang": "en",
  "note": "KNN trong 5 phút, đúng cách nghĩ của An."
}
```

## Nền tảng toán học

### KNN: không học gì, chỉ nhớ

KNN lưu lại toàn bộ dữ liệu. Khi có điểm mới $\mathbf{q}$, nó tính khoảng cách tới mọi điểm:

$$
d(\mathbf{q}, \mathbf{x}_i) = \sqrt{\sum_{j=1}^{d} (q_j - x_{ij})^2} \tag{1}
$$

- $\mathbf{q}, \mathbf{x}_i$: $(d)$; kết quả là một số cho mỗi điểm dữ liệu.

rồi lấy $k$ điểm gần nhất. Phân loại thì chọn nhãn xuất hiện nhiều nhất, hồi quy thì lấy trung bình.

**Chọn $k$ thế nào?** $k = 1$ thì ranh giới ngoằn ngoèo quanh từng điểm, một nhãn dán sai cũng tạo ra cả một vùng sai. $k$ quá lớn thì mọi nơi đều trả lời theo số đông. Đây là sự đánh đổi bias và variance của [bài trước](/lesson/overfitting-va-danh-gia-mo-hinh), và cách chọn cũng y vậy: thử nhiều giá trị bằng cross-validation.

**Thang đo quyết định ai là hàng xóm.** Hai khách hàng: tuổi 25 và 60, thu nhập 10 và 10,5 triệu đồng. Nếu thu nhập ghi bằng đồng, chênh lệch thu nhập là 500.000 còn chênh lệch tuổi là 35. Bình phương lên thì tuổi gần như biến mất khỏi công thức (1). Chuẩn hóa trước là bắt buộc.

### Lời nguyền nhiều chiều

KNN dựa trên ý "gần nhau thì giống nhau". Trong không gian nhiều chiều, không còn ai ở gần ai nữa. Muốn bao được 1% thể tích của một khối lập phương $d$ chiều cạnh 1, khối con phải có cạnh:

$$
\ell = 0{,}01^{1/d} \tag{2}
$$

Với $d = 2$ thì $\ell = 0{,}1$. Với $d = 10$ thì $\ell \approx 0{,}63$. Với $d = 100$ thì $\ell \approx 0{,}95$: "vùng lân cận" chiếm gần hết mỗi trục. Hiện tượng này gọi là **curse of dimensionality** (lời nguyền nhiều chiều).

Vậy sao tìm kiếm vector 768 chiều vẫn chạy tốt? Vì embedding không rải đều. Chúng nằm trên một vùng có ít chiều thực sự hơn nhiều, giống như tờ giấy cuộn lại trong phòng: phòng ba chiều nhưng tờ giấy chỉ có hai.

### Naive Bayes: nhân các manh mối

[Định lý Bayes](/lesson/xac-suat-va-bayes) cho xác suất của lớp $c$ khi thấy các đặc trưng:

$$
P(c \mid x_1, \dots, x_d) \propto P(c)\, P(x_1, \dots, x_d \mid c)
$$

Dấu $\propto$ đọc là "tỉ lệ với": hai vế chỉ hơn kém nhau một số nhân, và số đó giống nhau ở mọi lớp. Ta chỉ cần biết lớp nào lớn nhất nên khỏi phải tính nó.

Phần khó là $P(x_1, \dots, x_d \mid c)$: với 1.000 từ, số tổ hợp nhiều hơn số nguyên tử trong vũ trụ. Naive Bayes giả định rằng **khi đã biết lớp**, các đặc trưng độc lập với nhau. Khi đó xác suất chung tách thành tích:

$$
\hat{y} = \operatorname*{arg\,max}_{c} \left[ \log P(c) + \sum_{j=1}^{d} \log P(x_j \mid c) \right] \tag{3}
$$

Lấy log để tổng thay cho tích, tránh nhân hàng nghìn số nhỏ rồi bị làm tròn về 0.

Giả định đó gần như luôn sai, nên mới có chữ "naive" (ngây thơ). Trong thư rác, "trúng" và "thưởng" hay đi cùng nhau, nên mô hình đếm một manh mối thành hai và **quá tự tin**. Nhưng để phân loại, ta chỉ cần lớp đúng có điểm cao nhất, không cần con số chính xác. Vì vậy nó vẫn dùng tốt.

Với đặc trưng là số thực, ta giả định mỗi đặc trưng trong mỗi lớp theo phân phối chuẩn (**Gaussian naive Bayes**):

$$
\log P(x_j \mid c) = -\frac{(x_j - \mu_{cj})^2}{2\sigma_{cj}^2} - \log \sigma_{cj} - \frac{1}{2}\log 2\pi \tag{4}
$$

- $\mu_{cj}, \sigma_{cj}$: trung bình và độ lệch chuẩn của đặc trưng $j$ trong lớp $c$. Cả hai bảng có shape $(K \times d)$.

"Huấn luyện" chỉ là tính các trung bình và độ lệch chuẩn này. Một lượt qua dữ liệu là xong.

**Họ hàng gần: LDA và QDA.** Gaussian naive Bayes coi các đặc trưng không dính gì nhau, nên mỗi lớp là một đám mây bầu dục nằm *thẳng* theo trục. **Linear discriminant analysis** (LDA) cho phép đám mây nằm nghiêng, nhưng bắt mọi lớp dùng chung một hình dạng. Nhờ dùng chung nên khi so hai lớp, phần bình phương triệt tiêu và ranh giới là đường thẳng. Cho mỗi lớp một hình dạng riêng thì được **QDA**, ranh giới cong. Cả hai chỉ cần tính trung bình và [hiệp phương sai](/lesson/phan-phoi-xac-suat), không có vòng lặp nào, nên là mốc so sánh rất rẻ.

### SVM: tìm lằn ranh rộng nhất

Hai lớp có nhãn $y_i \in \{-1, +1\}$. Ta tìm siêu phẳng $\mathbf{w}^\top\mathbf{x} + b = 0$ tách chúng ra. Nếu tách được thì có vô số cách. Nên chọn cái nào?

Từ [mục khoảng cách tới một mặt phẳng](/lesson/truc-giao-va-hinh-chieu?muc=khoang-cach-tu-mot-diem-toi-mat-phang), khoảng cách từ $\mathbf{x}_i$ tới siêu phẳng là $\lvert \mathbf{w}^\top\mathbf{x}_i + b \rvert / \lVert \mathbf{w} \rVert$. Nhân cả $\mathbf{w}$ và $b$ với cùng một số thì siêu phẳng không đổi, nên ta được quyền chọn thang sao cho điểm gần nhất có $\lvert \mathbf{w}^\top\mathbf{x}_i + b \rvert = 1$. Khi đó dải trống giữa hai lớp, gọi là **lề** (margin), rộng:

$$
\text{margin} = \frac{2}{\lVert \mathbf{w} \rVert} \tag{5}
$$

Lề rộng nhất thì $\lVert \mathbf{w} \rVert$ nhỏ nhất:

$$
\min_{\mathbf{w}, b} \ \frac{1}{2}\lVert \mathbf{w} \rVert^2
\quad \text{s.t.} \quad
y_i(\mathbf{w}^\top\mathbf{x}_i + b) \ge 1 \ \ \forall i \tag{6}
$$

Chữ "s.t." là viết tắt của *subject to*, nghĩa là "với điều kiện". Dấu $\forall i$ đọc là "với mọi $i$". Cả dòng đọc thành: tìm vạch có lề rộng nhất, với điều kiện mọi điểm nằm đúng phía và không lọt vào lề.

**Thử với hai điểm.** $(0, 0)$ thuộc lớp $-1$ và $(2, 0)$ thuộc lớp $+1$. Trực giác nói vạch phải đứng ở $x_1 = 1$. Công thức cho $\mathbf{w} = (1, 0)$, $b = -1$. Kiểm tra: điểm đầu cho $-1 \cdot (0 - 1) = 1$, điểm sau cho $1 \cdot (2 - 1) = 1$. Lề bằng $2/1 = 2$, đúng bằng khoảng cách giữa hai điểm.

Chỉ những điểm nằm ngay trên mép lề mới quyết định vị trí của vạch. Chúng gọi là **support vector**. Xóa hết các điểm còn lại rồi huấn luyện lại thì vạch vẫn nằm yên.

### Lề mềm: cho phép vài điểm phạm luật

Dữ liệu thật thường không tách sạch được. Ta cho phép phạm luật và phạt theo mức độ:

$$
\min_{\mathbf{w}, b} \ \frac{1}{2}\lVert \mathbf{w} \rVert^2 + C \sum_{i=1}^{n} \max\big(0,\ 1 - y_i(\mathbf{w}^\top\mathbf{x}_i + b)\big) \tag{7}
$$

Phần sau là **hinge loss**. Điểm nằm đúng phía và ngoài lề thì loss bằng 0, mô hình không quan tâm nữa. Điểm nằm trong lề hoặc sai phía thì bị phạt tăng đều. Khác với cross-entropy, thứ luôn muốn điểm đúng phải đúng hơn nữa.

$C$ là mức phạt. $C$ lớn: không tha thứ, lề hẹp, dễ overfit. $C$ nhỏ: chấp nhận vài điểm sai để có lề rộng.

### Kernel: tách bằng đường thẳng ở nơi nhiều chiều hơn

Đây là phần khó nhất của bài. Lần đầu đọc, bạn chỉ cần nắm ý của đoạn ngay dưới đây, phần công thức để đọc sau cũng được.

Trên một trục số, các điểm lớp A nằm ở giữa, lớp B ở hai bên. Không điểm cắt nào tách nổi. Nhưng nếu thêm chiều thứ hai là $x^2$, các điểm nằm lên một parabol và một đường ngang tách được ngay.

Tạo thêm chiều bằng tay thì tốn. May là khi giải (6) bằng [nhân tử Lagrange](/lesson/ham-loi-va-lagrange), nghiệm có dạng $\mathbf{w} = \sum_i \alpha_i y_i \mathbf{x}_i$, với $\alpha_i$ khác 0 chỉ ở các support vector.

````solution title="Vì sao nghiệm có dạng đó?"
Viết mỗi điều kiện của (6) thành $1 - y_i(\mathbf{w}^\top\mathbf{x}_i + b) \le 0$, gắn cho nó một nhân tử $\alpha_i \ge 0$, rồi cộng vào hàm cần làm nhỏ:

$$
L = \frac{1}{2}\lVert \mathbf{w} \rVert^2 + \sum_{i=1}^{n} \alpha_i \bigl[1 - y_i(\mathbf{w}^\top\mathbf{x}_i + b)\bigr]
$$

Cho đạo hàm theo $\mathbf{w}$ và theo $b$ bằng 0:

$$
\mathbf{w} = \sum_{i=1}^{n} \alpha_i y_i \mathbf{x}_i,
\qquad
\sum_{i=1}^{n} \alpha_i y_i = 0
$$

Điều kiện cuối của KKT nói rằng với mỗi điểm, hoặc $\alpha_i = 0$, hoặc ngoặc vuông bằng 0, tức là điểm đó nằm đúng trên mép lề. Vì vậy chỉ các support vector góp mặt trong $\mathbf{w}$.

Thử với hai điểm ở trên: $\mathbf{w} = \alpha_2 (2, 0) - \alpha_1 (0, 0) = (1, 0)$, nên $\alpha_1 = \alpha_2 = 0{,}5$. Với lề mềm (7) thì nghiệm vẫn có dạng này, chỉ thêm giới hạn $\alpha_i \le C$.

Thay $\mathbf{w}$ ngược lại vào $L$ thì được một bài toán chỉ còn $\boldsymbol{\alpha}$, gọi là bài toán đối ngẫu. [Bài đào sâu về đối ngẫu](/lesson/quy-hoach-tuyen-tinh-va-doi-ngau?muc=svm-nhin-tu-phia-doi-ngau) viết nó ra và giải bằng code.
````

Thay nghiệm đó vào thì dự đoán chỉ còn cần **tích vô hướng**:

$$
f(\mathbf{x}) = \sum_{i} \alpha_i y_i\, K(\mathbf{x}_i, \mathbf{x}) + b,
\qquad
K(\mathbf{x}, \mathbf{z}) = \phi(\mathbf{x})^\top\phi(\mathbf{z}) \tag{8}
$$

**Kernel trick**: nếu tính được $K$ trực tiếp thì không bao giờ phải tạo ra $\phi$. Ví dụ với $x$ là một số và $K(x, z) = (xz + 1)^2$:

$$
(xz + 1)^2 = x^2z^2 + 2xz + 1 = (x^2,\ \sqrt{2}\,x,\ 1) \cdot (z^2,\ \sqrt{2}\,z,\ 1)
$$

Một phép nhân và một phép bình phương đã thay cho việc tạo ba chiều. Kernel hay dùng nhất là **RBF**:

$$
K(\mathbf{x}, \mathbf{z}) = \exp\left(-\gamma \lVert \mathbf{x} - \mathbf{z} \rVert^2\right) \tag{9}
$$

Nó tương ứng với một không gian **vô hạn** chiều. Đọc đơn giản: hai điểm trùng nhau thì $K = 1$, càng xa càng về 0. Mỗi support vector tỏa ảnh hưởng quanh mình như một ngọn đèn, và $\gamma$ quyết định đèn chiếu xa hay gần. $\gamma$ quá lớn thì mỗi điểm chỉ tự soi mình: học thuộc lòng.

### Chọn cái nào?

| | KNN | Naive Bayes | SVM kernel RBF |
|---|---|---|---|
| Lúc huấn luyện | Chỉ lưu dữ liệu | Rất nhanh, một lượt | Chậm khi trên vài chục nghìn mẫu |
| Lúc dự đoán | Chậm, phải so với mọi điểm | Rất nhanh | Tùy số support vector |
| Cần chuẩn hóa | Bắt buộc | Không | Bắt buộc |
| Xác suất đáng tin | Tạm được khi $k$ lớn | Quá tự tin | Không có sẵn |
| Hợp với | Ít chiều, ranh giới phức tạp | Văn bản, ít dữ liệu | Dữ liệu vừa, nhiều chiều |

## Trực quan hóa và video

![Bốn ranh giới trên cùng một bộ điểm hình hai vầng trăng. KNN với k bằng 1 có nhiều đảo nhỏ, k bằng 25 mượt hơn, naive Bayes gần như một đường thẳng, SVM kernel RBF uốn theo hai vầng trăng.](/images/ba-bo-phan-loai.svg)

Naive Bayes cho ranh giới đơn giản nhất vì giả định của nó đơn giản nhất. Trên dữ liệu này nó thua, nhưng khi chỉ có vài chục mẫu thì sự đơn giản đó lại là lợi thế.

![Hai hình. Trái: dải lề xanh giữa hai cụm điểm, hai điểm được khoanh tròn là vector hỗ trợ, một đường chấm khác cũng tách được nhưng nằm sát các điểm. Phải: các điểm trên một trục được nâng lên parabol, và một đường ngang tách được hai lớp.](/images/svm-le-va-kernel.svg)

```video
{
  "title": "Machine Learning Cơ Bản: Thuật toán K Nearest Neighbors (KNN) trong 10 PHÚT",
  "source": "Học Lập Trình cùng Phát",
  "youtubeId": "KarBce2DeVE",
  "searchQuery": "Học Lập Trình cùng Phát Machine Learning Cơ Bản: Thuật toán K Nearest Neighbors (KNN) trong 10 PHÚT",
  "length": "9:08",
  "lang": "vi",
  "note": "KNN bằng tiếng Việt trong chưa tới 10 phút, có tính tay."
}
```

```video
{
  "title": "Naive Bayes, Clearly Explained!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "O2L2Uv9pdDA",
  "searchQuery": "StatQuest with Josh Starmer Naive Bayes, Clearly Explained",
  "length": "15:12",
  "lang": "en",
  "note": "Naive Bayes qua ví dụ lọc thư rác, tính từng con số."
}
```

```video
{
  "title": "Tự học Machine Learning | 11.4. Naive Bayes cho phân loại | Thân Quang Khoát",
  "source": "Thân Quang Khoát",
  "youtubeId": "siNwrMIrbec",
  "searchQuery": "Thân Quang Khoát Tự học Machine Learning 11.4. Naive Bayes cho phân loại Thân Quang Khoát",
  "length": "26:40",
  "lang": "vi",
  "note": "Bài giảng đầy đủ về naive Bayes cho phân loại, của một giảng viên đại học."
}
```

```video
{
  "title": "Support Vector Machines Part 1 (of 3): Main Ideas!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "efR1C6CvhmE",
  "searchQuery": "StatQuest with Josh Starmer Support Vector Machines Part 1 (of 3): Main Ideas",
  "length": "20:32",
  "lang": "en",
  "note": "SVM phần 1: vì sao cần lề mềm và support vector."
}
```

```video
{
  "title": "The Kernel Trick in Support Vector Machine (SVM)",
  "source": "Visually Explained",
  "youtubeId": "Q7vT0--5VII",
  "searchQuery": "Visually Explained The Kernel Trick in Support Vector Machine (SVM)",
  "length": "3:18",
  "lang": "en",
  "note": "Kernel trick bằng hình động, hơn 3 phút."
}
```

```video
{
  "title": "The Curse of Dimensionality",
  "source": "DataMListic",
  "youtubeId": "9Tf-_mJhOkU",
  "searchQuery": "DataMListic The Curse of Dimensionality",
  "length": "8:07",
  "lang": "en",
  "note": "Lời nguyền nhiều chiều, minh họa bằng thể tích."
}
```

## Code thực hành

```python title="KNN từ đầu, và vì sao phải chuẩn hóa"
import numpy as np
from sklearn.datasets import load_wine
from sklearn.model_selection import train_test_split

# 178 chai rượu, 13 chỉ số hóa học, 3 giống nho
X, y = load_wine(return_X_y=True)
A, B, ya, yb = train_test_split(X, y, test_size=0.4, stratify=y,
                                random_state=0)


def knn(A: np.ndarray, ya: np.ndarray, B: np.ndarray, k: int) -> np.ndarray:
    """Nhãn của từng hàng trong B theo k hàng gần nhất trong A."""
    d2 = ((B[:, None] - A[None]) ** 2).sum(axis=2)   # (số B, số A)
    gan = np.argsort(d2, axis=1)[:, :k]              # (số B, k)
    return np.array([np.bincount(ya[i]).argmax() for i in gan])


mu, sigma = A.mean(axis=0), A.std(axis=0)            # chỉ từ tập train
print("Độ lệch chuẩn từng cột:", X.std(axis=0).round(1).tolist())
print("  k   thô   chuẩn hóa")
for k in (1, 5, 15, 51):
    tho = (knn(A, ya, B, k) == yb).mean()
    chuan = (knn((A - mu) / sigma, ya, (B - mu) / sigma, k) == yb).mean()
    print(f"{k:3d}  {tho:.2f}  {chuan:.2f}")
```

```output
Độ lệch chuẩn từng cột: [0.8, 1.1, 0.3, 3.3, 14.2, 0.6, 1.0, 0.1, 0.6, 2.3, 0.2, 0.7, 314.0]
  k   thô   chuẩn hóa
  1  0.72  0.94
  5  0.72  0.94
 15  0.68  0.96
 51  0.68  0.92
```

Cột cuối (hàm lượng proline) có độ lệch chuẩn 314, trong khi cột lớn thứ hai chỉ có 14. Không chuẩn hóa thì 12 cột còn lại gần như không có tiếng nói.

```python title="Nhiều chiều thì ai cũng xa như nhau"
import numpy as np

rng = np.random.default_rng(0)
print("số chiều | gần nhất / xa nhất | cạnh khối chứa 1% thể tích")
for d in (2, 10, 100, 1000):
    diem, q = rng.random((1000, d)), rng.random(d)
    cach = np.linalg.norm(diem - q, axis=1)
    ti_so = cach.min() / cach.max()
    print(f"{d:8d} | {ti_so:18.2f} | {0.01 ** (1 / d):.3f}")
```

```output
số chiều | gần nhất / xa nhất | cạnh khối chứa 1% thể tích
       2 |               0.01 | 0.100
      10 |               0.22 | 0.631
     100 |               0.72 | 0.955
    1000 |               0.90 | 0.995
```

Ở 1.000 chiều, điểm "gần nhất" chỉ gần hơn điểm xa nhất 10%. Gọi nó là hàng xóm thì hơi quá lời.

```python title="Gaussian naive Bayes trong mười dòng"
import numpy as np
from sklearn.datasets import load_wine
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import GaussianNB

X, y = load_wine(return_X_y=True)
A, B, ya, yb = train_test_split(X, y, test_size=0.4, stratify=y,
                                random_state=0)


def naive_bayes(A: np.ndarray, ya: np.ndarray, B: np.ndarray) -> np.ndarray:
    """Xác suất của từng lớp cho mỗi hàng của B, shape (n, K)."""
    lop = np.unique(ya)
    mu = np.array([A[ya == c].mean(axis=0) for c in lop])      # (K, d)
    var = np.array([A[ya == c].var(axis=0) for c in lop])      # (K, d)
    log_prior = np.log([(ya == c).mean() for c in lop])
    # (n, 1, d) trừ (K, d) thành (n, K, d): mỗi mẫu so với mỗi lớp
    log_p = -((B[:, None] - mu) ** 2) / (2 * var)
    log_p = log_p - 0.5 * np.log(2 * np.pi * var)
    diem = log_prior + log_p.sum(axis=2)                       # (n, K)
    p = np.exp(diem - diem.max(axis=1, keepdims=True))
    return p / p.sum(axis=1, keepdims=True)


print("scikit-learn:", round(GaussianNB().fit(A, ya).score(B, yb), 3))
for ban_sao in (1, 10):
    p = naive_bayes(np.tile(A, ban_sao), ya, np.tile(B, ban_sao))
    dung = (p.argmax(axis=1) == yb).mean()
    print(f"Mỗi cột chép {ban_sao:2d} lần: đúng {dung:.3f}, "
          f"tự tin trung bình {p.max(axis=1).mean():.4f}")
```

```output
scikit-learn: 0.972
Mỗi cột chép  1 lần: đúng 0.972, tự tin trung bình 0.9836
Mỗi cột chép 10 lần: đúng 0.958, tự tin trung bình 0.9981
```

Không cần chuẩn hóa: mỗi cột tự chia cho phương sai của chính nó. Để ý hai dòng cuối. Chép mỗi cột thành 10 bản không thêm thông tin nào, nhưng mô hình tưởng có 10 manh mối độc lập và tự tin gần tuyệt đối. Đặc trưng trùng lặp ngoài đời cũng gây ra đúng chuyện đó, chỉ là khó thấy hơn.

```python title="SVM tuyến tính bằng gradient descent"
import numpy as np
from sklearn.datasets import load_wine
from sklearn.svm import SVC

X, y = load_wine(return_X_y=True)
X, y = X[y < 2][:, [0, 6]], np.where(y[y < 2] == 0, 1, -1)  # 2 lớp, 2 cột
X = (X - X.mean(axis=0)) / X.std(axis=0)


def svm(X: np.ndarray, y: np.ndarray, C: float, so_buoc: int):
    w, b = np.zeros(X.shape[1]), 0.0
    for t in range(so_buoc):
        pham = y * (X @ w + b) < 1            # nằm trong lề hoặc sai phía
        g_w = w - C * y[pham] @ X[pham]       # chỉ điểm phạm luật góp vào
        g_b = -C * y[pham].sum()
        lr = 0.01 / (1 + 0.01 * t)            # bước nhỏ dần
        w, b = w - lr * g_w, b - lr * g_b
    return w, b


w, b = svm(X, y, C=1.0, so_buoc=5000)
sk = SVC(kernel="linear", C=1.0).fit(X, y)
print("Tự viết:     ", w.round(2), round(b, 2))
print("scikit-learn:", sk.coef_[0].round(2), sk.intercept_.round(2))
print("Độ rộng lề:  ", round(2 / np.linalg.norm(w), 2))
print("Support vector:", len(sk.support_), "trên", len(X), "điểm")
```

```output
Tự viết:      [2.14 0.76] -0.33
scikit-learn: [2.15 0.76] [-0.33]
Độ rộng lề:   0.88
Support vector: 28 trên 130 điểm
```

```python title="Kernel: từ chịu thua tới tách hoàn hảo"
import numpy as np
from sklearn.datasets import make_circles
from sklearn.model_selection import cross_val_score
from sklearn.svm import SVC

# Một vòng tròn nhỏ nằm gọn trong một vòng tròn lớn
X, y = make_circles(400, noise=0.1, factor=0.4, random_state=0)
for kernel in ("linear", "poly", "rbf"):
    acc = cross_val_score(SVC(kernel=kernel, degree=2), X, y, cv=5).mean()
    print(f"{kernel:7s} accuracy {acc:.2f}")

# Kernel trick: tính K trực tiếp bằng đúng tích vô hướng ở 3 chiều
x, z = 0.7, -1.3
phi = lambda t: np.array([t**2, np.sqrt(2) * t, 1.0])
print(round((x * z + 1) ** 2, 6), round(float(phi(x) @ phi(z)), 6))
```

```output
linear  accuracy 0.55
poly    accuracy 1.00
rbf     accuracy 1.00
0.0081 0.0081
```

## Bẫy thường gặp trong production

**1. Quên chuẩn hóa, và không có lỗi nào báo cho bạn.** KNN và SVM vẫn chạy, vẫn ra con số, chỉ là thấp hơn 20 điểm phần trăm như ví dụ trên. Luôn gói `StandardScaler` cùng mô hình trong một `Pipeline`.

**2. KNN chạy ngon với 10.000 điểm, sập với 10 triệu.** Mỗi lần dự đoán phải so với toàn bộ dữ liệu, và phải giữ hết trong bộ nhớ. Hệ thống lớn dùng tìm kiếm gần đúng (HNSW, IVF): chấp nhận sót vài hàng xóm để đổi lấy tốc độ. Bạn sẽ gặp lại chúng ở [bài RAG](/lesson/rag-va-ai-agent).

**3. Huấn luyện SVM kernel trên một triệu dòng.** Thời gian tăng nhanh hơn bình phương số mẫu. Vài chục nghìn dòng là ngưỡng nên dừng lại, chuyển sang SVM tuyến tính, hồi quy logistic hoặc gradient boosting.

**4. Dùng điểm số của naive Bayes như xác suất.** Nó có thể nói 99,99% trong khi chỉ đúng 95%. Nếu quyết định phía sau dựa vào con số đó, hãy [hiệu chuẩn lại](/lesson/thiet-ke-he-thong-ml?muc=xac-suat-lech-thi-sua-the-nao) bằng `CalibratedClassifierCV`, hoặc chỉ dùng nó để xếp hạng.

**5. Một từ chưa từng thấy làm cả tích bằng 0.** Naive Bayes cho văn bản mà quên làm mượt thì chỉ cần một từ lạ là mọi lớp đều có xác suất 0. Laplace smoothing (cộng 1 vào mỗi lần đếm) là mặc định nên giữ.

**6. Nhầm chiều của hệ số phạt.** Trong scikit-learn, `alpha` của ridge và lasso **càng lớn** thì phạt trọng số càng mạnh. Còn `C` của SVM và hồi quy logistic thì **càng nhỏ** phạt trọng số càng mạnh, vì $C$ nhân vào phần loss chứ không nhân vào phần phạt, tức là đóng vai $1/\lambda$. Chép con số từ mô hình này sang mô hình kia mà không đảo lại là hỏng.

## Kiểm tra hiểu bài

```quiz id="knn-naive-bayes-svm"
[
  {
    "id": "k-bang-n",
    "prompt": "Tập train có 700 mẫu lớp A và 300 mẫu lớp B. Bạn đặt $k = 1000$ (bằng cả tập). KNN sẽ làm gì?",
    "options": [
      { "text": "Báo lỗi, vì k phải nhỏ hơn số mẫu", "explanation": "k được phép bằng số mẫu. Vấn đề nằm ở kết quả chứ không phải ở lỗi." },
      { "text": "Luôn đoán lớp A, dù điểm mới nằm ở đâu", "explanation": "Đúng. Mọi điểm đều là hàng xóm, nên phiếu luôn là 700 so với 300. Mô hình có bias cực lớn.", "correct": true },
      { "text": "Cho kết quả tốt nhất vì dùng được toàn bộ dữ liệu", "explanation": "Dùng hết dữ liệu ở đây nghĩa là không còn phân biệt gần với xa, tức là bỏ mất thông tin quan trọng nhất." },
      { "text": "Cho kết quả giống k = 1", "explanation": "Hai đầu cực đối lập: k = 1 chỉ nghe một điểm gần nhất, k = 1000 nghe tất cả như nhau." }
    ]
  },
  {
    "id": "don-vi-do",
    "prompt": "Mô hình KNN dự đoán khách rời bỏ đang đạt 85%. Đồng nghiệp đổi cột doanh thu từ triệu đồng sang đồng, huấn luyện lại, còn 61%. Vì sao?",
    "options": [
      { "text": "Số quá lớn nên khoảng cách bị tràn số, nhiều kết quả thành vô cực", "explanation": "Số thực 64 bit chứa thoải mái các con số cỡ tỉ. Không có gì bị tràn ở đây." },
      { "text": "KNN cần huấn luyện lâu hơn thì mới quen được với các con số lớn", "explanation": "KNN không có bước tối ưu nào cả. Nó chỉ lưu dữ liệu." },
      { "text": "Chênh lệch doanh thu to gấp một triệu lần, lấn át mọi cột khác", "explanation": "Đúng. Các cột khác mất tiếng nói. Chuẩn hóa trước thì đổi đơn vị không ảnh hưởng gì.", "correct": true },
      { "text": "Đổi sang đồng phải làm tròn nên mất bớt thông tin về doanh thu", "explanation": "Đổi đơn vị không làm mất thông tin. Thứ thay đổi là vai trò của cột trong khoảng cách." }
    ]
  },
  {
    "id": "xoa-diem",
    "prompt": "Bạn đã huấn luyện một SVM tuyến tính. Bạn xóa 500 điểm nằm xa ranh giới, đúng phía, ngoài lề, rồi huấn luyện lại với cùng $C$. Điều gì xảy ra?",
    "options": [
      { "text": "Ranh giới dịch về phía lớp bị xóa nhiều hơn", "explanation": "Đó là cách phản ứng của mô hình tính trung bình mọi điểm. Với hinge loss, các điểm này có loss bằng 0 và gradient bằng 0." },
      { "text": "Ranh giới không đổi", "explanation": "Đúng. Chỉ support vector quyết định ranh giới. Các điểm ngoài lề có $\\alpha_i = 0$ trong công thức (8).", "correct": true },
      { "text": "Lề hẹp lại vì có ít dữ liệu hơn", "explanation": "Lề được quyết định bởi những điểm sát ranh giới, và chúng vẫn còn nguyên." },
      { "text": "Mô hình bị overfit vì mất 500 điểm", "explanation": "Nghiệm mới trùng với nghiệm cũ, nên mức overfit cũng không đổi." }
    ]
  },
  {
    "id": "gamma-lon",
    "prompt": "SVM kernel RBF đạt 100% trên train và 52% trên validation (hai lớp cân bằng). Nên thử gì trước?",
    "options": [
      { "text": "Tăng $\\gamma$ để đường biên uốn theo dữ liệu tốt hơn", "explanation": "$\\gamma$ lớn làm vùng ảnh hưởng của mỗi điểm nhỏ hơn nữa. Mô hình đang học thuộc lòng rồi." },
      { "text": "Tăng $C$ để mô hình phạt nặng hơn mỗi điểm đoán sai", "explanation": "Train đã 100% rồi. Tăng $C$ là phạt nặng hơn nữa, theo hướng overfit." },
      { "text": "Giảm $\\gamma$ và kiểm tra xem dữ liệu đã chuẩn hóa chưa", "explanation": "Đúng. Với $\\gamma$ quá lớn, mỗi điểm chỉ soi sáng chính nó. Dữ liệu chưa chuẩn hóa cũng gây ra đúng hiện tượng này vì khoảng cách quá lớn.", "correct": true },
      { "text": "Đổi sang một kernel có nhiều chiều hơn để tách được hai lớp", "explanation": "RBF đã tương ứng với vô hạn chiều. Ở đây cần bớt linh hoạt chứ không cần thêm." }
    ]
  }
]
```

### Bài coding: KNN cho hồi quy

Viết `knn_hoi_quy(x, y, moi, k)` đoán giá cho một căn nhà bằng trung bình giá của `k` căn có diện tích gần nhất. Sau đó thử đoán cho một căn 200 m² khi dữ liệu chỉ có tới 90 m², và giải thích kết quả.

````solution
```python
import numpy as np


def knn_hoi_quy(x: np.ndarray, y: np.ndarray, moi: float, k: int) -> float:
    gan = np.argsort(np.abs(x - moi))[:k]
    return float(y[gan].mean())


dien_tich = np.array([20.0, 25, 32, 40, 55, 70, 90])
gia = np.array([2.4, 2.9, 3.6, 4.4, 5.8, 7.1, 8.9])
for moi in (30, 90, 200):
    doan = knn_hoi_quy(dien_tich, gia, moi, k=3)
    print(moi, "m2:", round(doan, 2), "triệu")
```

```output
30 m2: 2.97 triệu
90 m2: 7.27 triệu
200 m2: 7.27 triệu
```

Căn 90 m² và căn 200 m² nhận **cùng một** con số, vì ba hàng xóm gần nhất của chúng giống hệt nhau. KNN không biết ngoại suy: ra khỏi vùng dữ liệu, nó chỉ lặp lại giá trị ở mép. Cây quyết định cũng có nhược điểm y như vậy, còn hồi quy tuyến tính thì không.
````

Luyện thêm có chấm tự động: [KNN](/practice/knn), [lọc spam bằng naive Bayes](/practice/naive-bayes-van-ban), [xác suất có đáng tin không](/practice/do-hieu-chinh). Bài toán giấy bút: [học có giám sát](/problems/hoc-co-giam-sat). Bài tiếp theo là họ mô hình đang thống trị dữ liệu bảng: [cây quyết định và ensemble](/lesson/cay-quyet-dinh-va-ensemble).
