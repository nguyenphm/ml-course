## Trực giác

Hai bạn ôn thi bằng cùng một bộ 200 câu hỏi cũ. An học thuộc đáp án từng câu. Bình thì ngồi giải, sai khoảng 10%, nhưng hiểu cách làm. Kiểm tra lại bằng đúng 200 câu đó, An được 100 điểm, Bình được 90. Đến ngày thi thật với câu hỏi mới, An khoanh bừa, còn Bình vẫn được gần 90.

Mô hình cũng có thể giống An hoặc giống Bình:

- **Overfitting** (học vẹt, sách hay gọi là quá khớp): nhớ từng mẫu đã học, kể cả phần may rủi trong đó. Gặp dữ liệu mới là hỏng.
- **Underfitting** (học chưa tới, chưa khớp): mô hình quá đơn giản, ngay cả câu đã ôn cũng làm sai.

Bài này trả lời ba câu hỏi:

1. **Làm sao biết mô hình học thật hay học vẹt?** Phải chấm bằng câu hỏi nó chưa thấy bao giờ. Nghe hiển nhiên, nhưng "lộ đề" xảy ra theo rất nhiều cách khó nhận ra.
2. **Học vẹt thì chữa thế nào?**
3. **Chấm bằng con số nào?** Cứ 100 giao dịch thẻ có 1 giao dịch gian lận. Một "mô hình" luôn trả lời "không gian lận" sẽ đúng 99% và vô dụng hoàn toàn.

```video
{
  "title": "Overfitting và Underfitting | Regularization và cross-validation | machine learning cơ bản",
  "source": "Son Nguyen",
  "youtubeId": "7RyyAv9mSNs",
  "searchQuery": "Son Nguyen Overfitting và Underfitting Regularization và cross-validation machine learning cơ bản",
  "length": "11:50",
  "lang": "vi",
  "note": "Học vẹt, học chưa tới, regularization và cross-validation, gói gọn trong 12 phút tiếng Việt."
}
```

## Nền tảng toán học

### Giấu bớt đề thi

Trước khi huấn luyện, hãy cất đi một phần dữ liệu để dành chấm điểm. Thường người ta chia làm ba:

| Phần | Giống như | Dùng để | Được xem mấy lần |
|---|---|---|---|
| **Train** | bài tập có đáp án | học trọng số | thoải mái |
| **Validation** | đề thi thử | so các mô hình, chọn thiết lập | nhiều lần |
| **Test** | đề thi thật | báo cáo con số cuối cùng | một lần |

Tỉ lệ hay gặp là 60/20/20 hoặc 80/10/10. Những thứ bạn phải chọn trước khi huấn luyện, như bậc của đa thức, gọi là **siêu tham số** (hyperparameter). Chúng được chọn nhờ validation.

### Chẩn bệnh từ hai con số

| Loss trên train | Loss trên validation | Bệnh | Nên thử trước |
|---|---|---|---|
| Cao | Cao, gần bằng train | Học chưa tới | Thêm đặc trưng, mô hình mạnh hơn |
| Thấp | Cao hơn hẳn | Học vẹt | Thêm dữ liệu, regularization, mô hình đơn giản hơn |
| Thấp | Thấp | Khỏe | Tìm xem có lộ đề không, rồi hãy ăn mừng |

Đừng bỏ qua bước này. Rất nhiều người đi gán nhãn thêm dữ liệu cho một mô hình học chưa tới, và chẳng được gì.

### Bias và variance

Tưởng tượng 500 người, mỗi người tự đi thu thập một bộ dữ liệu nhỏ rồi huấn luyện cùng một loại mô hình. Ta có 500 mô hình hơi khác nhau. Hãy hỏi hai câu:

- Lấy trung bình 500 dự đoán thì có trúng sự thật không? Độ lệch còn lại là **bias** (độ chệch).
- 500 dự đoán có khác nhau nhiều không? Mức dao động đó là **variance** (phương sai).

Dùng đường thẳng để đoán một quy luật cong thì ai cũng sai giống nhau: bias lớn. Dùng đa thức bậc rất cao thì mỗi người ra một đường ngoằn ngoèo khác nhau: variance lớn.

Viết thành công thức: nhãn là quy luật thật cộng nhiễu, $y = f(x) + \varepsilon$. Nhiễu $\varepsilon$ (đọc "ép-xi-lon") có trung bình 0 và phương sai $\sigma^2$. Gọi $\hat{f}(x)$ là dự đoán của một người, $\bar{f}(x)$ là trung bình dự đoán của mọi người. Sai số tách đúng thành ba phần:

$$
\mathbb{E}\bigl[(y - \hat{f}(x))^2\bigr]
= \bigl(\bar{f}(x) - f(x)\bigr)^2
+ \mathbb{E}\bigl[(\hat{f}(x) - \bar{f}(x))^2\bigr]
+ \sigma^2
\tag{1}
$$

- Phần đầu là bias bình phương, phần giữa là variance.
- $\sigma^2$ là nhiễu của chính dữ liệu, không mô hình nào giảm được.
- Mọi đại lượng đều là một con số, xét tại một điểm $x$.

Vì sao tách được như vậy? Viết $y - \hat{f} = \varepsilon + (f - \bar{f}) + (\bar{f} - \hat{f})$ rồi bình phương. Ba bình phương cho đúng ba phần ở trên. Các tích chéo đều có trung bình 0, vì $\varepsilon$ và $\bar{f} - \hat{f}$ có trung bình 0 và độc lập với nhau, còn $f - \bar{f}$ chỉ là một hằng số.

Mô hình càng linh hoạt thì bias càng giảm và variance càng tăng. Điểm tốt nhất thường nằm ở giữa.

**Có một ngoại lệ nổi tiếng.** Mạng nơ-ron ngày nay có số tham số nhiều hơn số mẫu cả trăm lần. Theo câu vừa rồi thì chúng phải hỏng từ lâu, vậy mà chúng chạy tốt. Người ta đo kỹ và thấy sai số test leo tới đỉnh đúng lúc mô hình *vừa đủ sức* thuộc lòng mọi mẫu, rồi **giảm trở lại** khi mô hình to hơn nữa. Hiện tượng này tên là **double descent**, nghĩa là giảm hai lần. Lúc vừa đủ sức, chỉ có một cách đi qua hết các điểm, và cách đó phải uốn éo dữ dội. Lúc dư sức thì có vô số cách, và thuật toán huấn luyện thường dừng ở một cách có trọng số nhỏ, tức là một đường êm. Phần code có thí nghiệm để bạn tự xem. Với dữ liệu bảng và các mô hình trong module này, cứ giữ quy tắc "ở giữa là tốt nhất".

### Regularization: đánh thuế trọng số lớn

Đường cong ngoằn ngoèo cần những trọng số rất lớn, cái âm cái dương triệt tiêu nhau. Vậy hãy thu "thuế" trên trọng số. Chỉ khi dữ liệu thật sự ủng hộ, mô hình mới chịu trả thuế cho một trọng số lớn:

$$
\begin{aligned}
\mathcal{L}_{\mathrm{reg}}(\mathbf{w}) &= \mathcal{L}(\mathbf{w}) + \lambda\, \Omega(\mathbf{w}) \\
\Omega_{2}(\mathbf{w}) &= \tfrac{1}{2}\lVert \mathbf{w} \rVert_2^2,
\qquad
\Omega_{1}(\mathbf{w}) = \sum_{j=1}^{d} \lvert w_j \rvert
\end{aligned}
\tag{2}
$$

