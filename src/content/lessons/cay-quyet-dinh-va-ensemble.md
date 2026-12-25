## Trực giác

Một nhân viên tín dụng giàu kinh nghiệm duyệt hồ sơ vay bằng một chuỗi câu hỏi. Thu nhập trên 15 triệu không? Nếu có, đã từng trễ hạn chưa? Nếu chưa, duyệt. Mỗi câu trả lời dẫn tới câu hỏi tiếp theo, cho tới khi đủ chắc chắn để quyết định. Đó là một **cây quyết định** (decision tree).

Cách suy nghĩ này có những điểm mà các mô hình tuyến tính không có:

- Không cần chuẩn hóa: "thu nhập trên 15 triệu" và "thu nhập trên 15.000 nghìn" là cùng một câu hỏi.
- Tự nhiên diễn tả được luật kết hợp, ví dụ "nợ cao chỉ nguy hiểm khi thu nhập thấp".
- Đọc được, giải thích được cho người không biết ML.

Nhưng một người duyệt hồ sơ có thể có thành kiến kỳ lạ. Nếu từng gặp ba khách mặc áo đỏ quỵt nợ, họ có thể thêm luật "áo đỏ thì từ chối". Cây quyết định cũng thế: để tự do, nó hỏi tới khi mỗi mẫu nằm riêng một ô, và học thuộc cả nhiễu.

Có hai cách sửa, đều dùng **nhiều cây**:

1. **Hỏi ý kiến một hội đồng.** Cho 200 nhân viên, mỗi người học từ một bộ hồ sơ hơi khác nhau, rồi lấy biểu quyết. Thành kiến riêng của từng người triệt tiêu lẫn nhau. Đó là **random forest**.
2. **Chuyền tay nhau sửa lỗi.** Người thứ hai chỉ học cách sửa những chỗ người thứ nhất làm sai, người thứ ba sửa tiếp phần còn lại. Đó là **gradient boosting**, nền tảng của XGBoost, LightGBM và CatBoost.

Trên dữ liệu dạng bảng (khách hàng, giao dịch, cảm biến), hai họ mô hình này vẫn là lựa chọn mặc định rất khó đánh bại.

## Nền tảng toán học

### Đo độ lẫn lộn của một nhóm

Một câu hỏi tốt chia dữ liệu thành các nhóm "thuần" hơn. Với một nút có tỉ lệ các lớp là $p_1, \dots, p_K$, hai thước đo độ lẫn lộn (**impurity**) phổ biến là

$$
\text{Gini} = 1 - \sum_{k=1}^{K} p_k^2,
\qquad
H = -\sum_{k=1}^{K} p_k \log_2 p_k
\tag{1}
$$

- $p_k$: vô hướng, tỉ lệ mẫu lớp $k$ trong nút, có tổng bằng 1. Quy ước $0 \log_2 0 = 0$.
- **Gini impurity** là xác suất đoán sai nếu đoán ngẫu nhiên theo đúng tỉ lệ của nút.
- **Entropy** $H$ đo số bit trung bình để mô tả nhãn của một mẫu.

Cả hai bằng 0 khi nút chỉ có một lớp, và lớn nhất khi các lớp chia đều: với hai lớp, Gini tối đa là 0,5 và entropy tối đa là 1.

### Chọn câu hỏi tốt nhất

Mỗi câu hỏi có dạng "đặc trưng $j$ có nhỏ hơn hoặc bằng ngưỡng $t$ không", chia $n$ mẫu của nút thành nhóm trái $n_L$ mẫu và nhóm phải $n_R$ mẫu. Chất lượng là mức giảm impurity:

$$
\Delta = I - \frac{n_L}{n}\, I_L - \frac{n_R}{n}\, I_R
\tag{2}
$$

- $I, I_L, I_R$: Gini hoặc entropy của nút cha, nhóm trái và nhóm phải, vô hướng. Khi dùng entropy, $\Delta$ được gọi là **information gain**.

Ví dụ: một nút có 10 hồ sơ, 5 trả đủ và 5 vỡ nợ, nên Gini bằng $1 - 0.25 - 0.25 = 0.5$. Câu hỏi "thu nhập trên 15 triệu" cho một nhóm 4 hồ sơ đều trả đủ (Gini 0) và một nhóm 6 hồ sơ gồm 1 trả đủ, 5 vỡ nợ, với Gini $1 - (1/6)^2 - (5/6)^2 \approx 0.278$. Vậy $\Delta = 0.5 - 0.4 \cdot 0 - 0.6 \cdot 0.278 \approx 0.333$.

Thuật toán **CART** thử mọi đặc trưng và mọi ngưỡng, chọn $\Delta$ lớn nhất, rồi lặp lại với từng nhóm con. Nếu sắp xếp mẫu theo đặc trưng trước, số đếm của mọi ngưỡng chỉ là tổng tích lũy, nên một nút tốn $O(d\, n \log n)$ với $d$ là số đặc trưng.

Đây là thuật toán **tham lam** (greedy): mỗi bước chọn điều tốt nhất trước mắt, không bảo đảm cây tốt nhất toàn cục. Việc chia dừng lại khi nút thuần, hoặc khi chạm giới hạn như `max_depth`, `min_samples_leaf`. Lá trả về tỉ lệ các lớp trong đó.

