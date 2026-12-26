## Trực giác

Mô hình dự đoán bom hàng chạy ba tháng không một lỗi nào. API trả mã 200, nhanh 30 ms, biểu đồ CPU đẹp như tranh. Rồi kế toán gọi: tiền giao hàng thất bại đã tăng gấp đôi từ tháng trước.

Phần mềm thường khi hỏng thì **kêu**: báo lỗi, dừng chương trình. Mô hình ML khi hỏng thì **im lặng**: vẫn trả về một con số giữa 0 và 1, chỉ là con số đó không còn đúng. Có thể ứng dụng vừa đổi đơn vị giá từ nghìn đồng sang đồng. Có thể đợt khuyến mãi kéo về một lớp khách mới. Có thể kẻ xấu đã biết cách lách.

Hãy nghĩ tới tấm bản đồ giấy. Nó đúng vào ngày in. Đường phố thì cứ thay đổi, còn bản đồ không tự biết mình đã cũ. Khoảng lệch ngày một lớn giữa thế giới lúc học và thế giới bây giờ gọi là **drift** (trôi).

Bài này nói về ba việc: nhận ra khi mô hình trôi, thay mô hình mà không gây tai nạn, và quyết định khi nào huấn luyện lại.

### Bốn tầng phải trông

| Tầng | Ví dụ | Bao lâu mới biết |
|---|---|---|
| Máy móc | Tỉ lệ lỗi, p99, bộ nhớ GPU | Vài giây |
| Dữ liệu đi vào | Tỉ lệ ô trống, phân phối từng cột | Vài phút |
| Dự đoán đi ra | Phân phối điểm, tỉ lệ đơn bị gọi | Vài phút |
| Kết quả thật | Log loss, chi phí mỗi đơn | Vài ngày tới vài tháng |

Tầng cuối quan trọng nhất nhưng tới chậm nhất, vì phải chờ nhãn. Các tầng trên chỉ là dấu hiệu sớm, như ho là dấu hiệu chứ chưa phải là bệnh.

```video
{
  "title": "[MLOps Marathon] Seminar #6 - Data Drift and Solutions",
  "source": "MLOpsVN",
  "youtubeId": "EBYnWvA2z8M",
  "searchQuery": "MLOpsVN [MLOps Marathon] Seminar 6 - Data Drift and Solutions",
  "length": "1:21:44",
  "lang": "vi",
  "note": "Buổi chia sẻ của cộng đồng MLOps Việt Nam về data drift và cách xử lý."
}
```

## Nền tảng toán học

### Cái gì đã thay đổi?

Mỗi mẫu gồm đặc trưng và nhãn. Xác suất của cả cặp tách được thành hai phần:

$$
P(\mathbf{x}, y) = P(\mathbf{x})\, P(y \mid \mathbf{x})
\tag{1}
$$

- $\mathbf{x}$: $(d)$, đặc trưng. $y$: nhãn, một con số.

Hai phần, hai kiểu trôi:

- **Data drift**: $P(\mathbf{x})$ đổi, tức là *khách hàng* đổi. Nhiều khách mới hơn, đơn to hơn. Mô hình có thể vẫn đúng, nếu nó từng học kỹ những kiểu khách đó.
- **Concept drift**: $P(y \mid \mathbf{x})$ đổi, tức là *cách cư xử* đổi. Vẫn kiểu khách đó, nay hành động khác. Mô hình sai đi, mà nhìn vào $\mathbf{x}$ thì **không thấy gì cả**.

Phân biệt này quyết định cách trông nom. Data drift thấy được ngay từ đầu vào. Concept drift chỉ lộ ra khi có nhãn. Ngoài đời hai loại thường đi cùng nhau.

### PSI: hai cột số liệu lệch nhau bao nhiêu?

Chia một đặc trưng thành $K$ khoảng, rồi so tỉ lệ khách rơi vào từng khoảng: lúc huấn luyện và bây giờ. **Population stability index** (PSI) là:

$$
\operatorname{PSI} = \sum_{k=1}^{K} (q_k - p_k) \log \frac{q_k}{p_k}
\tag{2}
$$

