## Trực giác

Bạn mở một lớp học online. Sau hai tuần, bạn muốn biết học viên nào sắp bỏ cuộc để nhắn tin hỏi thăm. Dữ liệu các khóa trước cho biết mỗi người học bao nhiêu giờ một tuần, và cuối cùng có hoàn thành hay không: 1 là hoàn thành, 0 là bỏ.

Lần này câu trả lời không phải một con số như giá nhà, mà là **có hoặc không**. Bài toán kiểu này tên là **phân loại** (classification). Thư này có phải rác không, ảnh này có mèo không, giao dịch này có gian lận không, đều là phân loại.

Cách dễ nghĩ nhất là cứ dùng [hồi quy tuyến tính](/lesson/hoi-quy-tuyen-tinh) cho nhãn 0 và 1, ra trên 0,5 thì đoán "hoàn thành". Nhưng nó hỏng ở hai chỗ:

1. **Kết quả vô nghĩa.** Đường thẳng đi mãi về hai phía, nên người học 20 giờ được dự đoán 2,3, người học 0 giờ được số âm. Xác suất 230% là gì?
2. **Người giỏi lại làm hỏng mô hình.** Thêm vài học viên siêu chăm, học 40 giờ một tuần và tất nhiên hoàn thành. Họ chẳng cho biết gì mới về những người đang lưỡng lự. Vậy mà đường thẳng bị "đoán quá cao" ở đó nên phải nằm bẹt xuống, và ranh giới bị dời đi.

Ta muốn một mô hình vẫn cộng điểm như cũ, nhưng cuối cùng **nén** điểm vào khoảng từ 0 tới 1. Và một loss biết rằng đoán 0,99 mà đúng là rất tốt, còn đoán 0,99 mà sai là tai hại. Hai mảnh ghép đó tên là **sigmoid** và **cross-entropy**.

```video
{
  "title": "Machine Learning Cơ Bản: Logistic Regression (Hồi Quy Logistic) trong 15 PHÚT",
  "source": "Học Lập Trình cùng Phát",
  "youtubeId": "sOnRdhDgAWA",
  "searchQuery": "Học Lập Trình cùng Phát Machine Learning Cơ Bản: Logistic Regression (Hồi Quy Logistic) trong 15 PHÚT",
  "length": "15:29",
  "lang": "vi",
  "note": "Hồi quy logistic trong 15 phút, tiếng Việt, đi từ đúng câu hỏi \"sao không dùng đường thẳng\"."
}
```

Học kỹ bài này rất đáng công: lớp cuối cùng của ChatGPT cũng dùng đúng cặp công thức này, chỉ là chọn giữa hàng trăm nghìn từ thay vì hai lựa chọn.

## Nền tảng toán học

### Từ điểm số tới xác suất

Vẫn cộng điểm như hồi quy tuyến tính, gọi tổng điểm là **logit**. Sau đó cho qua hàm **sigmoid**:

$$
z = \mathbf{w}^\top\mathbf{x} + b,
\qquad
p = \sigma(z) = \frac{1}{1 + e^{-z}}
\tag{1}
$$

- $\mathbf{x}, \mathbf{w}$: $(d)$. $z$, $b$, $p$: mỗi cái là một con số.
- $p$: xác suất thuộc lớp 1, luôn nằm giữa 0 và 1.

Vài giá trị để có cảm giác:

| Logit $z$ | $-5$ | $-2$ | 0 | 2 | 5 |
|---|---|---|---|---|---|
| Xác suất $p$ | 0,7% | 12% | 50% | 88% | 99,3% |

Điểm 0 là phân vân 50/50. Điểm càng dương càng chắc là "có", càng âm càng chắc là "không". Và dù điểm lớn cỡ nào, xác suất cũng không vượt 100%.

### Vì sao lại là sigmoid?

Có nhiều hàm hình chữ S, sao chọn hàm này? Giải ngược (1) để tìm $z$ theo $p$:

$$
z = \log\frac{p}{1 - p}
\tag{2}
$$

Phân số bên phải là **odds** (tỉ lệ cược) ở [bài Bayes](/lesson/xac-suat-va-bayes). Bài đó cho thấy mỗi bằng chứng *nhân* odds lên một số lần, tức là *cộng* vào log của odds. Hồi quy logistic làm đúng việc đó: mỗi đặc trưng cộng thêm một chút bằng chứng.

Nhờ vậy ta đọc được hệ số. Tăng $x_j$ thêm một đơn vị thì odds được **nhân** với $e^{w_j}$. Ví dụ $w_j = 0{,}7$ cho "số giờ học": cứ học thêm một giờ thì odds hoàn thành tăng $e^{0{,}7} \approx 2$ lần.

### Ranh giới quyết định

Đoán "có" khi $p > 0{,}5$, tức là khi $z > 0$. Những điểm nằm đúng chỗ phân vân, $\mathbf{w}^\top\mathbf{x} + b = 0$, tạo thành **decision boundary** (ranh giới quyết định). Có hai đặc trưng thì nó là một đường thẳng, ba đặc trưng thì là một mặt phẳng, nhiều hơn nữa thì gọi chung là **siêu phẳng**.

- $\mathbf{w}$ vuông góc với ranh giới và chỉ về phía lớp 1.
- Càng xa ranh giới, mô hình càng chắc chắn.
- Đổi ngưỡng từ 0,5 sang số khác chỉ dời ranh giới song song, không xoay nó.