Với hồi quy, thay impurity bằng phương sai của nhãn trong nút, và lá trả về trung bình. Hệ quả: dự đoán của cây là hàm **bậc thang**, không bao giờ vượt ra ngoài khoảng giá trị đã thấy.

### Vì sao lấy trung bình lại tốt lên

Cây sâu có bias nhỏ nhưng variance rất lớn: đổi vài mẫu là câu hỏi đầu tiên có thể khác, kéo theo cả cây khác. Lấy trung bình $B$ mô hình, mỗi mô hình có phương sai $\sigma^2$ và từng cặp có tương quan $\rho$:

$$
\operatorname{Var}\!\left(\frac{1}{B}\sum_{b=1}^{B} \hat{f}_b\right)
= \rho\,\sigma^2 + \frac{1 - \rho}{B}\,\sigma^2
\tag{3}
$$

- $\hat{f}_b$: dự đoán của cây thứ $b$ tại một điểm, vô hướng. $\rho \in [0, 1]$.

Số hạng thứ hai biến mất khi $B$ lớn. Số hạng đầu thì không: **các cây càng giống nhau, lấy trung bình càng ít tác dụng**. Vì vậy random forest tìm mọi cách làm các cây khác nhau:

1. **Bagging** (bootstrap aggregating): mỗi cây học từ một mẫu **bootstrap**, tức rút $n$ mẫu **có hoàn lại** từ tập train.
2. **Chọn ngẫu nhiên đặc trưng**: tại mỗi nút, chỉ được xét một nhóm nhỏ đặc trưng, thường là $\sqrt{d}$. Nhờ vậy đặc trưng mạnh nhất không chiếm nút gốc ở mọi cây.

Xác suất một mẫu **không** được rút vào bootstrap của một cây là $(1 - 1/n)^n \approx e^{-1} \approx 0.37$. Khoảng 37% mẫu còn lại đó, gọi là **out-of-bag** (OOB), là tập đánh giá miễn phí cho cây ấy.

### Gradient boosting: mỗi cây sửa lỗi của tổng trước đó

Boosting xây mô hình dạng tổng, thêm dần từng cây nhỏ:

$$
F_0(\mathbf{x}) = \text{const},
\qquad
F_m(\mathbf{x}) = F_{m-1}(\mathbf{x}) + \nu\, h_m(\mathbf{x})
\tag{4}
$$

- $\mathbf{x}$: $(d)$. $F_m(\mathbf{x})$, $h_m(\mathbf{x})$: vô hướng. $\nu \in (0, 1]$: **learning rate** (còn gọi là shrinkage).

Cây $h_m$ cần học gì? Hãy coi vector dự đoán $(F(\mathbf{x}_1), \dots, F(\mathbf{x}_n))$ như một bộ $n$ tham số và làm [gradient descent](/lesson/toi-uu-voi-gradient-descent) trên nó. Hướng giảm nhanh nhất là âm gradient:

$$
r_{i} = -\left.\frac{\partial \ell(y_i, F)}{\partial F}\right|_{F = F_{m-1}(\mathbf{x}_i)}
\tag{5}
$$

- $\ell$: loss của một mẫu. $r_i$: vô hướng, gọi là **pseudo-residual**; cả bộ dữ liệu cho vector $\mathbf{r}$: $(n)$.

Vector đó chỉ có giá trị tại các mẫu train, nên ta huấn luyện cây $h_m$ dự đoán $\mathbf{r}$ từ $\mathbf{X}$, để hướng đi áp dụng được cho cả mẫu mới. Hai trường hợp quen thuộc:

- Loss $\frac{1}{2}(y - F)^2$: $r_i = y_i - F(\mathbf{x}_i)$, đúng là phần dư của [hồi quy tuyến tính](/lesson/hoi-quy-tuyen-tinh).
- Cross-entropy với $F$ là logit: $r_i = y_i - p_i$, như ở [hồi quy logistic](/lesson/hoi-quy-logistic-va-cross-entropy).

Khác biệt với random forest rất căn bản:

| | Random forest | Gradient boosting |
|---|---|---|
| Các cây | Độc lập, huấn luyện song song | Nối tiếp nhau |
| Mỗi cây | Sâu, bias thấp | Nông (độ sâu 3 tới 8), bias cao |
| Ghép lại để giảm | Variance | Chủ yếu bias |
| Thêm nhiều cây | Không gây overfitting thêm, chỉ tốn thời gian | **Có** gây overfitting, cần early stopping |
| Công sức tinh chỉnh | Ít | Nhiều hơn, thường chính xác hơn |

### XGBoost: dùng cả đạo hàm bậc hai

XGBoost xấp xỉ loss bằng khai triển Taylor bậc hai và phạt trực tiếp giá trị của lá. Với một lá chứa tập mẫu $S$, đặt $G = \sum_{i \in S} g_i$ và $H = \sum_{i \in S} h_i$, trong đó $g_i, h_i$ là đạo hàm bậc nhất và bậc hai của loss theo $F$. Phần loss phụ thuộc giá trị $w$ của lá là $Gw + \frac{1}{2}(H + \lambda)w^2$, một parabol có đáy tại

