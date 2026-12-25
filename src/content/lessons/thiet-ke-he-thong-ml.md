## Trực giác

Một sàn bán hàng cho khách trả tiền khi nhận. Cứ 100 đơn thì khoảng 12 đơn bị "bom": shipper tới nơi, khách không nhận. Mỗi đơn như vậy mất 60 nghìn đồng tiền giao hai chiều và đóng gói. Sếp nói: "Dùng AI xử lý vụ bom hàng đi".

Một kỹ sư vội vàng sẽ mở notebook, huấn luyện một mô hình phân loại, rồi báo cáo AUC 0,85. Rồi sao nữa? Ai làm gì với con số đó? Gọi điện xác nhận, bắt đặt cọc, hay từ chối đơn? Ở mức nào thì gọi? Dự đoán phải có ngay lúc khách bấm đặt, hay để tối tính một lượt cũng được? Làm sao biết tiền mất đi giảm thật nhờ mô hình, chứ không phải vì tháng này ít mưa?

**Thiết kế hệ thống ML** là trả lời những câu hỏi đó **trước** khi chọn mô hình. Mô hình giống như động cơ. Động cơ tốt đặt trong chiếc xe không có vô lăng, không có đồng hồ xăng thì cũng chẳng đi tới đâu.

### Sáu câu hỏi trước khi viết dòng code đầu tiên

| Câu hỏi | Trả lời cho chuyện bom hàng |
|---|---|
| 1. Dự đoán xong thì ai làm gì khác đi? | Gọi điện xác nhận trước khi giao, hoặc không |
| 2. Dự đoán cái gì, vào lúc nào? | Xác suất đơn bị bom, tính ngay sau khi đặt |
| 3. Nhãn lấy ở đâu, bao lâu mới có? | Trạng thái giao hàng, trễ khoảng 5 ngày |
| 4. Không dùng ML thì làm cách nào? | Gọi mọi đơn của khách từng bom hàng |
| 5. Đo thành công bằng gì? | Chi phí trên mỗi đơn, đo bằng thử nghiệm A/B |
| 6. Bị giới hạn bởi gì? | Tổng đài gọi được 2.000 cuộc mỗi ngày |

Không trả lời được câu 1 thì dừng lại. Một dự đoán không làm ai hành động khác đi thì vô giá trị, dù đúng tới đâu. Câu 4 cũng hay bị bỏ qua: một dòng `if` đạt 80% kết quả với 1% công sức thường là phiên bản đầu tiên đúng đắn.

## Nền tảng toán học

### Từ xác suất tới quyết định

Mô hình cho $p = P(y = 1 \mid \mathbf{x})$, xác suất đơn bị bom. Gọi hay không gọi? Cứ tính tiền mà quyết. So chi phí trung bình của hai lựa chọn:

$$
\begin{aligned}
C_{\mathrm{skip}} &= p\, c_b \\
C_{\mathrm{call}} &= c_g + (1 - e)\, p\, c_b
\end{aligned}
\tag{1}
$$

- $\mathbf{x}$: $(d)$, đặc trưng của đơn. Mọi thứ khác là một con số.
- $c_b$: tiền mất khi bị bom. $c_g$: tiền một cuộc gọi. $e$: tỉ lệ đơn sắp bom được cứu nhờ cuộc gọi, $0 < e \le 1$.

Nên gọi khi gọi rẻ hơn không gọi, tức là:

$$
p > t^* = \frac{c_g}{e\, c_b}
\tag{2}
$$

- $t^*$: ngưỡng tốt nhất, một con số từ 0 tới 1.

Với cuộc gọi 6 nghìn, mỗi đơn bom mất 60 nghìn, và gọi thì cứu được một nửa: $t^* = \frac{6}{0{,}5 \times 60} = 0{,}2$. Không phải 0,5! Ngưỡng đến từ **tiền**, không đến từ mô hình. Giá cước đổi thì chỉ cần sửa một con số.

