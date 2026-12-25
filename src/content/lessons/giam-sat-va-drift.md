## Trực giác

Mô hình dự đoán bom hàng chạy ba tháng không một lỗi nào. API trả mã 200, độ trễ 30 ms, biểu đồ CPU đẹp như tranh. Rồi kế toán gọi: phí giao hàng thất bại đã tăng gấp đôi từ tháng trước.

Phần mềm thông thường khi hỏng thì **kêu**: báo lỗi, dừng chương trình. Mô hình ML khi hỏng thì **im lặng**: vẫn trả về một con số giữa 0 và 1, chỉ là con số đó không còn đúng. Có thể ứng dụng mobile vừa đổi đơn vị giá từ nghìn đồng sang đồng. Có thể đợt khuyến mãi kéo về một lớp khách mới. Có thể kẻ xấu đã học được cách lách.

Hãy nghĩ tới bản đồ giấy. Nó đúng vào ngày in. Đường phố thì cứ thay đổi, còn bản đồ không tự biết mình đã cũ. **Drift** là khoảng cách ngày một lớn giữa thế giới lúc huấn luyện và thế giới bây giờ. Bài cuối này nói về ba việc: phát hiện drift, thay mô hình mà không gây tai nạn, và quyết định khi nào huấn luyện lại.

### Bốn tầng cần theo dõi

| Tầng | Ví dụ | Biết sau bao lâu |
|---|---|---|
| Hệ thống | Tỉ lệ lỗi, p99, bộ nhớ GPU | Vài giây |
| Dữ liệu vào | Tỉ lệ ô trống, phân phối từng đặc trưng | Vài phút |
| Dự đoán ra | Phân phối điểm, tỉ lệ đơn bị gọi | Vài phút |
| Kết quả thật | Log loss, chi phí mỗi đơn | Vài ngày tới vài tháng |

Tầng dưới cùng quan trọng nhất nhưng tới chậm nhất, vì phải chờ nhãn. Các tầng trên là tín hiệu sớm, không phải bằng chứng.

## Nền tảng toán học

### Cái gì đã thay đổi?

Dữ liệu là các cặp (đặc trưng, nhãn) lấy từ một phân phối chung, tách được thành hai phần:

$$
P(\mathbf{x}, y) = P(\mathbf{x})\, P(y \mid \mathbf{x})
\tag{1}
$$

- $\mathbf{x}$: $(d)$, đặc trưng. $y$: nhãn, vô hướng.

**Data drift** là khi $P(\mathbf{x})$ đổi: nhiều khách mới hơn, đơn hàng lớn hơn. Mô hình có thể vẫn đúng, nếu nó đã học tốt vùng dữ liệu đó. **Concept drift** là khi $P(y \mid \mathbf{x})$ đổi: cùng một kiểu khách, nay hành xử khác. Mô hình sai đi, mà nhìn vào $\mathbf{x}$ thì **không thấy gì cả**.

Phân biệt này quyết định cách giám sát: data drift phát hiện được ngay từ đầu vào, concept drift thuần túy chỉ lộ ra khi có nhãn. Ngoài đời hai loại thường đi cùng nhau.

### PSI: đo hai phân phối lệch nhau bao nhiêu

Chia một đặc trưng thành $K$ khoảng theo phân vị của dữ liệu tham chiếu, rồi so tỉ lệ rơi vào từng khoảng. **Population stability index** là:

$$
\operatorname{PSI} = \sum_{k=1}^{K} (q_k - p_k) \ln \frac{q_k}{p_k}
\tag{2}
$$

- $\mathbf{p}$: $(K)$, tỉ lệ của dữ liệu tham chiếu (thường là tập huấn luyện). $\mathbf{q}$: $(K)$, tỉ lệ của dữ liệu mới. PSI là vô hướng, không âm, và bằng 0 khi hai phân phối giống nhau.

Hai thừa số luôn cùng dấu nên không số hạng nào âm. PSI chính là tổng của KL theo hai chiều. Quy ước phổ biến trong ngành: dưới 0,1 là ổn định, từ 0,1 tới 0,25 là cần xem, trên 0,25 là lệch nhiều. Đó là kinh nghiệm, không phải định lý, và nó bỏ qua cỡ mẫu. Khi **không có drift**, PSI vẫn dương do ngẫu nhiên, với kỳ vọng xấp xỉ:

$$
\mathbb{E}[\operatorname{PSI}] \approx (K - 1)\left(\frac{1}{n} + \frac{1}{m}\right)
\tag{3}
$$

- $n, m$: số mẫu tham chiếu và số mẫu mới.

Với $K = 10$ và cửa sổ $m = 50$ mẫu, kỳ vọng đã là 0,18: bạn sẽ thấy "drift" mỗi ngày dù không có gì xảy ra.

### Kiểm định Kolmogorov-Smirnov