Sigmoid thì cong nhưng ranh giới vẫn *thẳng*. Muốn ranh giới cong thì phải thêm đặc trưng, như $x^2$ ở bài trước.

### Loss: phạt nặng khi sai mà tự tin

Với người có hoàn thành ($y = 1$), xác suất mô hình gán cho sự thật là $p$. Với người bỏ ($y = 0$), xác suất đó là $1 - p$. Lấy trừ log của nó làm mức phạt:

| Mô hình gán cho sự thật | 0,99 | 0,9 | 0,5 | 0,1 | 0,01 |
|---|---|---|---|---|---|
| Mức phạt $-\log$ | 0,01 | 0,11 | 0,69 | 2,30 | 4,61 |

Đúng và tự tin thì gần như không bị phạt. Sai mà tự tin thì phạt tăng mãi không giới hạn. Viết gộp cho $n$ người:

$$
\mathcal{L}(\mathbf{w}, b) = -\frac{1}{n}\sum_{i=1}^{n} \bigl[\, y_i \log p_i + (1 - y_i)\log(1 - p_i) \,\bigr]
\tag{3}
$$

- $y_i$ bằng 0 hoặc 1, nên mỗi mẫu chỉ có một trong hai phần còn lại.

Đây là **binary cross-entropy** (BCE). Nó chính là [MLE](/lesson/uoc-luong-mle-va-map) của đồng xu, chỉ khác là mỗi người có một đồng xu riêng. Hãy nhớ con số $\log 2 \approx 0{,}693$: đó là loss của mô hình hai lớp chưa biết gì.

### Gradient gọn bất ngờ

Bài tập của [bài chain rule](/lesson/dao-ham-gradient-chain-rule) đã tìm ra rằng mọi thứ rắc rối triệt tiêu nhau, chỉ còn lại "dự đoán trừ sự thật":

$$
\frac{\partial \mathcal{L}}{\partial \mathbf{w}} = \frac{1}{n}\,\mathbf{X}^\top(\mathbf{p} - \mathbf{y}),
\qquad
\frac{\partial \mathcal{L}}{\partial b} = \frac{1}{n}\sum_{i=1}^{n}(p_i - y_i)
\tag{4}
$$

- $\mathbf{X}$: $(n \times d)$; $\mathbf{p}, \mathbf{y}$: $(n)$; gradient theo $\mathbf{w}$: $(d)$.

Giống hệt hồi quy tuyến tính. Khác một điều là không có công thức giải thẳng, vì $\mathbf{p}$ phụ thuộc vào $\mathbf{w}$ theo đường cong. Bù lại, loss này vẫn **lồi**, tức là một cái bát, nên cứ đi xuống là tới đúng đáy.

```video
{
  "title": "Softmax Regression - Bài toán phân loại nhiều lớp - Chứng minh công thức Cross Entropy",
  "source": "ProtonX",
  "youtubeId": "uWc8VQPjJnQ",
  "searchQuery": "ProtonX Softmax Regression - Bài toán phân loại nhiều lớp - Chứng minh công thức Cross Entropy",
  "length": "32:47",
  "lang": "vi",
  "note": "Bài giảng đầy đủ 33 phút, từ công thức tới cách huấn luyện. Hợp khi bạn muốn nghe lại phần toán."
}
```

### Nhiều hơn hai lớp: softmax

Ảnh này là chữ số nào trong mười chữ số? Mỗi lớp có một bộ trọng số riêng và chấm một điểm riêng. **Softmax** biến các điểm đó thành xác suất: lấy $e$ mũ điểm cho hết âm, rồi chia cho tổng:

$$
P_{k} = \frac{e^{z_k}}{\sum_{j=1}^{K} e^{z_j}}
\tag{5}
$$

- $K$: số lớp. $z_k$: điểm của lớp $k$. $P_k$: xác suất lớp $k$, cộng hết lại bằng 1.

Ví dụ ba lớp có điểm $(2, 1, 0)$. Lũy thừa thành $(7{,}39;\ 2{,}72;\ 1)$, tổng 11,11. Chia ra được $(0{,}665;\ 0{,}245;\ 0{,}090)$.

Hai điều nên nhớ:

- **Cộng cùng một số vào mọi điểm thì kết quả không đổi.** Điểm $(2, 1, 0)$ và $(102, 101, 100)$ cho cùng xác suất. Chỉ khoảng chênh mới có nghĩa.
- **Có hai lớp thì softmax trở thành sigmoid** của hiệu hai điểm.

Viết cho cả $n$ mẫu cùng lúc:

$$
\mathbf{Z} = \mathbf{X}\mathbf{W} + \mathbf{b}^\top,
\qquad
\mathcal{L} = -\frac{1}{n}\sum_{i=1}^{n} \log P_{i c_i}
\tag{6}
$$

- $\mathbf{W}$: $(d \times K)$, mỗi cột là bộ trọng số của một lớp. $\mathbf{Z}, \mathbf{P}$: $(n \times K)$.
- $\mathbf{b}$: $(K)$. Viết $\mathbf{b}^\top$ nghĩa là cộng cùng một hàng $(1 \times K)$ vào **mọi hàng** của $\mathbf{X}\mathbf{W}$, như broadcasting trong NumPy.
- $c_i$: số thứ tự lớp đúng của mẫu $i$. Loss chỉ nhìn xác suất gán cho lớp đúng.

