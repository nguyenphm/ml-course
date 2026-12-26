## Trực giác

Tháng trước, cửa hàng xe đạp *Vòng Quay* gửi mã giảm giá cho một số khách. Anh phụ trách marketing hớn hở khoe: "Khách nhận mã chi 315 nghìn, khách không nhận chỉ chi 100 nghìn. Mã giảm giá giúp doanh thu gấp ba! Tháng sau gửi gấp đôi nhé?"

Bạn hỏi lại một câu: "Anh chọn ai để gửi mã?" Anh trả lời rất thật: "Thì khách quen, hay ghé ấy."

Vỡ lẽ rồi. Khách quen vốn đã chi nhiều, có mã hay không cũng vậy. Con số 215 nghìn chênh lệch trộn hai thứ vào nhau: tác dụng của mã, và chuyện *hai nhóm khách vốn đã khác nhau từ đầu*. Đây là câu hỏi khó nhất của người làm dữ liệu:

> Nếu **không** làm việc đó thì chuyện gì đã xảy ra?

Không ai thấy được thế giới "nếu không". Cả bài này là những cách dựng lại nó cho đáng tin.

Cách tốt nhất là tung đồng xu xem ai được gửi mã, tức [A/B test ở bài 5.1](/lesson/thiet-ke-he-thong-ml). Nhưng đời thật hay làm khó bạn:

- Sếp muốn xem kết quả mỗi ngày và dừng ngay khi thấy đẹp.
- Cửa hàng chỉ có vài nghìn khách, thí nghiệm nào cũng ra "chưa kết luận được".
- Mở xưởng sửa xe buổi tối ở một chi nhánh thì không thể tung đồng xu cho từng khách.
- Tiền đã tiêu, mã đã gửi, chỉ còn lại dữ liệu cũ.

Học xong, bạn có cách xử lý cho cả bốn tình huống, và biết mỗi cách bắt bạn phải *tin* điều gì.

```video
{
  "title": "Dự Án Khoa Học Dữ Liệu 23 - Causal Inference (Suy Luận Nhân Quả)",
  "source": "Sơn Thích Học",
  "youtubeId": "RjWbbypsbG0",
  "searchQuery": "Sơn Thích Học Dự Án Khoa Học Dữ Liệu 23 - Causal Inference Suy Luận Nhân Quả",
  "length": "6:46",
  "lang": "vi",
  "note": "Suy luận nhân quả là gì và vì sao tương quan chưa đủ."
}
```

## Nền tảng toán học

### Mỗi người có hai kết quả, ta chỉ thấy một

Tưởng tượng ta là ông trời và thấy được cả hai thế giới của bốn khách:

| Khách | Nếu không gửi | Nếu gửi | Tác dụng | Thật ra |
|---|---|---|---|---|
| An | 300 | 330 | +30 | được gửi |
| Bình | 280 | 300 | +20 | được gửi |
| Chi | 90 | 120 | +30 | không gửi |
| Dũng | 110 | 130 | +20 | không gửi |

Gọi $T_i = 1$ nếu khách $i$ được gửi mã, $Y_i(1)$ và $Y_i(0)$ là số tiền chi ở hai thế giới. Đó là **kết quả tiềm năng** (potential outcomes). Thứ ta muốn biết là **tác dụng trung bình** (average treatment effect, ATE):

$$
\tau = \mathbb{E}\bigl[\,Y(1) - Y(0)\,\bigr]
\tag{1}
$$

Ở bảng trên $\tau = 25$ nghìn. Còn anh marketing thì lấy $315 - 100 = 215$. Phần dôi ra từ đâu tới? Thêm rồi bớt cùng một số $\mathbb{E}[Y(0) \mid T = 1]$ là thấy ngay:

$$
\underbrace{\mathbb{E}[Y \mid T = 1] - \mathbb{E}[Y \mid T = 0]}_{215}
= \underbrace{\mathbb{E}[Y(1) - Y(0) \mid T = 1]}_{25}
+ \underbrace{\mathbb{E}[Y(0) \mid T = 1] - \mathbb{E}[Y(0) \mid T = 0]}_{190}
\tag{2}
$$

- $T, Y$: các số vô hướng của một khách. $\mathbb{E}[\,\cdot \mid T = 1]$: trung bình trên những người được gửi.
- Phần 25: tác dụng thật trên người được gửi.
- Phần 190: **thiên lệch do cách chọn** (selection bias). Không có mã thì An và Bình vẫn chi 290 nghìn, còn Chi và Dũng chỉ 100.

Tung đồng xu làm phần thứ hai bằng 0, vì khi đó hai nhóm giống nhau về mọi mặt, kể cả những mặt ta không đo được. Thứ khiến hai nhóm khác nhau từ trước *và* cũng ảnh hưởng tới kết quả, như "khách quen", gọi là **biến gây nhiễu** (confounder).

### Gộp lại thì đảo ngược: nghịch lý Simpson

Thiên lệch này có lúc mạnh tới mức lật ngược kết luận. Vòng Quay thử nút "Mua ngay" kiểu mới, và bản điện thoại bật nút mới cho nhiều khách hơn bản máy tính:

| Khách vào bằng | Nút cũ | Nút mới |
|---|---|---|
| điện thoại | 20 / 200 = 10% | 96 / 800 = 12% |
| máy tính | 240 / 800 = 30% | 64 / 200 = 32% |
| gộp lại | 260 / 1.000 = **26%** | 160 / 1.000 = **16%** |

Nút mới hơn ở điện thoại, hơn ở máy tính, mà gộp lại thì thua xa. Lý do: phần lớn người thấy nút mới là khách điện thoại, vốn ít mua hơn. Đây là **nghịch lý Simpson**.

Nên tin hàng nào? Loại thiết bị ảnh hưởng tới cả việc thấy nút nào lẫn chuyện có mua hay không, nên nó là biến gây nhiễu, và phải so **trong từng loại**. Nhưng đừng thấy cột nào cũng chia nhỏ ra. Chia theo một chuyện xảy ra *sau* khi thấy nút, chẳng hạn "đã mở giỏ hàng", thì chính bạn lại tạo ra thiên lệch mới.

```video
{
  "title": "Vì Sao Người Giỏi Hơn Vẫn Bị Đánh Giá Thấp? Cái Bẫy Mang Tên Nghịch Lý Simpson",
  "source": "Lan Man",
  "youtubeId": "zz5TmO2vOlI",
  "searchQuery": "Lan Man nghịch lý Simpson",
  "length": "13:38",
  "lang": "vi",
  "note": "Những lần số liệu gộp và số liệu tách nói ngược nhau, kể bằng ví dụ đời thật."
}
```

### Nên kiểm soát biến nào? Ba hình mũi tên

"Cứ cho thêm biến vào mô hình cho chắc" là lời khuyên sai. Trước khi thêm biến $Z$, hãy vẽ mũi tên từ nguyên nhân tới kết quả. Chỉ có ba hình:

| Hình | Tên | Ví dụ | Có nên kiểm soát $Z$? |
|---|---|---|---|
| $X \leftarrow Z \to Y$ | **gây nhiễu** (confounder) | khách quen vừa hay được gửi mã, vừa hay mua | Có, không thì gán nhầm công cho mã |
| $X \to Z \to Y$ | **trung gian** (mediator) | mã khiến khách ghé trang, ghé trang thì mua | Không, nếu muốn biết tác dụng trọn vẹn của mã |
| $X \to Z \leftarrow Y$ | **hội tụ** (collider) | món dở khiến khách viết nhận xét, giao trễ cũng vậy | Đừng bao giờ |

