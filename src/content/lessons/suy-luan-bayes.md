## Trực giác

Bạn mở một sạp bánh mì. Ba ngày đầu bán được 12, 18 và 15 ổ. Tối nay phải gọi lò đặt bánh cho ngày mai. Đặt bao nhiêu ổ?

Câu trả lời quen tay là lấy trung bình: 15 ổ. Nhưng con số 15 gọn gàng đó giấu đi hai điều:

1. **Mình chưa biết chắc sức mua thật.** Ba ngày là quá ít. Sức mua thật có thể là 12 ổ một ngày, cũng có thể là 19.
2. **Có biết chắc đi nữa thì mỗi ngày vẫn một khác.** Hôm đông, hôm vắng.

[Bài MLE và MAP](/lesson/uoc-luong-mle-va-map) chọn ra **một** con số hợp lý nhất rồi bỏ hết phần còn lại. Bài này không bỏ. Ta giữ mọi giá trị còn có thể, kèm độ tin cho từng giá trị, rồi mới hỏi: khi còn chừng ấy điều chưa biết, làm gì thì đỡ tiếc nhất? Cách nghĩ này gọi là **suy luận Bayes** (Bayesian inference).

Nó đổi câu trả lời từ "tỉ lệ khách hài lòng là 90%" thành "tỉ lệ nằm đâu đó từ 79% tới 95%, và gần như chắc chắn trên 75%". Với người phải bỏ tiền ra quyết định, câu thứ hai có ích hơn nhiều.

```video
{
  "title": "Tư Duy Bayes: Bác Sĩ, Luật Sư Cần Biết Để Không Mắc Sai Lầm!",
  "source": "Bài Học 10 Phút",
  "youtubeId": "7DD0MPjlcfI",
  "searchQuery": "Bài Học 10 Phút Tư Duy Bayes Bác Sĩ Luật Sư Cần Biết Để Không Mắc Sai Lầm",
  "length": "14:04",
  "lang": "vi",
  "note": "Cập nhật niềm tin khi có thêm bằng chứng, qua chuyện của bác sĩ và luật sư."
}
```

## Nền tảng toán học

### Từ một cái đỉnh tới cả đường cong

[Định lý Bayes](/lesson/xac-suat-va-bayes) viết cho một tham số $\theta$ và dữ liệu $\mathcal{D}$:

