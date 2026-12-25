## Trực giác

Nhóm bạn đổi màu nút "Mua ngay" từ xám sang cam. Tuần đầu, trong 2.000 người thấy nút xám có 100 người bấm, tức 5,0%. Trong 2.000 người thấy nút cam có 118 người bấm, tức 5,9%. Sếp hỏi: đổi luôn chứ?

Trước khi trả lời, hãy tưởng tượng hai nhóm **cùng thấy nút xám**. Hai nhóm người khác nhau thì số lượt bấm cũng khác nhau, 100 và 118 cũng được, 107 và 96 cũng được. Vậy chênh lệch 0,9 điểm phần trăm kia là nhờ màu cam, hay chỉ là may?

**Thống kê suy luận** (inferential statistics) là bộ công cụ để trả lời những câu như thế. Bạn chỉ thấy một mẫu nhỏ, nhưng phải nói điều gì đó về toàn bộ khách hàng, và phải nói kèm **mức độ chắc chắn**.

Người làm ML gặp câu hỏi này mỗi ngày dưới dạng khác: mô hình mới đúng 91,2%, mô hình cũ 90,8%, trên 1.000 mẫu kiểm tra. Có thật là mới hơn cũ không? Đọc xong bài này bạn sẽ thấy câu trả lời là "chưa đủ bằng chứng", và biết cần bao nhiêu mẫu thì đủ.

```video
{
  "title": "Khoảng tin cậy (confidence interval) là gì? | Phân Tích Thống Kê 15 | Learn to do SCIENCE",
  "source": "Learn to do SCIENCE",
  "youtubeId": "cr9QjU0yDt0",
  "searchQuery": "Learn to do SCIENCE Khoảng tin cậy (confidence interval) là gì Phân Tích Thống Kê 15 Learn to do SCIENCE",
  "length": "15:16",
  "lang": "vi",
  "note": "Khoảng tin cậy là gì, giảng chậm và kỹ bằng tiếng Việt."
}
```

## Nền tảng toán học

### Mẫu, tổng thể và sai số chuẩn

- **Tổng thể:** mọi khách hàng, kể cả người chưa tới. Có một tỉ lệ bấm thật $p$ mà bạn không bao giờ biết.
- **Mẫu:** $n$ người bạn quan sát được. Từ đó tính ra ước lượng $\hat{p}$.

Mỗi lần lấy mẫu sẽ ra một $\hat{p}$ khác. Độ dao động của ước lượng qua các lần lấy mẫu gọi là **sai số chuẩn** (standard error, viết tắt SE). Với trung bình của $n$ giá trị độc lập có độ lệch chuẩn $s$:

$$
\text{SE} = \frac{s}{\sqrt{n}}
$$

Với tỉ lệ, mỗi người là một biến Bernoulli nên $s = \sqrt{\hat{p}(1 - \hat{p})}$:

$$
\text{SE} = \sqrt{\frac{\hat{p}(1-\hat{p})}{n}}
$$

Nút xám: $\sqrt{0{,}05 \times 0{,}95 / 2000} \approx 0{,}49$ điểm phần trăm. Đừng nhầm hai khái niệm: độ lệch chuẩn nói **từng người** khác nhau bao nhiêu, sai số chuẩn nói **con số trung bình của bạn** lung lay bao nhiêu. Thêm dữ liệu làm cái sau nhỏ đi, còn cái trước thì không.

### Khoảng tin cậy

Theo định lý giới hạn trung tâm, ước lượng dao động quanh giá trị thật theo hình chuông, và 95% số lần nằm trong khoảng 1,96 lần sai số chuẩn. Vậy **khoảng tin cậy 95%** (confidence interval) là

$$
\hat{p} \pm 1{,}96 \cdot \text{SE} \tag{1}
$$

Nút xám: $5{,}0\% \pm 1{,}0\%$, tức từ 4,0% tới 6,0%.