Hình thứ ba là cái bẫy khó thấy nhất. Quán giao hàng chỉ xem các đơn *có nhận xét*, và thấy đơn giao trễ thì món lại ngon. Thật ra món ngon và giao trễ chẳng liên quan gì nhau. Đơn giao đúng giờ mà món lại ngon thì khách chẳng buồn viết, nên bị loại khỏi bảng. Chọn lọc theo kết quả chung của hai thứ tự tạo ra một mối liên hệ giả. Phần code có cả ba hình bằng số.

Sơ đồ mũi tên không có vòng như thế gọi là **DAG**. Gắn thêm cho mỗi nút một bảng xác suất theo các nút chỉ vào nó thì được một **mạng Bayes**.

### Bản đồ của bài

| Tình huống | Cách làm | Điều bạn phải tin |
|---|---|---|
| Tung đồng xu được, đọc kết quả một lần | A/B test thường | hai nhóm không ảnh hưởng lẫn nhau |
| Tung được, nhưng muốn xem giữa chừng | **đặt cược**, công thức (3) | như trên |
| Tung được, nhưng ít khách quá | **CUPED**, công thức (4) | dữ liệu đem trừ phải có từ trước thí nghiệm |
| Cả một chi nhánh đổi cùng lúc | **hiệu của hai hiệu**, công thức (5) | không đổi gì thì các chi nhánh đi song song |
| Chỉ còn dữ liệu cũ | **điểm xu hướng**, công thức (6), (7) | mọi lý do chọn khách đều đã được ghi lại |
| Tung được, và muốn biết nên làm cho **ai** | **uplift** | người mới giống người trong thí nghiệm |
| Có nhật ký kèm xác suất chọn | **chấm bằng nhật ký**, công thức (8) | cách cũ đã từng thử mọi lựa chọn |

Càng xuống dưới, điều phải tin càng nặng. Tung được đồng xu thì cứ tung.

### Xem giữa chừng mà không gian lận: đặt cược

Bài 5.1 đã cho thấy ngó p-value mỗi ngày làm tỉ lệ báo nhầm nhảy từ 5% lên hơn 20%. Có một cách nghĩ khác cho phép ngó thoải mái.

Hãy chơi một trò cá cược với giả thuyết "hai nhóm như nhau". Bạn có 1 đồng. Mỗi khi có thêm dữ liệu, bạn cược vào chuyện hai nhóm khác nhau. Luật chơi được dựng sao cho nếu hai nhóm *thật sự* như nhau thì trò chơi **công bằng**: chơi bao lâu, dừng lúc nào thì trung bình bạn vẫn còn 1 đồng.

Vậy khả năng bạn *từng có lúc* có 20 đồng là bao nhiêu? Nhiều nhất $1/20$. Nếu nhiều hơn, cứ dừng đúng lúc có 20 đồng thì trung bình bạn có hơn $20 \times 1/20 = 1$ đồng, trái với chuyện trò chơi công bằng. Thế là có luật: **dừng khi tiền chạm $1/\alpha$**. Với $\alpha = 5\%$ là 20 đồng. Báo nhầm không quá 5%, bất kể bạn nhìn bao nhiêu lần.

Với hiệu hai trung bình hoặc hai tỉ lệ, số tiền đang có là:

$$
\Lambda_n = \sqrt{\frac{V_n}{V_n + s^2}}\;
\exp\!\left( \frac{d_n^2\, s^2}{2 V_n (V_n + s^2)} \right)
\tag{3}
$$

- $d_n$: chênh lệch giữa hai nhóm khi mỗi nhóm có $n$ người. $V_n$: phương sai của $d_n$, chính là bình phương của sai số chuẩn.
- $s$: cỡ chênh lệch bạn trông đợi, chọn **trước** khi chạy. Chọn lệch thì phải chờ lâu hơn chứ không báo nhầm nhiều hơn.

Tên trong sách của cách này là **kiểm định tuần tự** (sequential test), công thức (3) là bản mSPRT. Cái giá: nếu bạn vốn chỉ định nhìn một lần thì cách thường cần ít người hơn.

### Bớt ồn bằng dữ liệu cũ: CUPED

Khách này quen chi 500 nghìn, khách kia quen chi 50 nghìn. Sự khác nhau giữa người với người làm con số trung bình lắc lư, dù chẳng liên quan gì tới thí nghiệm. Mà chuyện đó ta đã biết trước rồi: cứ nhìn tháng trước là rõ. Vậy trừ nó đi:

$$
\tilde{Y}_i = Y_i - \theta\,(X_i - \bar{X}),
\qquad
\theta = \frac{\mathrm{Cov}(X, Y)}{\mathrm{Var}(X)},
\qquad
\mathrm{Var}(\tilde{Y}) = (1 - \rho^2)\,\mathrm{Var}(Y)
\tag{4}
$$

- $X_i$: chi tiêu của khách $i$ **trước** thí nghiệm. $\bar{X}$: trung bình của $X$. $\theta$ chính là hệ số góc khi [hồi quy](/lesson/hoi-quy-tuyen-tinh) $Y$ theo $X$.
- $\rho$: tương quan giữa trước và sau. $\rho = 0{,}7$ thì phương sai còn 51%, tức là chỉ cần **một nửa số khách** để có cùng độ chắc chắn.

Đồng xu không biết gì về $X$, nên $X$ của hai nhóm trung bình bằng nhau và phép trừ không làm lệch kết quả.

### Cả chi nhánh cùng đổi: hiệu của hai hiệu

Chi nhánh Cầu Giấy mở xưởng sửa xe buổi tối, doanh thu tăng 61,3 triệu mỗi tuần. Do xưởng, hay do đang vào mùa đạp xe? Nhìn các chi nhánh khác: không đổi gì mà cũng tăng 32,6 triệu. Vậy phần của xưởng là $61{,}3 - 32{,}6 = 28{,}7$. Đó là **hiệu của hai hiệu** (difference in differences, DiD):

$$
\hat{\tau} = \bigl( \bar{y}_{A}^{\,(1)} - \bar{y}_{A}^{\,(0)} \bigr) - \bigl( \bar{y}_{B}^{\,(1)} - \bar{y}_{B}^{\,(0)} \bigr)
\tag{5}
$$

- $A$: nơi có thay đổi. $B$: những nơi không đổi. $(0)$: trước. $(1)$: sau. Mỗi $\bar{y}$ là một số trung bình.

Trừ lần một bỏ đi chuyện "nơi này vốn đông hơn nơi kia". Trừ lần hai bỏ đi chuyện "tháng này ai cũng tăng". Điều phải tin: nếu không mở xưởng, Cầu Giấy cũng tăng **song song** với các nơi khác (parallel trends). Không chứng minh được, nhưng kiểm tra được trên những tuần *trước* khi đổi.

### Chỉ còn dữ liệu cũ: điểm xu hướng

Mã đã gửi rồi, ưu tiên khách quen. Trong nhóm khách quen, 80% được gửi mã, chỉ 20% không. Mỗi người trong số 20% ít ỏi kia phải nói thay cho năm người. **Điểm xu hướng** (propensity score) là khả năng một người có đặc điểm $\mathbf{x}$ được gửi mã. Lấy nghịch đảo của nó làm trọng số (inverse probability weighting, IPW) thì hai nhóm lại giống nhau:

$$
e(\mathbf{x}) = P(T = 1 \mid \mathbf{x}),
\qquad
\hat{\tau}_{\mathrm{IPW}} = \frac{1}{n} \sum_{i=1}^{n} \left( \frac{T_i\, Y_i}{e(\mathbf{x}_i)} - \frac{(1 - T_i)\, Y_i}{1 - e(\mathbf{x}_i)} \right)
\tag{6}
$$

- $\mathbf{x}_i$: $(d,)$, đặc điểm của khách $i$ biết được **trước** khi gửi mã. $e(\mathbf{x}_i)$: số trong khoảng $(0, 1)$, thường đoán bằng [hồi quy logistic](/lesson/hoi-quy-logistic-va-cross-entropy).

Cách thứ hai là học hai mô hình đoán chi tiêu, $m_1$ từ người được gửi và $m_0$ từ người không, rồi lấy trung bình $m_1(\mathbf{x}) - m_0(\mathbf{x})$ trên mọi khách. Ghép cả hai lại được ước lượng **chắc chắn kép** (doubly robust):

$$
\hat{\tau}_{\mathrm{DR}} = \frac{1}{n} \sum_{i=1}^{n} \left( m_1(\mathbf{x}_i) - m_0(\mathbf{x}_i) + \frac{T_i\,(Y_i - m_1(\mathbf{x}_i))}{e(\mathbf{x}_i)} - \frac{(1 - T_i)(Y_i - m_0(\mathbf{x}_i))}{1 - e(\mathbf{x}_i)} \right)
\tag{7}
$$

Mô hình đoán chi tiêu làm phần chính, điểm xu hướng sửa phần nó đoán sai. Chỉ cần **một trong hai** mô hình đúng là kết quả đúng.

### Gửi mã cho ai thì đáng tiền? Uplift

Tác dụng trung bình 25 nghìn che mất một chuyện quan trọng. Có người chỉ mua *vì* có mã. Có người đằng nào cũng mua. Có người thấy tin nhắn là bực, bỏ đi luôn. Nếu huấn luyện mô hình đoán "ai sẽ mua" rồi gửi mã cho họ, bạn chọn trúng nhóm thứ hai và đốt tiền vô ích. Thứ cần đoán là **uplift**, tức tác dụng trên từng kiểu khách:

$$
\tau(\mathbf{x}) = \mathbb{E}\bigl[\,Y(1) - Y(0) \mid \mathbf{x}\,\bigr] \approx m_1(\mathbf{x}) - m_0(\mathbf{x})
$$

- $\mathbf{x}$: $(d,)$, đặc điểm của khách trước khi gửi. $\tau(\mathbf{x})$: một con số, cùng đơn vị với $Y$.

Cách đơn giản nhất là dùng lại đúng hai mô hình $m_1, m_0$ ở công thức (7), học trên dữ liệu của một lần **có tung đồng xu**. Tên của nó là **T-learner**. Sau đó xếp khách theo $\tau(\mathbf{x})$ và gửi từ trên xuống, cho tới khi uplift không bù nổi tiền mã.

Kiểm tra thế nào, khi chẳng ai có đủ hai kết quả để so? Chia khách của phần để dành thành vài nhóm theo uplift dự đoán, rồi đo tác dụng thật *trong từng nhóm* bằng hiệu hai trung bình. Nhóm đứng đầu không hơn nhóm đứng cuối thì mô hình chưa dùng được. Tự viết phép kiểm tra này ở [bài tập gửi mã cho ai](/practice/gui-ma-cho-ai).

### Chấm một chính sách mới bằng nhật ký cũ

Trang chủ đang đưa mẫu xe số 0 lên đầu cho 80% khách, 20% còn lại thử mẫu khác. Bạn nghĩ ra cách chọn mới và muốn biết nó hay hơn không, trước khi dám cho chạy. Nếu nhật ký có ghi *xác suất* lúc chọn thì làm được, bằng đúng mẹo [importance sampling ở bài 1.19](/lesson/monte-carlo-va-chuoi-markov):

$$
\hat{V}(\pi) = \frac{1}{n} \sum_{i=1}^{n} \frac{\pi(a_i \mid \mathbf{x}_i)}{\pi_0(a_i \mid \mathbf{x}_i)}\; r_i
\tag{8}
$$

- $a_i$: mẫu xe đã đưa ra cho khách $i$. $r_i$: khách có bấm mua thử không, 0 hoặc 1.
- $\pi_0$: xác suất chọn của cách cũ, đọc từ nhật ký. $\pi$: xác suất chọn của cách mới. Tên trong sách là **off-policy evaluation**.

### Ba cách nữa bạn sẽ gặp

| Cách | Ý tưởng | Ví dụ |
|---|---|---|
| **Điểm gãy** (regression discontinuity) | So người vừa đủ với người vừa thiếu một ngưỡng cứng | Từ 8,0 điểm được học bổng: so nhóm 8,0 với nhóm 7,9 |
| **Biến công cụ** (instrumental variable) | Tìm một thứ đẩy người ta vào nhóm nhận mà không ảnh hưởng tới kết quả bằng đường nào khác | Tung đồng xu gửi *lời mời* học thử, để đo tác dụng của *việc học thử* |
| **Bản sao ghép** (synthetic control) | Trộn nhiều nơi không đổi thành một bản giả của nơi có đổi | Trộn Huế, Vinh, Đà Lạt cho giống Đà Nẵng trước ngày mở cửa hàng |

Cách nào cũng có một điều phải tin mà dữ liệu không tự chứng minh được. Với điểm gãy, đó là không ai chỉnh được điểm của mình cho vừa đủ. Với biến công cụ, đó là lời mời tự nó không làm ai vui lên mà mua. Đọc báo cáo của người khác, hãy tìm câu này trước tiên.

## Trực quan hóa và video

![Ba hình cạnh nhau. Hình trái: tỉ lệ báo nhầm theo số ngày đã nhìn, đường ngó p-value leo từ 5% lên 28% sau 28 ngày, đường đặt cược nằm sát đáy, dưới 2%. Hình giữa: doanh thu theo tuần của chi nhánh có mở xưởng và của các nơi khác, hai đường đi song song tới tuần 12, sau đó đường trên tách lên khỏi đường nét đứt "nếu không mở" khoảng 30 triệu. Hình phải: chi tiêu theo số lần ghé, ở mỗi số lần ghé người có mã chi hơn 25 nghìn, nhưng chấm của người có mã dồn về phía khách hay ghé nên hai vạch trung bình cách nhau 84 nghìn.](/images/ab-test-va-nhan-qua.svg)

Nhìn hình bên phải lâu một chút. Ở **mỗi** cột, hai chấm chỉ cách nhau 25 nghìn. Nhưng chấm cam to dần về bên phải, chấm xanh to dần về bên trái, nên hai vạch trung bình bị kéo ra xa nhau gấp ba. Trọng số trong công thức (6) làm một việc: chỉnh cho các chấm to bằng nhau.

**Tự thử:** Cửa hàng có hai nhóm khách. Hãy tính tay.

| | Được gửi mã | Không được gửi |
|---|---|---|
| Khách quen | 800 người, chi 330 | 200 người, chi 300 |
| Khách lạ | 200 người, chi 130 | 800 người, chi 100 |

1. Trừ thẳng hai trung bình thì mã "có tác dụng" bao nhiêu?
2. Trong từng nhóm khách thì bao nhiêu?
3. Dùng trọng số ở công thức (6) thì ra bao nhiêu?