Công thức (2) chỉ đúng khi $p$ là xác suất thật: trong các đơn được chấm 0,2 thì khoảng 20% phải bị bom. Tính chất này gọi là **calibration** (hiệu chuẩn). AUC không đo được nó, vì AUC chỉ quan tâm đơn nào xếp trên đơn nào. Phần code sẽ [đo nó và sửa lại](/lesson/thiet-ke-he-thong-ml?muc=xac-suat-lech-thi-sua-the-nao).

### Điểm trên giấy và điểm ngoài đời

**Offline metric** tính trên dữ liệu cũ: AUC, log loss, recall. Rẻ và nhanh, thử được hàng trăm phương án. **Online metric** đo trên khách thật: chi phí mỗi đơn, doanh thu. Đó mới là thứ công ty cần.

Hai loại này có thể ngược nhau. Mô hình gợi ý có AUC cao hơn có khi chỉ giỏi đoán những món khách đằng nào cũng mua. Vì vậy mỗi dự án nên chọn sẵn ba nhóm số:

- **Metric chính**: đúng một con số để ra quyết định, ví dụ chi phí mỗi đơn.
- **Guardrail**: những thứ không được phép xấu đi, ví dụ tỉ lệ đặt hàng, tốc độ, số khiếu nại.
- **Offline metric**: để lọc bớt ứng viên trước khi đem thử thật.

### A/B test: cách đáng tin nhất để biết có ích thật không

Chia ngẫu nhiên khách thành hai nhóm. Nhóm A dùng cách cũ, nhóm B dùng cách mới. Vì chia ngẫu nhiên, hai nhóm giống nhau ở mọi mặt khác, kể cả những mặt ta không nghĩ tới (mưa hay nắng đều rơi vào cả hai). Vậy chênh lệch chỉ còn hai khả năng: do thay đổi, hoặc do may rủi. [Kiểm định hai tỉ lệ](/lesson/thong-ke-suy-luan) tách hai khả năng đó:

$$
z = \frac{\hat{p}_B - \hat{p}_A}{\sqrt{\hat{p}(1 - \hat{p})\left(\frac{1}{n_A} + \frac{1}{n_B}\right)}},
\qquad
\hat{p} = \frac{k_A + k_B}{n_A + n_B}
\tag{3}
$$

- $n_A, n_B$: số người mỗi nhóm. $k_A, k_B$: số ca bom. $\hat{p}_A = k_A / n_A$, tương tự cho $B$. $\hat{p}$: tỉ lệ gộp cả hai nhóm. Tất cả là con số.

Đọc: "chênh lệch, chia cho mức dao động tự nhiên của chênh lệch". Nếu hai nhóm thật ra như nhau thì $\lvert z \rvert > 1{,}96$ chỉ xảy ra khoảng 5% số lần.

Cần bao nhiêu người? Phải tính **trước** khi chạy:

$$
n = \frac{\left(z_{1-\alpha/2} + z_{1-\beta}\right)^2 \left[p_0(1 - p_0) + p_1(1 - p_1)\right]}{\delta^2}
\tag{4}
$$

- $n$: số người *mỗi nhóm*. $p_0, p_1$: tỉ lệ cũ và tỉ lệ mong đợi. $\delta = p_1 - p_0$: mức thay đổi muốn phát hiện.
- $\alpha$ (đọc "an-pha"): tỉ lệ báo nhầm chấp nhận được, thường 5%. $1 - \beta$: **power**, xác suất phát hiện được khi có thay đổi thật, thường 80%. Với hai số đó, tổng trong ngoặc tròn là $1{,}96 + 0{,}84 = 2{,}80$.

Để ý mẫu số là $\delta^2$. Muốn thấy thay đổi nhỏ bằng một nửa thì cần gấp **bốn** lần số người. Sản phẩm ít khách thì không đo nổi cải thiện 1%, nên hãy thử những thay đổi lớn.

### Tính sẵn hay tính ngay?

**Batch**: chấm điểm hàng loạt theo lịch, lưu kết quả vào bảng. Giống nấu sẵn một nồi cơm. **Online**: khách hỏi tới đâu tính tới đó. Giống nấu theo từng phần gọi món.