- $\mathbf{p}$: $(K)$, tỉ lệ lúc huấn luyện. $\mathbf{q}$: $(K)$, tỉ lệ bây giờ. PSI là một con số, không âm, và bằng 0 khi hai bên giống hệt nhau.

PSI chính là [KL divergence](/lesson/ly-thuyet-thong-tin) theo hai chiều cộng lại: $\operatorname{KL}(\mathbf{q} \,\|\, \mathbf{p}) + \operatorname{KL}(\mathbf{p} \,\|\, \mathbf{q})$. Ngành này hay dùng quy ước: dưới 0,1 là ổn, từ 0,1 tới 0,25 là cần xem, trên 0,25 là lệch nhiều. Đó là kinh nghiệm chứ không phải định lý, và nó bỏ quên một điều: cỡ mẫu. Ngay cả khi **không có gì trôi**, PSI vẫn dương do tình cờ, trung bình khoảng:

$$
\mathbb{E}[\operatorname{PSI}] \approx (K - 1)\left(\frac{1}{n} + \frac{1}{m}\right)
\tag{3}
$$

- $n, m$: số mẫu lúc huấn luyện và số mẫu mới.

Với 10 khoảng và chỉ 50 mẫu mới, con số này đã là 0,18. Ngày nào bạn cũng thấy "trôi", dù chẳng có gì xảy ra.

PSI còn một **điểm mù**: nó xem từng cột một. Giả sử trước đây khách ở xa hay đặt đơn to, còn giờ khách ở xa toàn đặt đơn nhỏ. Cột khoảng cách vẫn phân phối như cũ, cột giá trị đơn cũng vậy, nên cả hai PSI đều gần 0, trong khi mối liên hệ giữa hai cột đã đảo ngược. Đó vẫn là data drift. Muốn thấy nó, hãy so thêm ma trận tương quan của dữ liệu cũ và mới. Hoặc huấn luyện một mô hình phân loại đoán xem mỗi mẫu thuộc đợt cũ hay đợt mới: đoán trúng hơn hẳn tung đồng xu nghĩa là hai đợt khác nhau thật.

### Kiểm định Kolmogorov-Smirnov

Cách khác không cần chia khoảng: với mỗi $x$, tính tỉ lệ mẫu không vượt quá $x$ ở dữ liệu cũ và ở dữ liệu mới. Vẽ ra được hai đường, rồi đo chỗ chúng cách xa nhau nhất:

$$
D = \sup_{x} \left\lvert F_n(x) - G_m(x) \right\rvert
\tag{4}
$$

- $F_n(x), G_m(x)$: tỉ lệ mẫu không vượt quá $x$ ở dữ liệu cũ và dữ liệu mới. $\sup$: giá trị lớn nhất. $D$: một con số từ 0 tới 1.

p-value đi kèm trả lời "có khác không?", chứ không trả lời "khác nhiều tới mức đáng lo không?". Với một triệu mẫu, khác biệt vô nghĩa cũng cho p-value gần 0. Vì vậy hãy cảnh báo theo **độ lớn** ($D$ hoặc PSI), đừng cảnh báo theo p-value.

### Được phép hỏng bao nhiêu?

Không hệ thống nào chạy đúng 100%. Thay vì mơ, hãy đặt mục tiêu đo được, gọi là **SLO** (service level objective), ví dụ "99,9% yêu cầu thành công trong 30 ngày". Phần còn lại là **error budget**, số lỗi được phép tiêu:

$$
E = (1 - \mathrm{SLO}) \cdot N,
\qquad
\mathrm{burn} = \frac{\mathrm{error\ rate}}{1 - \mathrm{SLO}}
\tag{5}
$$

- $N$: số yêu cầu trong kỳ. $E$: số lỗi được phép. $\mathrm{burn}$ (burn rate): tốc độ tiêu ngân sách. Bằng 1 nghĩa là tiêu vừa hết vào cuối kỳ.