````solution title="Đáp án phần Tự thử"
1. Nhóm được gửi chi trung bình $(800 \times 330 + 200 \times 130)/1000 = 290$. Nhóm không được gửi $(200 \times 300 + 800 \times 100)/1000 = 140$. Trừ ra 150 nghìn.
2. Khách quen $330 - 300 = 30$. Khách lạ $130 - 100 = 30$. Vậy tác dụng thật là 30, nhỏ hơn năm lần.
3. Khách quen có $e = 0{,}8$: người được gửi mang trọng số $1/0{,}8 = 1{,}25$, người không được gửi mang $1/0{,}2 = 5$. Khách lạ ngược lại, $5$ và $1{,}25$. Bên được gửi: $(800 \times 1{,}25 \times 330 + 200 \times 5 \times 130)/2000 = 230$. Bên không: $(200 \times 5 \times 300 + 800 \times 1{,}25 \times 100)/2000 = 200$. Hiệu đúng bằng 30.
````

```video
{
  "title": "Uber Engineering: Sequential Testing Method in A/B Experimentation.",
  "source": "Uber Engineering",
  "youtubeId": "4rWOx5fOJbg",
  "searchQuery": "Uber Engineering Uber Engineering Sequential Testing Method in A B Experimentation",
  "length": "5:43",
  "lang": "en",
  "note": "Uber kể vì sao họ dùng kiểm định tuần tự để theo dõi thí nghiệm mỗi ngày."
}
```

```video
{
  "title": "CUPED Explained | Get Faster & More Accurate Experiment Results",
  "source": "AI Workforce-by Specio",
  "youtubeId": "RXM5whROpDc",
  "searchQuery": "AI Workforce-by Specio CUPED Explained Get Faster More Accurate Experiment Results",
  "length": "5:12",
  "lang": "en",
  "note": "CUPED bằng hình, năm phút."
}
```

```video
{
  "title": "Hướng dẫn phân tích sự khác biệt trong khác biệt DID | Difference in Difference | TS.BS.Vũ Duy Kiên",
  "source": "TS.BS. Vũ Duy Kiên | Nghiên cứu khoa học",
  "youtubeId": "HUqw9_H3TZQ",
  "searchQuery": "TS BS Vũ Duy Kiên Nghiên cứu khoa học Hướng dẫn phân tích sự khác biệt trong khác biệt DID Difference in Difference TS BS Vũ Duy Kiên",
  "length": "16:17",
  "lang": "vi",
  "note": "Hiệu của hai hiệu trong nghiên cứu y khoa, từng bước, tiếng Việt."
}
```

```video
{
  "title": "An intuitive introduction to Difference-in-Differences",
  "source": "Doug McKee",
  "youtubeId": "J7q2H8aB8bQ",
  "searchQuery": "Doug McKee An intuitive introduction to Difference-in-Differences",
  "length": "12:49",
  "lang": "en",
  "note": "Hiệu của hai hiệu từ con số 0, có vẽ đường song song."
}
```

```video
{
  "title": "6.4 - Propensity Scores and Inverse Probability Weighting (IPW)",
  "source": "Brady Neal - Causal Inference",
  "youtubeId": "YQDMlNIQSA8",
  "searchQuery": "Brady Neal - Causal Inference 6 4 - Propensity Scores and Inverse Probability Weighting IPW",
  "length": "11:26",
  "lang": "en",
  "note": "Điểm xu hướng và trọng số nghịch đảo, chặt chẽ hơn bài này."
}
```

## Code thực hành

### Hai cách chọn khách, hai kết luận

```python title="Ta là ông trời: thấy cả hai thế giới"
import numpy as np

rng = np.random.default_rng(0)
n = 40_000
ghe = rng.poisson(3, n)  # số lần ghé cửa hàng năm ngoái
khong_ma = rng.gamma(2, 20 + 15 * ghe)  # nghìn đồng, nếu không gửi mã
co_ma = khong_ma + 25  # tác dụng thật: thêm 25 nghìn mỗi khách


def so_sanh(duoc_gui: np.ndarray, ten: str) -> None:
    thay = np.where(duoc_gui, co_ma, khong_ma)  # chỉ thấy một thế giới
    hieu = thay[duoc_gui].mean() - thay[~duoc_gui].mean()
    that = (co_ma - khong_ma)[duoc_gui].mean()
    lech = khong_ma[duoc_gui].mean() - khong_ma[~duoc_gui].mean()
    print(f"{ten:22s} thấy {hieu:+5.1f} = tác dụng {that:+.1f} "
          f"+ vốn đã khác {lech:+5.1f}")


hay_ghe = rng.random(n) < 1 / (1 + np.exp(-(ghe - 3)))
so_sanh(hay_ghe, "ưu tiên khách hay ghé")
so_sanh(rng.random(n) < 0.5, "tung đồng xu")
```

```output
ưu tiên khách hay ghé  thấy +81.7 = tác dụng +25.0 + vốn đã khác +56.7
tung đồng xu           thấy +24.2 = tác dụng +25.0 + vốn đã khác  -0.8
```

Dữ liệu ở đây và mọi khối dưới là mô phỏng, vì chỉ trong mô phỏng ta mới biết đáp án để chấm. Để ý: tăng `n` lên bao nhiêu cũng không cứu được dòng đầu. Nhiều dữ liệu hơn chỉ cho bạn một con số **sai chắc chắn hơn**.

### Kiểm soát đúng thì sáng ra, kiểm soát sai thì bịa ra

Ta tự dựng ba thế giới nên biết trước tác dụng thật. "Kiểm soát $z$" ở đây là so trong từng nhóm $z$ rồi gộp lại theo tỉ lệ:

```python title="Ba hình mũi tên bằng số"
import numpy as np

rng = np.random.default_rng(0)
N = 200_000


def co(p: float | np.ndarray) -> np.ndarray:
    """Tung đồng xu: ra 1 với xác suất p."""
    return (rng.random(N) < p).astype(int)


def chenh(y: np.ndarray, x: np.ndarray, z=None) -> float:
    """Trung bình y khi x = 1 trừ khi x = 0, có thể xét trong từng z."""
    if z is None:
        return y[x == 1].mean() - y[x == 0].mean()
    return sum((z == v).mean() * chenh(y[z == v], x[z == v])
               for v in (0, 1))


def in_ra(ten: str, that: float) -> None:
    print(f"{ten:10s} thật {that:.2f} | bỏ qua z {chenh(y, x):5.2f} | "
          f"kiểm soát z {chenh(y, x, z):5.2f}")


z = co(0.5)                      # khách quen
x = co(0.2 + 0.6 * z)            # hay được gửi mã hơn
y = co(0.1 + 0.1 * x + 0.3 * z)  # và vốn hay mua hơn
in_ra("gây nhiễu", 0.10)

x = co(0.5)                      # được gửi mã
z = co(0.2 + 0.6 * x)            # nên ghé trang nhiều hơn
y = co(0.1 + 0.3 * z)            # ghé trang thì mua
in_ra("trung gian", 0.18)

x, y = co(0.5), co(0.5)          # hai chuyện chẳng liên quan
z = co(0.1 + 0.4 * x + 0.4 * y)  # chuyện nào cũng làm khách viết nhận xét
in_ra("hội tụ", 0.00)
```

```output
gây nhiễu  thật 0.10 | bỏ qua z  0.28 | kiểm soát z  0.10
trung gian thật 0.18 | bỏ qua z  0.18 | kiểm soát z  0.00
hội tụ     thật 0.00 | bỏ qua z  0.00 | kiểm soát z -0.19
```