Cách khác không cần chia khoảng là so hai hàm phân phối tích lũy và lấy khoảng cách lớn nhất:

$$
D = \sup_{x} \left\lvert F_n(x) - G_m(x) \right\rvert
\tag{4}
$$

- $F_n(x), G_m(x)$: tỉ lệ mẫu không vượt quá $x$ trong dữ liệu tham chiếu và dữ liệu mới. $D$: vô hướng trong $[0, 1]$.

p-value đi kèm trả lời "có khác không?", không trả lời "khác có đáng kể không?". Với một triệu mẫu, khác biệt vô nghĩa cũng cho p-value gần 0. Hãy cảnh báo theo **độ lớn** ($D$ hoặc PSI), không theo p-value.

### SLO và error budget

**SLO** (service level objective) là mục tiêu đo được, ví dụ "99,9% yêu cầu thành công trong 30 ngày". Phần còn lại là **error budget**, số lỗi được phép tiêu:

$$
E = (1 - \text{SLO}) \cdot N,
\qquad
\text{burn rate} = \frac{\text{error rate}}{1 - \text{SLO}}
\tag{5}
$$

- $N$: tổng số yêu cầu trong kỳ. Burn rate bằng 1 nghĩa là tiêu hết ngân sách đúng cuối kỳ. Mọi đại lượng là vô hướng.

Với 10 triệu yêu cầu và SLO 99,9%, bạn có 10.000 lỗi để tiêu. Còn nhiều ngân sách thì triển khai mạnh dạn, gần hết thì dừng tính năng mới để củng cố hệ thống. Hệ thống ML nên có thêm SLO về chất lượng, ví dụ "PSI của điểm dự đoán dưới 0,2" hay "95% đặc trưng được cập nhật trong vòng một giờ".

### Triển khai an toàn

- **Shadow deployment:** bản mới nhận bản sao của mọi yêu cầu, kết quả chỉ được ghi log. Người dùng không bị ảnh hưởng. Phát hiện được lỗi, độ trễ và khác biệt trong dự đoán, nhưng không đo được phản ứng của người dùng.
- **Canary release:** bản mới phục vụ thật 1% người dùng, rồi 5%, 25%, 100%. Mỗi nấc phải qua một phép kiểm tra. Hỏng thì chỉ một phần nhỏ người dùng chịu.
- **Rollback:** trỏ về phiên bản cũ. Phải diễn tập trước, vì một nút chưa bấm bao giờ thì không biết có chạy không.

Ở mỗi nấc canary, ước lượng mức tệ đi của bản mới cùng khoảng tin cậy:

$$
\hat{\delta} \pm 1.96 \sqrt{\frac{\hat{p}_c(1 - \hat{p}_c)}{n_c} + \frac{\hat{p}_s(1 - \hat{p}_s)}{n_s}},
\qquad
\hat{\delta} = \hat{p}_c - \hat{p}_s
\tag{6}
$$

- $\hat{p}_c, \hat{p}_s$: tỉ lệ sự kiện xấu ở canary và ở bản ổn định. $n_c, n_s$: số yêu cầu tương ứng.

Cả khoảng nằm trên 0 thì rollback. Cận trên thấp hơn mức chấp nhận $\epsilon$ thì đi tiếp. Còn lại thì **chờ thêm dữ liệu**. Nhánh thứ ba này hay bị quên.

## Trực quan hóa và video

![Trái: phân phối của một đặc trưng lúc huấn luyện và tuần này, tuần này dịch sang phải nửa độ lệch chuẩn, PSI bằng 0,25. Phải: log loss theo tuần khi thói quen khách hàng trôi dần và đổi đột ngột ở tuần 30. Đường không huấn luyện lại tăng dần rồi nhảy vọt, đường huấn luyện lại mỗi 4 tuần chỉ tăng ngắn rồi trở về mức thấp.](/images/drift-va-huan-luyen-lai.svg)

**Tự thử:**

1. Ở hình trái, những khoảng nào đóng góp nhiều nhất vào PSI? Kiểm tra bằng công thức (2): số hạng lớn khi cả hiệu lẫn tỉ số đều lớn.
2. Ở hình phải, nếu nhãn tới trễ 8 tuần thay vì vài ngày, bạn phát hiện vấn đề ở tuần nào?
3. Với mô hình bạn từng làm, hãy viết ra một chỉ số cho mỗi tầng trong bảng đầu bài.

### Video tham khảo

```video
{
  "title": "Monitoring ML Models",
  "source": "Full Stack Deep Learning, Spring 2021",
  "youtubeId": "NfnpPrW30Zo",
  "searchQuery": "Full Stack Deep Learning Spring 2021 lecture 11B monitoring ML models"
}
```