**Cách hiểu đúng:** nếu lặp lại cả cuộc khảo sát rất nhiều lần và mỗi lần tính một khoảng, thì khoảng 95% số khoảng đó chứa giá trị thật. Con số 95% nói về **phương pháp**, không nói về riêng khoảng bạn đang cầm. Trong đời thường, cứ hiểu là "đây là những giá trị còn hợp lý với dữ liệu" thì không sai xa.

### Kiểm định giả thuyết

Cách nghĩ giống phiên tòa: coi bị cáo vô tội cho tới khi bằng chứng đủ mạnh.

1. **Giả thuyết không** $H_0$: không có gì đặc biệt, hai nút như nhau. Mọi chênh lệch là do may.
2. Đo xem chênh lệch quan sát được **bất thường tới mức nào** nếu $H_0$ đúng.
3. Quá bất thường thì bác bỏ $H_0$.

Con số ở bước 2 là **p-value**: xác suất thấy kết quả **ít nhất cực đoan như thế này**, nếu $H_0$ đúng. Quy ước phổ biến là bác bỏ khi p-value nhỏ hơn $\alpha = 0{,}05$.

So hai tỉ lệ thì tính như sau. Nếu $H_0$ đúng, gộp cả hai nhóm lại để ước lượng tỉ lệ chung $\hat{p} = \frac{100 + 118}{4000} = 0{,}0545$:

$$
\begin{aligned}
\text{SE} &= \sqrt{\hat{p}(1 - \hat{p})\left(\frac{1}{n_1} + \frac{1}{n_2}\right)} \approx 0{,}00718 \\[0.9em]
z &= \frac{\hat{p}_2 - \hat{p}_1}{\text{SE}} = \frac{0{,}009}{0{,}00718} \approx 1{,}25
\end{aligned}
$$

Chênh lệch chỉ cách 0 có 1,25 lần sai số chuẩn. Tra phân phối chuẩn, p-value hai phía khoảng 0,21: hai nút giống hệt nhau cũng tạo ra chênh lệch cỡ này trong một phần năm số lần. **Chưa đủ bằng chứng.**

Chú ý cách nói. "Chưa đủ bằng chứng là khác nhau" khác xa "đã chứng minh là giống nhau". Có thể màu cam tốt hơn thật, chỉ là mẫu chưa đủ lớn để thấy.

```video
{
  "title": "Ý nghĩa thống kê và giá trị P rất đơn giản và dễ hiểu | Phân Tích Thống Kê 16 | Learn to do SCIENCE",
  "source": "Learn to do SCIENCE",
  "youtubeId": "kAH-8JzGAEQ",
  "searchQuery": "Learn to do SCIENCE Ý nghĩa thống kê và giá trị P rất đơn giản và dễ hiểu Phân Tích Thống Kê 16 Learn to do SCIENCE",
  "length": "20:53",
  "lang": "vi",
  "note": "Ý nghĩa của giá trị p, kèm những cách hiểu sai thường gặp."
}
```

### Hai kiểu sai lầm và cỡ mẫu

| | $H_0$ đúng (không khác) | $H_0$ sai (có khác thật) |
|---|---|---|
| Bác bỏ $H_0$ | **sai lầm loại I**, xác suất $\alpha$ | đúng, xác suất $1 - \beta$ |
| Không bác bỏ | đúng | **sai lầm loại II**, xác suất $\beta$ |

Loại I là báo động giả. Loại II là bỏ lỡ một cải tiến có thật. Số $1 - \beta$ gọi là **lực kiểm định** (power), thường đặt mục tiêu 80%.

Muốn phát hiện được chênh lệch $\delta$ giữa hai tỉ lệ quanh mức $p$, mỗi nhóm cần khoảng:

$$
n \approx \frac{2\,(z_{\alpha/2} + z_\beta)^2\,p(1-p)}{\delta^2} \approx \frac{16\,p(1-p)}{\delta^2} \tag{2}
$$

