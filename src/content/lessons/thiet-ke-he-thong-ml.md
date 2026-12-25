## Trực giác

Một sàn bán hàng cho khách trả tiền khi nhận (COD). Cứ 100 đơn thì khoảng 12 đơn bị "bom": shipper tới nơi, khách không nhận. Mỗi đơn như vậy mất 60 nghìn đồng phí giao hai chiều và đóng gói. Sếp nói: "Dùng AI xử lý vụ bom hàng đi".

Một kỹ sư vội vàng sẽ mở notebook, huấn luyện một mô hình phân loại và báo cáo AUC 0,85. Rồi sao nữa? Ai làm gì với con số đó? Gọi điện xác nhận, bắt đặt cọc, hay từ chối đơn? Ở ngưỡng nào? Dự đoán phải có ngay lúc khách bấm đặt hàng, hay để tối tính một lượt cũng được? Làm sao biết phí mất đi thật sự giảm nhờ mô hình, chứ không phải vì tháng này ít mưa?

**Thiết kế hệ thống ML** là trả lời những câu hỏi đó **trước** khi chọn mô hình. Hãy hình dung mô hình như động cơ. Động cơ tốt đặt trong chiếc xe không có vô lăng, không có đồng hồ xăng thì vẫn vô dụng.

### Sáu câu hỏi trước khi viết dòng code đầu tiên

| Câu hỏi | Trả lời cho bài toán bom hàng |
|---|---|
| 1. Quyết định nào thay đổi nhờ dự đoán? | Gọi điện xác nhận đơn trước khi giao, hoặc không |
| 2. Dự đoán cái gì, vào lúc nào? | Xác suất đơn bị bom, tính ngay sau khi đặt |
| 3. Nhãn đến từ đâu, sau bao lâu? | Trạng thái giao hàng, trễ khoảng 5 ngày |
| 4. Baseline không cần ML là gì? | Gọi mọi đơn của khách từng bom hàng |
| 5. Đo thành công bằng gì? | Chi phí trên mỗi đơn, đo bằng A/B test |
| 6. Ràng buộc? | Đội tổng đài gọi được 2.000 cuộc mỗi ngày |

Nếu không trả lời được câu 1 thì dừng lại. Một dự đoán không làm ai hành động khác đi thì không tạo ra giá trị nào, dù chính xác tới đâu. Câu 4 cũng hay bị bỏ qua: một quy tắc `if` đạt 80% giá trị với 1% công sức thường là phiên bản đầu tiên đúng đắn.

## Nền tảng toán học

### Từ xác suất tới quyết định

Mô hình trả về $p = P(y = 1 \mid \mathbf{x})$, xác suất đơn bị bom. Gọi $c_b$ là thiệt hại của một đơn bị bom, $c_g$ là chi phí một cuộc gọi, $e$ là tỉ lệ đơn sắp bom được cứu nhờ cuộc gọi. Chi phí kỳ vọng của hai lựa chọn là:

$$
\begin{aligned}
C_{\text{skip}} &= p\, c_b \\
C_{\text{call}} &= c_g + (1 - e)\, p\, c_b
\end{aligned}
\tag{1}
$$

- $\mathbf{x}$: $(d)$, đặc trưng của đơn. Mọi đại lượng khác là vô hướng, với $0 < e \le 1$.

Nên gọi khi $C_{\text{call}} < C_{\text{skip}}$, tức là:

$$
p > t^* = \frac{c_g}{e\, c_b}
\tag{2}
$$

Với $c_g = 6$, $c_b = 60$ (nghìn đồng) và $e = 0.5$, ngưỡng tối ưu là 0,2, không phải 0,5. Ngưỡng đến từ **tiền**, không đến từ mô hình. Khi giá cước đổi, chỉ cần sửa một con số trong cấu hình.

Công thức (2) đòi hỏi $p$ là xác suất thật: trong các đơn được chấm 0,2 thì khoảng 20% phải bị bom. Tính chất này gọi là **calibration** (hiệu chuẩn). AUC không đo nó, vì AUC chỉ quan tâm tới thứ tự.

### Offline metric và online metric

**Offline metric** tính trên dữ liệu lịch sử: AUC, log loss, recall. Rẻ, nhanh, thử được hàng trăm phương án. **Online metric** đo trên người dùng thật: chi phí mỗi đơn, tỉ lệ đặt hàng, doanh thu. Đó mới là thứ công ty cần.

