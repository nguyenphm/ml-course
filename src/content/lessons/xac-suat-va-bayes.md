## Trực giác

Bạn đang tính tiền ở siêu thị thì thẻ bị khóa: "Giao dịch nghi ngờ gian lận". Bạn gọi ngân hàng để cãi, và được trả lời rằng hệ thống của họ rất tốt. Nó bắt được 99% vụ gian lận, và chỉ báo nhầm 1% giao dịch thật. Vậy khi hệ thống báo động, khả năng đó là gian lận thật là bao nhiêu?

Hầu hết mọi người trả lời 99%. Đáp án đúng là khoảng **9%**. Bạn cãi đúng rồi đấy.

Thiếu một thông tin mà ngân hàng không nhắc tới: gian lận hiếm tới đâu. Giả sử cứ 1.000 giao dịch có 1 vụ gian lận. Đừng dùng công thức vội, cứ **đếm** trên 100.000 giao dịch:

| | Bị báo động | Không báo động | Tổng |
|---|---|---|---|
| Gian lận | 99 | 1 | 100 |
| Thật | 999 | 98.901 | 99.900 |
| Tổng | 1.098 | 98.902 | 100.000 |

Trong 1.098 lần báo động chỉ có 99 vụ gian lận thật. $99 / 1098 \approx 9\%$. Hệ thống không hề tệ. Chỉ là giao dịch thật đông gấp 999 lần, nên 1% của chúng vẫn nhiều hơn hẳn 99% của số gian lận.

Hai câu hỏi sau nghe na ná nhưng khác xa nhau:

- Nếu là gian lận, khả năng bị báo động là bao nhiêu? **99%**
- Nếu bị báo động, khả năng là gian lận là bao nhiêu? **9%**

**Định lý Bayes** là cây cầu nối câu thứ nhất với câu thứ hai. Nó đáng học kỹ, vì mọi bộ phân loại trong ML đều phải trả lời câu thứ hai.

```video
{
  "title": "Định lý Bayes Qua cách giải thích của 3Blue1brown | Định lý quan trọng nhất trong xác suất!",
  "source": "Toán Thú Vị",
  "youtubeId": "zyy1ZaV4OW4",
  "searchQuery": "Toán Thú Vị Định lý Bayes Qua cách giải thích của 3Blue1brown Định lý quan trọng nhất trong xác suất",
  "length": "12:01",
  "lang": "vi",
  "note": "Định lý Bayes bằng hình, bản tiếng Việt của một video rất nổi tiếng."
}
```

## Nền tảng toán học

### Bảng đồng thời: nhìn hai chuyện cùng lúc

Chia bảng trên cho 100.000 thì mỗi ô thành một xác suất. Đặt $F$ là "gian lận" (fraud) và $A$ là "báo động" (alarm):

| | $A$ | không $A$ | Tổng hàng |
|---|---|---|---|
| $F$ | 0,00099 | 0,00001 | 0,001 |
| không $F$ | 0,00999 | 0,98901 | 0,999 |
| Tổng cột | 0,01098 | 0,98902 | 1 |

- Mỗi ô ở giữa là **xác suất đồng thời** (joint), ví dụ $P(F, A) = 0{,}00099$: vừa gian lận vừa bị báo động.
- Tổng hàng, tổng cột ở rìa bảng là **xác suất biên** (marginal), ví dụ $P(F) = 0{,}001$: gian lận, không cần biết có báo động hay không.

**Xác suất có điều kiện** là phóng to vào một hàng hoặc một cột, coi như phần còn lại không tồn tại:

$$
P(F \mid A) = \frac{P(F, A)}{P(A)},
\qquad
P(A \mid F) = \frac{P(F, A)}{P(F)}
\tag{1}
$$

- $P(F \mid A)$ đọc là "xác suất gian lận *khi biết* có báo động". Tử số của hai công thức giống nhau, chỉ khác mẫu số.
- Phóng vào cột $A$: $0{,}00099 / 0{,}01098 \approx 9\%$. Phóng vào hàng $F$: $0{,}00099 / 0{,}001 = 99\%$.

### Định lý Bayes