Số 16 ứng với $\alpha = 0{,}05$ và lực 80%, vì $2(1{,}96 + 0{,}84)^2 \approx 15{,}7$. Với $p = 0{,}05$ và $\delta = 0{,}009$: cần khoảng 9.400 người **mỗi nhóm**, gần gấp năm lần số người đã có. Để ý $\delta^2$ nằm dưới mẫu: muốn thấy chênh lệch nhỏ bằng một nửa thì cần gấp **bốn** dữ liệu.

### Bootstrap: khi không có công thức

Muốn khoảng tin cậy cho trung vị, cho F1, cho AUC thì công thức rất rối. **Bootstrap** thay công thức bằng máy tính. Ý tưởng: coi mẫu đang có như một tổng thể thu nhỏ, rút lại từ nó $n$ phần tử **có hoàn lại**, tính con số cần quan tâm, lặp vài nghìn lần. Lấy phân vị 2,5 và 97,5 của các kết quả làm khoảng tin cậy.

### Kiểm định nhiều lần

Kiểm định 20 đặc trưng hoàn toàn vô dụng ở mức 0,05. Xác suất có ít nhất một cái "có ý nghĩa" là $1 - 0{,}95^{20} \approx 64\%$. Thử càng nhiều, càng chắc chắn tìm thấy thứ không có thật.

Cách sửa đơn giản nhất là **Bonferroni**: thử $m$ lần thì đòi p-value nhỏ hơn $\alpha / m$. Nó khắt khe nhưng an toàn. Khi thử hàng nghìn giả thuyết, người ta dùng Benjamini–Hochberg để kiểm soát tỉ lệ phát hiện giả.

## Trực quan hóa và video

![Trái: 40 khoảng tin cậy 95% từ 40 mẫu khác nhau, đường đứng là giá trị thật, hai khoảng trượt ra ngoài. Phải: phân phối của chênh lệch khi hai nút như nhau, vùng tô màu ở hai đuôi ngoài 0,9 điểm phần trăm là p-value 0,21.](/images/khoang-tin-cay-va-p-value.svg)

Hình trái là định nghĩa của khoảng tin cậy: giá trị thật đứng yên, khoảng tin cậy mới là thứ chạy qua chạy lại. Hình phải là định nghĩa của p-value: diện tích phần đuôi, tính trong một thế giới **giả định** là không có khác biệt.

```video
{
  "title": "p-values: What they are and how to interpret them",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "vemZtEM63GY",
  "searchQuery": "StatQuest with Josh Starmer p-values: What they are and how to interpret them",
  "length": "11:21",
  "lang": "en",
  "note": "p-value từng bước với ví dụ về thuốc."
}
```

```video
{
  "title": "Confidence Intervals, Clearly Explained!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "TqOeMYtOc1w",
  "searchQuery": "StatQuest with Josh Starmer Confidence Intervals, Clearly Explained",
  "length": "6:42",
  "lang": "en",
  "note": "Khoảng tin cậy dựng bằng bootstrap, rất dễ hình dung."
}
```

```video
{
  "title": "Bootstrapping Main Ideas!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "Xz0x-8-cgaQ",
  "searchQuery": "StatQuest with Josh Starmer Bootstrapping Main Ideas",
  "length": "9:27",
  "lang": "en",
  "note": "Ý tưởng chính của bootstrap trong chín phút."
}
```

```video
{
  "title": "Statistical Power, Clearly Explained!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "Rsc5znwR5FA",
  "searchQuery": "StatQuest with Josh Starmer Statistical Power, Clearly Explained",
  "length": "8:19",
  "lang": "en",
  "note": "Lực kiểm định và cách tránh làm thí nghiệm với mẫu quá nhỏ."
}
```

## Code thực hành

### Kiểm định A/B, hai cách