| | Batch | Online |
|---|---|---|
| Phải dựng gì | Một công việc chạy theo lịch | Một dịch vụ chạy 24/7, có người trực |
| Dữ liệu mới tới mức nào | Của lần chạy trước | Của giây này |
| Lúc dùng nhanh cỡ nào | Đọc bảng, vài mili giây | Lấy đặc trưng rồi chạy mô hình |
| Phí phạm ở đâu | Chấm cả người không quay lại | Trả tiền máy cả lúc vắng |
| Hợp với | Email gợi ý, dự báo tồn kho | Gian lận thẻ, tìm kiếm, chatbot |

Tự hỏi: *dự đoán cũ đi một ngày thì mất bao nhiêu giá trị?* Đơn hàng hôm nay mai mới giao, nên cứ mỗi giờ chạy batch một lần là đủ. Hãy chọn cách đơn giản nhất còn đáp ứng được.

Nếu buộc phải làm online, hãy chia ngân sách thời gian. Việc nối tiếp thì cộng lại, việc làm song song thì lấy cái chậm nhất:

$$
T = T_{\mathrm{net}} + \max_{j} T_{\mathrm{feat}, j} + T_{\mathrm{model}} + T_{\mathrm{rule}}
\tag{5}
$$

- $T_{\mathrm{net}}$: đường truyền. $T_{\mathrm{feat}, j}$: lấy nhóm đặc trưng thứ $j$. $T_{\mathrm{model}}$: chạy mô hình. $T_{\mathrm{rule}}$: các quy tắc sau đó. Tính bằng mili giây.

Khách chờ được 100 mili giây thì phần của mô hình thường chỉ còn 20 tới 30. Đó là một điều kiện chọn mô hình quan trọng ngang độ chính xác.

### Chỉ dùng những gì đã biết lúc đó

Đặc trưng "khách này từng bom mấy lần" được dùng ở hai nơi. Lúc huấn luyện, phải lấy giá trị **tại thời điểm từng đơn cũ được đặt**. Lúc phục vụ, phải lấy giá trị **mới nhất**, trong vài mili giây. **Feature store** (kho đặc trưng) lo cả hai từ một định nghĩa duy nhất.

Quy tắc bắt buộc khi tạo dữ liệu huấn luyện, tên là **point-in-time correctness** (đúng tại thời điểm):

$$
\mathbf{x}_i = g\left(\{\, r : \tau_r < t_i \,\}\right)
\tag{6}
$$

- $t_i$: lúc phải ra dự đoán cho mẫu $i$. $\tau_r$ (đọc "tau"): lúc hệ thống **biết được** bản ghi $r$. $g$: hàm tính đặc trưng. $\mathbf{x}_i$: $(d)$.

Chỗ dễ sai nhất là lẫn hai mốc thời gian. Đơn đặt ngày 1 bị bom, nhưng tới ngày 6 hệ thống mới biết. Dự đoán cho đơn ngày 3 không được dùng thông tin đó, dù trong bảng dữ liệu cũ nó nằm sờ sờ trước mắt.

## Trực quan hóa và video

![Trái: hai kiến trúc cùng dùng một kho đặc trưng. Đường batch chạy theo lịch, ghi điểm vào bảng để ứng dụng đọc. Đường online nhận yêu cầu, lấy đặc trưng mới nhất, chạy mô hình rồi trả kết quả. Phải: chi phí mỗi đơn theo ngưỡng gọi điện, thấp nhất quanh ngưỡng 0,2 và tăng dần ở hai phía.](/images/kien-truc-batch-va-online.svg)

**Tự thử:**

1. Ở hình phải, hai đầu của đường cong ứng với cách làm nào? Vì sao gọi tất cả lại đắt hơn không gọi ai?
2. Theo (2), nếu tổng đài tự động làm giá cuộc gọi giảm một nửa, đáy của đường cong dời về đâu?
3. Ở hình trái, tìm chỗ mà hai đường có thể tính cùng một đặc trưng theo hai cách khác nhau. Lỗi hay nấp ở đó.