$$
p(\theta \mid \mathcal{D}) = \frac{p(\mathcal{D} \mid \theta)\, p(\theta)}{\int p(\mathcal{D} \mid \theta')\, p(\theta')\, d\theta'}
\tag{1}
$$

- $\theta$: điều ta muốn biết, ở đây là một con số, ví dụ tỉ lệ khách hài lòng.
- $p(\theta)$: **prior**, niềm tin trước khi xem dữ liệu. $p(\mathcal{D} \mid \theta)$: **likelihood**, dữ liệu này dễ xảy ra cỡ nào nếu $\theta$ là thật.
- $p(\theta \mid \mathcal{D})$: **posterior**, niềm tin sau khi xem dữ liệu. Đây là cả một đường cong, không phải một con số.
- Mẫu số không phụ thuộc $\theta$. Nó chỉ làm nhiệm vụ kéo cho tổng xác suất bằng 1.

MAP đi tìm đỉnh của đường cong này nên bỏ qua được mẫu số. Giờ ta muốn giữ cả đường cong thì cần nó. Với một tham số, có một cách rất thật thà: chia trục $\theta$ thành 1.000 ô, ở mỗi ô nhân prior với likelihood, rồi chia tất cả cho tổng. Phần code sẽ làm đúng như vậy.

### Đếm khen chê: phân phối Beta

Với tỉ lệ (khen hay chê, bấm hay không bấm), người ta hay dùng prior là **phân phối Beta**. Hãy đọc $\mathrm{Beta}(a, b)$ như một câu nói: "mình coi như đã thấy $a$ lần khen và $b$ lần chê". Trung bình của nó là $a / (a + b)$, và $a + b$ càng lớn thì đường cong càng nhọn. Thấy thêm $k$ lời khen trong $n$ lượt thì chỉ việc cộng vào:

$$
\theta \sim \mathrm{Beta}(a, b)
\quad\Rightarrow\quad
\theta \mid \mathcal{D} \sim \mathrm{Beta}(a + k,\; b + n - k)
\tag{2}
$$

- $a, b > 0$: hai con số của prior. $k$: số lần khen. $n$: tổng số lượt.

Prior và posterior cùng một họ, chỉ khác con số. Cặp đẹp như vậy gọi là **liên hợp** (conjugate). Trung bình của posterior cho thấy hai nguồn thông tin được trộn thế nào:

$$
\mathbb{E}[\theta \mid \mathcal{D}] = \frac{a + k}{a + b + n}
= w\, \frac{a}{a + b} + (1 - w)\, \frac{k}{n},
\qquad w = \frac{a + b}{a + b + n}
\tag{3}
$$

- $w$: phần tiếng nói của prior, từ 0 tới 1. Càng nhiều dữ liệu thì $w$ càng gần 0.

Ở bài MLE và MAP ta lấy *đỉnh* của đường cong, ở đây lấy *trung bình*. Hai số lệch nhau chút ít khi dữ liệu còn ít, rồi nhập làm một khi dữ liệu nhiều lên.

### Khoảng khả tín

Có cả đường cong rồi thì chỉ việc cắt bỏ 2,5% ở mỗi đầu, phần còn lại là **khoảng khả tín** 95% (credible interval). Nó nói đúng điều mà ai cũng *muốn* nghe: "với prior này và dữ liệu này, có 95% khả năng $\theta$ nằm trong đây".

[Khoảng tin cậy](/lesson/thong-ke-suy-luan) của bài trước nhìn rất giống nhưng nói chuyện khác: nó hứa về *cách làm*, rằng nếu lặp lại thí nghiệm nhiều lần thì khoảng 95% số khoảng tính ra sẽ chứa giá trị thật. Nhiều dữ liệu thì hai khoảng gần như trùng nhau. Ít dữ liệu thì khoảng khả tín phụ thuộc vào prior, và bạn phải nói rõ mình đã chọn prior nào.

### Đếm số lần: phân phối Gamma

Số ổ bánh mỗi ngày là số đếm, hợp với [phân phối Poisson](/lesson/phan-phoi-xac-suat) có trung bình $\lambda$. Prior đi cặp với nó là **phân phối Gamma**. Đọc $\mathrm{Gamma}(a, b)$ là "mình coi như đã bán $a$ ổ trong $b$ ngày". Thấy thêm $n$ ngày với số bán $x_1, \dots, x_n$ thì lại chỉ cộng vào:

$$
\lambda \mid \mathcal{D} \sim \mathrm{Gamma}\Bigl(a + \sum_{i=1}^{n} x_i,\; b + n\Bigr),
\qquad
\mathbb{E}[\lambda] = \frac{a}{b},
\quad
\mathrm{Var}(\lambda) = \frac{a}{b^2}
\tag{4}
$$

- $\lambda > 0$: sức mua trung bình một ngày. $a, b > 0$: hai con số của prior. $x_i$: số bán ngày $i$.

Người thuê sạp trước bạn bảo "chừng 16 ổ, có tháng 8 có tháng 24". Mình dịch câu đó thành $\mathrm{Gamma}(4;\, 0{,}25)$: trung bình 16, độ lệch chuẩn 8. Sau ba ngày bán được 45 ổ, niềm tin thành $\mathrm{Gamma}(49;\, 3{,}25)$: trung bình 15,1, độ lệch chuẩn 2,2.

### Đo đi đo lại: phân phối chuẩn

Cô bán dưa nhấc quả dưa lên, đoán 3 kg, tự nhận hay lệch chừng 0,5 kg. Đặt lên cái cân cũ được 3,6 kg, mà cái cân cũng hay lệch chừng 0,25 kg. Nên tin ai? Khi cả niềm tin ban đầu lẫn sai số của phép đo đều có hình chuông thì posterior cũng hình chuông, và nó nằm **giữa** hai bên:

$$
\mu_n = \frac{\mu_0 / \tau^2 + n \bar{x} / \sigma^2}{1 / \tau^2 + n / \sigma^2},
\qquad
\frac{1}{\tau_n^2} = \frac{1}{\tau^2} + \frac{n}{\sigma^2}
$$

- $\mu_0, \tau^2$: trung bình và phương sai của niềm tin ban đầu. $\bar{x}$: trung bình của $n$ lần đo, mỗi lần có phương sai $\sigma^2$.
- $\mu_n, \tau_n^2$: niềm tin sau khi đo. Mọi đại lượng ở đây đều là một con số.

Một chia cho phương sai gọi là **độ chắc** (precision). Cô bán dưa có độ chắc $1 / 0{,}5^2 = 4$, cái cân có $1 / 0{,}25^2 = 16$. Công thức bên trái là trung bình có trọng số: $(3 \times 4 + 3{,}6 \times 16) / 20 = 3{,}48$ kg. Công thức bên phải nói độ chắc cộng dồn lại: $4 + 16 = 20$, tức là giờ chỉ còn lệch chừng 0,22 kg, chắc hơn cả hai bên.

Làm lại phép này mỗi giây, xen giữa là bước "xe có thể đã nhúc nhích nên bớt chắc đi một chút", bạn được **bộ lọc Kalman** (Kalman filter). Nhờ nó mà bản đồ vẽ đường đi mượt mà dù GPS báo vị trí nhảy lung tung. Tự viết nó ở [bài tập bộ lọc Kalman](/practice/loc-kalman).

### Đoán ngày mai

Ta không quan tâm $\lambda$ cho lắm, ta quan tâm **số khách ngày mai**. Hãy để từng $\lambda$ còn có thể đưa ra dự đoán của nó, rồi lấy trung bình theo độ tin:

$$
p(\tilde{x} \mid \mathcal{D}) = \int p(\tilde{x} \mid \lambda)\, p(\lambda \mid \mathcal{D})\, d\lambda
\tag{5}
$$

- $\tilde{x}$: số bán của một ngày chưa tới. Phân phối này có tên là **phân phối dự báo** (posterior predictive).

Tích phân nghe ghê, nhưng code chỉ có hai dòng: rút một $\lambda$ từ posterior, rồi rút một $\tilde{x}$ từ Poisson của $\lambda$ đó. Lặp lại vài trăm nghìn lần. Độ rộng của dự báo gồm đúng hai điều đã nói ở đầu bài:

$$
\mathrm{Var}(\tilde{x} \mid \mathcal{D}) = \underbrace{\mathbb{E}[\lambda \mid \mathcal{D}]}_{(\mathrm{i})} + \underbrace{\mathrm{Var}(\lambda \mid \mathcal{D})}_{(\mathrm{ii})}
\tag{6}
$$

- (i): ngày đông ngày vắng, có thêm dữ liệu cũng không bớt được. (ii): phần chưa biết về sức mua, càng nhiều ngày thì càng nhỏ.

### Từ niềm tin tới quyết định

Mỗi hành động $q$ gây ra một thiệt hại $L(q, \tilde{x})$ tùy chuyện gì xảy ra. Cách chọn hợp lý là lấy hành động có thiệt hại **trung bình** nhỏ nhất:

$$
q^\star = \operatorname*{arg\,min}_{q}\; \mathbb{E}\bigl[ L(q, \tilde{x}) \mid \mathcal{D} \bigr]
\tag{7}
$$

- $q$: số ổ đặt lò. $L$: thiệt hại, một con số tính bằng tiền.

Áp dụng cho bánh mì: vốn $c$ một ổ, bán giá $p$, ế thì bỏ. Đặt thêm một ổ có lợi khi số tiền kỳ vọng thu thêm, $p \cdot P(\tilde{x} > q)$, còn lớn hơn vốn $c$. Vậy ta tăng $q$ cho tới khi

$$
P(\tilde{x} \le q \mid \mathcal{D}) \ge \frac{p - c}{p}
\tag{8}
$$

- $c, p$: vốn và giá bán một ổ. Vế phải là một con số từ 0 tới 1.

Vốn 10 nghìn, bán 25 nghìn thì vế phải là 0,6: hãy đặt số ổ đủ dùng trong 60% số ngày. Bán lời nhiều thì nên làm dư, lời ít thì nên làm thiếu. Con số tốt nhất **không phải** là trung bình, và muốn tìm nó thì phải có cả phân phối.

### Cân hai giả thuyết với nhau

Đồng xu của đứa em họ tung 10 lần ra 8 ngửa. Đồng xu gian, hay chỉ là may? Bayes trả lời bằng một câu hỏi khác: dữ liệu này **dễ xảy ra** dưới giả thuyết nào hơn, và dễ hơn mấy lần?

$$
\mathrm{BF} = \frac{P(\mathcal{D} \mid H_1)}{P(\mathcal{D} \mid H_0)},
\qquad
\frac{P(H_1 \mid \mathcal{D})}{P(H_0 \mid \mathcal{D})} = \mathrm{BF} \cdot \frac{P(H_1)}{P(H_0)}
$$

- $H_0$: đồng xu công bằng. $H_1$: tỉ lệ ngửa là một số chưa biết, số nào cũng có thể.
- $\mathrm{BF}$: **Bayes factor**, một con số. Nó nhân vào tỉ lệ cược bạn có trước khi tung.

Với $H_0$, xác suất ra 8 ngửa là $45 / 1024 \approx 0{,}044$. Với $H_1$ thì phải lấy trung bình trên mọi tỉ lệ ngửa có thể, và kết quả gọn đến bất ngờ: $1/11 \approx 0{,}091$. Chia nhau được khoảng 2. Nếu ban đầu bạn ngờ đồng xu gian ở mức 10% thì bây giờ là khoảng 19%. Đáng để ý, chưa đáng để cãi nhau.

Theo thói quen, BF dưới 3 là bằng chứng yếu, trên 10 là mạnh. Khác với [p-value](/lesson/thong-ke-suy-luan), con số này đo được cả bằng chứng **ủng hộ** $H_0$. Điểm yếu của nó là phụ thuộc vào prior của $H_1$: cho phép càng nhiều giá trị vô lý thì $H_1$ càng bị thiệt.

### Bốn mươi quán, mỗi quán vài đánh giá

Prior lấy ở đâu ra nếu chẳng có ai để hỏi? Khi có nhiều nhóm giống nhau, ta học luôn prior từ các nhóm. Giả sử quán thứ $j$ có tỉ lệ hài lòng $\theta_j$, và các $\theta_j$ cùng rút từ một $\mathrm{Beta}(a, b)$ chưa biết. Chọn $a, b$ sao cho dữ liệu của **tất cả** các quán dễ xảy ra nhất:

$$
(\hat{a}, \hat{b}) = \operatorname*{arg\,max}_{a, b} \sum_{j=1}^{J} \log \frac{\mathrm{B}(a + k_j,\; b + n_j - k_j)}{\mathrm{B}(a, b)}
\tag{9}
$$

- $J$: số quán. $k_j, n_j$: số lời khen và số đánh giá của quán $j$. $\mathrm{B}$: hàm beta, một hàm có sẵn trong SciPy.

Có $\hat{a}, \hat{b}$ rồi thì mỗi quán lại dùng công thức (2). Quán ít đánh giá bị kéo mạnh về mức chung, quán nhiều đánh giá gần như đứng yên. Hiện tượng đó gọi là **co về trung bình** (shrinkage), còn cách làm này gọi là **empirical Bayes**. Xếp hạng người bán, tỉ lệ bấm của quảng cáo mới, điểm của cầu thủ mới đá ba trận: chỗ nào cũng gặp.

### Khi không có công thức đẹp

Chỉ một số ít cặp là liên hợp. Hồi quy logistic đã không có công thức cho posterior. Chia lưới thì chỉ hợp với một, hai tham số: mười tham số, mỗi tham số 100 ô, là $10^{20}$ ô. [Bài sau](/lesson/monte-carlo-va-chuoi-markov) chỉ cách *rút mẫu* từ posterior mà không cần tính mẫu số của công thức (1).

Có một mẹo nhanh nên thử đầu tiên, tên là **xấp xỉ Laplace**. Leo lên đỉnh của posterior, tức là [điểm MAP](/lesson/uoc-luong-mle-va-map), rồi đặt vào đó một hình chuông có cùng độ cong. Gọi $\ell(\theta) = \log P(D, \theta)$. Độ cong đo bằng đạo hàm bậc hai của $\ell$ tại đỉnh $\hat{\theta}$, nên với một tham số thì:

$$
P(\theta \mid D) \approx \mathcal{N}\left( \hat{\theta},\; \frac{1}{-\ell''(\hat{\theta})} \right)
$$

Dữ liệu càng nhiều thì posterior càng giống hình chuông và mẹo này càng chính xác. Posterior lệch hẳn một bên hoặc có hai đỉnh thì nó sai.

### Đường thứ hai: ôm sát posterior bằng một hình dễ tính

Rút mẫu thì đúng nhưng chậm. Khi có hàng triệu dòng hay hàng nghìn tham số, người ta thường đi đường khác, tên là **suy luận biến phân** (variational inference). Chọn sẵn một họ phân phối dễ tính, thường là hình chuông, rồi xoay hai núm trung bình và độ lệch chuẩn cho tới khi nó ôm sát posterior nhất. Bài toán *tính tích phân* biến thành bài toán *tối ưu*, thứ mà gradient descent làm rất giỏi.

Muốn nói "ôm sát" thì phải đo. Thước đo là [khoảng cách KL](/lesson/ly-thuyet-thong-tin) giữa hình chuông $q$ và posterior. Nhưng posterior có cái mẫu số ta không tính nổi, vậy đo kiểu gì? Có một đẳng thức cứu nguy:

$$
\log P(D) = \underbrace{\mathbb{E}_{q}\bigl[ \log P(D, \theta) - \log q(\theta) \bigr]}_{\mathrm{ELBO}} + \mathrm{KL}\bigl( q(\theta) \,\|\, P(\theta \mid D) \bigr)
$$

- $\theta$: tham số cần đoán. $D$: dữ liệu. $P(D, \theta)$: likelihood nhân prior, tính được dễ dàng.
- $q(\theta)$: hình chuông mà ta xoay núm. Mọi số hạng đều là một con số.

Vế trái không phụ thuộc $q$. Vậy đẩy **ELBO** lên cao bao nhiêu thì KL tụt xuống bấy nhiêu, mà ELBO thì không đụng gì tới cái mẫu số khó. KL không bao giờ âm, nên ELBO luôn nằm dưới $\log P(D)$, đúng như tên của nó: cận dưới của evidence. Bạn sẽ gặp lại đúng đại lượng này khi học [VAE](/lesson/autoencoder-vae-gan).

Cái giá phải trả: hình chuông không thể có hai đỉnh, và cách đo KL theo chiều này phạt rất nặng khi $q$ đặt xác suất vào chỗ posterior gần bằng 0. Vì vậy $q$ thường co lại và **tự tin hơn mức nên có**. Dùng nó để có đáp án nhanh, còn khi khoảng tin cậy quyết định chuyện lớn thì nên rút mẫu để kiểm tra lại.

## Trực quan hóa và video

![Bên trái: bốn đường cong niềm tin về tỉ lệ khách khen. Lúc chưa có đánh giá, đường cong thấp và rộng, từ khoảng 0,5 tới 1. Sau 3 khen trên 3, nó dịch sang phải. Sau 18 trên 20, nó nhọn quanh 0,87. Sau 180 trên 200, nó rất nhọn quanh 0,9. Bên phải: xác suất bán được từng số ổ bánh ngày mai. Cột màu cam là khi tin chắc vào con số 15, cột màu xanh là khi giữ cả phân phối, thấp hơn ở giữa và dày hơn ở hai đuôi.](/images/suy-luan-bayes.svg)

Hình trái dùng prior $\mathrm{Beta}(8, 2)$, tức "hàng ở đây thường được khen 80%, tin cỡ mười đánh giá". Hình phải là câu chuyện bánh mì sau ba ngày.

**Tự thử:** Bạn chọn prior $\mathrm{Beta}(2, 2)$ cho một món mới.

1. Có 3 người ăn, cả 3 khen. Posterior là gì, trung bình bao nhiêu?
2. Hôm sau thêm 7 người: 4 khen, 3 chê. Có cần giở lại ba đánh giá hôm trước không?
3. Ở hình bên phải, vì sao hai đuôi của cột xanh dày hơn?

````solution title="Đáp án phần Tự thử"
**Câu 1.** $\mathrm{Beta}(2 + 3,\; 2 + 0) = \mathrm{Beta}(5, 2)$, trung bình $5/7 \approx 71\%$. MLE sẽ nói 100%.

**Câu 2.** Không cần. Posterior hôm trước chính là prior hôm nay: $\mathrm{Beta}(5 + 4,\; 2 + 3) = \mathrm{Beta}(9, 5)$, trung bình $9/14 \approx 64\%$. Gộp cả mười người rồi tính một lần cũng ra đúng như vậy.

**Câu 3.** Cột cam chỉ có phần (i) của công thức (6): ngày đông ngày vắng quanh mức 15. Cột xanh cộng thêm phần (ii): có thể sức mua thật là 11 hoặc 19 chứ không phải 15.
````

```video
{
  "title": "The Beta distribution in 12 minutes!",
  "source": "Luis Serrano Academy",
  "youtubeId": "juF3r12nM5A",
  "searchQuery": "Luis Serrano Academy The Beta distribution in 12 minutes",
  "length": "13:31",
  "lang": "en",
  "note": "Phân phối Beta dựng từ chuyện ba đồng xu, rất nhiều hình."
}
```

```video
{
  "title": "20 - Beta conjugate prior to Binomial and Bernoulli likelihoods",
  "source": "Ox educ",
  "youtubeId": "hKYvZF9wXkk",
  "searchQuery": "Ox educ 20 - Beta conjugate prior to Binomial and Bernoulli likelihoods",
  "length": "5:12",
  "lang": "en",
  "note": "Năm phút chứng minh công thức (2)."
}
```

```video
{
  "title": "Statistics is easy | Bài 17 | Xác suất tiên nghiệm, xác suất hậu nghiệm, Bayes' Theorem",
  "source": "More More Data",
  "youtubeId": "FkMEe0fUDrA",
  "searchQuery": "More More Data Statistics is easy Bài 17 Xác suất tiên nghiệm xác suất hậu nghiệm Bayes Theorem",
  "length": "19:45",
  "lang": "vi",
  "note": "Tiên nghiệm và hậu nghiệm giảng chậm bằng tiếng Việt."
}
```

```video
{
  "title": "Bayesian Updates and Conjugate Priors",
  "source": "Steve Brunton",
  "youtubeId": "GqSX-8AQL90",
  "searchQuery": "Steve Brunton Bayesian Updates and Conjugate Priors",
  "length": "17:38",
  "lang": "en",
  "note": "Vì sao có những cặp phân phối \"liên hợp\" và chúng tiện ở chỗ nào."
}
```

```video
{
  "title": "Variational Inference | Evidence Lower Bound (ELBO) | Intuition & Visualization",
  "source": "Machine Learning & Simulation",
  "youtubeId": "HxQ94L8n0vU",
  "searchQuery": "Machine Learning Simulation Variational Inference Evidence Lower Bound ELBO Intuition Visualization",
  "length": "25:06",
  "lang": "en",
  "note": "ELBO từ đâu ra: tách log của evidence thành hai phần, có hình cho từng phần."
}
```

## Code thực hành

### Nhân hai đường cong rồi so với công thức

```python title="Công thức (1) trên lưới, đối chiếu công thức (2)"
import numpy as np
from scipy import stats

k, n = 45, 50  # 45 lời khen trong 50 đánh giá
a, b = 8, 2  # prior: thường được khen 80%, tin cỡ 10 đánh giá

theta = np.linspace(0, 1, 2001)  # các giá trị còn có thể
prior = theta ** (a - 1) * (1 - theta) ** (b - 1)
likelihood = theta**k * (1 - theta) ** (n - k)
post = prior * likelihood
post /= post.sum()  # mẫu số của (1): kéo tổng về 1

F = post.cumsum()  # cộng dồn từ trái sang
duoi, tren = theta[np.searchsorted(F, [0.025, 0.975])]
print(f"trung bình {theta @ post:.3f}, đỉnh {theta[post.argmax()]:.3f}")
print(f"khoảng khả tín 95%: [{duoi:.3f}, {tren:.3f}]")
print(f"khả năng tỉ lệ thật trên 75%: {post[theta > 0.75].sum():.1%}")

dep = stats.beta(a + k, b + n - k)  # không cần lưới
duoi, tren = dep.interval(0.95)
print(f"công thức (2): {dep.mean():.3f}, [{duoi:.3f}, {tren:.3f}], "
      f"{dep.sf(0.75):.1%}")
```

```output
trung bình 0.883, đỉnh 0.896
khoảng khả tín 95%: [0.791, 0.951]
khả năng tỉ lệ thật trên 75%: 99.6%
công thức (2): 0.883, [0.792, 0.951], 99.6%
```

Lưới và công thức khớp nhau. Hãy để ý câu hỏi cuối: "khả năng tỉ lệ thật trên 75% là bao nhiêu" có câu trả lời thẳng, chỉ việc cộng phần đường cong nằm bên phải số 0,75.

### Đặt lò bao nhiêu ổ?

```python title="Từ ba ngày bán hàng tới một quyết định"
import numpy as np
from scipy import stats

rng = np.random.default_rng(0)
ban = np.array([12, 18, 15])
a, b = 4 + ban.sum(), 0.25 + len(ban)  # công thức (4)
print(f"sức mua: trung bình {a / b:.1f}, độ lệch {a**0.5 / b:.1f}")

lam = rng.gamma(a, 1 / b, 400_000)  # NumPy dùng 1/b làm tham số thứ hai
mai = rng.poisson(lam)  # công thức (5): mỗi lambda đoán một ngày mai
chac = rng.poisson(ban.mean(), 400_000)  # tin chắc sức mua đúng bằng 15
print(f"độ lệch của dự báo: {mai.std():.2f}, nếu tin chắc vào 15: "
      f"{chac.std():.2f}")

gia, von = 25, 10  # nghìn đồng một ổ
q = np.arange(5, 31)
lai = np.array([(gia * np.minimum(mai, s) - von * s).mean() for s in q])
print(f"đặt {q[lai.argmax()]} ổ thì lãi trung bình cao nhất, "
      f"{lai.max():.0f} nghìn đồng")
muc = (gia - von) / gia
print(f"công thức (8), phân vị {muc:.0%}:", int(np.quantile(mai, muc)))
von = 20  # bánh ngon hơn, vốn gấp đôi, giá vẫn vậy
print("vốn 20 nghìn thì chỉ nên đặt:",
      int(np.quantile(mai, (gia - von) / gia)))
```

```output
sức mua: trung bình 15.1, độ lệch 2.2
độ lệch của dự báo: 4.44, nếu tin chắc vào 15: 3.87
đặt 16 ổ thì lãi trung bình cao nhất, 183 nghìn đồng
công thức (8), phân vị 60%: 16
vốn 20 nghìn thì chỉ nên đặt: 11
```

Cùng một niềm tin, đổi giá vốn là đổi quyết định. Đây là lý do nên tách hai việc: **mô hình** nói điều gì có thể xảy ra, còn **bài toán tiền bạc** nói nên làm gì. Trộn hai thứ vào một con số "dự báo 15 ổ" thì người đặt bánh không còn đường nào để tính.

### Giữ lời hứa với khách

Giờ kiểm tra xem giữ cả phân phối có đáng công không. Tạo 40.000 sạp bánh giả lập, mỗi sạp một sức mua thật. Mỗi sạp chỉ được xem 3 ngày rồi phải đặt bánh sao cho *số ngày hết bánh không quá 10%*, và một nhóm khó tính hơn: không quá 1%.

```python title="Ai giữ được lời hứa?"
import numpy as np
from scipy import stats

rng = np.random.default_rng(0)
N, a, b = 40_000, 4.0, 0.25
suc_mua = rng.gamma(a, 1 / b, N)  # sức mua thật, không ai nhìn thấy
mai = rng.poisson(suc_mua)

for ngay in (3, 30):
    tong = rng.poisson(suc_mua[:, None], (N, ngay)).sum(axis=1)
    for muc in (0.90, 0.99):
        # Cách 1: coi trung bình đo được là sự thật
        cach1 = stats.poisson.ppf(muc, tong / ngay)
        # Cách 2: phân phối dự báo, có công thức là nhị thức âm
        A, B = a + tong, b + ngay
        cach2 = stats.nbinom.ppf(muc, A, B / (B + 1))
        print(f"xem {ngay:2d} ngày, hứa hết bánh tối đa {1 - muc:3.0%}: "
              f"cách 1 {(mai > cach1).mean():.1%}, "
              f"cách 2 {(mai > cach2).mean():.1%}")
```

```output
xem  3 ngày, hứa hết bánh tối đa 10%: cách 1 11.6%, cách 2 8.4%
xem  3 ngày, hứa hết bánh tối đa  1%: cách 1 2.1%, cách 2 0.8%
xem 30 ngày, hứa hết bánh tối đa 10%: cách 1 8.6%, cách 2 8.3%
xem 30 ngày, hứa hết bánh tối đa  1%: cách 1 0.9%, cách 2 0.8%
```

Chỉ có ba ngày dữ liệu thì cách 1 hứa một đằng, ra một nẻo, nhất là với lời hứa khó: hứa 1% mà hụt tới 2,1%, gấp đôi. Cách 2 giữ được cả hai lời hứa. Có 30 ngày thì hai cách gần như nhau. Kết luận thật thà là: **giữ cả phân phối đáng công nhất khi dữ liệu ít, hoặc khi thứ bạn quan tâm nằm ở đuôi**. Còn lại thì một con số cũng tạm đủ.

### Nút mới có hơn nút cũ không?

```python title="Kết quả A/B nói bằng xác suất"
import numpy as np

rng = np.random.default_rng(0)
# số lượt xem, số đơn hàng
A, B = (4000, 200), (4000, 232)


def rut(n: int, k: int, so: int = 400_000) -> np.ndarray:
    """Rút tỉ lệ mua từ posterior. Prior Beta(1, 19): thường cỡ 5%."""
    return rng.beta(1 + k, 19 + n - k, so)


ta, tb = rut(*A), rut(*B)
hon = tb - ta
print(f"khả năng B hơn A: {(hon > 0).mean():.1%}")
duoi, tren = np.quantile(hon, [0.025, 0.975])
print(f"B hơn A từ {duoi:+.2%} tới {tren:+.2%}")
print(f"chọn B mà sai thì mất trung bình "
      f"{np.maximum(-hon, 0).mean() * 1e4:.1f} đơn trên 10.000 lượt")
print(f"giữ A mà sai thì mất trung bình  "
      f"{np.maximum(hon, 0).mean() * 1e4:.1f} đơn trên 10.000 lượt")
```

```output
khả năng B hơn A: 94.4%
B hơn A từ -0.19% tới +1.79%
chọn B mà sai thì mất trung bình 1.2 đơn trên 10.000 lượt
giữ A mà sai thì mất trung bình  80.9 đơn trên 10.000 lượt
```

Kiểm định ở [bài thống kê suy luận](/lesson/thong-ke-suy-luan) sẽ bảo hai nút này "chưa khác nhau có ý nghĩa". Cách nhìn ở đây trả lời thẳng hơn cho người quyết định: chọn B thì khả năng cao là đúng, mà có sai cũng mất rất ít. Nếu đổi nút không tốn gì thì cứ đổi. Nếu đổi nút phải viết lại cả hệ thống thì nên chờ thêm dữ liệu.

### Bốn mươi quán

```python title="Học prior từ chính các quán, công thức (9)"
import numpy as np
from scipy.optimize import minimize
from scipy.special import betaln

rng = np.random.default_rng(3)
J = 40
that = rng.beta(18, 2, J)  # tỉ lệ hài lòng thật, dữ liệu giả lập
n = np.exp(rng.uniform(np.log(4), np.log(400), J)).astype(int)
k = rng.binomial(n, that)


def am_log(t: np.ndarray) -> float:
    a, b = np.exp(t)  # tìm trên thang log để a, b luôn dương
    return -np.sum(betaln(a + k, b + n - k) - betaln(a, b))


a, b = np.exp(minimize(am_log, [0.0, 0.0], method="Nelder-Mead").x)
print(f"prior học được: Beta({a:.1f}, {b:.1f}), "
      f"trung bình {a / (a + b):.2f}")

tho, co = k / n, (a + k) / (a + b + n)
for ten, u in (("tỉ lệ thô", tho), ("đã co lại", co),
               ("một số chung", np.full(J, k.sum() / n.sum()))):
    print(f"{ten:12s} sai số {np.sqrt(np.mean((u - that) ** 2)):.3f}")

for ten, u in (("tỉ lệ thô", tho), ("đã co lại", co)):
    dau = np.argsort(-u, kind="stable")[:5]  # hòa thì theo thứ tự cũ
    print(f"5 quán đứng đầu theo {ten}: số đánh giá", n[dau],
          "tỉ lệ thật", that[dau].round(2))
```

```output
prior học được: Beta(21.1, 2.9), trung bình 0.88
tỉ lệ thô    sai số 0.045
đã co lại    sai số 0.039
một số chung sai số 0.072
5 quán đứng đầu theo tỉ lệ thô: số đánh giá [ 4  5 13  4  4] tỉ lệ thật [0.96 0.86 0.94 0.97 0.94]
5 quán đứng đầu theo đã co lại: số đánh giá [300 340  67 222 138] tỉ lệ thật [0.99 0.96 0.97 0.9  0.92]
```

Bảng xếp hạng theo tỉ lệ thô bị các quán có 4, 5 đánh giá chiếm gần hết chỗ. Sau khi co lại, đứng đầu là các quán đã được nhiều người thử. Và nhìn vào sai số: tin riêng từng quán thì nhiễu, gộp hết làm một thì mất khác biệt, co lại nằm giữa và đúng nhất.

### Suy luận biến phân trong ba mươi dòng

14 trong 20 khách thích món mới. Đổi tỉ lệ thích $p$ thành $t = \log\frac{p}{1 - p}$ để $t$ chạy được trên cả trục số, rồi tìm hình chuông ôm sát posterior của $t$. Bài này chỉ có một tham số nên ta chia lưới được, và biết đáp án thật để đối chiếu:

```python title="Leo dốc trên ELBO, rồi so với đáp án chia lưới"
import numpy as np
from scipy import stats

THICH, TONG = 14, 20                 # 14 trong 20 khách thích món mới


def log_chung(t: np.ndarray) -> np.ndarray:
    """log của likelihood nhân prior N(0; 1,5 bình phương)."""
    prior = stats.norm.logpdf(t, 0, 1.5)
    return THICH * t - TONG * np.log1p(np.exp(t)) + prior


def doc(t: np.ndarray) -> np.ndarray:
    """Đạo hàm của log_chung theo t."""
    return THICH - TONG / (1 + np.exp(-t)) - t / 1.5**2


eps = stats.norm.ppf((np.arange(400) + 0.5) / 400)    # 400 điểm chuẩn
m, log_s = 0.0, 0.0                                   # hai cái núm
for buoc in range(301):
    s = np.exp(log_s)
    t = m + s * eps                                   # mẫu lấy từ q
    if buoc in (0, 10, 50, 300):
        elbo = np.mean(log_chung(t) - stats.norm.logpdf(t, m, s))
        print(f"bước {buoc:3d}: trung bình {m:.2f}, độ lệch chuẩn "
              f"{s:.2f}, ELBO {elbo:.4f}")
    m += 0.05 * np.mean(doc(t))
    log_s += 0.05 * (np.mean(doc(t) * s * eps) + 1)

luoi = np.linspace(-6, 8, 20001)
p = np.exp(log_chung(luoi))
mau_so = p.sum() * (luoi[1] - luoi[0])                # P(D)
p /= p.sum()
tb = (p * luoi).sum()
do_lech = np.sqrt((p * (luoi - tb) ** 2).sum())
print(f"chia lưới: trung bình {tb:.2f}, độ lệch chuẩn {do_lech:.2f}, "
      f"log P(D) {np.log(mau_so):.4f}")
```

```output
bước   0: trung bình 0.00, độ lệch chuẩn 1.00, ELBO -16.2454
bước  10: trung bình 0.76, độ lệch chuẩn 0.54, ELBO -13.5642
bước  50: trung bình 0.80, độ lệch chuẩn 0.47, ELBO -13.5391
bước 300: trung bình 0.80, độ lệch chuẩn 0.47, ELBO -13.5391
chia lưới: trung bình 0.80, độ lệch chuẩn 0.47, log P(D) -13.5371
```

ELBO leo lên rồi dừng ở ngay dưới $\log P(D)$. Khoảng hở 0,002 còn lại chính là KL: posterior hơi lệch một chút nên hình chuông không khớp tuyệt đối. Mẹo viết mẫu thành $m + s\,\varepsilon$ để lấy được đạo hàm theo $m$ và $s$ có tên là **reparameterization trick**, cũng là thứ làm cho VAE học được.

## Bẫy thường gặp trong production

### Ngày nào cũng mở ra xem, thấy 95% là dừng

Nhiều người nghĩ cách Bayes thì muốn xem lúc nào cũng được. Thử với hai nút **giống hệt nhau**:

```python title="Hai nút giống nhau, dừng khi một bên đạt 95%"
import numpy as np

rng = np.random.default_rng(1)
LAN, NGAY, MOI = 1000, 20, 200  # 1000 thí nghiệm, 20 ngày, 200 lượt/ngày
dau = rng.binomial(MOI, 0.10, (2, LAN, NGAY)).cumsum(axis=2)
n = MOI * np.arange(1, NGAY + 1)
hon = np.zeros((LAN, NGAY))
for _ in range(1000):  # đếm số lần tỉ lệ rút ra của B lớn hơn A
    a, b = rng.beta(1 + dau, 9 + n - dau)
    hon += (b > a) / 1000
bao = (hon > 0.95) | (hon < 0.05)
print(f"chỉ xem một lần vào ngày cuối: báo nhầm {bao[:, -1].mean():.0%}")
print(f"ngày nào cũng xem, thấy là dừng: {bao.any(axis=1).mean():.0%}")
```

```output
chỉ xem một lần vào ngày cuối: báo nhầm 10%
ngày nào cũng xem, thấy là dừng: 40%
```

Báo nhầm nhảy từ 10% lên 40%. Con số 95% của Bayes vẫn đúng nghĩa của nó, nhưng nó không hứa gì về **tỉ lệ báo nhầm** khi bạn được quyền dừng đúng lúc đẹp nhất. Nếu tỉ lệ đó quan trọng, hãy chốt trước ngày kết thúc, hoặc dùng thiết kế cho phép xem giữa chừng ở [bài A/B test](/lesson/ab-test-va-nhan-qua).

### Tưởng prior phẳng là không thiên vị

$\mathrm{Beta}(1, 1)$ coi mọi tỉ lệ từ 0% tới 100% đều dễ xảy ra như nhau. Với tỉ lệ mua hàng, câu đó rất vô lý: ai cũng biết nó cỡ vài phần trăm. Hôm đầu có 1 đơn trên 5 lượt xem, prior phẳng sẽ đoán tỉ lệ mua khoảng 29%. Hãy viết điều mình thật sự biết thành prior, ghi nó vào báo cáo, và thử vài prior khác nhau xem kết luận có đổi không. Kết luận mà lật theo prior nghĩa là dữ liệu chưa đủ.

### Đem khoảng của tham số nói về ngày mai

Khoảng khả tín của $\lambda$ là "sức mua *trung bình* từ 11 tới 20 ổ". Số bán của *một ngày cụ thể* dao động rộng hơn, theo công thức (6). Có thêm một năm dữ liệu thì khoảng của $\lambda$ teo lại gần bằng 0, còn số bán ngày mai vẫn lên xuống như thường. Hứa với bếp thì dùng phân phối dự báo.

### Mô hình sai thì càng nhiều dữ liệu càng tự tin sai

Poisson coi ngày nào cũng như ngày nào. Nếu cuối tuần bán gấp đôi, posterior vẫn nhọn dần quanh một con số trung bình chẳng đúng cho ngày nào cả. Cách bắt lỗi là **mô phỏng ngược**: rút dữ liệu giả từ mô hình đã học, rồi so với dữ liệu thật ở những chỗ bạn quan tâm, ví dụ độ dao động, ngày cao nhất, số ngày bằng 0. Dữ liệu thật dao động gấp ba dữ liệu giả thì phải sửa mô hình, đừng sửa prior.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "khoang",
    "prompt": "Posterior của tỉ lệ khách quay lại có khoảng khả tín 95% là [0,30; 0,42]. Câu nào đọc đúng?",
    "options": [
      { "text": "Trong 100 lần lặp lại, có 95 lần khoảng tính ra chứa giá trị thật", "explanation": "Đây là cách đọc của khoảng tin cậy, nói về cách làm chứ không về khoảng này." },
      { "text": "95% khách có tỉ lệ quay lại nằm giữa 30% và 42%", "explanation": "Khoảng này nói về một tỉ lệ chung, không nói về từng khách." },
      { "text": "Với prior và dữ liệu này, có 95% khả năng tỉ lệ thật nằm trong đó", "explanation": "Đúng. Vì vậy khi báo cáo phải kèm theo prior đã chọn.", "correct": true },
      { "text": "Tuần tới chắc chắn có từ 30% tới 42% khách quay lại", "explanation": "Con số của một tuần cụ thể còn dao động thêm, và không có gì là chắc chắn." }
    ]
  },
  {
    "id": "tiep",
    "prompt": "Tuần trước bạn có posterior Beta(20, 80). Tuần này thêm 10 đơn trong 100 lượt. Posterior mới là gì?",
    "options": [
      { "text": "Beta(30, 170)", "explanation": "Đúng. Posterior tuần trước làm prior tuần này: cộng 10 lần được và 90 lần không.", "correct": true },
      { "text": "Beta(10, 90)", "explanation": "Như vậy là vứt hết những gì đã biết từ tuần trước." },
      { "text": "Beta(30, 180)", "explanation": "Số lần không mua là $100 - 10 = 90$, không phải 100." },
      { "text": "Phải giữ đủ dữ liệu hai tuần rồi mới tính lại được", "explanation": "Với cặp liên hợp thì hai con số đã tóm hết những gì cần biết." }
    ]
  },
  {
    "id": "dat-hang",
    "prompt": "Hoa tươi vốn 60 nghìn một bó, bán 80 nghìn, ế thì bỏ. Nên nhập bao nhiêu bó?",
    "options": [
      { "text": "Đúng bằng số bó bán trung bình mỗi ngày", "explanation": "Trung bình chỉ hợp khi thừa và thiếu thiệt hại như nhau." },
      { "text": "Đủ dùng trong 75% số ngày, vì vốn chiếm 75% giá bán", "explanation": "Lấy ngược rồi. Vốn cao thì phải nhập dè dặt hơn." },
      { "text": "Càng nhiều càng tốt, để khách nào tới cũng có hoa", "explanation": "Mỗi bó ế mất 60 nghìn, gấp ba số lãi của một bó bán được." },
      { "text": "Đủ dùng trong 25% số ngày, vì ế thì lỗ nặng hơn thiếu", "explanation": "Đúng. Công thức (8): $(80 - 60)/80 = 0{,}25$.", "correct": true }
    ]
  },
  {
    "id": "co-lai",
    "prompt": "Quán mới có 2 đánh giá đều 5 sao. Sau khi co về trung bình, quán đứng thứ 30 trên 40. Chủ quán hỏi vì sao. Giải thích nào đúng nhất?",
    "options": [
      { "text": "Hệ thống phạt các quán mới mở để giữ chỗ cho quán cũ", "explanation": "Không có khoản phạt nào. Quán mới bị chê cả 2 lần cũng được kéo *lên*." },
      { "text": "Hai đánh giá chưa đủ để nói quán khác mức chung", "explanation": "Đúng. Thêm lời khen thì tiếng nói của dữ liệu tăng dần theo công thức (3), và hạng sẽ lên.", "correct": true },
      { "text": "Hai đánh giá đó bị coi là giả nên không được tính", "explanation": "Chúng vẫn được tính, chỉ là nhẹ ký hơn mười mấy lượt của prior." },
      { "text": "Mô hình bị lỗi, vì điểm 5 sao phải đứng trên 4,8 sao", "explanation": "Xếp theo tỉ lệ thô thì những quán ít đánh giá nhất sẽ chiếm hết đầu bảng." }
    ]
  }
]
```

### Bài tập

Một món mới có prior $\mathrm{Beta}(4, 1)$. Viết hàm `con_can(a, b, muc, tin)` trả lời: cần thêm **bao nhiêu lời khen liên tiếp** (không có lời chê nào) để khả năng tỉ lệ thật vượt `muc` đạt ít nhất `tin`? Thử với `muc = 0.9` và `tin = 0.95`.

````solution title="Lời giải"
```python
from scipy import stats