Từ (1), xác suất đồng thời viết được theo hai cách: $P(F, A) = P(A \mid F)\,P(F) = P(F \mid A)\,P(A)$. Chia hai vế cho $P(A)$ là xong. Viết tổng quát với một giả thuyết $H$ và dữ liệu $D$:

$$
P(H \mid D) = \frac{P(D \mid H)\, P(H)}{P(D)}
\tag{2}
$$

Mỗi thành phần có một cái tên mà bạn sẽ nghe suốt:

| Ký hiệu | Tên | Ở ví dụ này |
|---|---|---|
| $P(H)$ | **Prior**, niềm tin trước khi thấy dữ liệu | Gian lận chiếm 0,1% |
| $P(D \mid H)$ | **Likelihood**, nếu giả thuyết đúng thì dữ liệu này dễ xảy ra tới đâu | Gian lận thì 99% bị báo động |
| $P(D)$ | **Evidence**, dữ liệu này xảy ra thường tới đâu nói chung | 1,098% giao dịch bị báo động |
| $P(H \mid D)$ | **Posterior**, niềm tin sau khi thấy dữ liệu | 9% |

Còn $P(D)$ lấy ở đâu ra? Cộng mọi cách mà $D$ có thể xảy ra, gọi là **công thức xác suất toàn phần**:

$$
P(D) = \sum_{k} P(D \mid H_k)\, P(H_k)
\tag{3}
$$

- Các giả thuyết $H_k$ phải **không trùng nhau** và **gộp lại thì đủ mọi khả năng**. Ở đây là "gian lận" và "không gian lận". Thiếu một khả năng là tổng sai ngay.

Thay số: $\dfrac{0{,}99 \cdot 0{,}001}{0{,}99 \cdot 0{,}001 + 0{,}01 \cdot 0{,}999} \approx 0{,}090$. Đúng như phép đếm.

```video
{
  "title": "Định lý Bayes | Công thức Bayes và xác suất có điều kiện",
  "source": "TOÁN HỌC MUÔN NƠI",
  "youtubeId": "8MzEJIRCwLE",
  "searchQuery": "TOÁN HỌC MUÔN NƠI Định lý Bayes Công thức Bayes và xác suất có điều kiện",
  "length": "16:39",
  "lang": "vi",
  "note": "Công thức Bayes và xác suất có điều kiện theo kiểu giảng trên lớp, có bài tập mẫu."
}
```

### Có thêm bằng chứng thì cập nhật tiếp

Niềm tin sau hôm nay là niềm tin trước của ngày mai. Để cập nhật cho nhanh, dùng **odds** (tỉ lệ cược): xác suất xảy ra chia cho xác suất không xảy ra. Xác suất 0,75 ứng với odds $0{,}75 / 0{,}25 = 3$, tức "3 ăn 1".

Viết (2) cho $H$ và cho trường hợp ngược lại $\bar{H}$, rồi chia hai vế. $P(D)$ biến mất:

$$
\frac{P(H \mid D)}{P(\bar{H} \mid D)}
= \frac{P(H)}{P(\bar{H})}
\cdot
\frac{P(D \mid H)}{P(D \mid \bar{H})}
\tag{4}
$$

Odds mới bằng odds cũ nhân với một con số tên là **likelihood ratio**, sức nặng của bằng chứng. Ở đây nó bằng $0{,}99 / 0{,}01 = 99$: một lần báo động làm odds tăng 99 lần. Bằng chứng rất mạnh! Nhưng vì xuất phát từ odds quá bé, $1/999$, nên nhân xong cũng chỉ được $99/999 \approx 0{,}099$.

Giờ giả sử một hệ thống thứ hai, chất lượng y hệt, cũng báo động. Nhân tiếp với 99: odds thành khoảng 9,8, tức là xác suất **91%**. Nhưng phép nhân này cần một điều kiện.

### Độc lập, và độc lập có điều kiện

Hai chuyện **độc lập** khi biết chuyện này không giúp đoán chuyện kia: $P(A, B) = P(A)\,P(B)$.

Hai hệ thống báo động có độc lập không? Không. Nếu hệ thống một kêu thì khả năng gian lận cao hơn, nên hệ thống hai cũng dễ kêu hơn. Thứ ta cần là một điều kiện khác, tên là **độc lập có điều kiện**: *khi đã biết giao dịch này là gian lận hay thật*, thì cái này kêu không cho biết thêm gì về cái kia.