```python title="Nút cam có thật sự tốt hơn?"
import math
import numpy as np


def z_test(a: int, n_a: int, b: int, n_b: int) -> tuple[float, float]:
    """So hai tỉ lệ a/n_a và b/n_b. Trả về (z, p-value hai phía)."""
    p = (a + b) / (n_a + n_b)
    se = math.sqrt(p * (1 - p) * (1 / n_a + 1 / n_b))
    z = (b / n_b - a / n_a) / se
    return z, math.erfc(abs(z) / math.sqrt(2))     # diện tích hai đuôi


z, p = z_test(100, 2000, 118, 2000)
print(f"Công thức: z = {z:.2f}, p-value = {p:.3f}")

# Kiểm định hoán vị: xáo nhãn xám/cam, xem chênh lệch do may lớn cỡ nào
rng = np.random.default_rng(0)
bam_xam = rng.hypergeometric(218, 4000 - 218, 2000, size=100_000)
chenh = np.abs((218 - bam_xam) - bam_xam)
print(f"Xáo nhãn 100.000 lần: p-value = {(chenh >= 18).mean():.3f}")
print("Cỡ mẫu cần mỗi nhóm:", round(16 * 0.05 * 0.95 / 0.009**2))
```

```output
Công thức: z = 1.25, p-value = 0.210
Xáo nhãn 100.000 lần: p-value = 0.236
Cỡ mẫu cần mỗi nhóm: 9383
```

**Kiểm định hoán vị** (permutation test) là cách dễ hiểu nhất: nếu màu nút không quan trọng, thì dán nhãn "xám" và "cam" cho ai cũng như nhau. Vậy cứ xáo nhãn thật nhiều lần, xem chênh lệch 18 lượt bấm có hiếm không. Hàm `hypergeometric` làm việc xáo đó một lần cho gọn: rút 2.000 người từ 4.000 người, đếm xem trúng bao nhiêu trong 218 người đã bấm.

### Hai mô hình, mô hình nào hơn?

```python title="Bootstrap để so hai mô hình trên cùng tập kiểm tra"
import numpy as np

rng = np.random.default_rng(0)
n = 1000
cu_dung = rng.random(n) < 0.90                  # mô hình cũ đúng câu nào
doi = rng.random(n) < 0.08                      # mô hình mới khác ở 8% câu
moi_dung = np.where(doi, rng.random(n) < 0.95, cu_dung)

print(f"Cũ {cu_dung.mean():.1%}, mới {moi_dung.mean():.1%}")
hieu = moi_dung.astype(float) - cu_dung         # so từng câu một
i = rng.integers(0, n, size=(5000, n))          # rút lại có hoàn lại
lap = hieu[i].mean(axis=1)
thap, cao = np.percentile(lap, [2.5, 97.5])
print(f"Chênh lệch, khoảng tin cậy 95%: [{thap:+.1%}, {cao:+.1%}]")
```

```output
Cũ 90.4%, mới 90.7%
Chênh lệch, khoảng tin cậy 95%: [-0.4%, +1.0%]
```

Khoảng này chứa cả số 0, nên chưa thể nói mô hình mới hơn, dù con số của nó cao hơn. Đúng như câu chuyện 91,2% với 90,8% ở đầu bài.

Hai mô hình được chấm trên **cùng** các câu hỏi, nên phải rút lại theo câu và lấy hiệu từng câu. So hai khoảng tin cậy riêng lẻ sẽ kém nhạy hơn nhiều.

## Bẫy thường gặp trong production

**1. Nhìn trộm rồi dừng khi đẹp.** Mỗi sáng mở bảng A/B ra xem, hễ p-value xuống dưới 0,05 thì dừng và tuyên bố thắng. Làm vậy tỉ lệ báo động giả không còn là 5%:

```python title="Nhìn trộm mỗi ngày làm hỏng kiểm định"
import numpy as np

rng = np.random.default_rng(0)
so_lan, ngay, moi_ngay = 4000, 20, 200          # hai nút giống hệt nhau
a = rng.binomial(moi_ngay, 0.05, (so_lan, ngay)).cumsum(axis=1)
b = rng.binomial(moi_ngay, 0.05, (so_lan, ngay)).cumsum(axis=1)
n = moi_ngay * np.arange(1, ngay + 1)
p = (a + b) / (2 * n)
z = np.abs(b - a) / n / np.sqrt(p * (1 - p) * 2 / n)
cuoi, moi = z[:, -1] > 1.96, (z > 1.96).any(axis=1)
print(f"Chỉ xem ngày cuối: {cuoi.mean():.0%} báo động giả")
print(f"Xem mỗi ngày:      {moi.mean():.0%} báo động giả")
```

```output
Chỉ xem ngày cuối: 5% báo động giả
Xem mỗi ngày:      24% báo động giả
```

Hãy tính cỡ mẫu trước, và chỉ kết luận khi đủ. Nếu buộc phải xem giữa chừng thì dùng phương pháp kiểm định tuần tự, được thiết kế cho việc đó.

**2. Hiểu sai p-value.** p-value 0,03 **không** có nghĩa "97% là nút cam tốt hơn". Nó là xác suất của dữ liệu khi giả định không có khác biệt, không phải xác suất của giả thuyết. Đây lại là chuyện đảo ngược điều kiện.

**3. Có ý nghĩa thống kê mà vô nghĩa về kinh doanh.** Với 50 triệu người dùng, chênh lệch 0,01 điểm phần trăm cũng có p-value rất nhỏ. Luôn báo cáo **độ lớn** của chênh lệch kèm khoảng tin cậy, rồi hỏi nó có đáng công sửa không.

**4. Mẫu không độc lập.** Một người dùng mở ứng dụng 50 lần thì 50 lần đó giống nhau. Tính theo lượt mở sẽ cho sai số chuẩn nhỏ giả tạo. Hãy chia nhóm và rút lại theo **người dùng**. Với dữ liệu ML cũng thế: 10 tấm ảnh của cùng một bệnh nhân không phải 10 mẫu độc lập.

## Kiểm tra hiểu bài