def con_can(a: float, b: float, muc: float, tin: float) -> int:
    n = 0
    while stats.beta.sf(muc, a + n, b) < tin:  # sf là phần bên phải
        n += 1
    return n


print(con_can(4, 1, 0.9, 0.95))
print(con_can(1, 1, 0.9, 0.95), "nếu bắt đầu từ prior phẳng")
print(con_can(4, 1, 0.99, 0.95), "nếu muốn chắc tới mức 99%")
```

```output
25
28 nếu bắt đầu từ prior phẳng
295 nếu muốn chắc tới mức 99%
```

Khi $b = 1$, phần bên phải của `muc` có công thức gọn: $1 - \mathrm{muc}^{a + n}$. Vậy cần $0{,}9^{a+n} \le 0{,}05$, tức $a + n \ge 28{,}4$. Con số này đáng nhớ: muốn tin chắc rằng tỉ lệ hỏng dưới 10%, bạn cần gần ba chục lần thử *không hỏng lần nào*. Muốn dưới 1% thì phải gần ba trăm.
````

Luyện thêm có chấm tự động: [khả năng B hơn A](/practice/kha-nang-b-hon-a), [khoảng ngắn nhất chứa 95%](/practice/khoang-ngan-nhat) và [cập nhật niềm tin sau mỗi lần thử](/practice/cap-nhat-niem-tin). Tiếp theo: [Monte Carlo và chuỗi Markov](/lesson/monte-carlo-va-chuoi-markov), để rút mẫu khi không có công thức.