Với 10 triệu yêu cầu và mục tiêu 99,9%, bạn có 10.000 lỗi để tiêu. Còn nhiều thì cứ mạnh dạn ra tính năng mới. Gần hết thì dừng lại lo cho hệ thống vững đã.

Đừng nhầm SLO với **SLA** (service level agreement). SLO là mục tiêu nội bộ. SLA là lời hứa ghi trong hợp đồng, vi phạm thì đền tiền, nên luôn đặt lỏng hơn SLO. Mỗi lần ngân sách lỗi bị tiêu một khoản lớn, hãy viết một bản **postmortem**: chuyện gì xảy ra, phát hiện lúc nào, vì sao, và sửa hệ thống thế nào để không lặp lại. Quy tắc của nó là không tìm người để trách, vì trách thì lần sau sẽ không ai kể thật.

### Thay mô hình mà không gây tai nạn

```video
{
  "title": "#8 - Blue/Green Deployment vs Canary Deployment vs A/B Testing | Software Engineering Cơ Bản",
  "source": "Viet Tran",
  "youtubeId": "JZB3uHVmGjI",
  "searchQuery": "Viet Tran 8 - Blue/Green Deployment vs Canary Deployment vs A/B Testing Software Engineering Cơ Bản",
  "length": "10:47",
  "lang": "vi",
  "note": "Blue/green, canary và A/B test khác nhau chỗ nào."
}
```

- **Shadow** (chạy bóng): bản mới nhận bản sao của mọi yêu cầu, nhưng kết quả chỉ được ghi lại để xem. Khách không bị ảnh hưởng.
- **Canary**: bản mới phục vụ thật 1% khách, rồi 5%, 25%, 100%. Hỏng thì chỉ ít người chịu. Tên này lấy từ con chim hoàng yến mà thợ mỏ ngày xưa mang xuống hầm để phát hiện khí độc.
- **Blue/green**: dựng nguyên một bộ máy thứ hai chạy bản mới, kiểm tra xong thì gạt cầu dao chuyển *toàn bộ* khách sang. Bộ cũ để nguyên đó, hỏng thì gạt lại trong vài giây. Đổi lại, phải trả tiền cho hai bộ máy cùng lúc.
- **Feature flag** (cờ tính năng): đưa code mới lên nhưng để tắt sau một câu `if` đọc từ cấu hình. Bật cho ai, tắt lúc nào thì sửa cấu hình, không phải đưa code lên lại.
- **Rollback**: quay về bản cũ. Phải tập trước, vì cái nút chưa bấm bao giờ thì không biết có chạy không.

Ở mỗi nấc canary, ta ước lượng bản mới tệ hơn bao nhiêu, kèm khoảng tin cậy:

$$
\hat{\delta} \pm 1{,}96 \sqrt{\frac{\hat{p}_c(1 - \hat{p}_c)}{n_c} + \frac{\hat{p}_s(1 - \hat{p}_s)}{n_s}},
\qquad
\hat{\delta} = \hat{p}_c - \hat{p}_s
\tag{6}
$$

- $\hat{p}_c, \hat{p}_s$: tỉ lệ lỗi ở bản mới (canary) và bản cũ (stable). $n_c, n_s$: số yêu cầu tương ứng. $\hat{\delta}$ (đọc "đen-ta mũ"): mức chênh.

Cả khoảng nằm trên 0 thì quay về bản cũ. Cận trên thấp hơn mức chấp nhận được $\epsilon$ (đọc "ép-xi-lon") thì đi tiếp. Còn lại thì **chờ thêm dữ liệu**. Lựa chọn thứ ba này hay bị quên nhất.

## Trực quan hóa và video

![Trái: phân phối của một đặc trưng lúc huấn luyện và tuần này, tuần này dịch sang phải nửa độ lệch chuẩn, PSI bằng 0,25. Phải: log loss theo tuần khi thói quen khách hàng trôi dần và đổi đột ngột ở tuần 30. Đường không huấn luyện lại tăng dần rồi nhảy vọt, đường huấn luyện lại mỗi 4 tuần chỉ tăng ngắn rồi trở về mức thấp.](/images/drift-va-huan-luyen-lai.svg)