$$
\begin{aligned}
P(A_1, A_2 \mid H) &= P(A_1 \mid H)\,P(A_2 \mid H) \\
P(A_1, A_2 \mid \bar{H}) &= P(A_1 \mid \bar{H})\,P(A_2 \mid \bar{H})
\end{aligned}
\tag{5}
$$

- $A_1, A_2$: hệ thống một kêu, hệ thống hai kêu. Dòng trên nói về nhóm gian lận, dòng dưới nói về nhóm giao dịch thật.

Hai điều kiện này **không kéo theo nhau**. Hai hệ thống báo động độc lập có điều kiện mà không độc lập, như vừa thấy. Chiều ngược lại cũng vậy: tung riêng hai đồng xu thì hai kết quả độc lập, nhưng khi có người mách "hai mặt giống nhau" thì biết đồng này là biết luôn đồng kia.

Nói cho dễ hiểu: trong nhóm giao dịch *thật*, hai hệ thống phải báo nhầm ở những chỗ không liên quan gì nhau. Nếu cả hai cùng dựa vào một dấu hiệu, chẳng hạn "địa chỉ IP nước ngoài", thì chúng luôn báo nhầm cùng nhau. Báo động thứ hai khi đó chỉ là tiếng vọng của báo động thứ nhất.

### Kỳ vọng: trung bình về lâu dài

Hội chợ có vòng quay may mắn, 20 nghìn một lượt. Xác suất 10% trúng 100 nghìn, 30% trúng 20 nghìn, còn lại trắng tay. Có nên chơi?

Chơi 100 lượt thì khoảng 10 lượt được 100 nghìn và 30 lượt được 20 nghìn, tổng 1.600 nghìn, trung bình 16 nghìn mỗi lượt. Bỏ ra 20 để nhận về trung bình 16 thì lỗ. Con số 16 đó gọi là **kỳ vọng** (expectation). Còn **phương sai** (variance) đo kết quả dao động quanh kỳ vọng mạnh hay nhẹ:

$$
\begin{aligned}
\mathbb{E}[X] &= \sum_x x\, P(X = x) \\
\operatorname{Var}(X) &= \mathbb{E}\bigl[(X - \mathbb{E}[X])^2\bigr] = \mathbb{E}[X^2] - \mathbb{E}[X]^2
\end{aligned}
\tag{6}
$$

- $X$: số tiền nhận được, một con số phụ thuộc may rủi, gọi là **biến ngẫu nhiên**. Cả hai kết quả đều là một con số.
- Căn bậc hai của phương sai là **độ lệch chuẩn** $\sigma$, cùng đơn vị với $X$ nên dễ hình dung hơn.

Tính cho vòng quay: $\mathbb{E}[X^2] = 0{,}1 \cdot 100^2 + 0{,}3 \cdot 20^2 = 1120$, nên phương sai là $1120 - 16^2 = 864$, độ lệch chuẩn khoảng 29 nghìn. Trung bình nhận 16, dao động tới 29, đúng chất trò may rủi.

Vài quy tắc tính nhanh, với $a, b$ là hằng số:

$$
\begin{aligned}
\mathbb{E}[aX + bY] &= a\,\mathbb{E}[X] + b\,\mathbb{E}[Y] \\
\operatorname{Var}(aX + b) &= a^2 \operatorname{Var}(X) \\
\operatorname{Var}(X + Y) &= \operatorname{Var}(X) + \operatorname{Var}(Y)
\end{aligned}
\tag{7}
$$

Dòng đầu luôn đúng, kể cả khi $X$ và $Y$ liên quan tới nhau. Dòng cuối thì cần hai biến **không tương quan**, chẳng hạn khi chúng độc lập. [Bài sau](/lesson/phan-phoi-xac-suat?muc=hai-bien-cung-luc-hiep-phuong-sai-va-tuong-quan) có công thức đầy đủ cho mọi trường hợp.