Mô hình chưa biết gì chia đều xác suất nên có loss $\log K$, ví dụ $\log 10 \approx 2{,}30$ với 10 lớp. Bước đầu tiên của bạn cho loss khác xa con số này thì hãy nghi ngờ code.

### Vì sao gradient của softmax cũng gọn

Lấy một mẫu có lớp đúng là $c$. Loss là $-\log P_c = -z_c + \log\sum_j e^{z_j}$. Đạo hàm theo điểm $z_k$ của từng lớp:

$$
\frac{\partial \mathcal{L}}{\partial z_k}
= -[k = c] + \frac{e^{z_k}}{\sum_j e^{z_j}}
= P_k - Y_k
\tag{7}
$$

- $[k = c]$ bằng 1 khi $k$ là lớp đúng, bằng 0 khi không phải. Ký hiệu nó là $Y_k$. Hàng gồm một số 1 và còn lại là 0 như vậy gọi là **one-hot**.

Phần đầu là đạo hàm của $-z_c$. Phần sau là đạo hàm của log: một chia cho tổng, nhân với đạo hàm của tổng. Kết quả lại là "dự đoán trừ sự thật". Với cả bảng thì $\frac{\partial \mathcal{L}}{\partial \mathbf{W}} = \frac{1}{n}\,\mathbf{X}^\top(\mathbf{P} - \mathbf{Y})$, shape $(d \times n)(n \times K) = (d \times K)$, khớp với $\mathbf{W}$.

### Một mẫu có nhiều nhãn cùng lúc

Softmax bắt các lớp chia nhau một cái bánh: lớp này tăng thì lớp kia phải giảm. Với chữ số thì đúng như vậy. Nhưng một bức ảnh có thể vừa có *biển* vừa có *hoàng hôn*. Bài toán đó gọi là **đa nhãn** (multi-label). Cách làm là bỏ softmax, dùng $K$ sigmoid riêng, mỗi cái tự trả lời có hay không:

$$
\mathcal{L} = -\frac{1}{n}\sum_{i=1}^{n}\sum_{k=1}^{K} \Bigl[ Y_{ik} \log \sigma(Z_{ik}) + (1 - Y_{ik}) \log \bigl(1 - \sigma(Z_{ik})\bigr) \Bigr]
$$

- $\mathbf{Y}$: $(n \times K)$, mỗi ô là 0 hoặc 1. Một hàng có thể có nhiều số 1, hoặc không có số nào. $\mathbf{Z}$: $(n \times K)$.

Trong PyTorch đó là `BCEWithLogitsLoss` thay cho `CrossEntropyLoss`. Mỗi nhãn nên có ngưỡng riêng, vì nhãn hiếm thường cần ngưỡng thấp hơn 0,5.

Bạn cũng sẽ gặp cụm từ **one-vs-rest**. Có mô hình chỉ biết phân hai lớp, chẳng hạn [SVM](/lesson/knn-naive-bayes-svm). Muốn dùng nó cho $K$ lớp thì huấn luyện $K$ mô hình "có phải lớp này không", rồi nghe theo mô hình nào tự tin nhất.

### Tính sao cho máy không tràn số

Số lớn nhất mà `float64` ghi được cỡ $e^{709}$. Điểm bằng 1000 thì $e^{1000}$ thành vô hạn, vô hạn chia vô hạn ra `nan`. Mẹo: vì cộng trừ cùng một số không đổi kết quả, hãy trừ mọi điểm cho điểm lớn nhất $m$ trước khi lấy lũy thừa:

$$
\log P_{k} = z_k - m - \log\sum_{j=1}^{K} e^{z_j - m},
\qquad m = \max_j z_j
\tag{8}
$$

Giờ mọi số mũ đều không dương nên không gì tràn được. Mẹo này tên là **log-sum-exp**. Phiên bản cho hai lớp, tính thẳng từ logit:

$$
\mathcal{L}_i = \max(z_i, 0) - z_i y_i + \log\bigl(1 + e^{-\lvert z_i \rvert}\bigr)
\tag{9}
$$

## Trực quan hóa và video

![Hai biểu đồ theo logit z. Trái: đường sigmoid hình chữ S, đi qua 0,5 tại z = 0, vùng z âm dự đoán lớp 0 và vùng z dương dự đoán lớp 1. Phải: loss của một mẫu dương; cross-entropy tăng gần như đường thẳng khi z âm dần, còn bình phương sai số phẳng lại quanh 1.](/images/sigmoid-va-cross-entropy.svg)

Biểu đồ bên phải trả lời câu hỏi "sao không dùng bình phương sai số sau sigmoid?". Ở $z = -6$, mô hình sai rất nặng. Cross-entropy vẫn dốc nên đẩy mạnh về phía đúng. Bình phương sai số thì phẳng lì, nên mẫu sai nặng nhất lại gần như không được sửa.

**Tự thử:** ước lượng bằng hình hoặc bằng tay, rồi kiểm tra bằng code.