```video
{
  "title": "MLOps Zoomcamp 5.1: Intro to ML monitoring",
  "source": "DataTalksClub",
  "youtubeId": "SQ0jBwd_3kk",
  "searchQuery": "DataTalksClub MLOps Zoomcamp model monitoring"
}
```

```video
{
  "title": "Kolmogorov-Smirnov test",
  "source": "Matthew E. Clapham",
  "youtubeId": "ZO2RmSkXK3c",
  "searchQuery": "two sample Kolmogorov-Smirnov test explained"
}
```

## Code thực hành

### PSI và KS từ đầu

```python title="Đo drift, đối chiếu với SciPy"
import numpy as np
from scipy.stats import ks_2samp


def psi(reference: np.ndarray, new: np.ndarray, bins: int = 10) -> float:
    """Công thức (2). Khoảng chia theo phân vị của dữ liệu tham chiếu."""
    edges = np.quantile(reference, np.linspace(0, 1, bins + 1)[1:-1])
    p, q = (np.bincount(np.searchsorted(edges, x), minlength=bins)
            / len(x) for x in (reference, new))  # shape: (bins,)
    p, q = np.maximum(p, 1e-4), np.maximum(q, 1e-4)  # tránh log(0)
    return float(np.sum((q - p) * np.log(q / p)))


def ks(reference: np.ndarray, new: np.ndarray) -> float:
    """Công thức (4): chỉ cần xét tại các điểm dữ liệu."""
    points = np.concatenate([reference, new])
    F, G = (np.searchsorted(np.sort(x), points, side="right") / len(x)
            for x in (reference, new))
    return float(np.abs(F - G).max())


rng = np.random.default_rng(0)
reference = rng.normal(0, 1, 10_000)
print("tuần này               PSI     KS   p-value")
for name, new in (("không đổi", rng.normal(0, 1, 5000)),
                  ("dịch 0,1 độ lệch chuẩn", rng.normal(0.1, 1, 5000)),
                  ("dịch 0,5 độ lệch chuẩn", rng.normal(0.5, 1, 5000)),
                  ("rộng gấp rưỡi", rng.normal(0, 1.5, 5000))):
    D, check = ks(reference, new), ks_2samp(reference, new)
    assert np.isclose(D, check.statistic)
    print(f"{name:22s} {psi(reference, new):.3f}  {D:.3f}  "
          f"{check.pvalue:.0e}")

print("\nkhông có drift, chỉ đổi cỡ cửa sổ:")
for m in (50, 200, 5000):
    values = [psi(reference, rng.normal(0, 1, m)) for _ in range(500)]
    print(f"m={m:4d}: PSI trung bình {np.mean(values):.3f}, "
          f"công thức (3) {9 * (1 / 10_000 + 1 / m):.3f}, "
          f"vượt 0,1: {np.mean(np.array(values) > 0.1):.0%}")
```

```output
tuần này               PSI     KS   p-value
không đổi              0.002  0.008  1e+00
dịch 0,1 độ lệch chuẩn 0.011  0.045  4e-06
dịch 0,5 độ lệch chuẩn 0.240  0.205  2e-123
rộng gấp rưỡi          0.202  0.105  1e-32

không có drift, chỉ đổi cỡ cửa sổ:
m=  50: PSI trung bình 0.223, công thức (3) 0.181, vượt 0,1: 86%
m= 200: PSI trung bình 0.046, công thức (3) 0.046, vượt 0,1: 2%
m=5000: PSI trung bình 0.004, công thức (3) 0.003, vượt 0,1: 0%
```

Cú dịch 0,1 độ lệch chuẩn có p-value rất nhỏ nhưng PSI chỉ 0,011: có thật, và có lẽ không đáng bận tâm. Phần dưới xác nhận công thức (3). Với cửa sổ 50 mẫu, 86% số lần kiểm tra vượt ngưỡng 0,1 dù **không có drift nào**. Ở cỡ mẫu nhỏ, công thức xấp xỉ còn hơi thấp hơn thực tế.

### Drift nào làm hỏng mô hình?