$$
\begin{aligned}
w^{*} &= -\frac{G}{H + \lambda} \\
\text{gain} &= \frac{1}{2}\left[\frac{G_L^2}{H_L + \lambda} + \frac{G_R^2}{H_R + \lambda} - \frac{G^2}{H + \lambda}\right] - \gamma
\end{aligned}
\tag{6}
$$

- Mọi đại lượng đều là vô hướng. $\lambda$: phạt L2 trên giá trị lá. $\gamma$: giá phải trả cho mỗi lần chia.
- Chỉ số $L, R$ chỉ nhóm trái và nhóm phải, với $G = G_L + G_R$ và $H = H_L + H_R$.

Gain đóng vai trò của (2), nhưng dùng được cho mọi loss có đạo hàm bậc hai. Nếu gain âm, phép chia không đáng làm. Với loss $\frac{1}{2}(y - F)^2$ thì $h_i = 1$ và $H$ chính là số mẫu, nên $w^*$ là trung bình phần dư bị kéo nhẹ về 0.

## Trực quan hóa và video

![Ba bản đồ quyết định trên cùng một bộ dữ liệu hai vầng trăng. Trái: một cây sâu cho ranh giới vuông góc, có các ô nhỏ bao quanh từng điểm nhiễu. Giữa: random forest cho ranh giới mềm hơn. Phải: gradient boosting cho ranh giới gọn, ít ô lẻ.](/images/ranh-gioi-cay-va-ensemble.svg)

Mọi ranh giới đều ghép từ các đoạn ngang và dọc, vì mỗi câu hỏi chỉ nhìn một đặc trưng. Cây đơn lẻ dựng riêng những ô hẹp để chiều theo vài điểm nhiễu. Ở hai hình còn lại, vùng tối ở giữa là nơi xác suất gần 0,5, tức mô hình biết mình không chắc.

**Tự thử:** trả lời trước khi chạy code.

1. Nút có 8 mẫu lớp A và 2 mẫu lớp B. Tính Gini. Một câu hỏi chia thành (8 A, 0 B) và (0 A, 2 B) có $\Delta$ bằng bao nhiêu?
2. Hai lớp ngăn cách bởi đường chéo $x_1 = x_2$. Hồi quy logistic cần 3 tham số. Cây quyết định cần gì? Bạn sẽ thêm đặc trưng nào để cây chỉ cần một câu hỏi?
3. Trong (3), đặt $\rho = 0.5$. Tăng từ 100 lên 1.000 cây thì phương sai giảm được bao nhiêu phần trăm?

### Video tham khảo

```video
{
  "title": "Decision and Classification Trees, Clearly Explained!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "_L39rN6gz7Y",
  "searchQuery": "StatQuest Decision and Classification Trees Clearly Explained"
}
```

```video
{
  "title": "Gradient Boost Part 1: Regression Main Ideas",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "3CC4N4z3GJc",
  "searchQuery": "StatQuest Gradient Boost Part 1 Regression Main Ideas"
}
```

```video
{
  "title": "CS229 Lecture 10: Decision Trees and Ensemble Methods",
  "source": "Stanford University",
  "searchQuery": "Stanford CS229 Lecture 10 Decision Trees and Ensemble Methods"
}
```

## Code thực hành

### Tìm phép chia tốt nhất

```python title="Công thức (1), (2) trên 10 hồ sơ vay"
import numpy as np


def gini(y: np.ndarray) -> float:
    """y: nhãn 0/1, shape (n,)."""
    p = np.bincount(y, minlength=2) / len(y)  # tỉ lệ hai lớp
    return float(1 - np.sum(p**2))


def entropy(y: np.ndarray) -> float:
    p = np.bincount(y, minlength=2) / len(y)
    p = p[p > 0]  # quy ước 0 * log 0 = 0
    return float(np.sum(p * np.log2(1 / p)))


income = np.array([5, 7, 8, 9, 11, 12, 16, 18, 22, 30])  # triệu đồng
late = np.array([0, 2, 1, 0, 3, 1, 0, 2, 0, 1])  # số lần trễ hạn
default = np.array([1, 1, 1, 0, 1, 1, 0, 0, 0, 0])  # 1 là vỡ nợ

print(f"nút gốc: Gini = {gini(default):.3f}, H = {entropy(default):.3f}")
for name, column in (("thu nhập", income), ("trễ hạn", late)):
    values = np.unique(column)  # đã sắp xếp
    best = {}
    for impurity in (gini, entropy):
        gains = []
        for t in (values[1:] + values[:-1]) / 2:  # ngưỡng ở chính giữa
            left, right = default[column <= t], default[column > t]
            children = (len(left) * impurity(left)
                        + len(right) * impurity(right)) / len(default)
            gains.append((impurity(default) - children, float(t)))
        best[impurity.__name__] = max(gains)
    for kind, (gain, t) in best.items():
        print(f"{name:8s} {kind:7s}: ngưỡng {t:4.1f}, giảm {gain:.3f}")
```

```output
nút gốc: Gini = 0.500, H = 1.000
thu nhập gini   : ngưỡng 14.0, giảm 0.333
thu nhập entropy: ngưỡng 14.0, giảm 0.610
trễ hạn  gini   : ngưỡng  0.5, giảm 0.083
trễ hạn  entropy: ngưỡng  0.5, giảm 0.125
```