1. Logit phải bằng bao nhiêu để $p = 0{,}9$? Còn $p = 0{,}99$? Dùng (2).
2. Tính softmax của $(3, 1)$ và $(103, 101)$. So sánh hai kết quả.
3. Mở [trang Mô phỏng](/playground?id=decision-boundary), chọn bộ dữ liệu **Linear** và đặt **Bậc đa thức d** bằng 1. Đó chính là mô hình của bài này. Rồi chuyển sang **XOR** với cùng bậc 1: vì sao độ chính xác tụt về gần mức đoán bừa?

````solution title="Đáp án phần Tự thử"
1. $\log\frac{0{,}9}{0{,}1} = \log 9 \approx 2{,}2$ và $\log\frac{0{,}99}{0{,}01} = \log 99 \approx 4{,}6$. Đi từ 90% lên 99% tốn nhiều điểm hơn cả đi từ 50% lên 90%.
2. Cả hai đều ra khoảng $(0{,}88;\ 0{,}12)$. Hai điểm số cùng chênh nhau 2, mà softmax chỉ nhìn khoảng chênh. Con số 0,88 cũng chính là $\sigma(2)$.
3. Ở XOR, hai góc chéo nhau thuộc cùng một lớp. Bậc 1 chỉ kẻ được một đường thẳng, mà kẻ kiểu gì thì mỗi bên cũng lẫn cả hai lớp. Hướng nào cũng được chỗ này mất chỗ kia, nên trọng số về gần 0 và mô hình trả lời quanh 50% cho mọi điểm.
````

```video
{
  "title": "StatQuest: Logistic Regression",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "yIYKR4sgzI8",
  "searchQuery": "StatQuest with Josh Starmer StatQuest: Logistic Regression",
  "length": "8:48",
  "lang": "en",
  "note": "Hồi quy logistic theo cách của StatQuest, có phụ đề."
}
```

```video
{
  "title": "Neural Networks Part 6: Cross Entropy",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "6ArSys5qHAU",
  "searchQuery": "StatQuest with Josh Starmer Neural Networks Part 6: Cross Entropy",
  "length": "9:31",
  "lang": "en",
  "note": "Cross-entropy sau softmax, tính từng con số một."
}
```

```video
{
  "title": "Locally Weighted & Logistic Regression | Stanford CS229: Machine Learning - Lecture 3",
  "source": "Stanford Online",
  "searchQuery": "Stanford Online Locally Weighted & Logistic Regression Stanford CS229 Machine Learning - Lecture 3",
  "length": "1:19:34",
  "lang": "en",
  "note": "Bài giảng của Andrew Ng, xem khi muốn nghe phần chứng minh."
}
```

## Code thực hành

### Ba học viên siêu chăm làm hỏng đường thẳng

```python title="Cùng dữ liệu, hai mô hình"
import numpy as np


def linear_boundary(x: np.ndarray, y: np.ndarray) -> float:
    """Điểm mà đường bình phương tối thiểu cắt mức 0,5."""
    design = np.column_stack([np.ones(len(x)), x])
    b, w = np.linalg.lstsq(design, y)[0]
    return float((0.5 - b) / w)


def logistic_boundary(x: np.ndarray, y: np.ndarray) -> float:
    """Gradient descent trên BCE kèm L2 nhỏ, trả về điểm có p = 0,5."""
    center, scale = x.mean(), x.std()
    z = (x - center) / scale  # chuẩn hóa để hội tụ nhanh
    w = b = 0.0
    for _ in range(20_000):
        error = 1 / (1 + np.exp(-(w * z + b))) - y  # p - y, shape: (n,)
        w -= 1.0 * (np.mean(error * z) + 1e-3 * w)
        b -= 1.0 * np.mean(error)
    return float(center - b / w * scale)


hours = np.array([1, 2, 3, 4, 5, 6, 7, 8], dtype=float)  # giờ học
done = np.array([0, 0, 0, 1, 0, 1, 1, 1], dtype=float)  # hoàn thành?
more_hours = np.append(hours, [30, 35, 40])  # thêm ba người rất chăm
more_done = np.append(done, [1, 1, 1])

for name, find in (("tuyến tính", linear_boundary),
                   ("logistic", logistic_boundary)):
    before, after = find(hours, done), find(more_hours, more_done)
    print(f"{name:10s} ranh giới: {before:.2f} giờ -> {after:.2f} giờ")
```

```output
tuyến tính ranh giới: 4.50 giờ -> 5.63 giờ
logistic   ranh giới: 4.50 giờ -> 4.50 giờ
```

Ba người hoàn toàn dễ đoán đã kéo ranh giới của hồi quy tuyến tính đi hơn một giờ. Với hồi quy logistic, họ nằm sâu trong vùng đúng nên $p - y$ gần bằng 0 và hầu như không ảnh hưởng gì.

### Hồi quy logistic từ đầu

Dữ liệu là số đo của 569 khối u, cần đoán lành tính hay ác tính:

```python title="Phân loại khối u, đối chiếu với scikit-learn"
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split


def sigmoid(z: np.ndarray) -> np.ndarray:
    return 1 / (1 + np.exp(-z))


def bce_from_logits(z: np.ndarray, y: np.ndarray) -> float:
    """Công thức (9), không cần tính p. z, y: (n,)."""
    loss = np.maximum(z, 0) - z * y + np.log1p(np.exp(-np.abs(z)))
    return float(loss.mean())


def fit(
    X: np.ndarray, y: np.ndarray, lam: float, eta: float, steps: int
) -> tuple[np.ndarray, float]:
    """Cực tiểu BCE + (lam / 2) * ||w||^2, không phạt bias."""
    n, d = X.shape
    w, b = np.zeros(d), 0.0
    for t in range(steps):
        z = X @ w + b  # logit, shape: (n,)
        if t in (0, 10, 100, steps - 1):
            print(f"  bước {t:5d}: BCE = {bce_from_logits(z, y):.4f}")
        error = sigmoid(z) - y  # shape: (n,)
        w = w - eta * (X.T @ error / n + lam * w)  # công thức (4)
        b = b - eta * error.mean()
    return w, float(b)


X, y = load_breast_cancer(return_X_y=True)  # X: (569, 30), 1 = lành tính
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, random_state=0, stratify=y
)
mean, std = X_train.mean(axis=0), X_train.std(axis=0)  # chỉ từ tập train
Z_train, Z_test = (X_train - mean) / std, (X_test - mean) / std

# sklearn cực tiểu ||w||^2 / 2 + C * tổng BCE, nên lam = 1 / (C * n)
C = 1.0
lam = 1 / (C * len(y_train))
w, b = fit(Z_train, y_train, lam, eta=0.5, steps=20_000)
reference = LogisticRegression(C=C, tol=1e-8, max_iter=5000)
reference.fit(Z_train, y_train)
print("khớp sklearn:", np.allclose(w, reference.coef_[0], atol=1e-3))

predicted = (Z_test @ w + b > 0).astype(int)  # z > 0 tương đương p > 0,5
print(f"accuracy trên test: {np.mean(predicted == y_test):.3f}")
```

```output
  bước     0: BCE = 0.6931
  bước    10: BCE = 0.1177
  bước   100: BCE = 0.0636
  bước 19999: BCE = 0.0483
khớp sklearn: True
accuracy trên test: 0.958
```

Loss ở bước 0 đúng bằng $\log 2$, vì lúc đó mọi trọng số bằng 0 và mô hình chưa biết gì.

Tham số `C` của scikit-learn hay làm người mới bối rối: nó là **nghịch đảo** của độ mạnh regularization, `C` càng nhỏ thì phạt càng mạnh. Từ phiên bản 1.10, scikit-learn đổi sang tham số `alpha` cho dễ hiểu, với `alpha = 1 / C`. Nếu máy bạn hiện `FutureWarning: 'C' was deprecated` thì chỉ cần viết `LogisticRegression(alpha=1.0)`. Khung code trong trang này dùng bản 1.8 nên vẫn viết `C`.

### Nhận diện mười chữ số

```python title="Softmax trên ảnh 8x8"
import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split


def log_softmax(Z: np.ndarray) -> np.ndarray:
    """Công thức (8) cho từng hàng. Z: (n, K), trả về (n, K)."""
    top = Z.max(axis=1, keepdims=True)  # shape: (n, 1)
    log_sum = top + np.log(np.exp(Z - top).sum(axis=1, keepdims=True))
    return Z - log_sum


def loss_and_grad(
    W: np.ndarray, b: np.ndarray, X: np.ndarray, labels: np.ndarray
) -> tuple[float, np.ndarray, np.ndarray]:
    """W: (d, K), b: (K,), X: (n, d), labels: (n,) chứa số lớp."""
    n = len(X)
    log_p = log_softmax(X @ W + b)  # shape: (n, K)
    loss = -log_p[np.arange(n), labels].mean()  # lấy đúng cột của nhãn
    error = np.exp(log_p)  # P
    error[np.arange(n), labels] -= 1  # P - Y mà không cần tạo Y
    return float(loss), X.T @ error / n, error.mean(axis=0)


X, labels = load_digits(return_X_y=True)  # X: (1797, 64), giá trị 0..16
X_train, X_test, y_train, y_test = train_test_split(
    X / 16, labels, test_size=0.25, random_state=0, stratify=labels
)
W, b = np.zeros((64, 10)), np.zeros(10)

# Gradient check tại một phần tử của W
rng = np.random.default_rng(0)
W0, h = rng.normal(size=W.shape), 1e-5
step = np.zeros_like(W)
step[20, 3] = h
numeric = (loss_and_grad(W0 + step, b, X_train, y_train)[0]
           - loss_and_grad(W0 - step, b, X_train, y_train)[0]) / (2 * h)
exact = loss_and_grad(W0, b, X_train, y_train)[1][20, 3]
print("gradient check:", np.isclose(numeric, exact, atol=1e-8))

for t in range(1001):
    loss, grad_W, grad_b = loss_and_grad(W, b, X_train, y_train)
    if t in (0, 100, 1000):
        accuracy = np.mean((X_test @ W + b).argmax(axis=1) == y_test)
        print(f"bước {t:4d}: loss = {loss:.4f}, test = {accuracy:.3f}")
    W, b = W - 0.5 * grad_W, b - 0.5 * grad_b
```

```output
gradient check: True
bước    0: loss = 2.3026, test = 0.100
bước  100: loss = 0.4042, test = 0.933
bước 1000: loss = 0.1206, test = 0.964
```