Hai loại có thể ngược chiều nhau. Mô hình gợi ý có AUC cao hơn có thể chỉ giỏi đoán những món khách đằng nào cũng mua. Vì vậy nên chọn ba nhóm số cho mỗi dự án:

- **Metric chính:** đúng một con số để ra quyết định, ví dụ chi phí mỗi đơn.
- **Guardrail metric:** những thứ không được xấu đi, ví dụ tỉ lệ đặt hàng, độ trễ, số khiếu nại.
- **Offline metric:** dùng để lọc ứng viên trước khi đem thử thật.

### A/B testing

**A/B testing** chia ngẫu nhiên người dùng thành hai nhóm, một nhóm dùng cách cũ, một nhóm dùng cách mới. Chia ngẫu nhiên làm hai nhóm giống nhau ở mọi mặt khác, kể cả những mặt ta không nghĩ tới, nên chênh lệch quan sát được là do thay đổi hoặc do may rủi. Kiểm định $z$ cho hai tỉ lệ tách hai khả năng đó:

$$
z = \frac{\hat{p}_B - \hat{p}_A}{\sqrt{\hat{p}(1 - \hat{p})\left(\frac{1}{n_A} + \frac{1}{n_B}\right)}},
\qquad
\hat{p} = \frac{k_A + k_B}{n_A + n_B}
\tag{3}
$$

- $n_A, n_B$: số người mỗi nhóm. $k_A, k_B$: số người có sự kiện (ví dụ bom hàng). $\hat{p}_A = k_A / n_A$, tương tự cho $B$. $\hat{p}$: tỉ lệ gộp. Tất cả là vô hướng.

Mẫu số là [standard error](/lesson/xac-suat-va-bayes) của hiệu. Nếu hai nhóm thật ra giống nhau, $z$ xấp xỉ phân phối chuẩn tắc, nên $\lvert z \rvert > 1.96$ chỉ xảy ra khoảng 5% số lần.

Phải tính cỡ mẫu **trước** khi chạy. Để phát hiện mức thay đổi $\delta = p_1 - p_0$ với xác suất $1 - \beta$ (gọi là **power**), mỗi nhóm cần khoảng:

$$
n = \frac{\left(z_{1-\alpha/2} + z_{1-\beta}\right)^2 \left[p_0(1 - p_0) + p_1(1 - p_1)\right]}{\delta^2}
\tag{4}
$$

- $\alpha$: xác suất báo nhầm chấp nhận được, thường 0,05. $z_q$: phân vị $q$ của phân phối chuẩn tắc. Với $\alpha = 0.05$ và power 80%, tổng hai phân vị là $1.96 + 0.84 = 2.80$.

Mẫu số là $\delta^2$: muốn thấy thay đổi nhỏ bằng nửa thì cần gấp bốn lần số người. Sản phẩm ít người dùng không đo nổi cải thiện 1%, nên hãy thử những thay đổi lớn.

### Batch inference và online inference

**Batch inference** chấm điểm hàng loạt theo lịch rồi lưu kết quả vào bảng. **Online inference** chấm từng yêu cầu ngay khi nó tới.

| | Batch | Online |
|---|---|---|
| Hạ tầng | Một job theo lịch | API chạy 24/7, cần trực sự cố |
| Dữ liệu mới nhất | Của lần chạy trước | Của giây này |
| Độ trễ khi dùng | Đọc bảng, vài mili giây | Tính đặc trưng cộng chạy mô hình |
| Lãng phí | Chấm cả người không quay lại | Trả tiền cho máy lúc vắng |
| Hợp với | Email gợi ý, dự báo tồn kho | Gian lận thẻ, tìm kiếm, chatbot |

Câu hỏi quyết định là: *dự đoán mất bao nhiêu giá trị nếu cũ đi một ngày, và đầu vào có biết trước không?* Đơn hàng COD được giao vào hôm sau, nên batch chạy mỗi giờ là đủ. Chọn cách đơn giản nhất còn đáp ứng được.

Nếu phải làm online, hãy chia ngân sách độ trễ từ trên xuống. Các bước nối tiếp thì cộng lại, các bước song song thì lấy bước chậm nhất:

$$
T = T_{\text{net}} + \max_{j} T_{\text{feat}, j} + T_{\text{model}} + T_{\text{rule}}
\tag{5}
$$

- $T_{\text{feat}, j}$: thời gian lấy nhóm đặc trưng $j$, gọi song song. Mọi đại lượng là vô hướng, tính bằng mili giây.