- $\mathbf{w}$: $(d)$. $\Omega$ (đọc "ô-mê-ga"): khoản thuế, một con số.
- $\lambda \ge 0$ (đọc "lam-đa"): thuế suất. Bằng 0 là không phạt, càng lớn thì trọng số càng nhỏ.
- $\Omega_2$ là **L2**, còn gọi là **ridge**. $\Omega_1$ là **L1**, còn gọi là **lasso**. [Bài MLE và MAP](/lesson/uoc-luong-mle-va-map) đã giải thích chúng từ đâu ra.
- Không phạt hệ số tự do $b$, vì nó chỉ nâng hạ cả đường chứ không làm đường cong thêm.

Hai loại thuế cho kết quả rất khác. Xét trường hợp đơn giản nhất: các cột không tương quan với nhau và đã cùng thang đo, nên mỗi trọng số tính riêng được. Lấy một trọng số mà nếu không phạt thì bằng $a$:

$$
w_{\mathrm{L2}} = \frac{a}{1 + \lambda},
\qquad
w_{\mathrm{L1}} = S(a, \lambda) = \operatorname{sign}(a)\,\max(\lvert a \rvert - \lambda,\ 0)
\tag{3}
$$

Thử với $\lambda = 0{,}5$:

| Trọng số khi không phạt | 3 | 1 | 0,4 |
|---|---|---|---|
| Sau L2 | 2 | 0,67 | 0,27 |
| Sau L1 | 2,5 | 0,5 | **0** |

L2 *chia* cho một số nên trọng số nhỏ đi mà không bao giờ hết hẳn. L1 *trừ* một lượng cố định nên trọng số yếu về thẳng 0. Lý do sâu xa là góc nhọn của $\lvert w \rvert$ tại 0, xem [dưới đạo hàm](/lesson/quy-hoach-tuyen-tinh-va-doi-ngau?muc=duoi-dao-ham-khi-ham-co-goc-nhon). Vì vậy L1 còn được dùng để **chọn đặc trưng**: cột nào có trọng số 0 thì bỏ luôn.

### Cross-validation: luân phiên ra đề

Có 300 mẫu mà chỉ giấu 50 mẫu để chấm thì điểm rất may rủi. **K-fold cross-validation** chia dữ liệu thành $K$ phần bằng nhau. Lần lượt mỗi phần làm đề thi một lần, các phần còn lại để học:

$$
\mathrm{CV} = \frac{1}{K}\sum_{k=1}^{K} m_k
\tag{4}
$$

- $m_k$: điểm của lần chấm bằng phần thứ $k$, một con số. Thường chọn $K = 5$ hoặc $10$.

Mọi mẫu đều được làm đề thi đúng một lần. Đổi lại, phải huấn luyện $K$ lần. Hãy ghi cả độ lệch chuẩn của các $m_k$: hai mô hình hơn kém nhau 0,5% chẳng nói lên gì khi các lần chấm dao động 2%. Nếu một lớp rất hiếm, dùng **stratified** K-fold để phần nào cũng giữ đúng tỉ lệ các lớp.

### Điểm trên tập test đáng tin tới đâu?

Mô hình đã chốt, bạn chấm nó trên 1.000 tin nhắn chưa ai thấy. Mỗi tin giống một lần tung đồng xu: sai hoặc không sai. [Bất đẳng thức Hoeffding](/lesson/thong-ke-suy-luan) nói tỉ lệ sai đo được khó mà lệch xa tỉ lệ sai thật. Nhưng nếu dùng cùng tập đó để chọn một trong $M$ mô hình, bạn có $M$ cơ hội gặp một mô hình chỉ *ăn may*, nên khoảng lệch phải nới ra. Với xác suất ít nhất $1 - \delta$, mọi mô hình đem so đều thỏa:

$$
\lvert \hat{R} - R \rvert \;\le\; \sqrt{\frac{\log(2M / \delta)}{2n}}
$$

- $\hat{R}$: tỉ lệ sai trên tập test. $R$: tỉ lệ sai thật khi chạy ngoài đời. $n$: số mẫu test.
- $M$: số mô hình đem ra so trên tập đó. $\delta$ (đọc "đen-ta"): khả năng câu này sai, bảng dưới lấy 0,05.

| Số mẫu test | Chấm đúng 1 mô hình | Chọn trong 20 | Chọn trong 1.000 |
|---|---|---|---|
| 200 | ±9,6 điểm phần trăm | ±12,9 | ±16,3 |
| 1.000 | ±4,3 | ±5,8 | ±7,3 |
| 10.000 | ±1,4 | ±1,8 | ±2,3 |

Có hai điều đáng nhớ. Công thức không hề hỏi mô hình là gì: đường thẳng hay mạng một tỉ tham số thì tập test vẫn đáng tin như nhau, miễn là mô hình chưa từng thấy nó. Và thấy hai mô hình hơn kém nhau 1 điểm phần trăm trên 200 mẫu thì chưa nói được gì. Khi cả hai cùng làm một bộ đề, có cách so nhạy hơn là [kiểm định McNemar](/lesson/chon-kiem-dinh-thong-ke).

### Tin điểm trên tập huấn luyện được không? Số chiều VC

Tập huấn luyện thì khác. Lúc học, máy chọn một đường trong *vô số* đường vẽ được, nên $M$ là vô hạn và công thức trên chẳng nói lên gì. Vapnik và Chervonenkis đổi cách đếm: đừng đếm có bao nhiêu đường, hãy đếm có bao nhiêu **kiểu tô nhãn** mà các đường đó tạo ra được.

**Số chiều VC** của một họ mô hình là số điểm nhiều nhất mà bạn có thể đặt sao cho họ đó tô được theo *mọi* kiểu. Với đường thẳng trên mặt phẳng, con số này là 3:

![Bên trái là tám ô, mỗi ô có ba điểm xếp thành tam giác với một kiểu tô hai màu khác nhau, ô nào cũng có một đường thẳng tách được hai màu. Bên phải là bốn điểm ở bốn góc hình vuông, hai góc chéo nhau cùng màu: không có đường thẳng nào tách được.](/images/so-chieu-vc.svg)

Ba điểm không thẳng hàng có $2^3 = 8$ kiểu tô, và kiểu nào cũng có một đường thẳng tách được. Bốn điểm thì đặt kiểu gì cũng có một cách tô làm đường thẳng bó tay, dễ thấy nhất là bốn góc hình vuông tô chéo nhau. Với $d$ đặc trưng, bộ phân loại tuyến tính có số chiều VC là $d + 1$, bằng đúng số tham số của nó.

Gọi $h$ là số chiều VC và $\hat{R}_{\mathrm{train}}$ là tỉ lệ sai trên $n$ mẫu huấn luyện. Với xác suất ít nhất $1 - \delta$:

$$
R \;\le\; \hat{R}_{\mathrm{train}} + \sqrt{\frac{h \left( \log\frac{2n}{h} + 1 \right) + \log\frac{4}{\delta}}{n}}
$$