Loss ban đầu đúng bằng $\log 10$. Khi dự đoán, ta lấy `argmax` thẳng trên điểm số: softmax giữ nguyên thứ tự nên khỏi cần tính. Chỉ với phép cộng điểm đơn giản này, mô hình đã đọc đúng hơn 96% chữ số.

### Đối chiếu với PyTorch

```python no-run title="cross_entropy nhận logit, không nhận xác suất"
import numpy as np
import torch
import torch.nn.functional as F


def cross_entropy(Z: np.ndarray, labels: np.ndarray) -> float:
    """Công thức (6) và (8). Z: (n, K), labels: (n,)."""
    top = Z.max(axis=1, keepdims=True)
    log_sum = top + np.log(np.exp(Z - top).sum(axis=1, keepdims=True))
    return float(-(Z - log_sum)[np.arange(len(Z)), labels].mean())


Z = np.array([[2.0, 1.0, 0.0], [0.5, 3.0, -1.0], [900.0, 0.0, -900.0]])
labels = np.array([0, 2, 0])
logits = torch.tensor(Z, requires_grad=True)  # float64
loss = F.cross_entropy(logits, torch.tensor(labels))
loss.backward()
print(f"tự viết: {cross_entropy(Z, labels):.6f}")
print(f"PyTorch: {loss.item():.6f}")
print("gradient hàng đầu, (P - Y) / n:", logits.grad[0].numpy().round(4))

# Lỗi phổ biến: đưa xác suất vào hàm đã có sẵn softmax bên trong
perfect = torch.eye(10)[:1] * 100  # logit rất tự tin và đúng lớp 0
target = torch.tensor([0])
print(f"đưa logit:    {F.cross_entropy(perfect, target).item():.4f}")
twice = F.cross_entropy(perfect.softmax(dim=1), target)
print(f"đưa xác suất: {twice.item():.4f}")
```

```output
tự viết: 1.501093
PyTorch: 1.501093
gradient hàng đầu, (P - Y) / n: [-0.1116  0.0816  0.03  ]
đưa logit:    0.0000
đưa xác suất: 1.4612
```

## Bẫy thường gặp trong production

### Tính xác suất rồi mới lấy log

```python title="Cùng một loss, hai cách tính"
import numpy as np

z = np.array([-800.0, -40.0, 2.0, 40.0])  # logit
y = np.array([1.0, 1.0, 1.0, 0.0])  # nhãn

with np.errstate(over="ignore", divide="ignore", invalid="ignore"):
    p = 1 / (1 + np.exp(-z))
    naive = -(y * np.log(p) + (1 - y) * np.log(1 - p))  # công thức (3)
stable = np.maximum(z, 0) - z * y + np.log1p(np.exp(-np.abs(z)))  # (9)
print("tính qua p:   ", naive.round(4).tolist())
print("tính từ logit:", stable.round(4).tolist())
```

```output
tính qua p:    [inf, 40.0, 0.1269, inf]
tính từ logit: [800.0, 40.0, 0.1269, 40.0]
```

Ở mẫu cuối, $p$ bị làm tròn thành đúng 1 nên $\log(1 - p)$ là âm vô hạn, dù loss thật chỉ là 40. Chỉ một mẫu như vậy là loss của cả batch hỏng. Hãy dùng các hàm nhận thẳng logit: `BCEWithLogitsLoss`, `CrossEntropyLoss`.

### Softmax hai lần

Đây là lỗi ở cuối khối PyTorch phía trên. Mô hình kết thúc bằng một lớp softmax, trong khi `CrossEntropyLoss` lại tự làm softmax thêm lần nữa. Không có báo lỗi, mô hình vẫn học được chút ít, nhưng với 10 lớp thì loss không bao giờ xuống dưới 1,46. Hãy để mô hình trả về logit, và chỉ gọi softmax khi cần hiển thị xác suất.

### Trọng số tăng mãi không dừng

Nếu có một ranh giới chia đúng 100% dữ liệu huấn luyện, thì nhân đôi $\mathbf{w}$ luôn làm loss nhỏ hơn. Loss không có đáy, trọng số cứ thế lớn lên:

```python title="Loss giảm mãi, trọng số không dừng"
import numpy as np

x = np.array([-2.0, -1.0, 1.0, 2.0])  # tách được bằng ranh giới x = 0
y = np.array([0.0, 0.0, 1.0, 1.0])

for lam in (0.0, 0.01):
    w, report = 0.0, []
    for t in range(1, 100_001):
        p = 1 / (1 + np.exp(-w * x))
        w -= np.mean((p - y) * x) + lam * w  # learning rate bằng 1
        if t in (100, 10_000, 100_000):
            report.append(round(float(w), 2))
    print(f"lambda = {lam}: w sau 100, 10.000, 100.000 bước = {report}")
```

```output
lambda = 0.0: w sau 100, 10.000, 100.000 bước = [4.02, 8.52, 10.82]
lambda = 0.01: w sau 100, 10.000, 100.000 bước = [2.89, 2.9, 2.9]
```

Chuyện này xảy ra khi số đặc trưng nhiều hơn số mẫu, hoặc khi có một cột vô tình *chứa luôn đáp án*. Dấu hiệu là cảnh báo không hội tụ, hệ số rất lớn và mọi xác suất đều sát 0 hoặc 1. Thêm regularization L2 là hết, nhưng trước tiên hãy tìm xem có cột nào làm lộ đáp án không.