Hai thước đo chọn cùng một câu hỏi, và trong thực tế chúng hiếm khi cho kết quả khác nhau đáng kể. Gini nhanh hơn vì không cần tính log.

### Cây quyết định từ đầu

```python title="CART cho hai lớp, đối chiếu với scikit-learn"
from __future__ import annotations

from dataclasses import dataclass

import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier


@dataclass
class Node:
    """Lá có feature = -1. Nút trong có đủ hai con."""

    p: float  # tỉ lệ lớp 1 trong nút
    feature: int = -1
    threshold: float = 0.0
    left: Node | None = None
    right: Node | None = None


def best_split(X: np.ndarray, y: np.ndarray) -> tuple[float, int, float]:
    """Trả về (Gini của hai con, đặc trưng, ngưỡng). X: (n, d)."""
    n, best = len(y), (np.inf, -1, 0.0)
    for j in range(X.shape[1]):
        order = np.argsort(X[:, j])
        x, labels = X[order, j], y[order]
        n_left = np.arange(1, n)  # kích thước nhóm trái, shape: (n - 1,)
        ones_left = np.cumsum(labels)[:-1]  # số mẫu lớp 1 bên trái
        ones_right = labels.sum() - ones_left
        p_left, p_right = ones_left / n_left, ones_right / (n - n_left)
        # Với hai lớp, Gini = 2p(1 - p)
        score = (n_left * 2 * p_left * (1 - p_left)
                 + (n - n_left) * 2 * p_right * (1 - p_right)) / n
        score[x[1:] == x[:-1]] = np.inf  # không chia giữa hai số bằng nhau
        k = int(np.argmin(score))
        if score[k] < best[0]:
            best = (float(score[k]), j, float((x[k] + x[k + 1]) / 2))
    return best


def grow(X: np.ndarray, y: np.ndarray, depth: int) -> Node:
    """Xây cây đệ quy, depth là số tầng câu hỏi còn được dùng."""
    node = Node(p=float(y.mean()))
    if depth == 0 or node.p in (0.0, 1.0):  # hết tầng hoặc nút đã thuần
        return node
    _, feature, threshold = best_split(X, y)
    if feature < 0:  # mọi đặc trưng đều là hằng số
        return node
    goes_left = X[:, feature] <= threshold
    node.feature, node.threshold = feature, threshold
    node.left = grow(X[goes_left], y[goes_left], depth - 1)
    node.right = grow(X[~goes_left], y[~goes_left], depth - 1)
    return node


def predict_one(node: Node, x: np.ndarray) -> float:
    """Đi từ gốc xuống lá, trả về tỉ lệ lớp 1."""
    while node.left and node.right:
        goes_left = x[node.feature] <= node.threshold
        node = node.left if goes_left else node.right
    return node.p


data = load_breast_cancer()
X_train, X_test, y_train, y_test = train_test_split(
    data.data, data.target, test_size=0.3, random_state=0
)
for depth in (1, 3, 10):
    tree = grow(X_train, y_train, depth)
    p_train = np.array([predict_one(tree, x) for x in X_train])
    p_test = np.array([predict_one(tree, x) for x in X_test])
    sk = DecisionTreeClassifier(max_depth=depth, random_state=0)
    sk.fit(X_train, y_train)
    train = np.mean((p_train > 0.5) == y_train)  # accuracy trên train
    test = np.mean((p_test > 0.5) == y_test)
    print(f"độ sâu {depth:2d}: train {train:.3f}, test {test:.3f}, "
          f"sklearn test {sk.score(X_test, y_test):.3f}")
root = grow(X_train, y_train, 1)
print(f"câu hỏi gốc: {data.feature_names[root.feature]}"
      f" <= {root.threshold:.2f}")
```

```output
độ sâu  1: train 0.930, test 0.895, sklearn test 0.895
độ sâu  3: train 0.967, test 0.936, sklearn test 0.947
độ sâu 10: train 1.000, test 0.918, sklearn test 0.912
câu hỏi gốc: worst concave points <= 0.14
```

Cây sâu 10 tầng đúng 100% trên train nhưng kém cây 3 tầng trên test: overfitting. Không có dòng chuẩn hóa nào, vì cây chỉ quan tâm thứ tự. Hai cài đặt có thể lệch nhau vài mẫu khi có nhiều phép chia tốt ngang nhau, và mỗi bên phân xử theo cách riêng.

### Random forest: tương quan giữa các cây