Cùng một thao tác "kiểm soát $z$": ở dòng đầu nó cứu bạn, ở dòng hai nó xóa mất tác dụng có thật, ở dòng ba nó bịa ra một tác dụng không hề có. Hình một và hình hai lại để lại dấu vết giống hệt nhau trong bảng số, nên không phép thử thống kê nào phân biệt được. Bạn phải biết chuyện gì xảy ra trước và chuyện gì gây ra chuyện gì, tức là phải hiểu công việc chứ không chỉ hiểu dữ liệu.

### Ngó mỗi ngày, có và không gian lận

```python title="Công thức (3) trên 5.000 thí nghiệm, mỗi thí nghiệm 28 ngày"
import numpy as np
from scipy.stats import norm

rng = np.random.default_rng(0)
LAN, NGAY, MOI_NGAY = 5000, 28, 800  # mỗi nhóm 800 đơn một ngày
n = MOI_NGAY * np.arange(1, NGAY + 1)


def thi_nghiem(pA: float, pB: float) -> tuple[np.ndarray, np.ndarray]:
    """Hiệu hai tỉ lệ và phương sai của hiệu, tính tới cuối mỗi ngày."""
    kA, kB = (np.cumsum(rng.binomial(MOI_NGAY, p, (LAN, NGAY)), axis=1)
              for p in (pA, pB))
    chung = (kA + kB) / (2 * n)
    return (kB - kA) / n, 2 * chung * (1 - chung) / n


def tien_cuoc(d: np.ndarray, V: np.ndarray, s: float) -> np.ndarray:
    """Công thức (3): số tiền đang có, bắt đầu từ 1 đồng."""
    return np.sqrt(V / (V + s**2)) * np.exp(
        d**2 * s**2 / (2 * V * (V + s**2)))


def bao_cao(ten: str, thay: np.ndarray) -> None:
    co = thay.any(axis=1)
    dung = np.where(co, thay.argmax(axis=1) + 1, NGAY)
    print(f"  {ten:28s} báo 'khác nhau' {co.mean():6.1%}, "
          f"dừng ở ngày {dung.mean():4.1f}")


for cau, pB in (("Hai nhóm giống hệt nhau, bom 12%", 0.12),
                ("Bom hàng giảm từ 12% còn 10,8%", 0.108),
                ("Bom hàng giảm từ 12% còn 10%", 0.10)):
    d, V = thi_nghiem(0.12, pB)
    z = np.abs(d) / np.sqrt(V) > norm.ppf(0.975)
    mot_lan = np.zeros_like(z)
    mot_lan[:, -1] = z[:, -1]
    print(cau)
    bao_cao("nhìn một lần, ngày 28", mot_lan)
    bao_cao("ngày nào cũng ngó p-value", z)
    bao_cao("ngày nào cũng ngó, đặt cược", tien_cuoc(d, V, 0.01) >= 20)
```

```output
Hai nhóm giống hệt nhau, bom 12%
  nhìn một lần, ngày 28        báo 'khác nhau'   5.0%, dừng ở ngày 28.0
  ngày nào cũng ngó p-value    báo 'khác nhau'  27.0%, dừng ở ngày 22.6
  ngày nào cũng ngó, đặt cược  báo 'khác nhau'   1.1%, dừng ở ngày 27.8
Bom hàng giảm từ 12% còn 10,8%
  nhìn một lần, ngày 28        báo 'khác nhau'  98.2%, dừng ở ngày 28.0
  ngày nào cũng ngó p-value    báo 'khác nhau'  99.2%, dừng ở ngày  7.3
  ngày nào cũng ngó, đặt cược  báo 'khác nhau'  87.0%, dừng ở ngày 16.1
Bom hàng giảm từ 12% còn 10%
  nhìn một lần, ngày 28        báo 'khác nhau' 100.0%, dừng ở ngày 28.0
  ngày nào cũng ngó p-value    báo 'khác nhau' 100.0%, dừng ở ngày  3.2
  ngày nào cũng ngó, đặt cược  báo 'khác nhau' 100.0%, dừng ở ngày  7.0
```

Ngó p-value mỗi ngày trong bốn tuần, bạn ăn mừng nhầm hơn một phần tư số lần. Đặt cược thì ngó thoải mái mà báo nhầm chỉ khoảng 1%. Cải tiến lớn thì đặt cược dừng sau một tuần thay vì bốn tuần. Cải tiến nhỏ hơn thì nó cần trung bình 16 ngày và bỏ lỡ hơn một phần mười số lần: đó là cái giá của quyền được ngó.

### Cùng số khách, nhìn rõ gấp rưỡi

```python title="CUPED từ đầu"
import numpy as np
from scipy.stats import norm

rng = np.random.default_rng(0)


def cuped(y: np.ndarray, x: np.ndarray) -> np.ndarray:
    """Trừ phần của y mà dữ liệu cũ x đã đoán được, công thức (4)."""
    theta = np.cov(y, x)[0, 1] / x.var(ddof=1)
    return y - theta * (x - x.mean())


def hieu_va_se(y: np.ndarray, B: np.ndarray) -> tuple[float, float]:
    se = np.sqrt(y[B].var(ddof=1) / B.sum()
                 + y[~B].var(ddof=1) / (~B).sum())
    return y[B].mean() - y[~B].mean(), se


def mot_lan(tac_dung: float, n: int = 2000):
    quen = rng.gamma(3, 100, n)  # mức chi quen thuộc của từng khách
    truoc = quen + rng.normal(0, 100, n)
    B = rng.random(n) < 0.5
    sau = quen + rng.normal(0, 100, n) + tac_dung * B
    return truoc, sau, B


truoc, sau, B = mot_lan(20)
r = np.corrcoef(truoc, sau)[0, 1]
print(f"tương quan trước và sau {r:.2f}, phương sai còn {1 - r**2:.0%}")
for ten, y in (("thường", sau), ("CUPED", cuped(sau, truoc))):
    h, se = hieu_va_se(y, B)
    print(f"  {ten:7s} hiệu {h:+.1f} nghìn, 95% trong "
          f"[{h - 1.96 * se:+.1f}, {h + 1.96 * se:+.1f}]")

print("\n4.000 thí nghiệm, tỉ lệ báo 'khác nhau':")
for ten, d in (("không có tác dụng", 0), ("thêm 20 nghìn", 20)):
    dem = np.zeros(2)
    for _ in range(4000):
        x, y, B = mot_lan(d)
        for j, v in enumerate((y, cuped(y, x))):
            h, se = hieu_va_se(v, B)
            dem[j] += abs(h / se) > norm.ppf(0.975)
    print(f"  {ten:18s} thường {dem[0] / 4000:5.1%}   "
          f"CUPED {dem[1] / 4000:5.1%}")
```

```output
tương quan trước và sau 0.76, phương sai còn 42%
  thường  hiệu +19.5 nghìn, 95% trong [+1.9, +37.1]
  CUPED   hiệu +20.3 nghìn, 95% trong [+8.9, +31.7]

4.000 thí nghiệm, tỉ lệ báo 'khác nhau':
  không có tác dụng  thường  5.3%   CUPED  5.0%
  thêm 20 nghìn      thường 59.9%   CUPED 91.5%
```

Hai dòng cuối nói hết. Khi không có tác dụng gì, cả hai cách báo nhầm quanh 5%. Khi có tác dụng thật, CUPED bắt được hơn chín phần mười số lần, còn cách thường bỏ lỡ bốn phần mười. Chỉ thêm ba dòng code và một cột dữ liệu bạn vốn đã có.