Kỳ vọng là cách ra quyết định chuẩn trong kinh doanh: "thiệt hại kỳ vọng bằng xác suất gian lận nhân số tiền". Muốn dùng được công thức đó, xác suất phải đúng. Phần bẫy bên dưới cho thấy nó hay sai thế nào.

## Trực quan hóa và video

![Ba thanh ngang. Thanh gian lận: 99 trong 100 bị báo động. Thanh giao dịch thật: 999 trong 99.900 bị báo động nhầm. Thanh thứ ba: trong 1.098 báo động, 9% là gian lận và 91% là báo động nhầm.](/images/bayes-tan-suat.svg)

Hai thanh trên vẽ theo tỉ lệ bên trong mỗi nhóm, thanh dưới gộp hai phần được tô màu. Gặp bài Bayes nào khó hình dung, hãy đổi xác suất thành **số đếm trên 100.000 trường hợp** như hình này. Cách đó gần như xóa hết nhầm lẫn.

**Tự thử** với hàm `posterior` ở phần code:

1. Giảm tỉ lệ báo nhầm từ 1% xuống 0,1%. Posterior tăng lên bao nhiêu? So với việc nâng tỉ lệ phát hiện từ 99% lên 99,9%, cách nào đáng tiền hơn?
2. Đổi prior thành 0,5. Khi nào thì câu trả lời "99%" theo trực giác lại đúng?
3. Mở [mô phỏng MLE và MAP](/playground?id=probability-mle-map), bấm +1 vài lần và xem niềm tin dịch chuyển sau mỗi quan sát.

````solution title="Đáp án phần Tự thử"
1. Giảm báo nhầm xuống 0,1% thì posterior tăng từ 9% lên khoảng 50%. Còn nâng tỉ lệ phát hiện lên 99,9% thì posterior chỉ nhích từ 9,0% lên 9,1%. Khi thứ cần tìm quá hiếm, phần lớn báo động đến từ nhóm giao dịch thật, nên giảm báo nhầm đáng tiền hơn hẳn.
2. Với prior 0,5 thì posterior đúng bằng 99%. Tức là trực giác ngầm coi gian lận và giao dịch thật dễ xảy ra như nhau. Nó sai vì quên mất prior.
3. Đường posterior dịch dần về phía dữ liệu và hẹp lại. Vài mẫu đầu làm nó dịch nhiều. Càng về sau mỗi mẫu càng ít ảnh hưởng, vì bằng chứng gom được đã nhiều.
````

```video
{
  "title": "Bayes theorem, the geometry of changing beliefs",
  "source": "3Blue1Brown",
  "youtubeId": "HZGCoVF3YvM",
  "searchQuery": "3Blue1Brown Bayes theorem, the geometry of changing beliefs",
  "length": "15:11",
  "lang": "en",
  "note": "Video gốc của 3Blue1Brown về Bayes bằng hình học, có phụ đề."
}
```

## Code thực hành

### Bayes bằng công thức, rồi bằng cách đếm

```python title="Công thức (2) và (3), kiểm chứng bằng mô phỏng"
import numpy as np


def posterior(prior: float, hit_rate: float, false_alarm: float) -> float:
    """P(gian lận | báo động) theo định lý Bayes."""
    evidence = hit_rate * prior + false_alarm * (1 - prior)  # P(D)
    return hit_rate * prior / evidence


one = posterior(prior=0.001, hit_rate=0.99, false_alarm=0.01)
# Posterior của lần trước trở thành prior của lần sau
two = posterior(prior=one, hit_rate=0.99, false_alarm=0.01)
print(f"một báo động: {one:.3f}")
print(f"hai báo động, độc lập có điều kiện: {two:.3f}")

# Mô phỏng 5 triệu giao dịch rồi đếm, không dùng công thức
rng = np.random.default_rng(0)
n = 5_000_000
fraud = rng.random(n) < 0.001  # shape: (n,), kiểu bool
alarm_rate = np.where(fraud, 0.99, 0.01)  # tỉ lệ báo động theo từng loại
alarm = rng.random(n) < alarm_rate
print(f"đếm từ mô phỏng: {fraud[alarm].mean():.3f}")
```

```output
một báo động: 0.090
hai báo động, độc lập có điều kiện: 0.908
đếm từ mô phỏng: 0.090
```