**Tự thử:**

1. Ở hình trái, những khoảng nào đóng góp nhiều nhất vào PSI? Kiểm tra bằng công thức (2): số hạng lớn khi cả hiệu lẫn tỉ số đều lớn.
2. Ở hình phải, nếu nhãn tới trễ 8 tuần thay vì vài ngày, tuần nào bạn mới biết có chuyện?
3. Với một mô hình bạn từng làm, hãy viết ra một chỉ số cho mỗi tầng trong bảng đầu bài.

````solution title="Đáp án phần Tự thử"
1. Hai khoảng ngoài cùng. Chia theo phân vị thì lúc huấn luyện mỗi khoảng có 10% số mẫu. Dịch sang phải nửa độ lệch chuẩn, khoảng cuối phình lên 21,7% và góp 0,091 vào PSI, khoảng đầu teo còn 3,7% và góp 0,062. Mấy khoảng ở giữa gần như không đổi nên góp gần bằng 0.
2. Cú đổi xảy ra ở tuần 30, nhưng nhãn của tuần đó tới tuần 38 mới về. Suốt hai tháng, biểu đồ log loss vẫn chưa có cú nhảy nào, vì nó đang kể chuyện của 8 tuần trước. Đó là lý do cần các tầng báo sớm hơn: phân phối đầu vào, phân phối điểm dự đoán, và những dấu hiệu về nhanh như khách bấm hủy đơn.
3. Ví dụ với mô hình đoán bom hàng. Máy móc: tỉ lệ yêu cầu bị lỗi. Dữ liệu vào: tỉ lệ ô trống của cột khoảng cách. Dự đoán ra: tỉ lệ đơn bị gọi xác nhận mỗi ngày. Kết quả thật: chi phí trung bình mỗi đơn. Chỉ số nào cũng cần kèm một ngưỡng và tên người chịu trách nhiệm xem.
````

```video
{
  "title": "Cách giám sát hệ thống đơn giản với Prometheus và Grafana",
  "source": "Kien Le Tech",
  "youtubeId": "3feNADjzrdk",
  "searchQuery": "Kien Le Tech Cách giám sát hệ thống đơn giản với Prometheus và Grafana",
  "length": "8:24",
  "lang": "vi",
  "note": "Dựng bảng theo dõi bằng Prometheus và Grafana."
}
```

```video
{
  "title": "Machine Learning Model Drift - Concept Drift & Data Drift in ML - Explanation",
  "source": "1littlecoder",
  "youtubeId": "QJTRNxUxmuc",
  "searchQuery": "1littlecoder Machine Learning Model Drift - Concept Drift & Data Drift in ML - Explanation",
  "length": "10:26",
  "lang": "en",
  "note": "Data drift và concept drift qua ví dụ, 10 phút."
}
```

```video
{
  "title": "10: Kolmogorov-Smirnov test",
  "source": "Matthew E. Clapham",
  "youtubeId": "ZO2RmSkXK3c",
  "searchQuery": "Matthew E. Clapham 10: Kolmogorov-Smirnov test",
  "length": "4:33",
  "lang": "en",
  "note": "Kiểm định Kolmogorov-Smirnov bằng hình, 4 phút."
}
```