### Mặc nhiên dùng ngưỡng 0,5

Mô hình cho ra xác suất, còn quyết định thì tùy cái giá phải trả. Nếu bỏ sót một vụ gian lận tốn gấp 50 lần kiểm tra nhầm một giao dịch thật, thì nên kiểm tra ngay khi $p > 1/(1 + 50) \approx 0{,}02$. Ngưỡng 0,5 chỉ hợp lý khi hai loại sai lầm tốn kém như nhau.

### Quên chuẩn hóa khi dùng scikit-learn

`LogisticRegression()` mặc định *có* phạt L2. Cột đo bằng milimét cần hệ số rất nhỏ nên hầu như không bị phạt, còn cột đo bằng kilômét cần hệ số lớn nên bị ép mạnh. Đổi đơn vị là đổi luôn mô hình. Hãy chuẩn hóa trước.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "loss-ban-dau",
    "prompt": "Bạn huấn luyện bộ phân loại 1.000 lớp với trọng số khởi tạo rất nhỏ. Loss ở bước đầu tiên là 42. Nhận định nào hợp lý nhất?",
    "options": [
      { "text": "Bình thường, vì nhiều lớp thì loss ban đầu phải lớn", "explanation": "Có tăng theo số lớp, nhưng chỉ theo log: $\\log 1000 \\approx 6{,}9$." },
      { "text": "Đáng ngờ, vì mô hình chưa biết gì phải có loss khoảng $\\log 1000 \\approx 6{,}9$", "explanation": "Đúng. Loss 42 nghĩa là mô hình rất tự tin vào đáp án sai ngay từ đầu. Hãy kiểm tra dữ liệu đã chuẩn hóa chưa và cách khởi tạo trọng số.", "correct": true },
      { "text": "Learning rate quá lớn", "explanation": "Ở bước đầu tiên chưa có cập nhật nào, nên learning rate chưa ảnh hưởng gì tới con số này." }
    ]
  },
  {
    "id": "loss-ket-1-46",
    "prompt": "Bộ phân loại 10 lớp trong PyTorch đoán đúng 100% dữ liệu huấn luyện, nhưng loss không xuống dưới 1,46. Mô hình kết thúc bằng `nn.Softmax(dim=1)`, loss là `nn.CrossEntropyLoss()`. Sửa thế nào?",
    "options": [
      { "text": "Huấn luyện lâu hơn vì loss sẽ còn giảm", "explanation": "Đầu vào của softmax thứ hai bị kẹt từ 0 tới 1, nên loss nhỏ nhất có thể là $-\\log\\frac{e}{e + 9} \\approx 1{,}46$. Đây là giới hạn cứng." },
      { "text": "Dùng mô hình lớn hơn", "explanation": "Đã đúng 100% rồi. Giới hạn đến từ cách tính loss, không từ mô hình." },
      { "text": "Bỏ lớp `nn.Softmax`, để mô hình trả về logit", "explanation": "Đúng. `CrossEntropyLoss` đã có softmax bên trong. Bỏ lớp thừa thì loss có thể tiến về 0.", "correct": true },
      { "text": "Đổi sang bình phương sai số", "explanation": "Sau softmax, bình phương sai số cho gradient gần bằng 0 ở các mẫu sai nặng, nên còn học chậm hơn." }
    ]
  },
  {
    "id": "accuracy-khong-doi-loss-tang",
    "prompt": "Trên dữ liệu chưa thấy, tỉ lệ đoán đúng giữ nguyên 91% qua 10 epoch, nhưng cross-entropy tăng từ 0,28 lên 0,55. Chuyện gì đang xảy ra?",
    "options": [
      { "text": "Mô hình ngày càng tự tin, kể cả trên những mẫu nó đoán sai", "explanation": "Đúng. Tỉ lệ đoán đúng chỉ nhìn phía nào của ranh giới, còn cross-entropy phạt theo mức tự tin. Đây là dấu hiệu học vẹt, và xác suất trả ra không còn đáng tin.", "correct": true },
      { "text": "Có lỗi, vì tỉ lệ đoán đúng không đổi thì loss cũng phải không đổi", "explanation": "Hai con số đo hai thứ khác nhau. Một mẫu sai đi từ $p = 0{,}4$ xuống $p = 0{,}01$ vẫn chỉ là một mẫu sai, nhưng loss của nó tăng từ 0,92 lên 4,61." },
      { "text": "Mô hình học chưa đủ", "explanation": "Học chưa đủ thì loss cao ngay từ đầu. Ở đây loss từng thấp rồi mới tăng." }
    ]
  },
  {
    "id": "he-so-odds",
    "prompt": "Mô hình đoán khách rời bỏ dịch vụ có hệ số $w = 1{,}1$ cho đặc trưng `so_lan_khieu_nai`. Khách A đang có $p = 0{,}02$, khách B có $p = 0{,}5$. Cả hai thêm một lần khiếu nại. Điều gì đúng?",
    "options": [
      { "text": "Xác suất của cả hai tăng thêm 1,1, vì hai khách dùng chung một hệ số $w$", "explanation": "Xác suất không thể vượt 1. Hệ số cộng vào logit, không cộng vào xác suất." },
      { "text": "Xác suất của cả hai nhân khoảng 3, vì $e^{1{,}1} \\approx 3$", "explanation": "Khách B sẽ thành 1,5, không thể nào. Chính *odds* mới được nhân với $e^{1{,}1} \\approx 3$." },
      { "text": "Odds của cả hai nhân khoảng 3, nên A lên gần 0,06 còn B lên 0,75", "explanation": "Đúng. Odds của A từ 0,0204 lên 0,0613, tức $p \\approx 0{,}058$. Odds của B từ 1 lên 3, tức $p = 0{,}75$.", "correct": true }
    ]
  }
]
```

### Bài tập

Nhãn one-hot bắt mô hình đẩy xác suất lớp đúng lên đúng 1, tức là điểm số phải ra vô hạn. **Label smoothing** nới yêu cầu đó: chia đều một phần nhỏ $\varepsilon$ (đọc "ép-xi-lon") cho mọi lớp.

$$
\mathbf{Y}^{\varepsilon} = (1 - \varepsilon)\,\mathbf{Y} + \frac{\varepsilon}{K},
\qquad
\mathcal{L} = -\frac{1}{n}\sum_{i=1}^{n}\sum_{k=1}^{K} Y^{\varepsilon}_{ik} \log P_{ik}
$$

- $\mathbf{Y}, \mathbf{Y}^{\varepsilon}, \mathbf{P}$: $(n \times K)$. $\varepsilon$: một số từ 0 tới dưới 1.

1. Viết hàm `smoothed_cross_entropy(Z, labels, eps)` không tạo ma trận $\mathbf{Y}$ và không tràn số khi điểm lớn.
2. Với một mẫu, tìm khoảng chênh giữa điểm lớp đúng và điểm các lớp khác làm loss nhỏ nhất. Tính với $K = 10$, $\varepsilon = 0{,}1$, rồi kiểm tra bằng cách thử hết trên lưới.

````solution title="Lời giải"
Thay $\mathbf{Y}^{\varepsilon}$ vào và tách tổng: loss là $(1 - \varepsilon)$ lần cross-entropy thường, cộng $\varepsilon$ lần trung bình của $-\log P_{ik}$ trên mọi lớp.

Loss nhỏ nhất khi $\mathbf{P} = \mathbf{Y}^{\varepsilon}$. Khi đó lớp đúng có xác suất $1 - \varepsilon + \varepsilon/K$, mỗi lớp khác có $\varepsilon/K$. Hiệu logit là log của tỉ số hai xác suất:

$$
\Delta = \log\frac{1 - \varepsilon + \varepsilon/K}{\varepsilon/K}
= \log\frac{0{,}91}{0{,}01} \approx 4{,}51
$$

```python title="Cross-entropy có label smoothing"
import numpy as np