Với ngân sách 100 ms, phần của mô hình thường chỉ còn 20 tới 30 ms. Đó là một ràng buộc chọn mô hình quan trọng ngang độ chính xác.

### Feature store và tính đúng tại thời điểm

Đặc trưng "số lần khách này bom hàng" được dùng ở hai nơi. Lúc huấn luyện, cần giá trị **tại thời điểm từng đơn cũ được đặt**. Lúc phục vụ, cần giá trị **mới nhất**, trong vài mili giây. **Feature store** quản lý cả hai từ một định nghĩa duy nhất: kho offline giữ toàn bộ lịch sử, kho online giữ giá trị mới nhất của mỗi khách.

Quy tắc bắt buộc khi tạo dữ liệu huấn luyện là **point-in-time correctness**:

$$
\mathbf{x}_i = g\left(\{\, r : \tau_r < t_i \,\}\right)
\tag{6}
$$

- $t_i$: thời điểm phải ra dự đoán cho mẫu $i$. $r$: một bản ghi, $\tau_r$: thời điểm hệ thống **biết được** bản ghi đó, không phải thời điểm sự kiện xảy ra. $g$: hàm tính đặc trưng. $\mathbf{x}_i$: $(d)$.

Phân biệt hai mốc thời gian là chỗ dễ sai nhất. Đơn đặt ngày 1 bị bom, nhưng tới ngày 6 hệ thống mới biết. Dự đoán cho đơn ngày 3 không được dùng thông tin đó.

## Trực quan hóa và video

![Trái: hai kiến trúc cùng dùng một kho đặc trưng. Đường batch chạy theo lịch, ghi điểm vào bảng để ứng dụng đọc. Đường online nhận yêu cầu, lấy đặc trưng mới nhất, chạy mô hình rồi trả kết quả. Phải: chi phí mỗi đơn theo ngưỡng gọi điện, thấp nhất quanh ngưỡng 0,2 và tăng dần ở hai phía.](/images/kien-truc-batch-va-online.svg)

**Tự thử:**

1. Ở hình phải, hai đầu của đường cong ứng với chính sách nào? Vì sao ngưỡng 0 lại đắt hơn không gọi ai?
2. Theo (2), nếu tổng đài tự động làm giá cuộc gọi giảm một nửa, đáy của đường cong dời về đâu?
3. Ở hình trái, tìm chỗ mà hai đường có thể tính cùng một đặc trưng theo hai cách khác nhau. Đó là nơi training-serving skew xuất hiện.

### Video tham khảo

```video
{
  "title": "Principles of Good Machine Learning Systems Design",
  "source": "Chip Huyen, NLP-OSS",
  "youtubeId": "Su5f-HGcmC4",
  "searchQuery": "Chip Huyen designing machine learning systems lecture"
}
```

```video
{
  "title": "p-values: What they are and how to interpret them",
  "source": "StatQuest",
  "youtubeId": "vemZtEM63GY",
  "searchQuery": "StatQuest p-values what they are and how to interpret them"
}
```

```video
{
  "title": "Lecture 5: ML Projects",
  "source": "Full Stack Deep Learning, Spring 2021",
  "youtubeId": "pxisK6RMn1s",
  "searchQuery": "Full Stack Deep Learning lecture setting up machine learning projects"
}
```

## Code thực hành

### Chọn ngưỡng theo tiền

Dữ liệu mô phỏng 40.000 đơn. Ta so các chính sách bằng cùng một thước đo: chi phí trung bình mỗi đơn theo (1).