Với $h = 3$ và $\delta = 0{,}05$, phần căn bậc hai là 0,16 khi có 1.000 mẫu, còn 0,058 khi có 10.000 mẫu. Trong thực tế con số này quá bi quan, nên ai cũng dùng tập validation. Giá trị của nó nằm ở lời giải thích: **máy học được từ dữ liệu khi số mẫu lớn hơn nhiều so với độ linh hoạt của mô hình**, chứ không phải nhờ phép màu nào.

### Bốn ô của một dự đoán

Với câu hỏi có/không, mỗi dự đoán rơi vào một trong bốn ô. Bảng này tên là **confusion matrix**. Ví dụ 10.000 giao dịch, trong đó 100 là gian lận:

| | Mô hình báo gian lận | Mô hình cho qua |
|---|---|---|
| **Thật sự gian lận** | TP = 80 (bắt đúng) | FN = 20 (bỏ sót) |
| **Thật sự bình thường** | FP = 300 (báo nhầm) | TN = 9.600 (đúng là bình thường) |

**Accuracy** (tỉ lệ đoán đúng) là $(80 + 9600)/10000 = 96{,}8\%$, *thấp hơn* cả mô hình luôn nói "bình thường". Hai con số sau mới cho thấy giá trị thật:

$$
\begin{aligned}
\text{precision} &= \frac{TP}{TP + FP} = \frac{80}{380} \approx 0{,}21 \\[0.9em]
\text{recall} &= \frac{TP}{TP + FN} = \frac{80}{100} = 0{,}8
\end{aligned}
\tag{5}
$$

- **Precision:** trong số bị báo động, bao nhiêu phần là thật. Thấp thì đội kiểm tra mệt vô ích.
- **Recall:** trong số gian lận thật, bắt được bao nhiêu phần. Thấp thì mất tiền.

Hai con số này kéo ngược nhau: báo động dễ dãi hơn thì recall tăng, precision thường giảm. **F1** gộp chúng lại, $F_1 = \frac{2PR}{P + R}$ với $P$ là precision, $R$ là recall. Nó chỉ cao khi cả hai cùng cao. Ở đây $F_1 \approx 0{,}33$.

```video
{
  "title": "Máy Học Ứng Dụng - Bài 7. Đánh Giá Mô Hình Máy Học Phân Loại (Precision - Recall - F1 Score)",
  "source": "OVNE-Giáo Dục Việt",
  "youtubeId": "AfBfJ2imgOE",
  "searchQuery": "OVNE-Giáo Dục Việt Máy Học Ứng Dụng - Bài 7. Đánh Giá Mô Hình Máy Học Phân Loại (Precision - Recall - F1 Score)",
  "length": "25:39",
  "lang": "vi",
  "note": "Precision, recall và F1 với ví dụ tính tay, rất kỹ và dễ theo."
}
```

### Khi hai loại sai không đắt như nhau, và khi có nhiều lớp

$F_1$ coi precision và recall quan trọng ngang nhau. Sàng lọc bệnh thì bỏ sót đáng sợ hơn báo nhầm, còn lọc thư rác thì chôn nhầm một lá thư thật mới đáng sợ. **F-beta** cho bạn chỉnh cán cân:

$$
F_\beta = \frac{(1 + \beta^2)\,P\,R}{\beta^2 P + R}
\tag{6}
$$

Cách đọc: recall được coi trọng gấp $\beta$ lần precision. $\beta = 2$ nghiêng về recall, $\beta = 0{,}5$ nghiêng về precision, $\beta = 1$ là $F_1$ quen thuộc.

Bài toán có nhiều lớp thì mỗi lớp có precision, recall và $F_1$ riêng: coi lớp đó là "dương", mọi lớp khác là "âm". Gộp chúng thành một con số thì có ba kiểu:

- **Macro**: lấy trung bình cộng của các lớp, lớp 20 mẫu ngang hàng với lớp 900 mẫu. Dùng khi lớp hiếm cũng quan trọng.
- **Weighted**: trung bình có trọng số là số mẫu, nên lớp đông quyết định gần hết.
- **Micro**: gom hết dự đoán của mọi lớp rồi mới tính. Khi mỗi mẫu có đúng một nhãn, nó bằng đúng accuracy.

Báo cáo ghi "$F_1$ = 0,94" mà không nói kiểu nào thì chưa nói gì cả. Khối code [ba loại tin nhắn](/lesson/overfitting-va-danh-gia-mo-hinh?muc=ba-loai-tin-nhan-ba-kieu-trung-binh) ở dưới cho thấy cùng một mô hình có thể là 0,94 hay 0,67.

### ROC-AUC: chấm khả năng xếp hạng

Mô hình trả về điểm số, còn ngưỡng báo động là do ta chọn. Mỗi ngưỡng cho một bảng bốn ô khác nhau. **Đường ROC** vẽ hết mọi ngưỡng: trục dọc là TPR (chính là recall), trục ngang là $\mathrm{FPR} = \frac{FP}{FP + TN}$, tức tỉ lệ người bình thường bị báo nhầm. Diện tích dưới đường này gọi là **AUC**, và nó có một ý nghĩa rất dễ nhớ:

$$
\mathrm{AUC} = P(s^{+} > s^{-}) + \tfrac{1}{2} P(s^{+} = s^{-})
\tag{7}
$$

- $s^{+}$: điểm của một mẫu gian lận bất kỳ. $s^{-}$: điểm của một mẫu bình thường bất kỳ. Mỗi cái là một con số.

Bốc ngẫu nhiên một mẫu gian lận và một mẫu bình thường, AUC là xác suất mẫu gian lận có điểm cao hơn. Bằng 0,5 là xếp hạng bừa, bằng 1 là xếp hạng hoàn hảo.

Nhưng khi lớp cần tìm rất hiếm, AUC dễ làm ta tưởng bở. Gọi $\pi$ (đọc "pi") là tỉ lệ gian lận ngoài đời. Từ (5) suy ra:

$$
\text{precision} = \frac{\mathrm{TPR}\cdot\pi}{\mathrm{TPR}\cdot\pi + \mathrm{FPR}\cdot(1 - \pi)}
\tag{8}
$$

Cùng một mô hình có TPR 0,8 và FPR 0,05: khi gian lận chiếm 50%, precision là 94%. Khi gian lận chiếm 1%, precision chỉ còn 14%. Đây chính là câu chuyện xét nghiệm bệnh hiếm ở [bài Bayes](/lesson/xac-suat-va-bayes). Vì vậy, với lớp hiếm hãy nhìn thêm **đường precision-recall** và diện tích của nó, gọi là **average precision** (AP).

## Trực quan hóa và video

```visualizer
decision-boundary
```

Mô phỏng này là [hồi quy logistic](/lesson/hoi-quy-logistic-va-cross-entropy) với các đặc trưng đa thức của hai tọa độ. Chấm đặc là train, chấm rỗng là validation.

**Thử làm gì với visualizer này?**