`fraud[alarm].mean()` đọc đúng như định nghĩa của xác suất có điều kiện: chỉ giữ các giao dịch bị báo động, rồi xem bao nhiêu phần là gian lận. Khi không chắc một công thức xác suất, hãy mô phỏng như thế này rồi đếm.

### Vòng quay may mắn

```python title="Kỳ vọng và phương sai, công thức (6)"
import numpy as np

prize = np.array([100.0, 20.0, 0.0])  # nghìn đồng, shape: (3,)
prob = np.array([0.1, 0.3, 0.6])  # xác suất từng ô, tổng bằng 1

mean = np.sum(prize * prob)  # E[X]
variance = np.sum(prize**2 * prob) - mean**2  # E[X^2] - E[X]^2
print(f"kỳ vọng {mean:.0f}, độ lệch chuẩn {np.sqrt(variance):.1f}")

rng = np.random.default_rng(0)
for spins in (10, 1_000, 100_000):
    won = rng.choice(prize, size=spins, p=prob)  # quay thật nhiều lượt
    print(f"{spins:>7,} lượt: trung bình {won.mean():6.2f} nghìn")
```

```output
kỳ vọng 16, độ lệch chuẩn 29.4
     10 lượt: trung bình  22.00 nghìn
  1,000 lượt: trung bình  14.62 nghìn
100,000 lượt: trung bình  16.12 nghìn
```

Quay 10 lượt thì hên xui. Quay 100.000 lượt thì trung bình bám sát kỳ vọng, đúng như luật số lớn ở [bài trước](/lesson/dem-va-xac-suat-co-ban). Chủ hội chợ sống nhờ điều này.

### Naive Bayes: lọc thư rác từ đầu

Dùng Bayes để phân loại văn bản thì phải tính "nếu là thư rác, khả năng thấy đúng những từ này là bao nhiêu". Có hàng tỉ tổ hợp từ nên không đếm nổi. **Naive Bayes** (Bayes ngây thơ) giả định độc lập có điều kiện như (5): đã biết là thư rác thì từ này xuất hiện không ảnh hưởng tới từ kia. Giả định này sai (chữ "khuyến" hay đi với "mãi"), nhưng nhờ nó mà chỉ cần đếm từng từ một:

$$
\log P(c \mid \mathbf{x}) = \log P(c) + \sum_{j=1}^{V} x_j \log P(w_j \mid c) + \text{const}
\tag{8}
$$

- $c$: lớp, ví dụ thư rác. $w_j$: từ thứ $j$ trong từ điển gồm $V$ từ.
- $\mathbf{x}$: $(V)$, đếm mỗi từ xuất hiện mấy lần.
- Lấy log để tích biến thành tổng. Hằng số ở cuối giống nhau cho mọi lớp nên khỏi cần quan tâm.

```python title="Lọc spam, đối chiếu với scikit-learn"
import numpy as np
from sklearn.naive_bayes import MultinomialNB


class NaiveBayes:
    """Naive Bayes cho dữ liệu đếm từ, có làm trơn Laplace."""

    def fit(self, X: np.ndarray, y: np.ndarray) -> "NaiveBayes":
        """X: (n, V) số lần xuất hiện, y: (n,) nhãn lớp 0..C-1."""
        classes = np.unique(y)
        priors = np.array([np.mean(y == c) for c in classes])  # (C,)
        counts = np.stack([X[y == c].sum(axis=0) for c in classes])
        counts = counts + 1.0  # Laplace: không từ nào có xác suất 0
        self.log_prior = np.log(priors)  # shape: (C,)
        totals = counts.sum(axis=1, keepdims=True)  # shape: (C, 1)
        self.log_word = np.log(counts / totals)  # shape: (C, V)
        return self

    def predict_proba(self, X: np.ndarray) -> np.ndarray:
        """Posterior của từng lớp, shape: (n, C)."""
        scores = self.log_prior + X @ self.log_word.T  # công thức (8)
        scores -= scores.max(axis=1, keepdims=True)  # tránh exp về 0 hết
        weights = np.exp(scores)
        return weights / weights.sum(axis=1, keepdims=True)


# Cột: "khuyến mãi", "miễn phí", "họp", "báo cáo"
X = np.array([[2, 1, 0, 0], [1, 2, 0, 0], [0, 0, 2, 1], [0, 1, 1, 2],
              [0, 0, 1, 1]])
y = np.array([1, 1, 0, 0, 0])  # 1 là spam
new = np.array([[1, 1, 0, 0], [0, 1, 1, 0]])  # hai email mới

mine = NaiveBayes().fit(X, y).predict_proba(new)
print("P(spam):", mine[:, 1].round(3))
reference = MultinomialNB(alpha=1.0).fit(X, y).predict_proba(new)
print("khớp sklearn:", np.allclose(mine, reference))
```