```python title="Ngưỡng 0,5, ngưỡng F1 và ngưỡng chi phí"
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score, roc_auc_score

rng = np.random.default_rng(0)
n = 40_000
X = np.column_stack([
    rng.beta(1, 6, n),  # tỉ lệ bom trong quá khứ
    rng.normal(size=n),  # giá trị đơn, đã chuẩn hóa
    rng.random(n) < 0.2,  # đặt sau nửa đêm
])  # shape: (n, 3)
score = -3.4 + 6.0 * X[:, 0] + 0.6 * X[:, 1] + 0.9 * X[:, 2]
y = (rng.random(n) < 1 / (1 + np.exp(-score))).astype(int)  # (n,)
train, valid, test = np.split(np.arange(n), [20_000, 30_000])

C_BOM, C_CALL, SAVED = 60.0, 6.0, 0.5  # nghìn đồng, và tỉ lệ cứu được


def cost(call: np.ndarray, y: np.ndarray) -> float:
    """Chi phí trung bình mỗi đơn. call, y: (n,)."""
    lost = C_BOM * y * np.where(call, 1 - SAVED, 1.0)
    return float((lost + C_CALL * call).mean())


t_star = C_CALL / (SAVED * C_BOM)  # công thức (2)
print(f"tỉ lệ bom {y.mean():.1%}, ngưỡng theo chi phí {t_star:.2f}")
yt = y[test]
print(f"{'chính sách':30s} AUC   gọi   chi phí/đơn")
for name, call in (("không gọi ai", np.zeros(len(test), bool)),
                   ("gọi tất cả", np.ones(len(test), bool)),
                   ("quy tắc: từng bom trên 25%", X[test, 0] > 0.25)):
    print(f"{name:30s}  -   {call.mean():4.0%}   {cost(call, yt):.2f}")
for weight in (None, "balanced"):
    model = LogisticRegression(class_weight=weight).fit(X[train], y[train])
    p_valid = model.predict_proba(X[valid])[:, 1]
    p = model.predict_proba(X[test])[:, 1]
    grid = np.linspace(0.02, 0.9, 89)
    f1 = grid[np.argmax([f1_score(y[valid], p_valid > t) for t in grid])]
    auc = roc_auc_score(yt, p)
    for name, t in (("0,5", 0.5), ("theo F1", f1),
                    ("theo chi phí", t_star)):
        label = f"{'balanced' if weight else 'thường'}, {name} ({t:.2f})"
        print(f"{label:30s} {auc:.2f}  {np.mean(p > t):4.0%}   "
              f"{cost(p > t, yt):.2f}")
```

```output
tỉ lệ bom 11.9%, ngưỡng theo chi phí 0.20
chính sách                     AUC   gọi   chi phí/đơn
không gọi ai                    -     0%   6.83
gọi tất cả                      -   100%   9.41
quy tắc: từng bom trên 25%      -    17%   6.40
thường, 0,5 (0.50)             0.77    2%   6.61
thường, theo F1 (0.19)         0.77   17%   6.16
thường, theo chi phí (0.20)    0.77   16%   6.14
balanced, 0,5 (0.50)           0.77   32%   6.38
balanced, theo F1 (0.63)       0.77   17%   6.15
balanced, theo chi phí (0.20)  0.77   86%   8.67
```

Ba điều đáng chú ý:

- Ngưỡng 0,5 mặc định chỉ gọi 2% số đơn và bỏ lỡ phần lớn lợi ích. Nó còn **thua** cả quy tắc một dòng không cần ML.
- Hai mô hình có AUC bằng nhau, nhưng với cùng ngưỡng 0,2 thì bản `class_weight="balanced"` đắt hơn cả việc không làm gì. Trọng số lớp đẩy mọi xác suất lên cao, nên công thức (2) không còn dùng được.
- Ngưỡng F1 tình cờ gần tối ưu ở đây. Đổi giá cuộc gọi thành 15 nghìn đồng thì ngưỡng theo chi phí nhảy lên 0,5, còn ngưỡng F1 đứng yên vì nó không biết gì về tiền.

### A/B test từ đầu

```python title="Cỡ mẫu, kiểm định và mô phỏng power"
import numpy as np
from scipy.stats import norm


def sample_size(p0: float, p1: float, alpha: float = 0.05,
                power: float = 0.8) -> int:
    """Số người mỗi nhóm, công thức (4)."""
    z = norm.ppf(1 - alpha / 2) + norm.ppf(power)
    variance = p0 * (1 - p0) + p1 * (1 - p1)
    return int(np.ceil(z**2 * variance / (p1 - p0) ** 2))


def z_test(kA, nA, kB, nB):
    """Công thức (3), nhận số hoặc mảng. Trả về (z, p-value)."""
    pooled = (kA + kB) / (nA + nB)
    se = np.sqrt(pooled * (1 - pooled) * (1 / nA + 1 / nB))
    z = (kB / nB - kA / nA) / se
    return z, 2 * norm.sf(np.abs(z))  # hai phía


print("bom hàng 12% giảm còn | số đơn mỗi nhóm")
for p1 in (0.09, 0.108, 0.114):
    print(f"{p1:20.1%}  | {sample_size(0.12, p1):,}")

rng = np.random.default_rng(0)
trials = 20_000
for name, p1, size in (("có cải thiện, đủ mẫu", 0.108, 11_004),
                       ("có cải thiện, 1/4 mẫu", 0.108, 2_751),
                       ("không khác gì, đủ mẫu", 0.12, 11_004)):
    kA = rng.binomial(size, 0.12, trials)  # mỗi phần tử là một A/B test
    kB = rng.binomial(size, p1, trials)
    _, p_value = z_test(kA, size, kB, size)
    print(f"{name:22s}: {np.mean(p_value < 0.05):.1%} số lần "
          "có p-value < 0,05")
```