1. Bấm lần lượt **Underfitting**, **Vừa đủ**, **Overfitting** và đọc hai loss. Train loss giảm đều, từ khoảng 0,67 xuống 0,19 rồi 0,014. Validation loss thì giảm từ 0,71 xuống 0,13 rồi vọt lên 1,9. Nhìn ranh giới ở trường hợp cuối: nó uốn éo theo từng chấm lẻ.
2. Bấm **Bậc cao nhưng có L2**. Mô hình vẫn có 45 tham số (44 trọng số và 1 hệ số tự do) như lúc học vẹt, nhưng $\lambda = 10^{-2}$ kéo validation loss từ 1,9 xuống khoảng 0,27. Chuyển biểu đồ sang **Hệ số λ** rồi kéo $\lambda$ từ nhỏ tới lớn: đường validation có hình chữ U, đường train chỉ đi lên.
3. Chọn bộ dữ liệu **Moons**, đặt $\lambda = 10^{-3}$ và tăng bậc từ 1. Loss gần như không đổi từ bậc 1 sang bậc 2, giảm mạnh ở bậc 3, rồi gần như đứng yên. Nếu phải chọn một bậc để dùng thật, bạn chọn bậc nào?

![Hai biểu đồ của cùng một mô hình trên dữ liệu có 50% và 1% mẫu dương. Trái: hai đường ROC gần trùng nhau. Phải: đường precision-recall của dữ liệu 1% nằm thấp hơn hẳn.](/images/roc-va-precision-recall.svg)

Hai đường trong hình đến từ cùng một mô hình, chỉ đổi tỉ lệ mẫu cần tìm. ROC gần như không nhận ra khác biệt. Đường precision-recall thì cho thấy ngay rằng trường hợp 1% khó dùng hơn nhiều.

```video
{
  "title": "Máy Học Ứng Dụng - Bài 8. Phép Đánh Giá ROC-AUC - Khái Niệm Ngưỡng Xác Suất",
  "source": "OVNE-Giáo Dục Việt",
  "youtubeId": "MPIwEPFGaOw",
  "searchQuery": "OVNE-Giáo Dục Việt Máy Học Ứng Dụng - Bài 8. Phép Đánh Giá ROC-AUC - Khái Niệm Ngưỡng Xác Suất",
  "length": "24:11",
  "lang": "vi",
  "note": "ROC-AUC và ý nghĩa của ngưỡng xác suất, giảng bằng tiếng Việt."
}
```

```video
{
  "title": "Machine Learning Fundamentals: Bias and Variance",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "EuBBz3bI-aA",
  "searchQuery": "StatQuest with Josh Starmer Machine Learning Fundamentals: Bias and Variance",
  "length": "6:36",
  "lang": "en",
  "note": "Bias và variance trong 7 phút, nhiều hình minh họa."
}
```

```video
{
  "title": "ROC and AUC, Clearly Explained!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "4jRBRDbJemM",
  "searchQuery": "StatQuest with Josh Starmer ROC and AUC, Clearly Explained",
  "length": "16:17",
  "lang": "en",
  "note": "Dựng đường ROC từng điểm một."
}
```

```video
{
  "title": "Lecture 8 - Data Splits, Models & Cross-Validation | Stanford CS229: Machine Learning",
  "source": "Stanford Online",
  "searchQuery": "Stanford Online Lecture 8 - Data Splits Models & Cross-Validation Stanford CS229 Machine Learning",
  "length": "1:23:26",
  "lang": "en",
  "note": "Bài giảng của Andrew Ng, xem khi muốn đi sâu hơn."
}
```

```video
{
  "title": "What the Books Get Wrong about AI [Double Descent]",
  "source": "Welch Labs",
  "youtubeId": "z64a7USuGX0",
  "searchQuery": "Welch Labs What the Books Get Wrong about AI Double Descent",
  "length": "34:06",
  "lang": "en",
  "note": "Vì sao sách cũ nói mô hình to thì hỏng, và double descent làm đổi câu chuyện đó ra sao."
}
```

```video
{
  "title": "VC Dimension – Explained",
  "source": "DataMListic",
  "youtubeId": "Ph7F21SH5AE",
  "searchQuery": "DataMListic VC Dimension Explained",
  "length": "10:42",
  "lang": "en",
  "note": "Số chiều VC là gì và vì sao nó đo được độ linh hoạt của một họ mô hình."
}
```

## Code thực hành

### Cho 500 người cùng huấn luyện

```python title="Công thức (1): huấn luyện 500 lần trên 500 tập train"
import numpy as np
from numpy.polynomial import Chebyshev


def truth(x: np.ndarray) -> np.ndarray:
    """Quy luật thật, trong thực tế ta không biết."""
    return np.sin(3 * x)


rng = np.random.default_rng(0)
sigma, n, repeats = 0.3, 40, 500
x_new = np.linspace(-0.8, 0.8, 50)  # các điểm để đánh giá

print("bậc  train  bias^2  variance  tổng + nhiễu  đo trên dữ liệu mới")
for degree in (1, 3, 5, 12):  # số bậc của đa thức
    predictions = np.empty((repeats, x_new.size))  # shape: (500, 50)
    train_errors = []
    for r in range(repeats):
        x = rng.uniform(-1, 1, n)
        y = truth(x) + rng.normal(0, sigma, n)
        model = Chebyshev.fit(x, y, degree, domain=[-1, 1])
        predictions[r] = model(x_new)
        train_errors.append(np.mean((y - model(x)) ** 2))
    bias2 = np.mean((predictions.mean(axis=0) - truth(x_new)) ** 2)
    variance = predictions.var(axis=0).mean()
    y_new = truth(x_new) + rng.normal(0, sigma, predictions.shape)
    measured = np.mean((y_new - predictions) ** 2)
    print(f"{degree:3d}  {np.mean(train_errors):.3f}  {bias2:.3f}   "
          f"{variance:7.3f}   {bias2 + variance + sigma**2:10.3f}   "
          f"{measured:10.3f}")
```

```output
bậc  train  bias^2  variance  tổng + nhiễu  đo trên dữ liệu mới
  1  0.239  0.124     0.013        0.227        0.226
  3  0.083  0.002     0.008        0.100        0.101
  5  0.078  0.000     0.012        0.102        0.102
 12  0.061  0.000     0.112        0.202        0.202
```

Cột "tổng + nhiễu" và cột đo thật khớp nhau, đúng như công thức (1). Hãy nhìn cột train: loss giảm đều theo bậc. Nếu chỉ nhìn nó, bạn sẽ chọn bậc 12, trong khi sai số trên dữ liệu mới của bậc 12 gấp đôi bậc 3.

### Sai số giảm hai lần

100 khách, mỗi khách có 400 dấu hiệu, dấu hiệu nào cũng góp vào kết quả một chút. Ta cho mô hình tuyến tính dùng 10 cột đầu, rồi 40, rồi nhiều hơn cả số khách:

```python title="Double descent với hồi quy tuyến tính"
import numpy as np

rng = np.random.default_rng(0)
SO_MAU, TAT_CA = 100, 400       # 100 khách, 400 dấu hiệu

print("số cột dùng | sai trên train | sai trên test")
for D in (10, 40, 70, 90, 100, 110, 130, 200, 400):
    tr, te = [], []
    for _ in range(30):                      # 30 bộ dữ liệu khác nhau
        that = rng.normal(size=TAT_CA) / np.sqrt(TAT_CA)
        X = rng.normal(size=(SO_MAU + 500, TAT_CA))
        y = X @ that + 0.1 * rng.normal(size=len(X))
        # pinv: nếu có nhiều cách khớp như nhau, lấy trọng số nhỏ nhất
        w = np.linalg.pinv(X[:SO_MAU, :D]) @ y[:SO_MAU]
        sai = (X[:, :D] @ w - y) ** 2
        tr.append(sai[:SO_MAU].mean())
        te.append(sai[SO_MAU:].mean())
    print(f"{D:11d} | {np.median(tr):14.2f} | {np.median(te):13.2f}")
```