```output
P(spam): [0.9   0.311]
khớp sklearn: True
```

Thư thứ hai có cả "miễn phí" lẫn "họp". Mô hình nghiêng về không phải rác, vì "họp" chưa từng xuất hiện trong thư rác nào.

Dòng `+ 1.0` tên là **làm trơn Laplace**: giả vờ mỗi từ đã được thấy thêm một lần. Bỏ nó đi thì "họp" có xác suất đúng bằng 0 trong thư rác, và không bằng chứng nào khác lật lại được.

## Bẫy thường gặp trong production

### Khoe "chính xác 99,9%"

Dữ liệu có 0,1% gian lận thì một mô hình *luôn trả lời "không gian lận"* cũng đúng 99,9%. Con số đẹp mà vô dụng. Hãy báo cáo hai con số trả lời hai câu hỏi ở đầu bài: **recall** là $P(A \mid F)$, bắt được bao nhiêu phần vụ gian lận, và **precision** là $P(F \mid A)$, bao nhiêu phần báo động là đúng. Nhớ đo trên dữ liệu có tỉ lệ gian lận **đúng như ngoài đời**.

### Cân bằng dữ liệu rồi tin luôn vào xác suất

Gian lận quá hiếm thì khó học, nên người ta hay bỏ bớt giao dịch thật để hai lớp ngang nhau. Mô hình khi đó học với prior 0,5, và xác suất nó trả về bị thổi phồng rất nhiều. Thứ tự "cái nào đáng ngờ hơn" vẫn dùng được, nhưng mọi quyết định dựa vào con số như "chặn khi trên 80%" đều sai. Bài tập cuối bài sửa chuyện này bằng công thức (4).

### Nhân nhiều xác suất nhỏ thành số 0

```python title="Tràn dưới (underflow) và cách chữa bằng log"
import numpy as np

word_probs = np.full(500, 0.01)  # văn bản 500 từ, mỗi từ P = 0,01
print("tích:", np.prod(word_probs))  # 1e-1000, dưới ngưỡng float64
print("tổng log:", np.sum(np.log(word_probs)).round(1))

# Chuyển hai điểm log về xác suất
log_scores = np.array([-2302.6, -2300.6])
shifted = log_scores - log_scores.max()  # trừ max, tỉ lệ không đổi
probs = np.exp(shifted) / np.exp(shifted).sum()
print("xác suất:", probs.round(3))
```

```output
tích: 0.0
tổng log: -2302.6
xác suất: [0.119 0.881]
```

Tích thật là $10^{-1000}$, nhỏ hơn số bé nhất mà `float64` ghi được, nên máy làm tròn thành 0. Hãy cộng log từ đầu tới cuối, và chỉ đổi về xác suất sau khi trừ đi giá trị lớn nhất. Mẹo trừ max này có trong mọi hàm softmax.

### Đếm một bằng chứng hai lần