```output
bom hàng 12% giảm còn | số đơn mỗi nhóm
                9.0%  | 1,636
               10.8%  | 11,007
               11.4%  | 45,045
có cải thiện, đủ mẫu  : 79.9% số lần có p-value < 0,05
có cải thiện, 1/4 mẫu : 29.1% số lần có p-value < 0,05
không khác gì, đủ mẫu : 4.9% số lần có p-value < 0,05
```

Mô phỏng xác nhận công thức: đúng cỡ mẫu (4) thì phát hiện được khoảng 80% số lần. Với một phần tư số mẫu, hơn hai phần ba số thí nghiệm bỏ lỡ một cải thiện **có thật**. "Không có ý nghĩa thống kê" vì vậy không đồng nghĩa với "không có tác dụng". Hàng cuối là tỉ lệ báo nhầm, đúng khoảng 5% như thiết kế.

### Ghép đặc trưng đúng thời điểm

Mỗi khách có một xu hướng bom hàng ẩn. Ta tạo đặc trưng "tỉ lệ bom của khách" theo hai cách: gộp cả bảng, và chỉ dùng những gì đã biết trước lúc đặt đơn.

```python title="Point-in-time join bằng pandas"
import numpy as np
import pandas as pd
from sklearn.metrics import roc_auc_score

rng = np.random.default_rng(0)
n, customers = 30_000, 6_000
habit = rng.beta(0.6, 4.4, customers)  # xu hướng ẩn của từng khách
who = rng.integers(0, customers, n)
orders = pd.DataFrame({
    "customer": who,
    "time": pd.Timestamp("2026-01-01")
    + pd.to_timedelta(rng.integers(0, 180 * 24 * 60, n), unit="min"),
    "bom": (rng.random(n) < habit[who]).astype(int),
}).sort_values("time", ignore_index=True)

# Cách sai: tỉ lệ bom tính trên cả bảng, gồm chính đơn này và tương lai
orders["leaky"] = orders.groupby("customer")["bom"].transform("mean")

# Cách đúng: kết quả một đơn chỉ được biết sau 5 ngày
known = orders[["customer", "time", "bom"]].copy()
known["known_at"] = known["time"] + pd.Timedelta(days=5)
known["fails"] = known.groupby("customer")["bom"].cumsum()
known["seen"] = known.groupby("customer").cumcount() + 1
joined = pd.merge_asof(
    orders, known[["customer", "known_at", "fails", "seen"]],
    left_on="time", right_on="known_at", by="customer",
    allow_exact_matches=False)  # chỉ lấy bản ghi có known_at < time
# Khách mới chưa có lịch sử: kéo về tỉ lệ chung 12%, như MAP
joined["rate"] = (joined["fails"].fillna(0) + 0.12 * 5) / (
    joined["seen"].fillna(0) + 5)

late = joined["time"] >= "2026-05-01"  # đánh giá trên hai tháng cuối
label = joined.loc[late, "bom"]
print(f"gộp cả bảng, đo offline    AUC "
      f"{roc_auc_score(label, joined.loc[late, 'leaky']):.2f}")
print(f"đúng thời điểm             AUC "
      f"{roc_auc_score(label, joined.loc[late, 'rate']):.2f}")
often = joined.groupby("customer")["bom"].sum().idxmax()
columns = ["time", "bom", "leaky", "fails", "seen", "rate"]
print(joined.loc[joined["customer"] == often, columns].head(6)
      .to_string(index=False, float_format="%.2f"))
```

```output
gộp cả bảng, đo offline    AUC 0.91
đúng thời điểm             AUC 0.69
               time  bom  leaky  fails  seen  rate
2026-01-20 23:27:00    1   0.83    NaN   NaN  0.12
2026-01-25 09:48:00    1   0.83    NaN   NaN  0.12
2026-03-08 12:50:00    1   0.83   2.00  2.00  0.37
2026-03-14 00:49:00    1   0.83   3.00  3.00  0.45
2026-04-10 23:47:00    1   0.83   4.00  4.00  0.51
2026-04-14 03:48:00    0   0.83   4.00  4.00  0.51
```