```output
số cột dùng | sai trên train | sai trên test
         10 |           0.87 |          1.11
         40 |           0.53 |          1.53
         70 |           0.25 |          2.90
         90 |           0.08 |          7.82
        100 |           0.00 |        171.67
        110 |           0.00 |          7.44
        130 |           0.00 |          2.78
        200 |           0.00 |          1.27
        400 |           0.00 |          0.75
```

Từ 10 tới 100 cột là câu chuyện quen thuộc: train giảm, test tăng, và ở đúng 100 cột cho 100 khách thì sai số test vọt lên trời. Đi tiếp, train vẫn bằng 0 mà test lại xuống, tới 400 cột còn thấp hơn mọi mô hình nhỏ phía trên. Điều kiện để có đoạn xuống thứ hai này là các cột thêm vào *có chứa thông tin*. Thêm 300 cột rác thì không có phép màu nào.

### Lasso từ đầu

Cách làm: giữ nguyên mọi trọng số trừ một cái, chỉnh cái đó cho tốt nhất bằng công thức (3), rồi chuyển sang cái tiếp theo, đi nhiều vòng. Cách này tên là **coordinate descent**.

```python title="L1 đưa trọng số thừa về đúng 0, L2 thì không"
import numpy as np
from sklearn.linear_model import Lasso, Ridge


def soft_threshold(a: float, lam: float) -> float:
    """Hàm S trong công thức (3)."""
    return float(np.sign(a) * max(abs(a) - lam, 0.0))


def lasso(
    X: np.ndarray, y: np.ndarray, lam: float, sweeps: int = 200
) -> np.ndarray:
    """Cực tiểu ||y - Xw||^2 / (2n) + lam * ||w||_1. X: (n, d)."""
    n, d = X.shape
    w = np.zeros(d)
    residual = y.copy()  # y - Xw, shape: (n,)
    scale = (X**2).sum(axis=0) / n  # shape: (d,)
    for _ in range(sweeps):
        for j in range(d):  # tối ưu từng trọng số, giữ nguyên phần còn lại
            residual += X[:, j] * w[j]  # bỏ đóng góp cũ của cột j
            w[j] = soft_threshold(X[:, j] @ residual / n, lam) / scale[j]
            residual -= X[:, j] * w[j]  # thêm lại đóng góp mới
    return w


rng = np.random.default_rng(0)
n, d = 60, 20
X = rng.normal(size=(n, d))
w_true = np.zeros(d)
w_true[:3] = [3.0, -2.0, 1.0]  # chỉ 3 trong 20 đặc trưng có ích
y = X @ w_true + rng.normal(size=n)

w_l1 = lasso(X, y, lam=0.25)
w_l2 = Ridge(alpha=0.25 * n, fit_intercept=False).fit(X, y).coef_
reference = Lasso(alpha=0.25, fit_intercept=False, tol=1e-10).fit(X, y)
print("khớp sklearn:", np.allclose(w_l1, reference.coef_, atol=1e-6))
for name, w in (("L1", w_l1), ("L2", w_l2)):
    print(f"{name}: 3 trọng số đầu {w[:3].round(2)}, "
          f"số trọng số bằng 0: {np.sum(w == 0)}/{d}")
```

```output
khớp sklearn: True
L1: 3 trọng số đầu [ 2.92 -1.56  0.75], số trọng số bằng 0: 17/20
L2: 3 trọng số đầu [ 2.45 -1.24  0.71], số trọng số bằng 0: 0/20
```

Với seed này, lasso loại đúng cả 17 cột thừa. Đổi seed thì thường sót lại một vài cột, nên đừng coi lasso là cách chọn cột chắc chắn. Cái giá là những trọng số có ích cũng bị kéo nhỏ đi so với giá trị thật $(3, -2, 1)$, vì thuế trừ đều tất cả. Nhiều người dùng lasso để chọn cột, rồi huấn luyện lại không phạt trên các cột được chọn.

### K-fold đúng cách

```python title="Bộ chuẩn hóa nằm bên trong từng fold"
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import KFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler


def kfold_indices(n: int, k: int, seed: int) -> list[np.ndarray]:
    """Xáo trộn 0..n-1 rồi cắt thành k phần gần bằng nhau."""
    return np.array_split(np.random.default_rng(seed).permutation(n), k)


def cross_validate(
    X: np.ndarray, y: np.ndarray, C: float, folds: list[np.ndarray]
) -> np.ndarray:
    """Accuracy của từng fold, shape: (k,)."""
    scores = []
    for k, held_out in enumerate(folds):
        rest = np.concatenate(folds[:k] + folds[k + 1 :])
        mean, std = X[rest].mean(axis=0), X[rest].std(axis=0)  # chỉ từ rest
        model = LogisticRegression(C=C, max_iter=5000)
        model.fit((X[rest] - mean) / std, y[rest])
        predicted = model.predict((X[held_out] - mean) / std)
        scores.append(np.mean(predicted == y[held_out]))
    return np.array(scores)


X, y = load_breast_cancer(return_X_y=True)  # (569, 30), (569,)
folds = kfold_indices(len(y), k=5, seed=0)
for C in (0.001, 0.1, 1.0, 1000.0):
    scores = cross_validate(X, y, C, folds)
    print(f"C = {C:<7g} accuracy {scores.mean():.3f} "
          f"± {scores.std(ddof=1):.3f}")

# Pipeline gói bộ chuẩn hóa với mô hình, nên sklearn tự làm đúng như trên
model = LogisticRegression(max_iter=5000)  # C mặc định bằng 1
pipeline = make_pipeline(StandardScaler(), model)
splitter = KFold(5, shuffle=True, random_state=0)
theirs = cross_val_score(pipeline, X, y, cv=splitter)
print(f"sklearn, C = 1: {theirs.mean():.3f} ± {theirs.std(ddof=1):.3f}")
```

```output
C = 0.001   accuracy 0.898 ± 0.044
C = 0.1     accuracy 0.977 ± 0.015
C = 1       accuracy 0.979 ± 0.008
C = 1000    accuracy 0.961 ± 0.010
sklearn, C = 1: 0.972 ± 0.019
```

`C` là nghịch đảo của mức phạt, như đã nói ở [bài trước](/lesson/hoi-quy-logistic-va-cross-entropy) (scikit-learn từ bản 1.10 thay bằng `alpha = 1 / C`). Quá nhỏ thì học chưa tới, quá lớn thì gần như không phạt gì. Giữa `C` bằng 0,1 và bằng 1, chênh lệch nhỏ hơn độ lệch chuẩn, nên đừng quá tin vào thứ hạng. Kết quả của scikit-learn hơi khác vì nó xáo dữ liệu kiểu khác.

### Precision, recall và ROC-AUC từ đầu