```python title="Bốn tình huống, ba loại tín hiệu"
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import log_loss, roc_auc_score


def psi(reference: np.ndarray, new: np.ndarray, bins: int = 10) -> float:
    edges = np.quantile(reference, np.linspace(0, 1, bins + 1)[1:-1])
    p, q = (np.maximum(np.bincount(np.searchsorted(edges, x),
                                   minlength=bins) / len(x), 1e-4)
            for x in (reference, new))
    return float(np.sum((q - p) * np.log(q / p)))


rng = np.random.default_rng(0)
w_old = np.array([1.2, -0.8, 0.5])


def world(n: int, w: np.ndarray, shift: float = 0.0
          ) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Trả về X: (n, 3), y: (n,) và xác suất thật P(y=1 | x): (n,)."""
    X = rng.normal(size=(n, 3))
    X[:, 0] += shift
    truth = 1 / (1 + np.exp(1.5 - X @ w))
    return X, (rng.random(n) < truth).astype(int), truth


X_ref, y_ref, _ = world(20_000, w_old)
model = LogisticRegression().fit(X_ref, y_ref)
score_ref = model.predict_proba(X_ref)[:, 1]

X_bug, y_bug, truth_bug = world(10_000, w_old)
X_bug[:, 1] = 0.0  # nguồn dữ liệu hỏng, cột bị điền số 0
cases = [
    ("không đổi", *world(10_000, w_old)),
    ("data drift", *world(10_000, w_old, shift=0.8)),
    ("concept drift", *world(10_000, np.array([-0.3, -0.8, 1.35]))),
    ("cột bị điền 0", X_bug, y_bug, truth_bug),
]
print("                 PSI vào  PSI điểm |  AUC   log loss  tối thiểu")
for name, X, y, truth in cases:
    p = model.predict_proba(X)[:, 1]
    inputs = max(psi(X_ref[:, j], X[:, j]) for j in range(3))
    print(f"{name:15s} {inputs:8.2f} {psi(score_ref, p):9.2f} | "
          f"{roc_auc_score(y, p):.2f} {log_loss(y, p):9.3f} "
          f"{log_loss(y, truth):9.3f}")
```

```output
                 PSI vào  PSI điểm |  AUC   log loss  tối thiểu
không đổi           0.00      0.00 | 0.82     0.439     0.439
data drift          0.61      0.37 | 0.82     0.510     0.510
concept drift       0.00      0.00 | 0.64     0.619     0.425
cột bị điền 0       8.28      0.04 | 0.77     0.478     0.434
```

Cột "tối thiểu" là log loss của xác suất thật, tức mức tốt nhất mà bất kỳ mô hình nào đạt được. Bốn hàng, bốn câu chuyện:

- **Data drift:** PSI báo động đỏ, log loss tăng, nhưng mô hình vẫn đạt đúng mức tối thiểu. Nó không sai, chỉ là các đơn hàng tuần này khó đoán hơn. Huấn luyện lại không giúp được gì.
- **Concept drift:** hai cột PSI gần như bằng 0, trong khi AUC rơi từ 0,82 xuống 0,64. Không có nhãn thì không thể biết.
- **Cột bị điền 0:** PSI của đầu vào khổng lồ, còn PSI của điểm chỉ 0,04. Chỉ theo dõi điểm dự đoán thì bạn bỏ lỡ một nguồn dữ liệu đã chết.

Ngoài đời không có cột "tối thiểu". Cách thay thế là huấn luyện thử một mô hình mới trên dữ liệu gần đây rồi so với mô hình đang chạy: nếu mô hình mới không hơn, thế giới khó hơn chứ mô hình không cũ đi.

### Khi nào huấn luyện lại?

Thói quen khách hàng trôi dần trong 52 tuần, và ở tuần 30 có một cú đổi đột ngột. Nhãn về trễ một tuần. So ba chính sách.

```python title="Không bao giờ, theo lịch, và theo tín hiệu"
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import log_loss

rng = np.random.default_rng(0)
WEEKS, N = 52, 2000
angle = np.linspace(0, 1.0, WEEKS)  # trôi dần
angle[30:] += 0.8  # cú đổi đột ngột, ví dụ đối thủ ra mắt
X = rng.normal(size=(WEEKS, N, 2))
w = 2 * np.stack([np.cos(angle), np.sin(angle)], axis=1)  # (WEEKS, 2)
logit = np.einsum("tnd,td->tn", X, w) - 1
y = (rng.random((WEEKS, N)) < 1 / (1 + np.exp(-logit))).astype(int)


def fit(last: int) -> LogisticRegression:
    """Học trên 4 tuần gần nhất đã có nhãn, tính cả tuần `last`."""
    weeks = slice(max(0, last - 3), last + 1)
    return LogisticRegression().fit(X[weeks].reshape(-1, 2),
                                    y[weeks].ravel())


def simulate(policy: str) -> tuple[np.ndarray, int]:
    model, losses, retrained = fit(3), {}, 0
    first = 4  # tuần đầu tiên mô hình hiện tại phục vụ
    for t in range(4, WEEKS):
        losses[t] = log_loss(y[t], model.predict_proba(X[t])[:, 1])
        # Cuối tuần t mới có nhãn, và do đó có loss, của tuần t - 1
        worse = t - 1 > first and losses[t - 1] > losses[first] + 0.03
        due = {"không bao giờ": False, "mỗi 4 tuần": t % 4 == 3,
               "mỗi tuần": True, "khi loss tăng 0,03": worse}[policy]
        if due:
            model, first, retrained = fit(t - 1), t + 1, retrained + 1
    return np.array(list(losses.values())), retrained


print("chính sách          loss TB  tuần tệ nhất  số lần huấn luyện")
for policy in ("không bao giờ", "mỗi 4 tuần", "mỗi tuần",
               "khi loss tăng 0,03"):
    losses, count = simulate(policy)
    print(f"{policy:19s} {losses.mean():6.3f} {losses.max():12.3f} "
          f"{count:12d}")
```