AUC 0,91 là ảo. Cột `leaky` của khách này bằng 0,83 ngay từ đơn đầu tiên, khi chưa ai biết gì về họ. Con số trung thực là 0,69, và đó cũng là thứ bạn sẽ thấy trên production.

Hãy để ý đơn thứ hai, đặt ngày 25/1: đơn đầu đã bị bom nhưng `seen` vẫn trống, vì mới 4,5 ngày và kết quả chưa về. Nếu ghép theo ngày đặt thay cho ngày biết, đặc trưng đã rò rỉ mà nhìn qua vẫn rất hợp lý.

## Bẫy thường gặp trong production

### Nhìn kết quả A/B test mỗi ngày rồi dừng khi thấy "có ý nghĩa"

Mức 5% báo nhầm chỉ đúng khi bạn nhìn **một lần**, ở cỡ mẫu đã định trước. Nhìn nhiều lần là cho may rủi nhiều cơ hội.

```python title="Hai nhóm giống hệt nhau, nhìn 14 ngày liên tiếp"
import numpy as np
from scipy.stats import norm

rng = np.random.default_rng(0)
tests, days, per_day = 10_000, 14, 800
# Số ca bom cộng dồn tới cuối mỗi ngày, hai nhóm cùng tỉ lệ 12%
kA, kB = np.cumsum(rng.binomial(per_day, 0.12, (2, tests, days)), axis=2)
n = per_day * np.arange(1, days + 1)  # shape: (days,)
pooled = (kA + kB) / (2 * n)
z = (kB - kA) / n / np.sqrt(pooled * (1 - pooled) * 2 / n)
found = 2 * norm.sf(np.abs(z)) < 0.05  # shape: (tests, days)
print(f"chỉ nhìn ngày cuối:         báo nhầm {found[:, -1].mean():.1%}")
print(f"dừng ngay khi thấy p<0,05:  báo nhầm "
      f"{found.any(axis=1).mean():.1%}")
```

```output
chỉ nhìn ngày cuối:         báo nhầm 5.0%
dừng ngay khi thấy p<0,05:  báo nhầm 21.7%
```

Tỉ lệ báo nhầm tăng hơn bốn lần. Cứ năm thay đổi vô dụng thì một cái được ăn mừng. Hãy chốt cỡ mẫu và ngày đọc kết quả từ trước. Nếu cần dừng sớm thật, dùng phương pháp thiết kế cho việc đó (sequential testing), vốn đòi bằng chứng mạnh hơn ở mỗi lần nhìn. Riêng guardrail thì vẫn theo dõi hằng ngày để dừng khi có hại rõ rệt.

### Mô hình tự làm bẩn nhãn của mình

Sau khi triển khai, đơn rủi ro cao được gọi điện, và một nửa trong số đó giao thành công. Trong dữ liệu mới, những đơn này mang nhãn "không bom". Huấn luyện lại trên đó, mô hình học rằng đơn rủi ro thật ra an toàn, rồi ngừng gọi, rồi bom hàng tăng trở lại. Đây là **feedback loop**. Cách phòng: giữ một nhóm ngẫu nhiên nhỏ (1 tới 5%) không bao giờ can thiệp để có nhãn sạch, và ghi lại hành động đã làm với từng đơn.

### Tối ưu con số dễ đo thay cho mục tiêu thật

Đội tổng đài được giao chỉ tiêu "số đơn bom giảm". Cách rẻ nhất để đạt là từ chối mọi khách mới. Metric chính đẹp lên, doanh thu đi xuống. Mỗi metric chính phải đi kèm guardrail chặn đúng cách ăn gian rõ ràng nhất của nó.

### Chia nhóm A/B theo sai đơn vị

Chia ngẫu nhiên theo **đơn hàng** thì cùng một khách lúc bị gọi, lúc không. Khách từng được gọi sẽ cẩn thận hơn ở đơn sau, kể cả đơn thuộc nhóm đối chứng, nên chênh lệch bị pha loãng. Các đơn của một khách cũng không độc lập, làm standard error trong (3) nhỏ hơn thực tế. Hãy chia theo khách hàng, và phân tích cũng theo khách hàng.