```quiz id="thong-ke"
[
  {
    "id": "giam-se",
    "prompt": "Sai số chuẩn hiện tại là 2% với 400 mẫu. Cần bao nhiêu mẫu để còn 1%?",
    "options": [
      { "text": "800", "explanation": "Gấp đôi mẫu chỉ làm sai số chuẩn giảm còn khoảng 1,41%." },
      { "text": "1600", "explanation": "Đúng. Sai số chuẩn tỉ lệ với một phần căn n, nên giảm một nửa cần gấp bốn mẫu.", "correct": true },
      { "text": "200", "explanation": "Ít mẫu hơn thì sai số chuẩn tăng lên." },
      { "text": "40.000", "explanation": "Cỡ này làm sai số chuẩn giảm mười lần." }
    ]
  },
  {
    "id": "p-value-nghia",
    "prompt": "Kiểm định cho p-value bằng 0,30. Kết luận nào đúng?",
    "options": [
      { "text": "Hai nhóm giống nhau", "explanation": "Không bác bỏ được không có nghĩa là đã chứng minh giống nhau." },
      { "text": "Có 30% khả năng hai nhóm giống nhau", "explanation": "p-value được tính với giả định là giống nhau, không phải xác suất của giả định đó." },
      { "text": "Dữ liệu này chưa đủ để loại trừ khả năng chênh lệch chỉ do may", "explanation": "Đúng. Có thể khác thật nhưng mẫu còn nhỏ.", "correct": true },
      { "text": "Thí nghiệm bị lỗi, phải làm lại", "explanation": "p-value lớn là một kết quả hợp lệ." }
    ]
  },
  {
    "id": "nhieu-metric",
    "prompt": "Nhóm bạn so mô hình mới với mô hình cũ trên 30 chỉ số, thấy 2 chỉ số tốt hơn với p-value nhỏ hơn 0,05. Nên hiểu thế nào?",
    "options": [
      { "text": "Mô hình mới tốt hơn ở 2 chỉ số đó, chắc chắn 95%", "explanation": "Khi thử 30 lần, trung bình 1,5 lần sẽ nhỏ hơn 0,05 chỉ vì may." },
      { "text": "Rất có thể là may, vì 30 phép thử thì trung bình cũng có 1,5 cái như vậy dù không khác gì", "explanation": "Đúng. Hãy chọn một chỉ số chính từ trước, hoặc dùng ngưỡng 0,05/30.", "correct": true },
      { "text": "Mô hình mới tệ hơn ở 28 chỉ số còn lại", "explanation": "Không khác biệt rõ ràng không có nghĩa là tệ hơn." },
      { "text": "Phải tăng số chỉ số lên 100 cho chắc", "explanation": "Càng nhiều chỉ số càng nhiều báo động giả." }
    ]
  },
  {
    "id": "khoang-tin-cay",
    "prompt": "Khoảng tin cậy 95% của mức tăng doanh thu là [−0,2%; +3,0%]. Nói gì với sếp?",
    "options": [
      { "text": "Tăng 1,4%, chắc chắn 95%", "explanation": "1,4% chỉ là điểm giữa. Khoảng tin cậy còn chứa cả số âm." },
      { "text": "Không có tác dụng gì", "explanation": "Khoảng này chứa cả mức tăng 3%, nên không thể nói là không có tác dụng." },
      { "text": "Có thể tăng tới 3% nhưng cũng chưa loại trừ được là không tăng, nên chạy thêm", "explanation": "Đúng. Khoảng tin cậy cho biết cả độ lớn lẫn độ chắc chắn.", "correct": true },
      { "text": "Sai vì mức tăng không thể âm", "explanation": "Doanh thu hoàn toàn có thể giảm." }
    ]
  }
]
```

**Bài tập nhỏ.** Viết hàm `bootstrap_ci(x, stat, n_boot, rng)` trả về khoảng tin cậy 95% của một thống kê bất kỳ, rồi dùng cho **trung vị** của dữ liệu lệch.

````solution
```python title="Khoảng tin cậy bootstrap cho mọi thống kê"
import numpy as np


def bootstrap_ci(x, stat, n_boot=5000, rng=None):
    """Khoảng tin cậy 95% bằng phân vị bootstrap. x: (n,)."""
    rng = rng or np.random.default_rng()
    i = rng.integers(0, len(x), size=(n_boot, len(x)))
    lap = stat(x[i], axis=1)               # tính trên từng mẫu rút lại
    return np.percentile(lap, [2.5, 97.5])


rng = np.random.default_rng(0)
don_hang = rng.lognormal(mean=5, sigma=1, size=300)
for ten, stat in (("trung vị", np.median), ("trung bình", np.mean)):
    thap, cao = bootstrap_ci(don_hang, stat, rng=rng)
    print(f"{ten}: {stat(don_hang):.0f}, khoảng [{thap:.0f}, {cao:.0f}]")
```

```output
trung vị: 137, khoảng [119, 162]
trung bình: 242, khoảng [208, 281]
```

Khoảng của trung bình rộng hơn vì vài đơn hàng rất lớn lúc được rút trúng, lúc không. Hạn chế của bootstrap: mẫu quá nhỏ (dưới vài chục) hoặc thống kê phụ thuộc giá trị cực đại thì khoảng tính ra không đáng tin.
````

Bài tập thêm: [bộ đề thống kê suy luận](/problems/thong-ke). Bài cuối của module toán: [lý thuyết thông tin](/lesson/ly-thuyet-thong-tin), nơi sinh ra hàm loss được dùng nhiều nhất thế giới.