```output
chính sách          loss TB  tuần tệ nhất  số lần huấn luyện
không bao giờ        0.712        1.136            0
mỗi 4 tuần           0.454        0.645           12
mỗi tuần             0.446        0.625           48
khi loss tăng 0,03   0.457        0.693            5
```

Không bao giờ huấn luyện lại thì trả giá đắt. Giữa ba chính sách còn lại, khác biệt về loss rất nhỏ, trong khi số lần huấn luyện chênh nhau gần mười lần. Chính sách theo tín hiệu chỉ cần 5 lần, đổi lại nó phụ thuộc vào việc có nhãn đủ sớm. Không chính sách nào tránh được tuần 30: cú đổi đột ngột luôn gây hại ít nhất cho tới khi nhãn về.

Khởi đầu hợp lý là lịch cố định, vì nó đơn giản và giữ cho pipeline luôn chạy được, cộng thêm một tín hiệu để kích hoạt sớm.

### Canary có quyết định tự động

Người dùng được chia nhóm bằng mã băm, để mỗi người luôn thấy cùng một phiên bản, và người đã vào canary ở nấc 1% vẫn ở lại khi lên 5%.

```python title="Các nấc 1%, 5%, 25%, 100%"
import hashlib

import numpy as np

STAGES = (0.01, 0.05, 0.25, 1.0)


def bucket(user: str, release: str) -> float:
    """Số ổn định trong [0, 1) cho mỗi người, đổi theo đợt phát hành."""
    raw = hashlib.sha256(f"{release}:{user}".encode()).digest()
    return int.from_bytes(raw[:8], "big") / 2**64


users = [f"u{i}" for i in range(20_000)]
b = np.array([bucket(u, "v7") for u in users])
print("tỉ lệ vào canary:", *(f"{np.mean(b < s):.1%}" for s in STAGES))


def decide(bad_c: int, n_c: int, bad_s: int, n_s: int,
           epsilon: float, z: float = 3.0) -> str:
    """Công thức (6). z = 3 thay cho 1,96 vì ta nhìn lại mỗi giờ."""
    pc, ps = bad_c / n_c, bad_s / n_s
    margin = z * np.sqrt(pc * (1 - pc) / n_c + ps * (1 - ps) / n_s)
    if pc - ps - margin > 0:
        return "rollback"
    return "đi tiếp" if pc - ps + margin < epsilon else "chờ thêm"


rng = np.random.default_rng(0)
HOURLY, STABLE, RUNS = 40_000, 0.010, 500  # yêu cầu mỗi giờ, lỗi bản cũ


def release(rate: float) -> tuple[str, int, float]:
    """Một đợt phát hành: (kết cục, số giờ, số lỗi tăng thêm)."""
    hours, harmed = 0, 0.0
    for stage in STAGES[:-1]:
        counts, n_c = np.zeros(4, dtype=int), int(HOURLY * stage)
        for _ in range(48):  # chờ tối đa 48 giờ ở mỗi nấc
            counts += [rng.binomial(n_c, rate), n_c,
                       rng.binomial(HOURLY - n_c, STABLE), HOURLY - n_c]
            hours += 1
            harmed += n_c * max(0.0, rate - STABLE)
            verdict = decide(*counts, epsilon=0.003)
            if verdict != "chờ thêm":
                break
        if verdict != "đi tiếp":
            return verdict, hours, harmed
    return "lên 100%", hours, harmed


print(f"\n{'bản mới':20s} lên 100%  rollback  số giờ  lỗi tăng thêm")
for name, rate in (("tốt (lỗi 1,0%)", 0.010), ("hỏng nhẹ (1,6%)", 0.016),
                   ("hỏng nặng (10%)", 0.10)):
    ends, hours, harmed = zip(*(release(rate) for _ in range(RUNS)))
    print(f"{name:20s} {ends.count('lên 100%') / RUNS:7.1%} "
          f"{ends.count('rollback') / RUNS:9.1%} {np.median(hours):7.0f} "
          f"{np.mean(harmed):14.0f}")
print(f"hỏng nặng, lên thẳng 100% trong 1 giờ: "
      f"{HOURLY * (0.10 - STABLE):.0f} lỗi tăng thêm")
```

```output
tỉ lệ vào canary: 1.0% 5.0% 24.6% 100.0%

bản mới              lên 100%  rollback  số giờ  lỗi tăng thêm
tốt (lỗi 1,0%)         90.6%      1.0%      24              0
hỏng nhẹ (1,6%)         0.0%    100.0%      10             26
hỏng nặng (10%)         0.0%    100.0%       1             36
hỏng nặng, lên thẳng 100% trong 1 giờ: 3600 lỗi tăng thêm
```