### Hai bản code cho một đặc trưng

Data scientist viết "tỉ lệ bom 30 ngày" bằng pandas. Kỹ sư backend viết lại bằng Java, tính theo giờ UTC thay cho giờ Việt Nam. Không có lỗi nào, chỉ là mô hình nhận con số hơi khác lúc huấn luyện. Lỗi **training-serving skew** này rất khó thấy. Dùng chung một định nghĩa, hoặc ghi log đặc trưng lúc phục vụ rồi so với giá trị tính lại offline mỗi ngày.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "auc-tang-tien-khong",
    "prompt": "Mô hình mới có AUC 0,86 so với 0,82 của mô hình cũ. A/B test đủ mẫu cho thấy chi phí mỗi đơn **tăng**. Đội vừa thêm `class_weight=\"balanced\"` và giữ nguyên ngưỡng 0,2. Giải thích hợp lý nhất?",
    "options": [
      { "text": "A/B test sai, vì AUC cao hơn thì chi phí phải thấp hơn", "explanation": "AUC chỉ đo thứ tự. Chi phí phụ thuộc vào thứ tự **và** ngưỡng, nên hai số có thể ngược chiều." },
      { "text": "Trọng số lớp đẩy mọi xác suất lên cao, nên ngưỡng 0,2 gọi quá nhiều đơn", "explanation": "Đúng. Mô hình không còn calibrated nên công thức (2) mất hiệu lực. Bỏ trọng số lớp, hoặc hiệu chuẩn lại xác suất trên tập validation.", "correct": true },
      { "text": "Mô hình mới bị overfitting", "explanation": "AUC 0,86 đo trên dữ liệu chưa thấy và cao hơn bản cũ. Dấu hiệu ở đây là số cuộc gọi tăng vọt, do thang xác suất đã đổi." }
    ]
  },
  {
    "id": "batch-hay-online",
    "prompt": "Ứng dụng gửi một email mỗi sáng thứ Hai, gợi ý 5 khóa học cho từng học viên. Kiến trúc nào nên bắt đầu?",
    "options": [
      { "text": "API online trên GPU, để gợi ý luôn mới nhất", "explanation": "Email được soạn một lần mỗi tuần. Trả tiền cho API chạy 24/7 không mang lại giá trị nào." },
      { "text": "Batch job chạy tối Chủ nhật, ghi kết quả vào bảng", "explanation": "Đúng. Danh sách người nhận đã biết trước, và dự đoán cũ vài giờ gần như không mất giá trị. Batch rẻ, dễ chạy lại, dễ kiểm tra trước khi gửi.", "correct": true },
      { "text": "Streaming, cập nhật sau mỗi lượt bấm", "explanation": "Phức tạp nhất trong ba cách, mà kết quả chỉ được dùng một lần mỗi tuần." }
    ]
  },
  {
    "id": "auc-qua-dep",
    "prompt": "Đặc trưng \"số đơn bom của khách trong 90 ngày\" giúp AUC offline đạt 0,97. Lên production, AUC còn 0,71. Kiểm tra gì trước?",
    "options": [
      { "text": "Lúc tạo dữ liệu huấn luyện, đặc trưng có chứa kết quả của chính đơn đó hoặc các đơn sau đó không", "explanation": "Đúng. Đây là dấu hiệu điển hình của việc vi phạm (6). Kiểm tra bằng cách tính lại đặc trưng cho vài đơn cũ, chỉ dùng bản ghi đã biết trước thời điểm đặt.", "correct": true },
      { "text": "Mô hình quá đơn giản cho dữ liệu production", "explanation": "Mô hình đơn giản sẽ kém ở cả hai nơi. Khoảng cách lớn giữa offline và production gợi ý rằng đầu vào khác nhau." },
      { "text": "Server production dùng CPU khác", "explanation": "Khác biệt làm tròn giữa các CPU rất nhỏ, không làm AUC mất 0,26." }
    ]
  },
  {
    "id": "it-nguoi-dung",
    "prompt": "Công ty có 3.000 đơn mỗi tháng. Bạn muốn A/B test một mô hình dự kiến giảm tỉ lệ bom từ 12% xuống 11,4%. Đánh giá nào đúng?",
    "options": [
      { "text": "Chạy một tháng rồi chọn nhóm có số đẹp hơn", "explanation": "Với 1.500 đơn mỗi nhóm, standard error của hiệu khoảng 1,2 điểm phần trăm, gấp đôi mức cần đo. Kết quả gần như tung đồng xu." },
      { "text": "Hạ mức ý nghĩa xuống 0,01 cho chắc", "explanation": "$\\alpha$ nhỏ hơn làm cỡ mẫu cần thiết **tăng lên**, khiến vấn đề nặng thêm." },
      { "text": "Theo (4) cần hơn 40.000 đơn mỗi nhóm, nên hãy thử một thay đổi có tác động lớn hơn", "explanation": "Đúng. Với 3.000 đơn mỗi tháng thì phải chạy hơn hai năm. Hãy tìm can thiệp mạnh hơn, hoặc metric ít nhiễu hơn, hoặc quyết định bằng đánh giá offline và chấp nhận rủi ro đó một cách có ý thức.", "correct": true }
    ]
  }
]
```

### Bài tập

Trước khi đọc kết quả A/B test, phải kiểm tra việc chia nhóm có đúng tỉ lệ không. Lệch tỉ lệ (**sample ratio mismatch**) báo hiệu lỗi ghi log hoặc lỗi chia nhóm, và khi đó mọi kết luận đều bỏ đi. Dùng kiểm định chi bình phương:

$$
\chi^2 = \sum_{g=1}^{G} \frac{(O_g - E_g)^2}{E_g}
$$

- $\mathbf{O}$: $(G)$, số người đếm được mỗi nhóm. $\mathbf{E}$: $(G)$, số người kỳ vọng theo tỉ lệ thiết kế. $\chi^2$: vô hướng, có $G - 1$ bậc tự do.

Viết `check_ratio(counts, design)` trả về p-value. Dừng thí nghiệm nếu p-value dưới 0,001. Thử với (50.100, 49.900), (50.300, 49.000) và thiết kế 90/10 cho ra (90.200, 9.800).

````solution title="Lời giải"
Ngưỡng 0,001 chặt hơn 0,05 vì phép kiểm tra này chạy cho mọi thí nghiệm, và mỗi lần báo động đều tốn công điều tra.

```python title="Phát hiện sample ratio mismatch"
import numpy as np
from scipy.stats import chi2, chisquare