````solution title="Đáp án phần Tự thử"
**Câu 1.** Đầu trái, ngưỡng 0, là gọi tất cả. Đầu phải, ngưỡng 1, là không gọi ai. Chỉ khoảng 12% số đơn bị bom, nên gọi tất cả thì mỗi cuộc cứu được trung bình $0{,}12 \times 0{,}5 \times 60 = 3{,}6$ nghìn mà tốn 6 nghìn. Phần lớn là gọi cho những khách đằng nào cũng nhận hàng.

**Câu 2.** $t^* = \frac{3}{0{,}5 \times 60} = 0{,}1$. Đáy dời sang trái: gọi rẻ hơn thì nên gọi nhiều người hơn.

**Câu 3.** Ở hai mũi tên đi ra từ kho đặc trưng. Nếu không có kho chung, đường batch tính bằng SQL trên toàn bộ lịch sử, còn đường online tính bằng code của ứng dụng. Chỉ cần khác nhau một chi tiết, như múi giờ hay có đếm đơn bị hủy hay không, là mô hình nhận một con số nó chưa từng thấy lúc học.
````

```video
{
  "title": "Ý nghĩa kiểm định thống kê, AB test và p value - Lý thuyết và mô phỏng bằng Python",
  "source": "Nguyen Ha DS",
  "youtubeId": "VplBN_85iyA",
  "searchQuery": "Nguyen Ha DS Ý nghĩa kiểm định thống kê, AB test và p value - Lý thuyết và mô phỏng bằng Python",
  "length": "2:01:55",
  "lang": "vi",
  "note": "Kiểm định, A/B test và p-value bằng tiếng Việt, có mô phỏng bằng Python."
}
```

```video
{
  "title": "REVIEW SÁCH THIẾT KẾ HỆ THỐNG HỌC MÁY CỦA HUYỀN CHIP CHO AI VÀ ML",
  "source": "Anh cốt đơ Review",
  "youtubeId": "G9OejbCVy90",
  "searchQuery": "Anh cốt đơ Review REVIEW SÁCH THIẾT KẾ HỆ THỐNG HỌC MÁY CỦA HUYỀN CHIP CHO AI VÀ ML",
  "length": "5:36",
  "lang": "vi",
  "note": "Giới thiệu nhanh cuốn sách của Chip Huyen về thiết kế hệ thống ML."
}
```

```video
{
  "title": "NLP-OSS: Invited Talk by Chip Huyen - Principles of Good Machine Learning Systems Design",
  "source": "NLP OSS",
  "youtubeId": "Su5f-HGcmC4",
  "searchQuery": "NLP OSS NLP-OSS: Invited Talk by Chip Huyen - Principles of Good Machine Learning Systems Design",
  "length": "54:32",
  "lang": "en",
  "note": "Chính Chip Huyen nói về các nguyên tắc thiết kế."
}
```

```video
{
  "title": "What is a Feature Store for Machine Learning?",
  "source": "Hopsworks",
  "youtubeId": "DESBDukN9gw",
  "searchQuery": "Hopsworks What is a Feature Store for Machine Learning",
  "length": "4:24",
  "lang": "en",
  "note": "Feature store là gì, trong 4 phút."
}
```

```video
{
  "title": "ML System Design Question - Create an ETA System for Maps (Full mock interview)",
  "source": "Aced (formerly Exponent)",
  "youtubeId": "l-2m6YXlEjM",
  "searchQuery": "Aced (formerly Exponent) ML System Design Question - Create an ETA System for Maps (Full mock interview)",
  "length": "56:20",
  "lang": "en",
  "note": "Một buổi phỏng vấn thử: thiết kế hệ thống đoán giờ tới nơi cho bản đồ."
}
```

## Code thực hành

### Chọn ngưỡng theo tiền

Dữ liệu mô phỏng 40.000 đơn. Ta so các cách làm bằng cùng một thước đo: chi phí trung bình mỗi đơn theo (1).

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

Ba điều đáng nhớ:

- Ngưỡng 0,5 mặc định chỉ gọi 2% số đơn và bỏ lỡ phần lớn lợi ích. Nó còn **thua** một dòng `if` không cần ML.
- Hai mô hình có AUC bằng nhau. Nhưng với cùng ngưỡng 0,2, bản `class_weight="balanced"` đắt hơn cả việc không làm gì. Nó đẩy mọi xác suất lên cao, nên công thức (2) hết đúng.
- Ngưỡng theo F1 tình cờ gần tốt nhất ở đây. Đổi giá cuộc gọi thành 15 nghìn thì ngưỡng theo tiền nhảy lên 0,5, còn ngưỡng F1 đứng yên, vì nó không biết gì về tiền. Bạn sửa `C_CALL` rồi chạy lại xem.

### Xác suất lệch thì sửa thế nào?

Muốn biết xác suất có đáng tin không, chia đơn thành vài nhóm theo điểm, rồi so **điều mô hình nói** với **tỉ lệ bom thật** của từng nhóm. Lệch thì không phải học lại từ đầu. Chỉ cần học thêm một hàm nhỏ, đổi điểm cũ thành xác suất mới. Có hai cách hay dùng:

- **Platt scaling:** hồi quy logistic với đúng một đặc trưng, chính là điểm của mô hình trước khi qua sigmoid. Chỉ có hai tham số nên ít dữ liệu vẫn dùng được.
- **Isotonic regression:** một đường bậc thang chỉ được đi lên, cao thấp ra sao thì tùy dữ liệu. Nó sửa được cả những kiểu lệch mà hai tham số không tả nổi, đổi lại cần khoảng một nghìn mẫu trở lên, ít hơn thì dễ học vẹt.

Cả hai đều phải học trên những đơn mà mô hình **chưa thấy lúc huấn luyện**. Ở đây ta dùng tập validation để sửa bản `balanced`:

```python tiep title="Hiệu chuẩn bản balanced bằng Platt và isotonic"
from sklearn.isotonic import IsotonicRegression

z = model.decision_function(X)  # điểm trước sigmoid, shape: (n,)
platt = LogisticRegression().fit(z[valid].reshape(-1, 1), y[valid])
steps = IsotonicRegression(out_of_bounds="clip").fit(z[valid], y[valid])

versions = {
    "chưa sửa": model.predict_proba(X[test])[:, 1],
    "Platt": platt.predict_proba(z[test].reshape(-1, 1))[:, 1],
    "isotonic": steps.predict(z[test]),
}
for name, p in versions.items():
    print(f"{name}: AUC {roc_auc_score(yt, p):.2f}, "
          f"ngưỡng {t_star:.1f} tốn {cost(p > t_star, yt):.2f} mỗi đơn")
    group = np.digitize(p, [0.1, 0.2, 0.4])  # 4 nhóm điểm, từ thấp tới cao
    said = [p[group == g].mean() for g in range(4)]
    real = [yt[group == g].mean() for g in range(4)]
    print("  mô hình nói", *(f"{value:4.0%}" for value in said))
    print("  bom thật   ", *(f"{value:4.0%}" for value in real))
```

```output
chưa sửa: AUC 0.77, ngưỡng 0.2 tốn 8.67 mỗi đơn
  mô hình nói   8%  16%  30%  59%
  bom thật      0%   2%   5%  19%
Platt: AUC 0.77, ngưỡng 0.2 tốn 6.15 mỗi đơn
  mô hình nói   5%  14%  27%  54%
  bom thật      5%  13%  27%  55%
isotonic: AUC 0.77, ngưỡng 0.2 tốn 6.15 mỗi đơn
  mô hình nói   6%  14%  25%  54%
  bom thật      5%  14%  26%  51%
```

Bản chưa sửa nói 30% ở nhóm thứ ba mà thực tế chỉ 5%, nên ngưỡng 0,2 gọi nhầm hàng loạt. Sửa xong, hai hàng số gần như trùng nhau và chi phí từ 8,67 về 6,15, dù mô hình bên trong vẫn y nguyên. AUC không đổi vì thứ tự các đơn gần như không đổi.