```video
{
  "title": "Lecture 11B: Monitoring ML Models (Full Stack Deep Learning - Spring 2021)",
  "source": "The Full Stack",
  "youtubeId": "NfnpPrW30Zo",
  "searchQuery": "The Full Stack Lecture 11B: Monitoring ML Models (Full Stack Deep Learning - Spring 2021)",
  "length": "36:55",
  "lang": "en",
  "note": "Bài giảng về giám sát mô hình của Full Stack Deep Learning."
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

Cú dịch 0,1 độ lệch chuẩn có p-value rất nhỏ nhưng PSI chỉ 0,011: có thật, và có lẽ không đáng bận tâm. Phần dưới xác nhận công thức (3): với cửa sổ 50 mẫu, 86% số lần kiểm tra vượt ngưỡng 0,1 dù **chẳng có gì trôi**.

### Kiểu trôi nào làm hỏng mô hình?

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

Cột "tối thiểu" là log loss của xác suất thật, tức mức tốt nhất mà bất kỳ ai cũng chỉ đạt được tới đó. Bốn hàng, bốn câu chuyện:

- **Data drift**: PSI báo động đỏ, log loss tăng, nhưng mô hình vẫn đạt đúng mức tối thiểu. Nó không sai, chỉ là đơn hàng tuần này khó đoán hơn. Huấn luyện lại không giúp được gì.
- **Concept drift**: hai cột PSI gần bằng 0, trong khi AUC rơi từ 0,82 xuống 0,64. Không có nhãn thì không thể biết.
- **Cột bị điền 0**: PSI của đầu vào khổng lồ, còn PSI của điểm chỉ 0,04. Chỉ trông điểm dự đoán thì bạn bỏ lỡ một nguồn dữ liệu đã chết.

Ngoài đời không có cột "tối thiểu". Cách thay thế: huấn luyện thử một mô hình mới trên dữ liệu gần đây rồi so. Mô hình mới không hơn thì là thế giới khó hơn, không phải mô hình cũ đi.

### Khi nào huấn luyện lại?

Thói quen khách trôi dần trong 52 tuần, và ở tuần 30 có một cú đổi đột ngột. Nhãn về trễ một tuần. So bốn cách làm. Trong code có `np.einsum("tnd,td->tn", X, w)`: với mỗi tuần `t` và mỗi khách `n`, nhân rồi cộng theo `d`, tức là tích vô hướng của từng khách với trọng số của tuần đó.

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

Không bao giờ huấn luyện lại thì trả giá đắt. Giữa ba cách còn lại, loss khác nhau rất ít, trong khi số lần huấn luyện chênh nhau gần mười lần. Cách "khi loss tăng" chỉ cần 5 lần, đổi lại nó cần nhãn về đủ sớm. Không cách nào tránh được tuần 30: cú đổi đột ngột luôn gây hại, ít nhất cho tới khi nhãn về.

Khởi đầu hợp lý: lịch cố định, vì đơn giản và giữ cho dây chuyền luôn chạy được, cộng thêm một tín hiệu để chạy sớm khi cần.

### Canary tự quyết định

Khách được chia nhóm bằng hàm băm, để mỗi người luôn thấy cùng một phiên bản, và người đã vào nhóm 1% thì vẫn ở lại khi lên 5%:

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

Hàm `decide` dùng $z = 3$ thay cho 1,96, vì ta nhìn dữ liệu mỗi giờ. Đúng bẫy ngó kết quả sớm của [A/B test](/lesson/thiet-ke-he-thong-ml).

## Bẫy thường gặp trong production

### Báo động nhiều tới mức không ai nghe nữa

Trông 200 đặc trưng với mức 5%, mỗi ngày bạn nhận trung bình 10 báo động giả. Sau hai tuần không ai đọc nữa, và báo động thật chìm nghỉm trong đó, gọi là **alert fatigue**. Chỉ đánh thức người trực khi có chuyện khách cảm nhận được: tỉ lệ lỗi, độ trễ, điểm dự đoán lệch hẳn. Còn drift của từng đặc trưng thì để lên bảng theo dõi, khi cần thì tra.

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

### Tự huấn luyện lại trên dữ liệu hỏng

Nguồn dữ liệu bị lỗi, đầu vào lệch, hệ thống thấy "trôi" và huấn luyện lại trên chính dữ liệu lỗi đó. Khi nguồn được sửa, mô hình mới lại sai với dữ liệu đúng. Trước khi huấn luyện lại, hãy hỏi: thế giới đổi, hay **ống nước** hỏng? Lô dữ liệu phải qua [bước kiểm tra](/lesson/pipeline-va-experiment-tracking), và mô hình mới phải qua cổng duyệt như mọi mô hình khác.

### Chỉ nhìn con số tổng

AUC toàn hệ thống giữ ở 0,84, trong khi nhóm khách ở một tỉnh mới mở tụt xuống 0,60. Nhóm đó chỉ chiếm 3% nên không làm lay động con số chung. Hãy xem riêng từng nhóm quan trọng: khu vực, thiết bị, khách mới và khách cũ. Nhóm nhỏ thì khoảng tin cậy rộng, nên gộp nhiều ngày lại.

### Quay về mô hình cũ mà quên phần còn lại

Phiên bản 7 dùng đặc trưng mới, nên có người đã xóa đặc trưng cũ. Khi cần quay về phiên bản 6, nó không còn đầu vào. Mô hình, định nghĩa đặc trưng, ngưỡng quyết định và code chuẩn bị dữ liệu phải lùi về **cùng nhau**. Giữ đặc trưng cũ thêm ít nhất một đợt phát hành.

### Nhãn chỉ có ở một phía

Mô hình duyệt vay từ chối một khách. Bạn sẽ không bao giờ biết người đó có trả nợ hay không. Loss đo trên những người được duyệt sẽ đẹp giả tạo, và mô hình tiếp theo học trên dữ liệu lệch. Cách chữa giống như với vòng lặp phản hồi ở [bài thiết kế](/lesson/thiet-ke-he-thong-ml): chấp nhận một tỉ lệ nhỏ quyết định ngẫu nhiên, có kiểm soát.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "psi-khong-doi",
    "prompt": "PSI của mọi đặc trưng và của điểm dự đoán đều dưới 0,02. Nhãn tuần trước vừa về: log loss tăng từ 0,35 lên 0,52. Chẩn đoán nào hợp lý nhất?",
    "options": [
      { "text": "Data drift: $P(\\mathbf{x})$ đã đổi ở một đặc trưng nào đó mà ta chưa nhìn kỹ", "explanation": "Một đặc trưng đổi phân phối thì PSI của chính nó phải tăng, mà ở đây mọi PSI đều thấp. PSI từng cột chỉ bỏ sót một kiểu: từng cột giữ nguyên còn mối liên hệ giữa các cột đổi. Muốn loại trừ thì so ma trận tương quan của dữ liệu cũ và mới." },
      { "text": "Concept drift: $P(y \\mid \\mathbf{x})$ đã đổi, hoặc cách ghi nhãn đã đổi", "explanation": "Đúng. Từng cột đầu vào vẫn như cũ mà kết quả khác hẳn, nên nghi nhất là quan hệ giữa đầu vào và nhãn đã thay đổi. Kiểm tra cách ghi nhãn trước vì việc đó rẻ, rồi mới huấn luyện lại trên dữ liệu gần đây.", "correct": true },
      { "text": "Overfitting: mô hình học vẹt từ đầu, tới giờ mới lộ ra", "explanation": "Học vẹt thì đã kém ngay từ ngày đưa lên, không tự xuất hiện sau nhiều tuần chạy ổn." }
    ]
  },
  {
    "id": "psi-cua-so-nho",
    "prompt": "Bảng theo dõi tính PSI mỗi giờ với 10 khoảng, mỗi giờ có khoảng 60 yêu cầu. Cảnh báo ở ngưỡng 0,1 kêu gần như mỗi giờ, nhưng mô hình vẫn tốt. Nên làm gì?",
    "options": [
      { "text": "Gộp cửa sổ dài hơn, hoặc đặt ngưỡng theo cỡ mẫu", "explanation": "Đúng. Theo (3), khi chẳng có gì trôi thì PSI đã trung bình khoảng $9 / 60 = 0{,}15$. Gộp cả ngày, khoảng 1.440 mẫu, thì mức nền còn dưới 0,01.", "correct": true },
      { "text": "Huấn luyện lại mô hình mỗi giờ", "explanation": "Không có gì trôi để chữa. Huấn luyện lại không làm giảm nhiễu của PSI." },
      { "text": "Tăng số khoảng lên 50 để đo chính xác hơn", "explanation": "Mức nhiễu tỉ lệ với $K - 1$, nên báo động giả tăng khoảng 5 lần." }
    ]
  },
  {
    "id": "canary-24-gio",
    "prompt": "Canary 1% sau 2 giờ có tỉ lệ lỗi 1,3%, bản cũ 1,0%. Khoảng tin cậy 95% của mức chênh là $[-0{,}5\\%;\\ +1{,}1\\%]$, mức chấp nhận $\\epsilon$ là 0,3%. Quyết định nào đúng?",
    "options": [
      { "text": "Quay về bản cũ, vì 1,3% lớn hơn 1,0%", "explanation": "Khoảng tin cậy chứa 0, nên chênh lệch có thể chỉ là may rủi. Cứ dao động là quay về thì không bản nào lên được." },
      { "text": "Đi tiếp lên 5%, vì khác biệt không có ý nghĩa thống kê", "explanation": "Chưa có bằng chứng hại, không có nghĩa là đã có bằng chứng an toàn. Cận trên 1,1% vẫn cao hơn nhiều so với mức chấp nhận." },
      { "text": "Giữ ở 1% và chờ thêm dữ liệu", "explanation": "Đúng. Dữ liệu chưa loại trừ được khả năng nào. Chờ thêm sẽ thu hẹp khoảng tin cậy, và trong lúc đó chỉ 1% khách chịu rủi ro.", "correct": true }
    ]
  },
  {
    "id": "shadow-hay-ab",
    "prompt": "Mô hình gợi ý mới chạy shadow hai tuần: không lỗi, nhanh, dự đoán hợp lý. Có thể kết luận nó giúp khách mua nhiều hơn không?",
    "options": [
      { "text": "Có, vì nó đã chạy đủ hai tuần trên đúng những yêu cầu thật của khách", "explanation": "Yêu cầu là thật, nhưng khách không hề thấy gợi ý của mô hình mới. Họ phản ứng với mô hình cũ." },
      { "text": "Có, nếu offline metric của nó trên cùng hai tuần đó cũng cao hơn bản cũ", "explanation": "Offline metric đo trên hành vi do mô hình cũ tạo ra. Hai loại metric có thể ngược chiều nhau." },
      { "text": "Không, shadow chỉ cho biết hệ thống chạy ổn, cần A/B test để đo tác động", "explanation": "Đúng. Shadow trả lời \"có hỏng không?\", A/B test trả lời \"có ích không?\". Trình tự hay gặp là shadow, canary, rồi A/B test đủ mẫu.", "correct": true }
    ]
  }
]
```