def check_ratio(counts: list[int], design: list[float]) -> float:
    """counts, design: (G,). Trả về p-value."""
    observed = np.array(counts, dtype=float)
    share = np.array(design) / np.sum(design)
    expected = observed.sum() * share
    statistic = ((observed - expected) ** 2 / expected).sum()
    p_value = chi2.sf(statistic, df=len(counts) - 1)
    assert np.isclose(p_value, chisquare(observed, expected).pvalue)
    return float(p_value)


for counts, design in (([50_100, 49_900], [1, 1]),
                       ([50_300, 49_000], [1, 1]),
                       ([90_200, 9_800], [9, 1])):
    p = check_ratio(counts, design)
    verdict = "DỪNG, tìm lỗi" if p < 0.001 else "ổn"
    print(f"{counts}, thiết kế {design}: p = {p:.5f} -> {verdict}")
```

```output
[50100, 49900], thiết kế [1, 1]: p = 0.52709 -> ổn
[50300, 49000], thiết kế [1, 1]: p = 0.00004 -> DỪNG, tìm lỗi
[90200, 9800], thiết kế [9, 1]: p = 0.03501 -> ổn
```

Trường hợp thứ hai chỉ lệch khoảng 1,3% số người, mắt thường dễ bỏ qua, nhưng gần như không thể do may rủi. Nguyên nhân hay gặp: nhóm mới tải chậm hơn nên một số người thoát trước khi được ghi log. Những người còn lại không còn là mẫu ngẫu nhiên.
````

### Mang theo sang bài sau

- Bắt đầu từ quyết định và chi phí, rồi mới tới mô hình. Ngưỡng tốt đến từ (2), và cần xác suất được hiệu chuẩn.
- Offline metric để lọc ứng viên, A/B test đủ mẫu để kết luận.
- Batch trước, online khi giá trị của dữ liệu mới đủ trả cho độ phức tạp.
- Mọi đặc trưng huấn luyện chỉ được dùng những gì đã biết tại thời điểm dự đoán.

Bản thiết kế đã có. Bài tiếp theo, [Pipeline dữ liệu và theo dõi thí nghiệm](/lesson/pipeline-va-experiment-tracking), biến nó thành một quy trình chạy lại được mà không cần ai nhớ các bước.