Bản hỏng luôn bị chặn, và chỉ gây vài chục lỗi thay vì hàng nghìn. Cái giá là thời gian: bản tốt thường mất một ngày để lên hết, và khoảng 8% số đợt không kết luận được sau 48 giờ nên cần người xem.

Hàm `decide` dùng $z = 3$ thay cho 1,96. Ta nhìn dữ liệu mỗi giờ, nên mức 5% của một lần nhìn không còn đúng, giống bẫy đọc sớm của [A/B test](/lesson/thiet-ke-he-thong-ml).

## Bẫy thường gặp trong production

### Cảnh báo theo p-value trên hàng trăm đặc trưng

Theo dõi 200 đặc trưng với mức 5%, mỗi ngày bạn nhận trung bình 10 báo động giả. Sau hai tuần, không ai đọc nữa, và báo động thật chìm nghỉm trong đó (**alert fatigue**). Đánh thức người trực chỉ khi có triệu chứng người dùng cảm nhận được: tỉ lệ lỗi, độ trễ, phân phối điểm dự đoán lệch hẳn. Drift của từng đặc trưng thì đưa lên dashboard để tra khi cần.

```python title="Khác biệt vô nghĩa vẫn có p-value gần 0"
import numpy as np
from scipy.stats import ks_2samp

rng = np.random.default_rng(0)
for n in (1_000, 1_000_000):
    a, b = rng.normal(0, 1, n), rng.normal(0.01, 1, n)
    result = ks_2samp(a, b)
    print(f"n={n:9,d}: KS = {result.statistic:.3f}, "
          f"p-value = {result.pvalue:.0e}")
```

```output
n=    1,000: KS = 0.054, p-value = 1e-01
n=1,000,000: KS = 0.004, p-value = 4e-08
```

Trung bình chỉ dịch 1% độ lệch chuẩn, không ảnh hưởng tới quyết định nào. Với một triệu mẫu, kiểm định vẫn kêu to.

### Tự động huấn luyện lại trên dữ liệu hỏng

Nguồn dữ liệu bị lỗi, đầu vào lệch, hệ thống thấy "drift" và huấn luyện lại trên chính dữ liệu lỗi đó. Khi nguồn được sửa, mô hình mới lại sai với dữ liệu đúng. Trước khi huấn luyện lại, hãy hỏi: thế giới đổi hay **ống nước** hỏng? Lô dữ liệu phải qua [data validation](/lesson/pipeline-va-experiment-tracking), và mô hình mới phải qua cổng duyệt như mọi mô hình khác. Tự động hóa việc huấn luyện thì tốt, tự động bỏ qua kiểm tra thì không.

### Chỉ nhìn con số tổng

AUC toàn hệ thống giữ ở 0,84 trong khi nhóm khách ở một tỉnh vừa mở rộng tụt xuống 0,60. Nhóm đó chỉ chiếm 3% nên không làm lay động con số chung. Theo dõi metric theo từng nhóm quan trọng: khu vực, thiết bị, khách mới và khách cũ. Nhớ cỡ mẫu: nhóm nhỏ thì khoảng tin cậy rộng, nên hãy gộp nhiều ngày.

### Rollback mô hình mà quên phần còn lại

Phiên bản 7 dùng đặc trưng mới, nên kỹ sư đã xóa đặc trưng cũ khỏi feature store. Khi cần quay về phiên bản 6, nó không còn đầu vào. Mô hình, định nghĩa đặc trưng, ngưỡng quyết định và code tiền xử lý phải được đánh phiên bản và lùi về **cùng nhau**. Giữ đặc trưng cũ thêm ít nhất một chu kỳ phát hành.

### Nhãn chỉ có ở một phía