```python title="Công thức (5), (7), đối chiếu với scikit-learn"
import numpy as np
from scipy.stats import rankdata
from sklearn.metrics import (average_precision_score, precision_score,
                             recall_score, roc_auc_score)


def confusion(y: np.ndarray, flagged: np.ndarray) -> tuple[int, ...]:
    """y: nhãn 0/1, flagged: dự đoán bool, cùng shape (n,)."""
    positive = y == 1
    tp = int(np.sum(flagged & positive))
    fp = int(np.sum(flagged & ~positive))
    fn = int(np.sum(~flagged & positive))
    return tp, fp, fn, len(y) - tp - fp - fn


def roc_auc(y: np.ndarray, scores: np.ndarray) -> float:
    """Tính (7) qua thứ hạng, O(n log n) thay vì so mọi cặp."""
    ranks = rankdata(scores)  # hạng từ 1, điểm bằng nhau lấy trung bình
    n_pos = int(np.sum(y == 1))
    n_neg = len(y) - n_pos
    # Tổng hạng của mẫu dương, trừ phần nhỏ nhất có thể có
    wins = ranks[y == 1].sum() - n_pos * (n_pos + 1) / 2
    return float(wins / (n_pos * n_neg))


rng = np.random.default_rng(0)
y = (rng.random(20_000) < 0.01).astype(int)  # 1% gian lận
scores = rng.normal(loc=2.0 * y)  # mẫu dương có điểm cao hơn 2 đơn vị

print(f"luôn đoán 0: accuracy = {np.mean(y == 0):.3f}")
for threshold in (1.0, 2.0, 3.0):
    flagged = scores > threshold
    tp, fp, fn, tn = confusion(y, flagged)
    precision, recall = tp / (tp + fp), tp / (tp + fn)
    assert np.isclose(precision, precision_score(y, flagged))
    assert np.isclose(recall, recall_score(y, flagged))
    print(f"ngưỡng {threshold}: accuracy = {(tp + tn) / len(y):.3f}, "
          f"precision = {precision:.2f}, recall = {recall:.2f}")

auc = roc_auc(y, scores)
print(f"ROC-AUC = {auc:.3f}, khớp sklearn:",
      np.isclose(auc, roc_auc_score(y, scores)))
print(f"average precision = {average_precision_score(y, scores):.3f}")
```

```output
luôn đoán 0: accuracy = 0.990
ngưỡng 1.0: accuracy = 0.842, precision = 0.05, recall = 0.83
ngưỡng 2.0: accuracy = 0.971, precision = 0.17, recall = 0.48
ngưỡng 3.0: accuracy = 0.990, precision = 0.47, recall = 0.14
ROC-AUC = 0.911, khớp sklearn: True
average precision = 0.220
```

ROC-AUC trên 0,9 trông rất đẹp. Nhưng ở ngưỡng bắt được phần lớn gian lận thì chỉ vài phần trăm báo động là thật, và average precision nói ra điều đó. Mốc "đoán bừa" của AP không phải 0,5 mà là tỉ lệ mẫu dương, ở đây là 0,01.

### Ba loại tin nhắn, ba kiểu trung bình

Một cửa hàng phân loại 1.000 tin nhắn: 900 tin hỏi hàng, 80 tin khiếu nại, 20 tin lừa đảo. Hàng là nhãn thật, cột là mô hình đoán:

```python title="Công thức (6), macro, weighted và micro"
import numpy as np
from sklearn.metrics import f1_score, fbeta_score

# Ba loại tin nhắn gửi tới cửa hàng: hỏi hàng, khiếu nại, lừa đảo
bang = np.array([[880, 15, 5],                   # thật là hỏi hàng
                 [20, 60, 0],                    # thật là khiếu nại
                 [14, 2, 4]])                    # thật là lừa đảo
dung = bang.diagonal()                           # shape: (3,)
P = dung / bang.sum(axis=0)                      # chia cho cột: đã đoán
R = dung / bang.sum(axis=1)                      # chia cho hàng: có thật


def f_beta(P, R, beta):
    return (1 + beta**2) * P * R / (beta**2 * P + R)


F1 = f_beta(P, R, 1)
so_mau = bang.sum(axis=1)
for ten, *so in zip(["hỏi hàng", "khiếu nại", "lừa đảo"], P, R, F1):
    print(f"{ten:<10} precision {so[0]:.2f}  recall {so[1]:.2f}"
          f"  F1 {so[2]:.2f}")
print(f"macro    {F1.mean():.3f}   (ba lớp ngang hàng nhau)")
print(f"weighted {np.average(F1, weights=so_mau):.3f}   (theo số mẫu)")
print(f"micro    {dung.sum() / bang.sum():.3f}   (chính là accuracy)")

# Trải bảng thành từng mẫu để đối chiếu với scikit-learn
that, doan = np.divmod(np.repeat(np.arange(9), bang.ravel()), 3)
print("khớp:", [bool(np.isclose(f1_score(that, doan, average=kieu), so))
                for kieu, so in (("macro", F1.mean()),
                                 ("micro", dung.sum() / bang.sum()))])
print("F2 của khiếu nại:", round(f_beta(P, R, 2)[1], 3),
      round(float(fbeta_score(that == 1, doan == 1, beta=2)), 3))
```

```output
hỏi hàng   precision 0.96  recall 0.98  F1 0.97
khiếu nại  precision 0.78  recall 0.75  F1 0.76
lừa đảo    precision 0.44  recall 0.20  F1 0.28
macro    0.670   (ba lớp ngang hàng nhau)
weighted 0.940   (theo số mẫu)
micro    0.944   (chính là accuracy)
khớp: [True, True]
F2 của khiếu nại: 0.756 0.756
```

Weighted và micro đều khoảng 0,94, nghe rất ổn. Nhưng nhìn từng lớp thì mô hình bỏ lọt 16 trên 20 tin lừa đảo. Chỉ có macro tụt xuống 0,67 để báo cho bạn biết. Khi dữ liệu lệch, hãy luôn in bảng từng lớp trước, con số gộp sau.

## Bẫy thường gặp trong production

### Chọn cột trước khi chia dữ liệu

**Data leakage** (rò rỉ dữ liệu) là "lộ đề": thông tin từ phần dùng để chấm lọt vào lúc huấn luyện. Khối dưới dùng nhãn **hoàn toàn ngẫu nhiên**, nên không mô hình nào có thể đúng hơn 50% một cách trung thực:

```python title="Đạt điểm cao trên dữ liệu không có quy luật"
import numpy as np
from sklearn.feature_selection import SelectKBest
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline

rng = np.random.default_rng(0)
X = rng.normal(size=(100, 5000))  # 5000 cột nhiễu
y = np.tile([0, 1], 50)  # nhãn không liên quan gì tới X

# SAI: chọn 20 cột "tốt nhất" bằng nhãn của toàn bộ dữ liệu
selected = SelectKBest(k=20).fit_transform(X, y)
wrong = cross_val_score(LogisticRegression(), selected, y, cv=5)

# ĐÚNG: việc chọn cột làm lại trong từng fold, không thấy fold đánh giá
pipeline = make_pipeline(SelectKBest(k=20), LogisticRegression())
right = cross_val_score(pipeline, X, y, cv=5)
print(f"chọn cột trước khi chia: {wrong.mean():.2f}")
print(f"chọn cột trong từng fold: {right.mean():.2f}")
```

```output
chọn cột trước khi chia: 0.84
chọn cột trong từng fold: 0.42
```