```python title="Bagging, chọn đặc trưng ngẫu nhiên và điểm out-of-bag"
import numpy as np
from sklearn.datasets import make_classification
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = make_classification(
    n_samples=2000, n_features=20, n_informative=8, flip_y=0.05,
    class_sep=0.8, random_state=0,
)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.5, random_state=0
)
n, B = len(y_train), 100

for max_features in (None, "sqrt"):  # None: mỗi nút được xét mọi đặc trưng
    rng = np.random.default_rng(0)
    test_votes = np.empty((B, len(y_test)))  # shape: (100, 1000)
    oob_sum, oob_count = np.zeros(n), np.zeros(n)
    for b in range(B):
        rows = rng.integers(0, n, n)  # bootstrap: rút có hoàn lại
        tree = DecisionTreeClassifier(max_features=max_features,
                                      random_state=b)
        tree.fit(X_train[rows], y_train[rows])
        test_votes[b] = tree.predict_proba(X_test)[:, 1]
        unseen = np.setdiff1d(np.arange(n), rows)  # mẫu cây chưa thấy
        oob_sum[unseen] += tree.predict_proba(X_train[unseen])[:, 1]
        oob_count[unseen] += 1
    single = np.mean((test_votes > 0.5) == y_test)  # trung bình các cây
    forest = np.mean((test_votes.mean(axis=0) > 0.5) == y_test)
    oob = np.mean((oob_sum / oob_count > 0.5) == y_train)
    errors = test_votes - y_test  # sai số của từng cây
    rho = np.corrcoef(errors)[np.triu_indices(B, k=1)].mean()
    print(f"max_features = {max_features}: một cây {single:.3f}, "
          f"rừng {forest:.3f}, OOB {oob:.3f}, tương quan {rho:.2f}")

sk = RandomForestClassifier(100, random_state=0).fit(X_train, y_train)
print(f"sklearn RandomForest: {sk.score(X_test, y_test):.3f}")
```

```output
max_features = None: một cây 0.753, rừng 0.854, OOB 0.842, tương quan 0.45
max_features = sqrt: một cây 0.726, rừng 0.856, OOB 0.842, tương quan 0.41
sklearn RandomForest: 0.862
```

Giới hạn đặc trưng làm từng cây **kém đi** gần 3 điểm phần trăm, nhưng cả rừng không kém theo, vì các cây bớt giống nhau. Trong cả hai trường hợp, biểu quyết hơn một cây đơn lẻ khoảng 10 điểm phần trăm trở lên. Điểm OOB gần với điểm test dù không tốn mẫu nào để đánh giá.

### Gradient boosting từ đầu

```python title="Công thức (4), (5), khớp với GradientBoostingRegressor"
import numpy as np
from sklearn.datasets import make_friedman1
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.tree import DecisionTreeRegressor

X, y = make_friedman1(n_samples=1200, noise=1.0, random_state=0)
X_train, X_test = X[:400], X[400:]  # X: (1200, 10)
y_train, y_test = y[:400], y[400:]


def boost(nu: float, rounds: int, depth: int = 3) -> np.ndarray:
    """MSE sau từng vòng, shape: (rounds, 2), cột là train và test."""
    F_train = np.full(len(y_train), y_train.mean())  # F_0
    F_test = np.full(len(y_test), y_train.mean())
    errors = np.empty((rounds, 2))
    for m in range(rounds):
        residual = y_train - F_train  # công thức (5) cho loss bình phương
        tree = DecisionTreeRegressor(max_depth=depth, random_state=0)
        tree.fit(X_train, residual)  # cây học phần còn sai
        F_train += nu * tree.predict(X_train)  # công thức (4)
        F_test += nu * tree.predict(X_test)
        errors[m] = (np.mean((y_train - F_train) ** 2),
                     np.mean((y_test - F_test) ** 2))
    return errors


for nu in (1.0, 0.1):
    errors = boost(nu, rounds=500)
    best = int(errors[:, 1].argmin())
    print(f"nu = {nu}")
    for m in (0, 9, 99, 499):
        print(f"  {m + 1:4d} cây: train {errors[m, 0]:6.3f}, "
              f"test {errors[m, 1]:6.3f}")
    print(f"  test thấp nhất {errors[best, 1]:.3f} tại {best + 1} cây")

sk = GradientBoostingRegressor(learning_rate=0.1, n_estimators=100,
                               random_state=0).fit(X_train, y_train)
theirs = np.mean((y_test - sk.predict(X_test)) ** 2)
print("khớp sklearn (100 cây):", np.isclose(boost(0.1, 100)[-1, 1], theirs,
                                            rtol=0.01))
```

```output
nu = 1.0
     1 cây: train  9.653, test 10.792
    10 cây: train  1.859, test  7.115
   100 cây: train  0.001, test  8.217
   500 cây: train  0.000, test  8.211
  test thấp nhất 7.091 tại 9 cây
nu = 0.1
     1 cây: train 23.544, test 22.965
    10 cây: train  9.775, test 10.402
   100 cây: train  0.472, test  2.684
   500 cây: train  0.013, test  2.461
  test thấp nhất 2.456 tại 433 cây
khớp sklearn (100 cây): True
```

Với $\nu = 1$, test loss chạm đáy sau vài cây rồi tăng, vì các cây sau chỉ học nhiễu. Với $\nu = 0.1$ cần nhiều cây hơn, nhưng sai số thấp hơn hẳn và đường cong gần như phẳng quanh đáy. Khi hai cách chia tốt ngang nhau, sai số làm tròn quyết định cây chọn cách nào, nên chạy trong trình duyệt có thể ra số hơi khác ở những dòng nhiều cây. Nhiễu có phương sai 1, nên không mô hình nào xuống dưới 1 trên tập test một cách bền vững.

### XGBoost và công thức của lá