Mô hình duyệt vay từ chối một khách. Bạn không bao giờ biết người đó có trả nợ hay không. Loss đo trên những người được duyệt sẽ đẹp giả tạo, và mô hình tiếp theo học trên dữ liệu lệch. Đây là họ hàng của feedback loop ở [bài thiết kế](/lesson/thiet-ke-he-thong-ml), và cách chữa giống nhau: chấp nhận một tỉ lệ nhỏ quyết định ngẫu nhiên có kiểm soát để có nhãn không lệch.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "psi-khong-doi",
    "prompt": "PSI của mọi đặc trưng và của điểm dự đoán đều dưới 0,02. Nhãn tuần trước vừa về: log loss tăng từ 0,35 lên 0,52. Chẩn đoán nào hợp lý nhất?",
    "options": [
      { "text": "Data drift ở một đặc trưng nào đó", "explanation": "Data drift làm $P(\\mathbf{x})$ đổi nên PSI phải tăng ở ít nhất một đặc trưng." },
      { "text": "Concept drift: $P(y \\mid \\mathbf{x})$ đã đổi, hoặc cách ghi nhãn đã đổi", "explanation": "Đúng. Đầu vào y như cũ mà kết quả khác, nên quan hệ giữa chúng đã thay đổi. Kiểm tra định nghĩa nhãn trước vì nó rẻ, rồi mới huấn luyện lại trên dữ liệu gần đây.", "correct": true },
      { "text": "Mô hình bị overfitting từ đầu", "explanation": "Overfitting có sẵn từ ngày triển khai, không tự xuất hiện sau nhiều tuần chạy ổn." }
    ]
  },
  {
    "id": "psi-cua-so-nho",
    "prompt": "Dashboard tính PSI mỗi giờ với 10 khoảng, mỗi giờ có khoảng 60 yêu cầu. Cảnh báo ở ngưỡng 0,1 kêu gần như mỗi giờ, nhưng mô hình vẫn tốt. Nên làm gì?",
    "options": [
      { "text": "Gộp cửa sổ dài hơn, hoặc đặt ngưỡng theo cỡ mẫu", "explanation": "Đúng. Theo (3), khi không có drift thì PSI đã có kỳ vọng khoảng $9 / 60 = 0.15$. Gộp thành cửa sổ một ngày với khoảng 1.440 mẫu, mức nền còn dưới 0,01.", "correct": true },
      { "text": "Huấn luyện lại mô hình mỗi giờ", "explanation": "Không có drift để chữa. Huấn luyện lại không làm giảm nhiễu của PSI." },
      { "text": "Tăng số khoảng lên 50 để đo chính xác hơn", "explanation": "Kỳ vọng nhiễu tỉ lệ với $K - 1$, nên báo động giả tăng khoảng 5 lần." }
    ]
  },
  {
    "id": "canary-24-gio",
    "prompt": "Canary 1% sau 2 giờ có tỉ lệ lỗi 1,3%, bản ổn định 1,0%. Khoảng tin cậy 95% của hiệu là $[-0.5\\%,\\ +1.1\\%]$, mức chấp nhận $\\epsilon$ là 0,3%. Quyết định nào đúng?",
    "options": [
      { "text": "Rollback, vì 1,3% lớn hơn 1,0%", "explanation": "Khoảng tin cậy chứa 0, nên chênh lệch có thể chỉ là may rủi. Rollback theo từng dao động thì không bản nào lên được." },
      { "text": "Đi tiếp lên 5%, vì khác biệt không có ý nghĩa thống kê", "explanation": "Không có bằng chứng hại chưa phải là bằng chứng an toàn. Cận trên 1,1% vẫn cao hơn nhiều so với mức chấp nhận." },
      { "text": "Giữ ở 1% và chờ thêm dữ liệu", "explanation": "Đúng. Dữ liệu chưa loại trừ được cả hai khả năng. Chờ thêm sẽ thu hẹp khoảng tin cậy, và trong lúc đó chỉ 1% người dùng chịu rủi ro.", "correct": true }
    ]
  },
  {
    "id": "shadow-hay-ab",
    "prompt": "Mô hình gợi ý mới chạy shadow hai tuần: không lỗi, độ trễ tốt, dự đoán hợp lý. Có thể kết luận nó giúp khách mua nhiều hơn không?",
    "options": [
      { "text": "Có, vì nó đã chạy trên lưu lượng thật", "explanation": "Lưu lượng là thật, nhưng khách không hề thấy gợi ý của mô hình mới. Họ phản ứng với mô hình cũ." },
      { "text": "Có, nếu offline metric của nó cũng cao hơn", "explanation": "Offline metric đo trên hành vi do mô hình cũ tạo ra. Hai loại metric có thể ngược chiều nhau." },
      { "text": "Không, shadow chỉ chứng minh hệ thống chạy ổn; cần A/B test để đo tác động", "explanation": "Đúng. Shadow trả lời \"có hỏng không?\", A/B test trả lời \"có ích không?\". Trình tự thường gặp là shadow, canary, rồi A/B test đủ mẫu.", "correct": true }
    ]
  }
]
```

### Bài tập

SLO của API là 99,9% yêu cầu thành công trong 30 ngày. Cảnh báo ngay khi có một phút lỗi cao thì ồn, chờ hết ngày thì quá muộn. Cách làm phổ biến là xét **hai cửa sổ**: chỉ gọi người trực khi burn rate vượt 14,4 ở **cả** 60 phút gần nhất lẫn 5 phút gần nhất. Cửa sổ dài lọc nhiễu, cửa sổ ngắn làm cảnh báo tắt nhanh khi sự cố đã hết.

$$
\text{burn}_w(t) = \frac{1}{1 - \text{SLO}} \cdot \frac{\sum_{s = t - w + 1}^{t} e_s}{\sum_{s = t - w + 1}^{t} r_s}
$$

- $\mathbf{e}, \mathbf{r}$: $(T)$, số lỗi và số yêu cầu từng phút. $w$: độ dài cửa sổ, tính bằng phút. $t$: phút hiện tại.

Viết `pages(errors, requests)` trả về các phút phải gọi người trực. Thử với một đợt lỗi 100% trong 1 phút, một sự cố 5% kéo dài 40 phút, và mức lỗi nền 0,2% kéo dài cả ngày. Burn rate 14,4 trong một giờ tiêu bao nhiêu phần trăm ngân sách tháng?

````solution title="Lời giải"
Tổng trên cửa sổ trượt tính nhanh bằng hiệu của hai tổng tích lũy.

```python title="Cảnh báo burn rate hai cửa sổ"
import numpy as np