Trong 5.000 cột nhiễu, luôn có vài chục cột tình cờ khớp với nhãn, kể cả nhãn của những mẫu sẽ dùng để chấm. Làm đúng cách thì ra quanh 0,5 (không đúng bằng 0,5 vì chỉ có 100 mẫu). Quy tắc: **mọi bước có gọi `fit`**, như chuẩn hóa, điền ô trống, chọn cột, đều phải nằm trong `Pipeline`.

### Chia ngẫu nhiên khi dữ liệu có nhóm hoặc có thời gian

Một bệnh nhân có 20 ảnh, nằm rải ở cả train lẫn test. Mô hình chỉ cần nhận ra *bệnh nhân* là đoán đúng *bệnh*. Hoặc bạn dự đoán doanh thu tuần sau trong khi tập train có cả dữ liệu của tháng sau: mô hình đang nhìn trộm tương lai. Hãy chia sao cho giống lúc dùng thật: `GroupKFold` theo bệnh nhân hay khách hàng, `TimeSeriesSplit` hoặc một mốc ngày cắt cứng cho dữ liệu theo thời gian.

### Dùng tập test để chọn mô hình

Thử 200 thiết lập rồi lấy điểm test cao nhất thì con số đó đã gồm cả phần may mắn. Hãy chọn bằng validation, và mở tập test một lần khi đã chốt. Xem test xong lại quay về sửa thì tập đó đã trở thành đề thi thử, bạn cần một đề thật khác.

### Chấm trên dữ liệu đã cân bằng lại

Để dễ huấn luyện, người ta hay bớt mẫu bình thường cho tỉ lệ thành 50/50. Nếu tập test cũng bị bớt theo, thì precision 94% trên giấy có thể là 14% ngoài đời, đúng như phép tính ở (8). Chỉ cân bằng lại **tập train**.

### Đáp án nằm sẵn trong một cột

Mô hình đoán khách hủy dịch vụ có AUC 0,99 nhờ cột `ly_do_huy`, mà cột này chỉ được điền *sau khi* khách đã hủy. Không cách chia dữ liệu nào phát hiện được lỗi này. Với mỗi cột, hãy hỏi: lúc cần dự đoán, giá trị này đã có chưa? Kết quả tốt đến khó tin là lý do để điều tra, không phải để ăn mừng.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "them-du-lieu-hay-khong",
    "prompt": "Mô hình đúng 72% trên train và 71% trên validation, trong khi người làm được 95%. Sếp muốn chi tiền gán nhãn gấp đôi dữ liệu. Bạn khuyên thế nào?",
    "options": [
      { "text": "Đồng ý, vì dữ liệu gấp đôi thì mô hình nào cũng giỏi lên rõ rệt", "explanation": "Thêm dữ liệu chủ yếu giảm variance. Ở đây hai con số gần bằng nhau, nên variance vốn đã nhỏ." },
      { "text": "Khoan đã, hãy thử đặc trưng tốt hơn hoặc mô hình mạnh hơn trước", "explanation": "Đúng. Mô hình đang học chưa tới: ngay cả câu đã ôn nó cũng làm sai, tức là bias lớn. Thêm dữ liệu cùng loại vẫn sẽ cho kết quả quanh 71 tới 72%.", "correct": true },
      { "text": "Khoan đã, hãy tăng regularization để hai con số cùng đi lên", "explanation": "Regularization làm mô hình cứng hơn, nên bệnh học chưa tới sẽ nặng thêm." },
      { "text": "Khoan đã, chắc chắn có lộ đề vì hai con số quá gần nhau", "explanation": "Lộ đề làm điểm *cao* bất thường. Hai con số thấp và gần nhau là dấu hiệu kinh điển của học chưa tới." }
    ]
  },
  {
    "id": "precision-rot-khi-deploy",
    "prompt": "Mô hình bắt gian lận có precision 92% và recall 80% trên tập test được cân bằng 50/50. Chạy thật, recall vẫn khoảng 80% nhưng precision chỉ còn 10%. Vì sao?",
    "options": [
      { "text": "Kẻ gian đã đổi chiêu, nên những mẫu gian lận đã học không còn đúng nữa", "explanation": "Khi đó recall sẽ tụt trước tiên, vì mô hình bỏ sót kiểu gian lận mới. Ở đây recall giữ nguyên." },
      { "text": "Ngưỡng trên server bị đặt thấp hơn lúc thử, nên báo động tràn lan", "explanation": "Ngưỡng khác đi thì recall cũng đổi theo. Recall không đổi cho thấy ngưỡng vẫn như cũ." },
      { "text": "Gian lận ngoài đời hiếm hơn hẳn, nên báo nhầm đông hơn báo trúng", "explanation": "Đúng. Từ (8), precision 92% và recall 80% trên dữ liệu 50/50 ứng với FPR khoảng 7%. Với tỉ lệ gian lận 1%, precision chỉ còn khoảng 10%.", "correct": true }
    ]
  },
  {
    "id": "scaler-truoc-khi-chia",
    "prompt": "Đồng nghiệp chạy `StandardScaler().fit_transform(X)` trên toàn bộ dữ liệu rồi mới chia train và test. Bạn góp ý, họ đáp: \"có dùng nhãn đâu mà lộ\". Trả lời thế nào cho chính xác nhất?",
    "options": [
      { "text": "Vẫn là rò rỉ, dù với bộ chuẩn hóa thì ảnh hưởng thường nhỏ", "explanation": "Đúng, và nói đúng mức độ. Trung bình và độ lệch chuẩn đã chứa thông tin của tập test. Thói quen này rất hại khi bước đó dùng nhãn, hoặc khi dữ liệu đổi theo thời gian. Cách sửa rất rẻ: đưa vào `Pipeline`.", "correct": true },
      { "text": "Họ đúng, chỉ khi dùng tới nhãn của tập test thì mới là rò rỉ", "explanation": "Phân phối đầu vào của tập test cũng là thông tin mà lúc dùng thật bạn chưa có." },
      { "text": "Kết quả vô giá trị và chắc chắn cao hơn thực tế rất nhiều", "explanation": "Nói quá. Với dữ liệu đủ nhiều và chia ngẫu nhiên, trung bình của toàn bộ và của tập train gần như bằng nhau." }
    ]
  },
  {
    "id": "chon-chi-so",
    "prompt": "Mỗi ngày có 10.000 ca được chấm điểm, khoảng 40 ca có bệnh, nhưng bác sĩ chỉ xem được 50 ca. Cần so hai mô hình. Con số nào sát với thực tế nhất?",
    "options": [
      { "text": "Accuracy tại ngưỡng 0,5 trên cả 10.000 ca", "explanation": "Luôn đoán \"không bệnh\" đã đúng 99,6%, nên con số này gần như không phân biệt được hai mô hình." },
      { "text": "ROC-AUC tính trên toàn bộ các ca trong ngày", "explanation": "AUC tính cả những thay đổi ở hạng 3.000 hay 8.000, nơi không bác sĩ nào nhìn tới." },
      { "text": "Recall trong 50 ca có điểm cao nhất", "explanation": "Đúng. Nó đếm đúng số ca bệnh tìm được với sức người có thật. Precision trong 50 ca đầu cũng cho cùng thứ hạng.", "correct": true },
      { "text": "Cross-entropy trên tập train", "explanation": "Con số trên tập train không cho biết mô hình làm tốt với ca mới hay không." }
    ]
  },
  {
    "id": "chon-trong-200-mo-hinh",
    "prompt": "Nhóm bạn chấm 200 mô hình trên cùng một tập test 1.000 mẫu, mô hình đứng đầu đạt 91%. Nên hiểu con số 91% này thế nào?",
    "options": [
      { "text": "Nhiều khả năng cao hơn thực lực, cần chấm lại trên dữ liệu chưa ai dùng", "explanation": "Đúng. Chọn người đứng đầu trong 200 lần chấm là chọn cả người ăn may. Khoảng lệch cho phép nới từ 4,3 lên khoảng 6,7 điểm phần trăm.", "correct": true },
      { "text": "Đáng tin như khi chấm một mô hình, vì tập test chưa hề dùng để huấn luyện", "explanation": "Tập test không dùng để huấn luyện, nhưng đã dùng để chọn. Chọn cũng là một kiểu học từ nó." },
      { "text": "Thấp hơn thực lực, vì 199 mô hình kia kéo điểm trung bình đi xuống", "explanation": "Điểm của mô hình đứng đầu không bị các mô hình khác kéo xuống. Lệch ở đây là lệch lên, do ăn may." },
      { "text": "Vô nghĩa, vì 1.000 mẫu thì quá ít để chấm bất kỳ mô hình nào", "explanation": "1.000 mẫu chấm một mô hình đã chốt thì chỉ lệch khoảng 4 điểm phần trăm. Vấn đề nằm ở chuyện chọn trong 200." }
    ]
  }
]
```

### Bài tập

Bỏ sót một giao dịch gian lận thiệt hại $c_{FN}$, chặn nhầm một giao dịch thật tốn $c_{FP}$. Với tập validation có nhãn $\mathbf{y}$: $(n)$ và xác suất dự đoán $\mathbf{p}$: $(n)$, tổng chi phí tại ngưỡng $\tau$ (đọc "tau") là

$$
\mathrm{cost}(\tau) = c_{FP}\cdot FP(\tau) + c_{FN}\cdot FN(\tau)
$$

1. Chứng minh rằng nếu xác suất đáng tin, nên chặn khi $p > \dfrac{c_{FP}}{c_{FP} + c_{FN}}$.
2. Viết hàm `best_threshold(y, p, cost_fp, cost_fn)` tìm ngưỡng rẻ nhất trên validation với độ phức tạp $O(n \log n)$, xử lý đúng khi nhiều mẫu có cùng điểm.
3. So chi phí trên một tập test riêng với ngưỡng 0,5.

````solution title="Lời giải"
**Câu 1.** Với một giao dịch có xác suất gian lận $p$: nếu chặn, chi phí kỳ vọng là $(1 - p)\,c_{FP}$; nếu cho qua, là $p\,c_{FN}$. Chặn khi $(1 - p)\,c_{FP} < p\,c_{FN}$, tức $p > \frac{c_{FP}}{c_{FP} + c_{FN}}$.

**Câu 2.** Sắp xếp điểm giảm dần. Chặn $k$ mẫu đầu tiên thì $TP$ và $FP$ là hai tổng tích lũy, nên mọi giá trị $k$ được tính trong một lượt. Các mẫu có cùng điểm phải được chặn cùng nhau, nên chỉ xét $k$ tại vị trí cuối của mỗi nhóm điểm bằng nhau.

```python title="Ngưỡng rẻ nhất trong O(n log n)"
import numpy as np