### Chi nhánh mở xưởng buổi tối

```python title="Hiệu của hai hiệu, kèm hai phép thử giả vờ"
import numpy as np

CN, TUAN, MO = 12, 24, 12  # 12 chi nhánh, 24 tuần, đổi từ tuần thứ 13
t = np.arange(TUAN)


def doanh_thu(tang_rieng: float) -> np.ndarray:
    """Triệu đồng mỗi tuần, shape (chi nhánh, tuần). Tác dụng thật: 30."""
    rng = np.random.default_rng(1)
    nen = rng.normal(300, 60, (CN, 1))  # mỗi nơi đông vắng khác nhau
    chung = 4 * t + 25 * np.sin(t / 3)  # xu hướng và mùa vụ chung
    y = nen + chung + rng.normal(0, 12, (CN, TUAN))
    y[0] += tang_rieng * t  # nơi mở xưởng có thể vốn đã lớn nhanh hơn
    y[0, MO:] += 30
    return y


def did(y: np.ndarray, i: int, moc: int) -> float:
    """Công thức (5): chi nhánh i so với trung bình các nơi còn lại."""
    doi = y[:, moc:].mean(axis=1) - y[:, :moc].mean(axis=1)
    return doi[i] - np.delete(doi, i).mean()


for ten, rieng in (("lớn đều như nơi khác", 0.0),
                   ("vốn đã lớn nhanh hơn", 2.5)):
    y = doanh_thu(rieng)
    print(f"Nơi mở xưởng {ten}")
    print(f"  sau trừ trước              "
          f"{y[0, MO:].mean() - y[0, :MO].mean():+6.1f}")
    print(f"  nơi mở trừ nơi không mở    "
          f"{y[0, MO:].mean() - y[1:, MO:].mean():+6.1f}")
    for viec, bang, moc in (("hiệu của hai hiệu", y, MO),
                            ("giả vờ mở từ tuần 7", y[:, :MO], 6)):
        khac = [did(bang[1:], i, moc) for i in range(CN - 1)]
        print(f"  {viec:23s}    {did(bang, 0, moc):+6.1f}   (nơi không mở: "
              f"{min(khac):+.1f} tới {max(khac):+.1f})")
```

```output
Nơi mở xưởng lớn đều như nơi khác
  sau trừ trước               +61.3
  nơi mở trừ nơi không mở     +37.7
  hiệu của hai hiệu           +28.7   (nơi không mở: -4.2 tới +5.6)
  giả vờ mở từ tuần 7          +3.7   (nơi không mở: -8.5 tới +12.0)
Nơi mở xưởng vốn đã lớn nhanh hơn
  sau trừ trước               +91.3
  nơi mở trừ nơi không mở     +81.4
  hiệu của hai hiệu           +58.7   (nơi không mở: -4.2 tới +5.6)
  giả vờ mở từ tuần 7         +18.7   (nơi không mở: -8.5 tới +12.0)
```

Phần trong ngoặc là phép thử thứ nhất: lần lượt giả vờ mỗi nơi *không* mở xưởng là nơi có mở. Nó cho biết khi không có chuyện gì thì con số vẫn lắc lư cỡ nào. Trường hợp đầu, 28,7 nằm ngoài hẳn khoảng đó và sát với sự thật là 30.

Trường hợp sau, kết quả gấp đôi sự thật, và nhìn riêng nó thì chẳng có gì lạ. Phép thử thứ hai tố cáo: giả vờ xưởng mở từ tuần 7, lúc *chưa hề có gì*, mà vẫn "thấy" tác dụng gần 19 triệu, vượt khỏi mức lắc lư bình thường. Hai bên vốn không song song.

Luôn chạy phép thử này trước khi báo cáo, nhưng đừng coi nó là lá bùa. Đổi `default_rng(1)` thành `default_rng(8)` thì nó im lặng dù hai bên vẫn không song song: mười hai tuần dữ liệu trước khi đổi là hơi ít. Càng có nhiều tuần trước đó, phép thử càng tinh.

### Khi đồng xu không được tung

```python title="Hồi quy, IPW và chắc chắn kép khi thiếu biến"
import numpy as np
from sklearn.linear_model import LinearRegression, LogisticRegression

rng = np.random.default_rng(0)


def tao(n: int = 3000):
    """Khách hay ghé vừa dễ được gửi mã, vừa chi nhiều. Tác dụng: 25."""
    ghe = rng.poisson(3, n)
    xa = np.log1p(rng.exponential(30, n))  # log số ngày từ lần ghé cuối
    e = 1 / (1 + np.exp(-(0.6 * (ghe - 3) - 0.4 * (xa - 3))))
    T = rng.random(n) < e
    y = 60 + 35 * ghe - 12 * xa + rng.gamma(2, 30, n) + 25 * T
    return ghe, xa, T, y


def uoc_luong(X_diem, X_tien, T, y) -> np.ndarray:
    diem = LogisticRegression(C=1e6).fit(X_diem, T)
    e = diem.predict_proba(X_diem)[:, 1].clip(0.02, 0.98)
    m1, m0 = (LinearRegression().fit(X_tien[g], y[g]).predict(X_tien)
              for g in (T, ~T))
    hoi_quy = (m1 - m0).mean()
    ipw = (np.average(y[T], weights=1 / e[T])
           - np.average(y[~T], weights=1 / (1 - e[~T])))
    kep = (m1 - m0 + T * (y - m1) / e - ~T * (y - m0) / (1 - e)).mean()
    return np.array([hoi_quy, ipw, kep])  # công thức (6) và (7)


ghe, xa, T, y = tao()
print(f"trừ thẳng hai nhóm: {y[T].mean() - y[~T].mean():+.0f} nghìn")
print("\nTrung bình 100 lần, sự thật là +25")
print("số lần ghé có mặt trong          hồi quy     IPW     kép")
kq = {k: [] for k in ("cả hai mô hình", "chỉ mô hình điểm xu hướng",
                      "chỉ mô hình chi tiêu", "không mô hình nào")}
for _ in range(100):
    ghe, xa, T, y = tao()
    du, thieu = np.column_stack([ghe, xa]), xa[:, None]
    for ten, (a, b) in zip(kq, ((du, du), (du, thieu), (thieu, du),
                                (thieu, thieu))):
        kq[ten].append(uoc_luong(a, b, T, y))
for ten, v in kq.items():
    print(f"{ten:32s}", *(f"{x:+7.0f}" for x in np.mean(v, axis=0)))
```

```output
trừ thẳng hai nhóm: +76 nghìn

Trung bình 100 lần, sự thật là +25
số lần ghé có mặt trong          hồi quy     IPW     kép
cả hai mô hình                       +25     +25     +25
chỉ mô hình điểm xu hướng            +76     +25     +25
chỉ mô hình chi tiêu                 +25     +76     +25
không mô hình nào                    +76     +76     +76
```

IPW ở đây chia cho tổng trọng số thay vì chia cho $n$ như công thức (6). Bản này ít lắc lư hơn và người ta dùng nó nhiều hơn. Hai hàng giữa cho thấy vì sao gọi là "chắc chắn kép": một mô hình thiếu biến thì mô hình kia đỡ lại.

Hàng cuối là hàng quan trọng nhất. Quên ghi "số lần ghé" ở cả hai chỗ thì **không công thức nào cứu được**, và chẳng có con số nào trên màn hình cảnh báo bạn. Người biết biến nào bị quên là anh marketing đã chọn khách. Hãy hỏi anh ấy trước khi mở máy.