Hai luật chống gian lận cùng dựa vào địa chỉ IP thì gần như luôn báo động cùng nhau. Nhân likelihood ratio của cả hai sẽ đẩy posterior từ 9% lên 91% mà chẳng có thông tin gì mới. Đây cũng là lý do Naive Bayes thường **xếp hạng** ổn nhưng xác suất thì quá tự tin, sát 0 hoặc sát 1. Trước khi gộp hai tín hiệu, hãy kiểm tra xem *trong từng lớp* chúng có hay đi cùng nhau không.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "hai-chieu",
    "prompt": "Trong 100 người thuê nhà bùng tiền, có 90 người từng trả tiền trễ. Chủ nhà kết luận: \"Ai từng trả trễ thì 90% là sẽ bùng\". Sai ở đâu?",
    "options": [
      { "text": "Không sai ở đâu cả, 90 trên 100 người thì đúng là 90%", "explanation": "Con số 90% đếm trong nhóm *đã bùng tiền*, không phải trong nhóm *từng trả trễ*." },
      { "text": "Nhầm \"từng trả trễ, khi biết đã bùng\" với \"sẽ bùng, khi biết từng trả trễ\"", "explanation": "Đúng. Phải đếm trong tất cả những người từng trả trễ. Nếu có 900 người từng trả trễ mà chỉ 90 người bùng thì con số đúng là 10%.", "correct": true },
      { "text": "Mẫu 100 người quá ít, phải đếm vài nghìn người thì con số 90% mới đáng tin", "explanation": "Dù có một triệu người, đếm nhầm nhóm vẫn ra câu trả lời cho một câu hỏi khác." }
    ]
  },
  {
    "id": "precision-tut",
    "prompt": "Bộ phát hiện gian lận đạt precision 60% trên tập thi có 10% gian lận. Đưa vào chạy thật, precision chỉ còn khoảng 1,5%, trong khi recall và tỉ lệ báo nhầm đo lại vẫn như cũ. Giải thích nào hợp lý nhất?",
    "options": [
      { "text": "Mô hình học vẹt tập thi nên gặp dữ liệu thật thì kém", "explanation": "Nếu vậy thì recall hoặc tỉ lệ báo nhầm cũng phải xấu đi trên dữ liệu thật, nhưng hai số này không đổi." },
      { "text": "Tỉ lệ gian lận ngoài đời thấp hơn 10% rất nhiều", "explanation": "Đúng. Recall và tỉ lệ báo nhầm tính *trong từng lớp* nên không đổi khi prior đổi. Precision là posterior, phụ thuộc thẳng vào prior: với khoảng 0,1% gian lận, nó rơi xuống cỡ 1%.", "correct": true },
      { "text": "Ai đó đã hạ ngưỡng báo động khi đưa lên server", "explanation": "Đổi ngưỡng thì recall và tỉ lệ báo nhầm phải đổi theo. Ở đây cả hai vẫn như cũ." },
      { "text": "Dữ liệu thật nhiễu hơn", "explanation": "Nhiễu làm hai lớp khó tách, tức là recall giảm hoặc báo nhầm tăng. Quan sát không cho thấy điều đó." }
    ]
  },
  {
    "id": "hai-model",
    "prompt": "Hai mô hình huấn luyện trên cùng dữ liệu đều báo gian lận cho một giao dịch. Riêng mỗi báo động thì posterior là 9%. Nên kết luận gì?",
    "options": [
      { "text": "Khoảng 91%, vì hai báo động thì được nhân likelihood ratio hai lần", "explanation": "Phép nhân chỉ đúng khi hai báo động độc lập trong từng lớp. Hai mô hình học cùng dữ liệu thường nhầm ở cùng một chỗ." },
      { "text": "Khoảng 18%, vì mỗi mô hình góp thêm 9% khả năng gian lận", "explanation": "Xác suất kiểu này không cộng được. Làm vậy với 12 mô hình sẽ được hơn 100%." },
      { "text": "Đâu đó giữa 9% và 91%, phải đếm tỉ lệ thật khi cả hai cùng báo", "explanation": "Đúng. Báo động thứ hai chỉ thêm phần thông tin mà báo động đầu chưa có. Nếu hai mô hình gần như trùng nhau, nó gần như không thêm gì.", "correct": true }
    ]
  },
  {
    "id": "ky-vong-chan",
    "prompt": "Một giao dịch 50 triệu có xác suất gian lận 4%. Nếu chặn nhầm khách thật thì mất khoảng 500 nghìn tiền dịch vụ và uy tín. Theo kỳ vọng, nên làm gì?",
    "options": [
      { "text": "Cho qua, vì 96% là giao dịch thật", "explanation": "Xác suất cao chưa đủ. Phải nhân với số tiền: cho qua thì thiệt hại kỳ vọng là $0{,}04 \\cdot 50 = 2$ triệu." },
      { "text": "Chặn lại để kiểm tra", "explanation": "Đúng. Cho qua mất trung bình 2 triệu, chặn thì mất trung bình $0{,}96 \\cdot 0{,}5 = 0{,}48$ triệu.", "correct": true },
      { "text": "Không quyết định được khi xác suất dưới 50%", "explanation": "Ngưỡng 50% chỉ hợp lý khi hai loại sai lầm tốn kém như nhau." }
    ]
  }
]
```

### Bài tập

Tỉ lệ gian lận thật là $\pi = 0{,}001$. Để dễ huấn luyện, bạn bỏ bớt giao dịch thật cho tới khi gian lận chiếm một nửa, $\pi_s = 0{,}5$. Mô hình trả về $p_s$, xác suất đúng trong "thế giới cân bằng" đó.

Dùng dạng odds (4), viết hàm `correct_prior(p_s, train_prior, true_prior)` đổi về xác suất đúng ngoài đời. Một giao dịch được chấm $p_s = 0{,}99$ thật ra có bao nhiêu phần trăm khả năng gian lận?

````solution title="Lời giải"
Bỏ bớt giao dịch thật một cách **ngẫu nhiên** chỉ đổi prior, còn likelihood ratio thì giữ nguyên, vì bên trong từng lớp mọi thứ vẫn như cũ. Theo (4), odds ở mỗi thế giới bằng odds của prior nhân với cùng một likelihood ratio. Chia hai biểu thức cho nhau:

$$
\frac{p}{1 - p} = \frac{p_s}{1 - p_s} \cdot \frac{\pi / (1 - \pi)}{\pi_s / (1 - \pi_s)}
$$

```python title="Sửa xác suất sau khi cân bằng dữ liệu"
import numpy as np