```python no-run title="Kiểm chứng công thức (6), rồi dùng early stopping"
import numpy as np
import xgboost as xgb
from sklearn.datasets import make_friedman1

X, y = make_friedman1(n_samples=1200, noise=1.0, random_state=0)
X_train, y_train = X[:400], y[:400]
X_val, y_val = X[400:600], y[400:600]  # để early stopping
X_test, y_test = X[600:], y[600:]  # chỉ để báo cáo

# Một cây, một câu hỏi, learning rate 1, dự đoán ban đầu bằng 0
stump = xgb.XGBRegressor(n_estimators=1, max_depth=1, learning_rate=1.0,
                         reg_lambda=5.0, base_score=0.0,
                         tree_method="exact").fit(X_train, y_train)
leaf = stump.apply(X_train).ravel()  # chỉ số lá của từng mẫu
for index in np.unique(leaf):
    rows = leaf == index
    G = -y_train[rows].sum()  # g_i = F - y = -y, vì F = 0
    H = rows.sum()  # h_i = 1 với loss 1/2 (y - F)^2
    print(f"lá {rows.sum():3d} mẫu: -G/(H + lambda) = {-G / (H + 5):.4f}, "
          f"XGBoost = {stump.predict(X_train[rows][:1])[0]:.4f}")

model = xgb.XGBRegressor(n_estimators=5000, learning_rate=0.05, max_depth=3,
                         subsample=0.8, early_stopping_rounds=50,
                         random_state=0)
model.fit(X_train, y_train, eval_set=[(X_val, y_val)], verbose=False)
mse = np.mean((y_test - model.predict(X_test)) ** 2)
print(f"tốt nhất ở {model.best_iteration + 1} cây, MSE test = {mse:.3f}")
```

```output
lá 196 mẫu: -G/(H + lambda) = 11.0263, XGBoost = 11.0263
lá 204 mẫu: -G/(H + lambda) = 16.4078, XGBoost = 16.4078
tốt nhất ở 873 cây, MSE test = 2.308
```

## Bẫy thường gặp trong production

### Cây không biết ngoại suy

```python title="Doanh thu tăng đều, dự đoán cho năm sau"
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression

rng = np.random.default_rng(0)
month = np.arange(48)[:, None]  # bốn năm dữ liệu, shape: (48, 1)
revenue = 100 + 5 * month[:, 0] + rng.normal(0, 5, 48)
future = np.array([[50], [59]])  # hai tháng của năm thứ năm

forest = RandomForestRegressor(200, random_state=0).fit(month, revenue)
linear = LinearRegression().fit(month, revenue)
print("giá trị thật:  ", 100 + 5 * future[:, 0])
print("random forest: ", forest.predict(future).round(0))
print("tuyến tính:    ", linear.predict(future).round(0))
print("lớn nhất đã thấy:", revenue.max().round(0))
```

```output
giá trị thật:   [350 395]
random forest:  [341. 341.]
tuyến tính:     [353. 399.]
lớn nhất đã thấy: 345.0
```

Mỗi lá trả về trung bình của những nhãn đã thấy, nên mọi tháng tương lai nhận cùng một con số, thấp hơn cả mức cao nhất từng có. Với dữ liệu có xu hướng, hãy dự đoán **mức thay đổi** hoặc tỉ lệ so với kỳ trước, hoặc cho mô hình tuyến tính học xu hướng rồi để cây học phần dư.

### Tin vào feature importance mặc định

```python title="Một cột ngẫu nhiên được chấm là quan trọng"
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.inspection import permutation_importance

rng = np.random.default_rng(0)
n = 1000
has_debt = rng.integers(0, 2, n)  # có ích, chỉ nhận 2 giá trị
customer_id = rng.permutation(n)  # vô nghĩa, 1000 giá trị khác nhau
y = np.where(rng.random(n) < 0.25, 1 - has_debt, has_debt)  # nhiễu 25%
X = np.column_stack([has_debt, customer_id])
train, test = slice(0, 700), slice(700, n)

forest = RandomForestClassifier(200, random_state=0).fit(X[train], y[train])
permuted = permutation_importance(forest, X[test], y[test], n_repeats=20,
                                  random_state=0).importances_mean
for j, name in enumerate(("has_debt", "customer_id")):
    print(f"{name:12s} mặc định {forest.feature_importances_[j]:.2f}, "
          f"hoán vị trên test {permuted[j]:.2f}")
```

```output
has_debt     mặc định 0.20, hoán vị trên test 0.08
customer_id  mặc định 0.80, hoán vị trên test -0.03
```

`feature_importances_` cộng dồn mức giảm impurity trên tập **train**. Cột có nhiều giá trị khác nhau cho cây vô số chỗ để chia và học thuộc nhiễu, nên được cộng rất nhiều điểm. **Permutation importance** trên dữ liệu chưa thấy hỏi đúng câu hơn: xáo trộn cột này thì chất lượng giảm bao nhiêu? Cũng nên bỏ các cột định danh ngay từ đầu.

### Dừng sớm bằng tập test

Early stopping chọn số cây có sai số thấp nhất trên một tập. Tập đó đã tham gia chọn mô hình, nên không còn trung thực để báo cáo. Khối XGBoost ở trên tách ba phần vì lý do này. Khi huấn luyện lại trên toàn bộ dữ liệu cho lần triển khai cuối, hãy cố định số cây đã tìm được thay vì để nó dừng tùy ý.

### Mã hóa category khác nhau giữa huấn luyện và phục vụ