Trong thực tế, bạn dùng `CalibratedClassifierCV` của scikit-learn: nó có sẵn cả hai cách và tự chia dữ liệu. Mạng nơ-ron lớn cũng hay tự tin quá mức. Cách sửa quen thuộc ở đó là **temperature scaling**, tức Platt rút gọn còn một tham số: chia mọi logit cho cùng một số $T$, chọn $T$ trên tập validation.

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
enough = sample_size(0.12, 0.108)  # đủ để thấy 12% giảm còn 10,8%
for name, p1, size in (("có cải thiện, đủ mẫu", 0.108, enough),
                       ("có cải thiện, 1/4 mẫu", 0.108, enough // 4),
                       ("không khác gì, đủ mẫu", 0.12, enough)):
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
có cải thiện, đủ mẫu  : 79.8% số lần có p-value < 0,05
có cải thiện, 1/4 mẫu : 29.3% số lần có p-value < 0,05
không khác gì, đủ mẫu : 5.1% số lần có p-value < 0,05
```

Mô phỏng xác nhận công thức: đủ mẫu thì phát hiện được khoảng 80% số lần. Với một phần tư số mẫu, hơn hai phần ba số thí nghiệm bỏ lỡ một cải thiện **có thật**. Vậy "không có ý nghĩa thống kê" không đồng nghĩa với "không có tác dụng". Hàng cuối là tỉ lệ báo nhầm, đúng khoảng 5% như đã chọn.

### Ghép đặc trưng đúng thời điểm

Mỗi khách có một thói quen bom hàng mà ta không thấy. Ta tính "tỉ lệ bom của khách" theo hai cách: gộp cả bảng, và chỉ dùng những gì đã biết trước lúc đặt đơn. Hàm `merge_asof` của pandas làm đúng việc thứ hai: với mỗi đơn, nó tìm bản ghi gần nhất **trước đó**.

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

AUC 0,91 là ảo. Cột `leaky` của khách này bằng 0,83 ngay từ đơn đầu tiên, khi chưa ai biết gì về họ. Con số thật là 0,69, và đó cũng là thứ bạn sẽ thấy khi chạy thật.

Để ý đơn thứ hai, đặt ngày 25/1: đơn đầu đã bị bom, nhưng `seen` vẫn trống, vì mới 4,5 ngày và kết quả chưa về. Nếu ghép theo ngày đặt thay cho ngày biết, đặc trưng đã rò rỉ mà nhìn qua vẫn rất hợp lý.

## Bẫy thường gặp trong production

### Ngày nào cũng ngó kết quả A/B test

Mức 5% báo nhầm chỉ đúng khi bạn nhìn **một lần**, ở cỡ mẫu đã định trước. Nhìn mỗi ngày rồi dừng ngay khi thấy đẹp là cho may rủi nhiều cơ hội:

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

Tỉ lệ báo nhầm tăng hơn bốn lần: cứ năm thay đổi vô dụng thì một cái được ăn mừng. Hãy chốt cỡ mẫu và ngày đọc kết quả từ đầu. Cần dừng sớm thật thì dùng phương pháp dành riêng cho việc đó (sequential testing). Riêng các guardrail thì vẫn xem hằng ngày, để dừng khi có hại rõ rệt.

### Mô hình tự làm bẩn nhãn của mình

Đơn rủi ro cao được gọi điện, và một nửa giao thành công. Trong dữ liệu mới, chúng mang nhãn "không bom". Huấn luyện lại, mô hình học rằng đơn rủi ro thật ra an toàn, rồi ngừng gọi, rồi bom hàng tăng trở lại. Đây là **feedback loop** (vòng lặp phản hồi). Cách phòng: giữ một nhóm ngẫu nhiên nhỏ, 1 tới 5%, không bao giờ can thiệp để có nhãn sạch, và ghi lại đã làm gì với từng đơn.

### Đạt chỉ tiêu bằng cách ăn gian

Tổng đài được giao chỉ tiêu "giảm số đơn bom". Cách rẻ nhất để đạt là từ chối mọi khách mới. Chỉ tiêu đẹp lên, doanh thu đi xuống. Mỗi metric chính phải đi kèm một guardrail chặn đúng cách ăn gian dễ thấy nhất của nó.

### Chia nhóm A/B theo sai đơn vị

Chia ngẫu nhiên theo **đơn hàng** thì cùng một khách lúc bị gọi, lúc không. Khách đã bị gọi sẽ cẩn thận hơn ở đơn sau, kể cả đơn thuộc nhóm A, nên chênh lệch bị pha loãng. Hãy chia theo khách hàng, và tính toán cũng theo khách hàng.

### Hai bản code cho một đặc trưng

Người làm dữ liệu viết "tỉ lệ bom 30 ngày" bằng pandas. Người làm backend viết lại bằng Java, tính theo giờ UTC thay cho giờ Việt Nam. Không có lỗi nào, chỉ là mô hình nhận con số hơi khác lúc học. Chuyện này gọi là **training-serving skew**, rất khó thấy. Hãy dùng chung một định nghĩa, hoặc ghi lại đặc trưng lúc phục vụ rồi mỗi ngày so với giá trị tính lại.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "auc-tang-tien-khong",
    "prompt": "Mô hình mới có AUC 0,86, mô hình cũ 0,82. A/B test đủ mẫu cho thấy chi phí mỗi đơn **tăng**. Nhóm vừa thêm `class_weight=\"balanced\"` và giữ nguyên ngưỡng 0,2. Giải thích hợp lý nhất?",
    "options": [
      { "text": "A/B test làm sai ở đâu đó, vì AUC cao hơn thì chi phí phải thấp hơn", "explanation": "AUC chỉ đo thứ tự. Chi phí phụ thuộc vào thứ tự **và** ngưỡng, nên hai số có thể ngược chiều." },
      { "text": "Trọng số lớp đẩy mọi xác suất lên cao, nên ngưỡng 0,2 gọi quá nhiều đơn", "explanation": "Đúng. Xác suất không còn thật nên công thức (2) mất hiệu lực. Bỏ trọng số lớp, hoặc hiệu chuẩn lại trên tập validation.", "correct": true },
      { "text": "Mô hình mới học vẹt dữ liệu cũ, nên gặp đơn mới thì đoán sai nhiều", "explanation": "AUC 0,86 đo trên dữ liệu chưa thấy và cao hơn bản cũ. Dấu hiệu ở đây là số cuộc gọi tăng vọt, vì thang xác suất đã đổi." }
    ]
  },
  {
    "id": "batch-hay-online",
    "prompt": "Ứng dụng gửi một email mỗi sáng thứ Hai, gợi ý 5 khóa học cho từng học viên. Nên bắt đầu với kiến trúc nào?",
    "options": [
      { "text": "API online trên GPU, để gợi ý luôn mới nhất", "explanation": "Email được soạn một lần mỗi tuần. Trả tiền cho API chạy 24/7 không mang lại gì." },
      { "text": "Batch chạy tối Chủ nhật, ghi kết quả vào bảng", "explanation": "Đúng. Danh sách người nhận đã biết trước, và dự đoán cũ vài giờ gần như không mất giá trị. Batch rẻ, dễ chạy lại, dễ kiểm tra trước khi gửi.", "correct": true },
      { "text": "Cập nhật liên tục sau mỗi lượt bấm", "explanation": "Phức tạp nhất trong ba cách, mà kết quả chỉ dùng một lần mỗi tuần." }
    ]
  },
  {
    "id": "auc-qua-dep",
    "prompt": "Đặc trưng \"số đơn bom của khách trong 90 ngày\" giúp AUC trên dữ liệu cũ đạt 0,97. Đem chạy thật thì còn 0,71. Kiểm tra gì trước?",
    "options": [
      { "text": "Đặc trưng có lỡ tính cả kết quả của chính đơn đó và các đơn sau không", "explanation": "Đúng. Đây là dấu hiệu điển hình của việc vi phạm (6). Tính lại đặc trưng cho vài đơn cũ, chỉ dùng bản ghi đã biết trước lúc đặt, rồi so.", "correct": true },
      { "text": "Mô hình có quá đơn giản so với dữ liệu thật, nên cần thêm cây không", "explanation": "Mô hình đơn giản sẽ kém ở cả hai nơi. Khoảng cách lớn giữa hai nơi gợi ý rằng đầu vào khác nhau." },
      { "text": "Máy chủ có dùng loại CPU khác, nên kết quả làm tròn khác đi không", "explanation": "Khác biệt làm tròn giữa các CPU rất nhỏ, không làm AUC mất 0,26." }
    ]
  },
  {
    "id": "it-nguoi-dung",
    "prompt": "Công ty có 3.000 đơn mỗi tháng. Bạn muốn A/B test một mô hình dự kiến giảm tỉ lệ bom từ 12% xuống 11,4%. Đánh giá nào đúng?",
    "options": [
      { "text": "Cứ chạy một tháng rồi chọn nhóm có số đẹp hơn, vì có số liệu vẫn hơn không", "explanation": "Với 1.500 đơn mỗi nhóm, chênh lệch dao động tự nhiên khoảng 1,2 điểm phần trăm, gấp đôi mức cần đo. Kết quả gần như tung đồng xu." },
      { "text": "Hạ mức báo nhầm xuống 1% cho chắc, như vậy cần ít đơn hơn", "explanation": "$\\alpha$ nhỏ hơn làm cỡ mẫu cần thiết **tăng lên**, khiến vấn đề nặng thêm." },
      { "text": "Cần khoảng 45.000 đơn mỗi nhóm, nên hãy thử thay đổi có tác động lớn hơn", "explanation": "Đúng. Với 3.000 đơn mỗi tháng thì phải chạy khoảng hai năm rưỡi. Hãy tìm cách can thiệp mạnh hơn, hoặc một metric ít nhiễu hơn.", "correct": true }
    ]
  }
]
```

### Bài tập

Trước khi đọc kết quả A/B test, phải kiểm tra hai nhóm có được chia đúng tỉ lệ không. Lệch tỉ lệ (**sample ratio mismatch**) báo hiệu lỗi ghi log hoặc lỗi chia nhóm, và khi đó mọi kết luận đều phải bỏ. Dùng kiểm định chi bình phương:

$$
\chi^2 = \sum_{g=1}^{G} \frac{(O_g - E_g)^2}{E_g}
$$

- $\mathbf{O}$: $(G)$, số người đếm được ở mỗi nhóm. $\mathbf{E}$: $(G)$, số người đáng lẽ phải có. $\chi^2$ (đọc "khi bình phương"): một con số, càng lớn càng lệch. Nó có $G - 1$ [bậc tự do](/lesson/thong-ke-suy-luan?muc=khi-chi-co-vai-mau-phan-phoi-t): biết tổng số người và $G - 1$ nhóm đầu thì nhóm cuối không còn tự do nữa.

Viết `check_ratio(counts, design)` trả về p-value. Dừng thí nghiệm nếu p-value dưới 0,001. Thử với (50.100, 49.900), (50.300, 49.000), và thiết kế 90/10 cho ra (90.200, 9.800).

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

Luyện thêm:

- Viết code có máy chấm: [kiểm định hai tỉ lệ](/practice/kiem-dinh-hai-ti-le), [số khách cần có](/practice/so-khach-can-co), [chia tập bằng hash](/practice/chia-tap-bang-hash), [độ hiệu chỉnh](/practice/do-hieu-chinh).
- [Bộ đề ước lượng hệ thống](/problems/uoc-luong-he-thong): những phép nhẩm hay gặp khi phỏng vấn thiết kế.

Bản thiết kế đã có. Bài [pipeline và theo dõi thí nghiệm](/lesson/pipeline-va-experiment-tracking) biến nó thành một quy trình chạy lại được, không cần ai nhớ các bước.