def cost(
    y: np.ndarray, p: np.ndarray, tau: float, cost_fp: float, cost_fn: float
) -> float:
    """Tổng chi phí khi chặn mọi mẫu có p >= tau."""
    blocked = p >= tau
    fp = np.sum(blocked & (y == 0))
    fn = np.sum(~blocked & (y == 1))
    return float(cost_fp * fp + cost_fn * fn)


def best_threshold(
    y: np.ndarray, p: np.ndarray, cost_fp: float, cost_fn: float
) -> float:
    """Ngưỡng tau rẻ nhất, dùng với quy tắc p >= tau."""
    order = np.argsort(-p)  # điểm giảm dần
    p_sorted, y_sorted = p[order], y[order]
    # Phần tử k là số liệu khi chặn đúng k mẫu đầu, k = 0..n
    tp = np.concatenate([[0], np.cumsum(y_sorted == 1)])
    fp = np.concatenate([[0], np.cumsum(y_sorted == 0)])
    total = cost_fp * fp + cost_fn * (tp[-1] - tp)  # shape: (n + 1,)
    # k hợp lệ khi mẫu thứ k + 1 có điểm khác mẫu thứ k
    valid = np.concatenate([[True], p_sorted[1:] != p_sorted[:-1], [True]])
    k = int(np.argmin(np.where(valid, total, np.inf)))
    return float("inf") if k == 0 else float(p_sorted[k - 1])


def sample(rng: np.random.Generator, n: int) -> tuple[np.ndarray, ...]:
    """Xác suất đáng tin: nhãn được tung đúng theo p."""
    p = 1 / (1 + np.exp(-rng.normal(-4, 2, n))).round(3)
    return (rng.random(n) < p).astype(int), p


rng = np.random.default_rng(0)
y_val, p_val = sample(rng, 20_000)
y_test, p_test = sample(rng, 20_000)
c_fp, c_fn = 1.0, 20.0

tau = best_threshold(y_val, p_val, c_fp, c_fn)
found = cost(y_val, p_val, tau, c_fp, c_fn)
brute = min(cost(y_val, p_val, t, c_fp, c_fn) for t in np.unique(p_val))
print("khớp vét cạn:", np.isclose(found, brute))
print(f"ngưỡng tìm được {tau:.3f}, lý thuyết {c_fp / (c_fp + c_fn):.3f}")
for name, t in (("0,5", 0.5), ("tìm được", tau)):
    total = cost(y_test, p_test, t, c_fp, c_fn)
    print(f"chi phí test, ngưỡng {name}: {total:.0f}")
```

```output
khớp vét cạn: True
ngưỡng tìm được 0.044, lý thuyết 0.048
chi phí test, ngưỡng 0,5: 20904
chi phí test, ngưỡng tìm được: 8495
```

Ngưỡng tìm được không trùng hẳn với lý thuyết vì tập validation hữu hạn và đường chi phí khá phẳng quanh đáy. Khi mô hình **không** cho xác suất đáng tin (dữ liệu đã bị cân bằng lại, hoặc mô hình quá tự tin), công thức ở câu 1 sai, còn cách tìm trên validation vẫn dùng được.
````

Luyện thêm:

- Viết code có máy chấm: [chia train và test](/practice/chia-tap-train-test), [chia K-fold](/practice/chia-k-fold), [precision và recall](/practice/precision-recall), [ROC-AUC](/practice/roc-auc), [đo độ hiệu chỉnh của xác suất](/practice/do-hieu-chinh).
- [Bộ đề học có giám sát](/problems/hoc-co-giam-sat): tính tay bốn ô, F1 và ảnh hưởng của lớp hiếm.

Từ đầu tới giờ, dữ liệu đưa vào mô hình luôn là những cột số gọn gàng. Ngoài đời thì có tên quận, ngày tháng, chữ viết và ô trống. Bài [đặc trưng và dữ liệu bảng](/lesson/dac-trung-va-du-lieu-bang) xử lý chuyện đó.