def smoothed_cross_entropy(
    Z: np.ndarray, labels: np.ndarray, eps: float
) -> float:
    """Z: (n, K) là logit, labels: (n,) là chỉ số lớp đúng."""
    if not 0 <= eps < 1:
        raise ValueError("eps phải nằm trong [0, 1)")
    top = Z.max(axis=1, keepdims=True)  # log-sum-exp trick
    log_p = Z - top - np.log(np.exp(Z - top).sum(axis=1, keepdims=True))
    hard = -log_p[np.arange(len(Z)), labels]  # cross-entropy thường
    uniform = -log_p.mean(axis=1)  # trung bình trên K lớp
    return float(np.mean((1 - eps) * hard + eps * uniform))


K, eps = 10, 0.1
gaps = np.linspace(0, 20, 2001)  # logit lớp đúng, các lớp khác bằng 0
label = np.array([0])
for e in (0.0, eps):
    losses = [
        smoothed_cross_entropy(gap * np.eye(K)[:1], label, e)
        for gap in gaps
    ]
    best = gaps[np.argmin(losses)]
    print(f"eps = {e}: hiệu logit tốt nhất = {best:.2f}, "
          f"loss = {min(losses):.4f}")
print("công thức:", np.log((1 - eps + eps / K) / (eps / K)).round(2))
```

```output
eps = 0.0: hiệu logit tốt nhất = 20.00, loss = 0.0000
eps = 0.1: hiệu logit tốt nhất = 4.51, loss = 0.5003
công thức: 4.51
```

Không có smoothing, điểm tốt nhất luôn nằm ở mép phải của lưới: mô hình muốn logit lớn vô hạn. Có smoothing, mục tiêu trở nên hữu hạn. Đổi lại, loss nhỏ nhất không còn là 0, nên đừng so trực tiếp loss giữa hai lần chạy dùng $\varepsilon$ khác nhau. Trong PyTorch, tham số tương ứng là `label_smoothing` của `CrossEntropyLoss`.
````

Luyện thêm:

- Viết code có máy chấm: [BCE từ logit](/practice/bce-tu-logit), [hồi quy logistic từ đầu](/practice/logistic-tu-dau), [softmax ổn định](/practice/softmax-on-dinh), [gradient của softmax](/practice/softmax-ce-gradient).
- [Bộ đề học có giám sát](/problems/hoc-co-giam-sat): tính tay logit, odds và cross-entropy.

Trên dữ liệu huấn luyện, mọi con số giờ đã đẹp. Chúng có giữ được với người chưa gặp bao giờ không? Đó là câu hỏi của bài [overfitting và đánh giá mô hình](/lesson/overfitting-va-danh-gia-mo-hinh).