### Chấm cách chọn mới mà chưa cần chạy

```python title="Đưa mẫu xe nào lên đầu trang?"
import numpy as np

rng = np.random.default_rng(0)
n = 20_000
tre = (rng.random(n) < 0.5).astype(int)  # khách trẻ hay không
bam = np.array([[0.06, 0.04, 0.05], [0.03, 0.05, 0.14]])[tre]

# Cách cũ: 80% đưa mẫu 0, mẫu 1 và 2 mỗi mẫu 10%. Có ghi lại xác suất.
p_cu = np.tile([0.8, 0.1, 0.1], (n, 1))
xe = (rng.random((n, 1)) > p_cu.cumsum(axis=1)).sum(axis=1)
hang = np.arange(n)
r = rng.random(n) < bam[hang, xe]
print(f"cách cũ, khách bấm:             {r.mean():.1%}")

moi = np.where(tre == 1, 2, 0)  # cách mới: khách trẻ xem mẫu 2
khop = xe == moi
print(f"chỉ lấy những dòng trùng ý:     {r[khop].mean():.1%}")
w = khop / p_cu[hang, xe]  # xác suất mới chia xác suất cũ
v = w * r  # công thức (8)
print(f"chia cho xác suất đã ghi:       {v.mean():.1%} "
      f"± {1.96 * v.std() / np.sqrt(n):.1%}")
print(f"cho chạy thật thì:              {bam[hang, moi].mean():.1%}")
print(f"{khop.sum():,} dòng dùng được, nặng như "
      f"{w.sum()**2 / (w**2).sum():,.0f} dòng")
```

```output
cách cũ, khách bấm:             4.9%
chỉ lấy những dòng trùng ý:     6.6%
chia cho xác suất đã ghi:       9.9% ± 1.2%
cho chạy thật thì:              10.0%
9,144 dòng dùng được, nặng như 3,612 dòng
```

"Chỉ lấy những dòng trùng ý" nghe hợp lý mà sai: khách trẻ được xem mẫu 2 rất ít, nên gần như chỉ còn khách lớn tuổi trong số đó. Chia cho xác suất đã ghi thì ra sát con số của lần chạy thật. Đổi lại, khoảng sai số khá rộng, vì hơn 9.000 dòng dùng được chỉ nặng như 3.600 dòng. Vì vậy hệ thống nào có chọn ngẫu nhiên cũng nên **ghi xác suất lúc chọn** vào nhật ký. Thiếu cột đó thì sau này không tính lại được.

## Bẫy thường gặp trong production

### Chỉ xét những khách đã mở tin nhắn

"Nhiều người không mở tin, tính họ vào làm loãng kết quả, nên mình chỉ so khách **đã mở** tin với nhóm không gửi." Nghe hợp lý, và phá hỏng cả thí nghiệm. Mở tin là chuyện xảy ra *sau* khi chia nhóm, và người chịu mở tin vốn đã thích cửa hàng. Đồng xu công bằng lại thành không công bằng. Luôn so **toàn bộ** hai nhóm đã chia, kể cả người không mở. Quy tắc chung: chỉ lọc và chỉ đưa vào mô hình những gì biết được trước khi chia.

### Hai nhóm giành nhau cùng một thứ

Nhóm B được giảm phí giao hàng nên đặt nhiều hơn, chiếm hết tài xế, khiến nhóm A phải chờ lâu và bỏ đơn. A/B test báo B hơn A 10%, nhưng khi mở cho tất cả thì chẳng tăng gì. Điều "hai nhóm không ảnh hưởng nhau" đã sai. Với tài xế, kho hàng, đấu giá quảng cáo, mạng xã hội, hãy chia theo **khu vực**, hoặc cả thành phố đổi qua đổi lại theo khung giờ (switchback).

### Tuần đầu đẹp như mơ

Nút mới màu lạ thì ai cũng bấm thử. Ba tuần sau tác dụng biến mất. Hãy vẽ chênh lệch **theo số ngày kể từ lần đầu khách thấy thay đổi**. Đường đi xuống dần là hiệu ứng mới lạ (novelty effect), và con số nên báo là phần còn lại ở cuối đường.

### Trọng số khổng lồ

Một khách có $e = 0{,}001$ mà lại được gửi mã sẽ mang trọng số 1.000, và một mình người đó quyết định cả kết quả. Hãy luôn in phân phối của $e(\mathbf{x})$ trước. Nhiều người nằm sát 0 hoặc 1 nghĩa là hai nhóm gần như không có ai giống nhau để so. Khi đó nên thu hẹp câu hỏi về những khách *có thể* thuộc cả hai nhóm, và nói rõ điều này trong báo cáo.

### Kết quả đẹp quá