SLO, LIMIT = 0.999, 14.4


def burn_rate(errors: np.ndarray, requests: np.ndarray, w: int
              ) -> np.ndarray:
    """Burn rate trên w phút gần nhất tại mỗi phút, (T,)."""
    def window_sum(x: np.ndarray) -> np.ndarray:
        total = np.concatenate([np.zeros(w), np.cumsum(x)])
        return total[w:] - total[:-w]
    return window_sum(errors) / window_sum(requests) / (1 - SLO)


def pages(errors: np.ndarray, requests: np.ndarray) -> np.ndarray:
    return np.flatnonzero((burn_rate(errors, requests, 60) > LIMIT)
                          & (burn_rate(errors, requests, 5) > LIMIT))


T, start = 1440, 600  # một ngày, sự cố bắt đầu ở phút 600
requests = np.full(T, 1000.0)
for name, length, rate in (("100% trong 1 phút", 1, 1.0),
                           ("5% trong 40 phút", 40, 0.05),
                           ("0,2% cả ngày", T - start, 0.002)):
    share = np.full(T, 0.0002)  # lỗi nền rất thấp
    share[start : start + length] = rate
    when = pages(requests * share, requests)
    budget = (requests * share).sum() / ((1 - SLO) * 1000 * 1440 * 30)
    text = (f"gọi từ phút {when[0] - start} tới phút {when[-1] - start}"
            if len(when) else "không gọi")
    print(f"{name:18s}: {text}, cả ngày tiêu {budget:.1%} ngân sách tháng")
print(f"burn rate 14,4 trong 1 giờ tiêu {14.4 / (30 * 24):.0%} ngân sách")
```

```output
100% trong 1 phút : gọi từ phút 0 tới phút 4, cả ngày tiêu 3.0% ngân sách tháng
5% trong 40 phút  : gọi từ phút 17 tới phút 42, cả ngày tiêu 5.3% ngân sách tháng
0,2% cả ngày      : không gọi, cả ngày tiêu 4.2% ngân sách tháng
burn rate 14,4 trong 1 giờ tiêu 2% ngân sách
```

Mất hoàn toàn dịch vụ trong một phút đủ để gọi. Sự cố 5% được phát hiện sau 17 phút, và cảnh báo tự tắt 2 phút sau khi sự cố hết, nhờ cửa sổ 5 phút.

Trường hợp thứ ba đáng lo theo kiểu khác. Burn rate bằng 2 không đáng đánh thức ai lúc nửa đêm, nhưng nếu kéo dài thì hết ngân sách tháng sau 15 ngày. Vì vậy thực tế có thêm cặp cửa sổ dài hơn với ngưỡng thấp hơn, tạo phiếu việc cho giờ hành chính thay vì gọi điện.
````

### Khép lại khóa học

- Mô hình hỏng trong im lặng. Theo dõi đủ bốn tầng: hệ thống, đầu vào, dự đoán, kết quả thật.
- Data drift thấy được từ đầu vào và không phải lúc nào cũng có hại. Concept drift có hại và chỉ thấy khi có nhãn.
- Triển khai theo nấc, quyết định bằng khoảng tin cậy, và rollback được trong vài giây.
- Huấn luyện lại theo lịch để giữ nền, theo tín hiệu để phản ứng nhanh, và luôn qua cổng duyệt.

Bạn đã đi hết 28 bài. Từ [vector đầu tiên](/lesson/vector-va-ma-tran), qua gradient descent, cây quyết định, mạng nơ-ron và Transformer, tới một hệ thống phục vụ người dùng thật và tự biết khi nào mình sai. Bước tiếp theo không phải là bài học nữa mà là một dự án của riêng bạn: chọn một quyết định nhỏ ngoài đời, dựng baseline không cần ML, đưa bản đầu tiên lên trong hai tuần, rồi đo. Khi vướng ở đâu, quay lại đúng bài đó. Muốn ôn nhanh bằng hình ảnh, mở [Playground](/playground).