Cây nhận mọi con số mà không phàn nàn. Nếu lúc huấn luyện `Hà Nội` là 0 và `Đà Nẵng` là 1, nhưng dịch vụ phục vụ tự đánh số lại theo thứ tự gặp, mô hình vẫn chạy và trả lời sai. Lưu bảng mã cùng mô hình, quy định rõ mã cho giá trị chưa từng thấy, và viết test so dự đoán của hai phía trên cùng vài trăm mẫu.

### Rừng quá lớn để phục vụ

Random forest mặc định trong scikit-learn không giới hạn độ sâu. Với vài triệu mẫu, mỗi cây có thể có hàng trăm nghìn nút, và file mô hình lên tới nhiều GB, nạp chậm và tốn RAM ở mỗi tiến trình phục vụ. Đặt `min_samples_leaf` hoặc `max_leaf_nodes`, đo lại chất lượng (thường gần như không đổi), hoặc chuyển sang boosting với cây nông.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "them-cay-khong-giup",
    "prompt": "Random forest của bạn có 300 cây, tương quan trung bình giữa các cây là $0.7$. Tăng lên 3.000 cây, điểm validation không nhúc nhích. Hướng nào có cơ sở nhất?",
    "options": [
      { "text": "Tăng tiếp lên 30.000 cây", "explanation": "Theo (3), phần giảm được theo $B$ khi có 300 cây chỉ còn $0.3/300 = 0.001\\sigma^2$. Thêm cây nữa chỉ tốn thời gian." },
      { "text": "Giảm `max_features` để các cây khác nhau hơn", "explanation": "Đúng. Phương sai còn lại bị chặn dưới bởi $\\rho\\sigma^2 = 0.7\\sigma^2$. Muốn giảm tiếp phải giảm $\\rho$. Cần thử vài giá trị, vì `max_features` quá nhỏ làm từng cây yếu đi.", "correct": true },
      { "text": "Giảm learning rate", "explanation": "Random forest không có learning rate. Đó là tham số của boosting." },
      { "text": "Chuẩn hóa đặc trưng", "explanation": "Cây chỉ dùng thứ tự của giá trị, nên chuẩn hóa không thay đổi các phép chia." }
    ]
  },
  {
    "id": "boosting-test-tang",
    "prompt": "Gradient boosting với $\\nu = 0.1$: sau 200 cây, validation loss là 0,31. Sau 2.000 cây, train loss gần 0 còn validation loss là 0,38. Nên làm gì?",
    "options": [
      { "text": "Bật early stopping theo validation loss, sau đó có thể thử $\\nu$ nhỏ hơn với nhiều cây hơn", "explanation": "Đúng. Boosting tiếp tục sửa phần dư ngay cả khi phần dư chỉ còn là nhiễu. Dừng ở đáy của validation loss, rồi thử bước nhỏ hơn để có đáy thấp hơn.", "correct": true },
      { "text": "Giữ 2.000 cây, vì thêm cây không bao giờ gây overfitting", "explanation": "Điều đó đúng với random forest, nơi các cây độc lập và được lấy trung bình. Trong boosting mỗi cây làm mô hình phức tạp thêm." },
      { "text": "Tăng độ sâu của mỗi cây", "explanation": "Cây sâu hơn khớp nhiễu còn nhanh hơn. Train loss đã gần 0, nên thiếu sức mạnh không phải là vấn đề." }
    ]
  },
  {
    "id": "gia-nha-tang",
    "prompt": "Mô hình random forest dự đoán giá nhà, huấn luyện năm 2023. Năm 2025 mặt bằng giá tăng 40% và mô hình đoán thấp có hệ thống, nhất là ở nhà đắt nhất. Đội đề xuất thêm cột `nam_ban` rồi giữ nguyên dữ liệu cũ. Vì sao không hiệu quả?",
    "options": [
      { "text": "Vì cây không xử lý được số nguyên", "explanation": "Cây xử lý số nguyên bình thường. Vấn đề là nó làm gì với giá trị chưa từng thấy." },
      { "text": "Vì cần chuẩn hóa cột năm trước", "explanation": "Chuẩn hóa không đổi thứ tự nên không đổi cây." },
      { "text": "Vì năm 2025 lớn hơn mọi ngưỡng đã học, nên rơi vào cùng lá với năm gần nhất trong dữ liệu", "explanation": "Đúng. Cây không ngoại suy: mọi giá trị ngoài vùng đã thấy nhận dự đoán của lá ngoài cùng. Cần dữ liệu mới, hoặc dự đoán tỉ lệ giữa giá nhà và chỉ số giá khu vực.", "correct": true },
      { "text": "Vì random forest cần nhiều cây hơn cho đặc trưng mới", "explanation": "Mọi cây đều có cùng giới hạn, nên trung bình của chúng cũng vậy." }
    ]
  },
  {
    "id": "phan-du-boosting",
    "prompt": "Bạn viết boosting cho phân loại hai lớp với cross-entropy và để mỗi cây học $y - F$, trong đó $F$ là tổng đầu ra các cây (logit). Mô hình học kém, và logit bị giữ quanh khoảng từ 0 tới 1. Lỗi ở đâu?",
    "options": [
      { "text": "Cần nhiều cây hơn để logit lớn lên", "explanation": "Với mục tiêu $y - F$, khi $F$ tới 1 cho mẫu dương thì phần dư bằng 0 và việc học dừng lại. Thêm cây không giúp." },
      { "text": "Pseudo-residual phải là $y - \\sigma(F)$, vì đó mới là âm gradient của cross-entropy", "explanation": "Đúng. $y - F$ là âm gradient của loss bình phương, nên bạn đang làm hồi quy trên nhãn 0/1. Với cross-entropy, sai số được đo sau khi đưa logit qua sigmoid.", "correct": true },
      { "text": "Phải dùng cây phân loại thay cho cây hồi quy", "explanation": "Pseudo-residual là số thực, nên cây hồi quy là đúng, kể cả khi bài toán gốc là phân loại." }
    ]
  }
]
```

### Bài tập

Viết phần cốt lõi của XGBoost cho một đặc trưng:

1. Hàm `leaf_weight(g, h, lam)` theo công thức (6), rồi kiểm chứng bằng cách quét lưới hàm $Gw + \frac{1}{2}(H + \lambda)w^2$.
2. Hàm `best_split(x, g, h, lam, gamma)` trả về gain và ngưỡng tốt nhất, hoặc `None` nếu không phép chia nào có gain dương.
3. Áp dụng cho loss cross-entropy tại $F = 0$. Quan sát kết quả khi tăng $\gamma$.

Biết rằng với cross-entropy, $g_i = p_i - y_i$ và $h_i = p_i(1 - p_i)$. Các vector $\mathbf{x}, \mathbf{g}, \mathbf{h}$ đều có shape $(n)$.

````solution title="Lời giải"
Sắp xếp theo $x$ rồi lấy tổng tích lũy của $\mathbf{g}$ và $\mathbf{h}$, ta có $G_L, H_L$ của mọi ngưỡng cùng lúc. $G_R$ và $H_R$ là phần còn lại. Phương pháp giống `best_split` của cây Gini, chỉ thay cách chấm điểm.

```python title="Giá trị lá và phép chia kiểu XGBoost"
import numpy as np