### Bài tập

Mục tiêu của API là 99,9% yêu cầu thành công trong 30 ngày. Cứ một phút lỗi cao là báo thì ồn, chờ hết ngày mới báo thì muộn. Cách phổ biến là xét **hai cửa sổ**: chỉ gọi người trực khi burn rate vượt 14,4 ở **cả** 60 phút gần nhất lẫn 5 phút gần nhất. Cửa sổ dài lọc nhiễu, cửa sổ ngắn giúp cảnh báo tắt nhanh khi sự cố đã hết.

$$
\mathrm{burn}_w(t) = \frac{1}{1 - \mathrm{SLO}} \cdot \frac{\sum_{s = t - w + 1}^{t} e_s}{\sum_{s = t - w + 1}^{t} r_s}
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

Luyện thêm:

- Viết code có máy chấm: [PSI](/practice/do-lech-psi), [phân vị độ trễ](/practice/phan-vi-do-tre), [kiểm định hai tỉ lệ](/practice/kiem-dinh-hai-ti-le), [kiểm định hoán vị](/practice/kiem-dinh-hoan-vi).
- [Bộ đề thống kê](/problems/thong-ke): khoảng tin cậy và cỡ mẫu.

Giờ bạn đã có đủ mảnh ghép của một hệ thống ML thật. Bài cuối của lộ trình chính là [dự án tổng kết](/lesson/du-an-tong-ket): tự tay dựng trọn một dịch vụ, từ dữ liệu thô tới API có test, đóng gói và giám sát.