Doanh thu tăng 40% nhờ đổi màu nút? Kinh nghiệm chung của các đội làm thí nghiệm: con số càng gây sốc thì càng dễ là lỗi ghi log. Trước khi báo tin vui, kiểm tra hai nhóm có [chia đúng tỉ lệ](/lesson/thiet-ke-he-thong-ml?muc=bai-tap) không, rồi chạy một **A/A test**: hai nhóm nhận y hệt nhau, đi qua đúng dây chuyền tính toán đó. Báo khác nhau nhiều hơn 5% số lần là dây chuyền có lỗi.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "voucher-ngu-dong",
    "prompt": "Ứng dụng đặt món gửi voucher cho khách đã 60 ngày không đặt. Tháng sau, nhóm nhận voucher chi trung bình 80 nghìn, nhóm không nhận chi 240 nghìn. Kết luận nào hợp lý?",
    "options": [
      { "text": "Voucher làm khách chi ít đi, nên dừng ngay", "explanation": "Nhóm nhận voucher vốn là khách sắp bỏ đi, không có voucher thì có khi họ chi 0 đồng." },
      { "text": "Voucher không có tác dụng, vì nhóm nhận chi ít hơn", "explanation": "Hai nhóm khác nhau từ trước nên phép trừ này chưa nói được gì về voucher." },
      { "text": "Chưa biết được, vì hai nhóm đã khác nhau trước khi gửi", "explanation": "Đúng. Phần \"vốn đã khác\" ở công thức (2) đang âm rất lớn. Lần sau hãy giữ lại ngẫu nhiên một phần khách ngủ đông không gửi để so.", "correct": true },
      { "text": "Cần thêm vài tháng dữ liệu như vậy là kết luận được", "explanation": "Thêm dữ liệu cùng kiểu chọn chỉ làm con số sai trở nên chắc chắn hơn." }
    ]
  },
  {
    "id": "xem-hang-ngay",
    "prompt": "Sếp muốn mở bảng kết quả mỗi sáng và cho dừng ngay khi thấy bản mới thắng. Bạn làm gì?",
    "options": [
      { "text": "Dùng kiểm định tuần tự, chọn $s$ từ trước, dừng khi tiền cược chạm 20", "explanation": "Đúng. Báo nhầm không quá 5% dù xem bao nhiêu lần.", "correct": true },
      { "text": "Vẫn dùng p-value, nhưng dặn sếp chỉ dừng khi p dưới 0,05", "explanation": "Đây chính là cách gian lận vô tình, sau bốn tuần báo nhầm hơn một phần tư số lần." },
      { "text": "Lấy p-value của ngày đẹp nhất trong cả đợt", "explanation": "Chọn ngày đẹp nhất cũng y như dừng đúng ngày đẹp nhất." },
      { "text": "Cấm sếp xem bất kỳ con số nào cho tới ngày cuối cùng của thí nghiệm", "explanation": "Vẫn phải theo dõi để dừng khi có hại, và có cách cho xem mà không gian lận." }
    ]
  },
  {
    "id": "cuped-bien",
    "prompt": "Muốn dùng CUPED cho thí nghiệm \"giao diện mới có làm khách mua nhiều hơn\". Chọn $X$ nào?",
    "options": [
      { "text": "Số trang khách xem trong tuần thí nghiệm", "explanation": "Giao diện mới có thể làm số trang xem thay đổi, trừ nó đi là trừ luôn một phần tác dụng." },
      { "text": "Khách có dùng mã giảm giá trong tuần thí nghiệm không", "explanation": "Cũng xảy ra sau khi chia nhóm, có thể bị chính giao diện mới ảnh hưởng." },
      { "text": "Số ngẫu nhiên gán cho từng khách", "explanation": "Không làm lệch, nhưng tương quan bằng 0 nên chẳng bớt được chút ồn nào." },
      { "text": "Tổng tiền khách đã mua trong tháng trước thí nghiệm", "explanation": "Đúng. Có từ trước, và liên quan chặt với tiền mua tháng này.", "correct": true }
    ]
  },
  {
    "id": "did-sai",
    "prompt": "Mở xưởng tối ở Cầu Giấy từ tháng 7. Hiệu của hai hiệu cho +60 triệu. Bạn giả vờ xưởng mở từ tháng 4 rồi tính lại trên dữ liệu trước tháng 7, ra +25 triệu. Nghĩa là gì?",
    "options": [
      { "text": "Xưởng đã có tác dụng từ tháng 4 nhờ tin đồn", "explanation": "Có thể xảy ra nhưng hiếm. Phải loại trừ cách giải thích đơn giản hơn trước." },
      { "text": "Cầu Giấy vốn đã lớn nhanh hơn nơi khác, nên +60 đang bị thổi phồng", "explanation": "Đúng. Hai bên không song song. Hãy chọn các nơi so sánh có đà tăng giống hơn, hoặc trừ thêm xu hướng riêng.", "correct": true },
      { "text": "Kết quả thật là 60 trừ 25, tức 35 triệu", "explanation": "Trừ như vậy chỉ đúng khi hai khoảng thời gian dài bằng nhau và xu hướng riêng là đường thẳng." },
      { "text": "Phép thử giả vờ không nói lên điều gì, vì lúc đó chưa có xưởng", "explanation": "Chính vì chưa có xưởng nên con số phải gần 0. Nó khác 0 là một báo động." }
    ]
  },
  {
    "id": "don-co-nhan-xet",
    "prompt": "Bạn chỉ lấy những đơn *có nhận xét* để phân tích, và thấy món càng dở thì giao càng đúng giờ. Kết luận nào hợp lý nhất?",
    "options": [
      { "text": "Bếp nấu vội để kịp giờ giao, nên cứ cho bếp thêm thời gian thì món ăn sẽ ngon lên.", "explanation": "Đó là đọc một mối liên hệ như thể nó là nguyên nhân, trong khi mối liên hệ này có thể do chính cách chọn dữ liệu sinh ra." },
      { "text": "Có thể do cách chọn đơn: món dở hay giao trễ đều khiến khách viết, nên hai thứ trông như ngược nhau.", "explanation": "\"Có nhận xét\" là biến hội tụ. Đơn có nhận xét mà giao đúng giờ thì thường phải có lý do khác để viết, như món dở. Lấy lại cả những đơn không có nhận xét thì mối liên hệ này biến mất.", "correct": true },
      { "text": "Cần gom thêm nhiều đơn có nhận xét, dữ liệu nhiều hơn thì mối liên hệ sẽ tự mất.", "explanation": "Thêm dữ liệu chọn sai kiểu thì con số chỉ chắc hơn ở đúng chỗ sai cũ. Đây là lệch do chọn mẫu, không phải nhiễu do ít mẫu." },
      { "text": "Nên thêm biến \"có nhận xét hay không\" vào mô hình hồi quy rồi đọc lại hệ số.", "explanation": "Kiểm soát một biến hội tụ chính là việc tạo ra mối liên hệ giả, nên làm thế không cứu được gì." }
    ]
  }
]
```

### Bài tập

Đội của bạn chia nhóm theo **khách**, nhưng lại đo tỉ lệ bấm theo **lượt xem**: tổng số lần bấm chia tổng số lượt xem. Có khách xem 2 lượt, có khách xem 60 lượt, và mỗi khách có thói quen bấm riêng. Hãy chạy 1.000 A/A test để xem dây chuyền này có báo nhầm đúng 5% không, rồi sửa nó.

````solution title="Lời giải"
```python
import numpy as np
from scipy.stats import norm

rng = np.random.default_rng(0)
LAN, N = 1000, 1000  # 1.000 lần A/A test, mỗi lần 1.000 khách


def mot_lan() -> tuple[bool, bool]:
    luot = 1 + rng.poisson(rng.gamma(1, 12, N))  # số lượt xem mỗi khách
    bam = rng.binomial(luot, rng.beta(1, 9, N))  # thói quen bấm riêng
    B = rng.random(N) < 0.5  # hai nhóm nhận y hệt nhau
    p = [bam[g].sum() / luot[g].sum() for g in (B, ~B)]

    # Cách sai: coi mỗi lượt xem là một người độc lập
    chung = bam.sum() / luot.sum()
    se_sai = np.sqrt(chung * (1 - chung)
                     * sum(1 / luot[g].sum() for g in (B, ~B)))
    # Cách đúng: phần lệch của mỗi KHÁCH so với tỉ lệ của nhóm
    V = 0.0
    for g, pg in zip((B, ~B), p):
        lech = (bam[g] - pg * luot[g]) / luot[g].mean()
        V += lech.var(ddof=1) / g.sum()
    z = abs(p[0] - p[1]) / np.array([se_sai, np.sqrt(V)])
    return tuple(z > norm.ppf(0.975))


sai, dung = np.mean([mot_lan() for _ in range(LAN)], axis=0)
print(f"coi mỗi lượt xem là một mẫu: báo nhầm {sai:.0%}")
print(f"tính theo từng khách:        báo nhầm {dung:.0%}")
```

```output
coi mỗi lượt xem là một mẫu: báo nhầm 26%
tính theo từng khách:        báo nhầm 5%
```

Các lượt của cùng một khách giống nhau, nên 13.000 lượt xem không phải là 13.000 bằng chứng. Cách sửa trong code là **delta method**: đổi một tỉ số của hai tổng thành trung bình của một con số cho mỗi khách. Cách khác dễ nhớ hơn là bootstrap, bốc lại cả khách chứ không bốc từng lượt. Một lần chạy A/A bắt được lỗi này trước khi nó khiến công ty tung ra vài thay đổi vô dụng.
````

Luyện thêm có chấm tự động: [CUPED](/practice/cuped), [hiệu của hai hiệu](/practice/hieu-cua-hai-hieu), [trọng số nghịch đảo](/practice/trong-so-nghich-dao) và [chấm chính sách từ nhật ký](/practice/cham-chinh-sach-tu-nhat-ky). Tiếp theo là chuyện dữ liệu to tới mức một máy không chứa nổi: [xử lý dữ liệu lớn](/lesson/du-lieu-lon).