def odds(p: np.ndarray | float) -> np.ndarray | float:
    return p / (1 - p)


def correct_prior(
    p_s: np.ndarray, train_prior: float, true_prior: float
) -> np.ndarray:
    """Đổi xác suất từ prior lúc huấn luyện sang prior thật."""
    adjusted = odds(p_s) * odds(true_prior) / odds(train_prior)
    return adjusted / (1 + adjusted)  # đổi odds về xác suất


scores = np.array([0.5, 0.9, 0.99, 0.999])
print(correct_prior(scores, train_prior=0.5, true_prior=0.001).round(4))

# Kiểm tra bằng mô phỏng: điểm x của gian lận cao hơn 2 đơn vị
rng = np.random.default_rng(0)
n = 4_000_000
fraud = rng.random(n) < 0.001
x = rng.normal(loc=2.0 * fraud)  # shape: (n,)
p_s = 1 / (1 + np.exp(-(2 * x - 2)))  # posterior đúng khi prior là 0,5
p = correct_prior(p_s, 0.5, 0.001)
group = (p_s > 0.98) & (p_s < 0.995)  # các giao dịch điểm cao
print(f"mô hình nói:        {p_s[group].mean():.3f}")
print(f"sau khi sửa:        {p[group].mean():.3f}")
print(f"tỉ lệ thật khi đếm: {fraud[group].mean():.3f}")
```

```output
[0.001  0.0089 0.0902 0.5   ]
mô hình nói:        0.987
sau khi sửa:        0.077
tỉ lệ thật khi đếm: 0.076
```

Điểm 0,99 thật ra chỉ ứng với khoảng 9%. Đúng con số ở đầu bài, vì $p_s = 0{,}99$ trong thế giới cân bằng nghĩa là likelihood ratio bằng 99. Trong mô phỏng, $2x - 2$ là log của likelihood ratio giữa hai nhóm điểm.
````

Luyện thêm:

- [Bộ đề Bayes và kỳ vọng](/problems/bayes-ky-vong): xét nghiệm, ba nhà máy, bảng đồng thời, giải từng bước.
- [Cập nhật niềm tin](/practice/cap-nhat-niem-tin) và [Naive Bayes cho văn bản](/practice/naive-bayes-van-ban): viết code, máy chấm.

Bài tiếp theo, [các phân phối xác suất hay gặp](/lesson/phan-phoi-xac-suat), cho bạn sáu "hình dạng" đủ mô tả phần lớn những chuyện may rủi quanh ta.