def leaf_weight(g: np.ndarray, h: np.ndarray, lam: float) -> float:
    return float(-g.sum() / (h.sum() + lam))


def best_split(
    x: np.ndarray, g: np.ndarray, h: np.ndarray, lam: float, gamma: float
) -> tuple[float, float] | None:
    """Trả về (gain, ngưỡng) hoặc None nếu không đáng chia."""
    order = np.argsort(x)
    x, g, h = x[order], g[order], h[order]
    G, H = g.sum(), h.sum()
    G_left, H_left = np.cumsum(g)[:-1], np.cumsum(h)[:-1]  # (n - 1,)
    G_right, H_right = G - G_left, H - H_left
    gain = 0.5 * (G_left**2 / (H_left + lam)
                  + G_right**2 / (H_right + lam)
                  - G**2 / (H + lam)) - gamma
    gain[x[1:] == x[:-1]] = -np.inf  # không chia giữa hai số bằng nhau
    k = int(np.argmax(gain))
    if gain[k] <= 0:
        return None
    return float(gain[k]), float((x[k] + x[k + 1]) / 2)


income = np.array([5, 7, 8, 9, 11, 12, 16, 18, 22, 30], dtype=float)
y = np.array([1, 1, 1, 0, 1, 1, 0, 0, 0, 0], dtype=float)
p = np.full(10, 0.5)  # sigmoid(0)
g, h = p - y, p * (1 - p)

rows = income > 14
grid = np.linspace(-5, 5, 100_001)
G, H = g[rows].sum(), h[rows].sum()
curve = G * grid + 0.5 * (H + 1.0) * grid**2
print(f"lá thu nhập > 14: {leaf_weight(g[rows], h[rows], 1.0):.3f}, "
      f"quét lưới: {grid[np.argmin(curve)]:.3f}")
for gamma in (0.0, 1.0, 2.0):
    print(f"gamma = {gamma}: {best_split(income, g, h, 1.0, gamma)}")
```

```output
lá thu nhập > 14: -1.000, quét lưới: -1.000
gamma = 0.0: (1.8, 14.0)
gamma = 1.0: (0.8, 14.0)
gamma = 2.0: None
```

Giá trị lá âm nghĩa là logit vỡ nợ giảm với nhóm thu nhập cao, đúng chiều mong đợi. Khi $\gamma$ vượt quá phần loss giảm được, phép chia bị bỏ: đây là cách XGBoost cắt tỉa cây bằng một mức giá rõ ràng thay vì chỉ bằng giới hạn độ sâu.
````

### Mang theo sang bài sau

- Cây chọn câu hỏi làm giảm impurity nhiều nhất. Để tự do, nó học thuộc.
- Random forest giảm variance bằng các cây **khác nhau**. Boosting giảm bias bằng các cây **nối tiếp**, và cần early stopping.
- Cây không cần chuẩn hóa nhưng không ngoại suy được.

Tới đây mọi mô hình đều học từ nhãn. Bài cuối của module, [K-Means và PCA](/lesson/kmeans-va-pca), bỏ nhãn đi và hỏi: chỉ nhìn dữ liệu thì tìm được cấu trúc gì?
