## Trực giác

Một nhân viên ngân hàng nhiều kinh nghiệm duyệt hồ sơ vay bằng một chuỗi câu hỏi. Thu nhập trên 15 triệu không? Có. Từng trễ hạn chưa? Chưa. Duyệt. Mỗi câu trả lời dẫn tới câu hỏi tiếp theo, cho tới khi đủ chắc để quyết định. Vẽ chuỗi câu hỏi đó ra giấy, bạn có một **cây quyết định** (decision tree).

Bạn đã chơi trò này rồi: "Đoán xem mình đang nghĩ tới con gì?", rồi hỏi "Có bốn chân không? Có biết bay không?". Hỏi khéo thì chỉ vài câu là ra. Máy học cây quyết định chính là học cách **hỏi khéo**.

Cây có ba điểm rất dễ thương:

- **Đọc được.** Đưa cho sếp xem, sếp hiểu ngay vì sao hồ sơ bị từ chối.
- **Không cần chuẩn hóa.** "Thu nhập trên 15 triệu" và "trên 15.000 nghìn" là cùng một câu hỏi.
- **Tự biết kết hợp điều kiện**, như "nợ nhiều chỉ đáng lo khi thu nhập thấp".

Nhưng một người duyệt hồ sơ cũng có thể có thành kiến kỳ cục. Từng gặp ba khách mặc áo đỏ quỵt nợ, họ thêm luật "áo đỏ thì từ chối". Cây cũng vậy: cứ để hỏi thoải mái, nó sẽ hỏi tới khi mỗi khách nằm riêng một ô, và học vẹt hết.

Có hai cách chữa, đều dùng **nhiều cây** cùng lúc (gọi chung là **ensemble**):

1. **Lập hội đồng.** 200 người, mỗi người học từ một chồng hồ sơ hơi khác nhau, rồi bỏ phiếu. Thành kiến riêng của từng người triệt tiêu lẫn nhau. Đó là **random forest** (rừng ngẫu nhiên).
2. **Chuyền tay sửa lỗi.** Người thứ hai chỉ học cách sửa những chỗ người thứ nhất làm sai, người thứ ba sửa tiếp phần còn lại. Đó là **gradient boosting**, nền của XGBoost, LightGBM và CatBoost.

Với dữ liệu dạng bảng như khách hàng, giao dịch, cảm biến, hai cách này tới nay vẫn rất khó đánh bại.

```video
{
  "title": "Machine Learning cơ bản: Thuật toán Decision Tree (Cây Quyết Định)",
  "source": "Học Lập Trình cùng Phát",
  "youtubeId": "qbeewz1Z6ls",
  "searchQuery": "Học Lập Trình cùng Phát Machine Learning cơ bản: Thuật toán Decision Tree (Cây Quyết Định)",
  "length": "10:46",
  "lang": "vi",
  "note": "Cây quyết định trong 11 phút tiếng Việt."
}
```

## Nền tảng toán học

### Thế nào là một câu hỏi hay?

Câu hỏi hay chia đám đông lẫn lộn thành các nhóm "thuần" hơn. Trước hết phải đo được độ lẫn lộn, gọi là **impurity**. Hai thước đo phổ biến:

$$
\mathrm{Gini} = 1 - \sum_{k=1}^{K} p_k^2,
\qquad
H = -\sum_{k=1}^{K} p_k \log_2 p_k
\tag{1}
$$

- $p_k$: tỉ lệ mẫu lớp $k$ trong nhóm, một con số. Cộng lại bằng 1.
- **Gini**: nếu bốc một mẫu rồi đoán bừa theo đúng tỉ lệ của nhóm, thì xác suất đoán sai là bao nhiêu.
- **Entropy** $H$: số câu hỏi có/không trung bình cần để biết nhãn, xem [bài lý thuyết thông tin](/lesson/ly-thuyet-thong-tin).

| Nhóm có 10 hồ sơ | Gini | Entropy |
|---|---|---|
| 10 tốt, 0 xấu (thuần) | 0 | 0 |
| 9 tốt, 1 xấu | 0,18 | 0,47 |
| 5 tốt, 5 xấu (lẫn lộn nhất) | 0,5 | 1 |

### Chấm điểm một câu hỏi

Mỗi câu hỏi có dạng "cột $j$ có nhỏ hơn hoặc bằng $t$ không?", chia $n$ mẫu thành nhóm trái $n_L$ mẫu và nhóm phải $n_R$ mẫu. Điểm của câu hỏi là độ lẫn lộn giảm được bao nhiêu:

$$
\Delta = I - \frac{n_L}{n}\, I_L - \frac{n_R}{n}\, I_R
\tag{2}
$$

- $I, I_L, I_R$: Gini hoặc entropy của nhóm ban đầu, nhóm trái và nhóm phải. Nhóm đông hơn thì tính nặng hơn.
- $\Delta$ (đọc "đen-ta") là một con số. Khi dùng entropy, nó có tên **information gain**.

Ví dụ có 10 hồ sơ, 5 người trả đủ và 5 người quỵt nợ, nên Gini là 0,5. Hỏi "thu nhập trên 15 triệu không?":

- Nhóm "có": 4 người, đều trả đủ. Gini bằng 0.
- Nhóm "không": 6 người, 1 trả đủ và 5 quỵt. Gini bằng $1 - (1/6)^2 - (5/6)^2 \approx 0{,}278$.

Vậy $\Delta = 0{,}5 - 0{,}4 \cdot 0 - 0{,}6 \cdot 0{,}278 \approx 0{,}333$. Một câu hỏi tốt.

Máy thử **mọi** cột và **mọi** ngưỡng, lấy câu có $\Delta$ lớn nhất, rồi làm lại y như vậy với từng nhóm con. Thuật toán này tên là **CART**. Nó thuộc loại **tham lam** (greedy): mỗi bước chọn cái tốt nhất trước mắt, nên không chắc ra cây tốt nhất nói chung.

Cây dừng hỏi khi nhóm đã thuần, hoặc khi chạm giới hạn bạn đặt, như `max_depth` (số tầng) hay `min_samples_leaf` (số mẫu tối thiểu ở mỗi lá). **Lá** là ô cuối cùng, nơi không hỏi nữa.

Muốn đoán một con số như giá nhà thì thay độ lẫn lộn bằng phương sai, và lá trả về trung bình các nhãn trong đó.

### Vì sao hội đồng giỏi hơn một người?

Cây sâu có variance rất lớn: đổi vài hồ sơ là câu hỏi đầu tiên có thể khác, kéo theo cả cây khác. Lấy trung bình $B$ cây, mỗi cây có phương sai $\sigma^2$ và hai cây bất kỳ có tương quan $\rho$ (đọc "rô"), ta được:

$$
\operatorname{Var}\!\left(\frac{1}{B}\sum_{b=1}^{B} \hat{f}_b\right)
= \rho\,\sigma^2 + \frac{1 - \rho}{B}\,\sigma^2
\tag{3}
$$

- $\hat{f}_b$: dự đoán của cây thứ $b$, một con số. $\rho$ nằm từ 0 tới 1.

Phần sau biến mất khi có nhiều cây. Phần trước thì không: nếu cả hội đồng nghĩ giống hệt nhau thì hỏi 200 người cũng như hỏi một người. Vì vậy random forest cố tình làm cho các cây **khác nhau**, bằng hai mẹo:

1. **Bagging**: mỗi cây học từ $n$ mẫu bốc ngẫu nhiên *có bỏ lại*, nên có mẫu được bốc hai ba lần, có mẫu không được bốc.
2. **Che bớt cột**: ở mỗi câu hỏi, cây chỉ được chọn trong một nhóm cột ngẫu nhiên, thường là $\sqrt{d}$ cột. Nhờ vậy cột mạnh nhất không chiếm câu hỏi đầu của mọi cây.

Mỗi cây bỏ sót khoảng $(1 - 1/n)^n \approx e^{-1} \approx 37\%$ số mẫu. Những mẫu đó gọi là **out-of-bag** (OOB), và chúng là đề thi miễn phí cho chính cây ấy.

```video
{
  "title": "Random Forest là gì? | Tóm tắt bằng Mindmap cho Beginner",
  "source": "Gà AI",
  "youtubeId": "vZ2Qw7c75S0",
  "searchQuery": "Gà AI Random Forest là gì Tóm tắt bằng Mindmap cho Beginner",
  "length": "7:00",
  "lang": "vi",
  "note": "Random forest tóm tắt bằng sơ đồ tư duy, 7 phút."
}
```

Có một biến thể còn ngẫu nhiên hơn, tên là **Extra Trees**: ngoài việc bốc cột ngẫu nhiên, nó bốc luôn *ngưỡng cắt* chứ không dò ngưỡng tốt nhất. Từng cây dở hơn, nhưng các cây khác nhau nhiều hơn và học nhanh hơn. Dữ liệu ồn thì đáng thử, chỉ cần đổi tên lớp thành `ExtraTreesRegressor`.

### Gradient boosting: người sau sửa lỗi người trước

Bắt đầu bằng một dự đoán đơn giản, ví dụ giá trung bình. Rồi thêm dần từng cây nhỏ, mỗi cây học phần **còn sai**:

$$
F_0(\mathbf{x}) = \text{const},
\qquad
F_m(\mathbf{x}) = F_{m-1}(\mathbf{x}) + \nu\, h_m(\mathbf{x})
\tag{4}
$$

- $\mathbf{x}$: $(d)$. $F_m$, $h_m$: dự đoán hiện tại và cây mới, mỗi cái cho ra một con số.
- $\nu$ (đọc "nuy"): learning rate, từ 0 tới 1. Mỗi cây chỉ được sửa một phần nhỏ cho chắc.

Thử một căn nhà giá thật 5 tỷ. Dự đoán ban đầu là 3 tỷ, còn thiếu 2. Cây thứ nhất học được "nhà này thiếu khoảng 2". Với $\nu = 0{,}5$, dự đoán lên 4, còn thiếu 1. Cây thứ hai sửa tiếp lên 4,5. Cứ thế.

"Phần còn sai" tổng quát là âm gradient của loss theo dự đoán:

$$
r_{i} = -\left.\frac{\partial \ell(y_i, F)}{\partial F}\right|_{F = F_{m-1}(\mathbf{x}_i)}
\tag{5}
$$

- $\ell$: loss của một mẫu. $r_i$: phần cần sửa của mẫu $i$, một con số. Cả bộ dữ liệu cho vector $\mathbf{r}$: $(n)$.

Nói cách khác, đây là [gradient descent](/lesson/toi-uu-voi-gradient-descent), chỉ khác là mỗi bước đi được ghi lại bằng một cái cây. Hai trường hợp quen thuộc:

- Loss $\frac{1}{2}(y - F)^2$ cho $r_i = y_i - F(\mathbf{x}_i)$: đúng là phần dư của [hồi quy tuyến tính](/lesson/hoi-quy-tuyen-tinh).
- Cross-entropy cho $r_i = y_i - p_i$: sự thật trừ dự đoán, như ở [hồi quy logistic](/lesson/hoi-quy-logistic-va-cross-entropy).

So hai cách ghép cây:

| | Random forest | Gradient boosting |
|---|---|---|
| Các cây | độc lập, huấn luyện song song được | nối tiếp nhau |
| Mỗi cây | sâu, một mình đã khá giỏi | nông (3 tới 8 tầng), một mình thì yếu |
| Ghép lại để giảm | variance | chủ yếu là bias |
| Thêm nhiều cây | không học vẹt thêm, chỉ tốn giờ | **có** học vẹt thêm, phải biết dừng |
| Công chỉnh | ít | nhiều hơn, bù lại thường chính xác hơn |

### XGBoost thêm gì?

XGBoost dùng cả đạo hàm bậc hai (độ cong của loss) và phạt những lá có giá trị lớn. Xét một lá, gọi $G$ là tổng đạo hàm bậc nhất và $H$ là tổng đạo hàm bậc hai của các mẫu trong lá. Loss theo giá trị $w$ của lá là parabol $Gw + \frac{1}{2}(H + \lambda)w^2$, có đáy tại $w^*$:

$$
\begin{aligned}
w^{*} &= -\frac{G}{H + \lambda} \\[0.9em]
\mathrm{gain} &= \frac{1}{2}\left[\frac{G_L^2}{H_L + \lambda} + \frac{G_R^2}{H_R + \lambda} - \frac{G^2}{H + \lambda}\right] - \gamma
\end{aligned}
\tag{6}
$$

- Mọi đại lượng đều là một con số. Chỉ số $L, R$ chỉ nhóm trái và nhóm phải.
- $\lambda$: mức phạt L2. $\gamma$ (đọc "gam-ma"): "giá vé" phải trả cho mỗi câu hỏi thêm vào.

$\mathrm{gain}$ đóng vai $\Delta$ trong (2). Nếu nó âm, câu hỏi đó không đáng hỏi. Với loss bình phương thì $H$ chính là số mẫu trong lá, nên $w^*$ là trung bình phần dư, bị kéo nhẹ về 0.

### LightGBM và CatBoost khác ở đâu?

Ba thư viện cùng chạy công thức (4) và (5), chỉ khác cách làm cho nhanh và cách xử lý cột chữ.

**LightGBM** không hỏi "diện tích có hơn 62,317 m² không?". Nó làm tròn trước: chia diện tích thành tối đa 255 bậc, rồi chỉ hỏi "có từ bậc 180 trở lên không?". Một triệu hàng thì đáng lẽ phải thử gần một triệu ngưỡng, giờ chỉ còn 254. Cây của nó lớn lên theo kiểu **ưu tiên lá**: lần nào cũng chẻ tiếp đúng chiếc lá giảm loss nhiều nhất, nên cây có thể rất lệch. Vì vậy núm vặn chính của nó là *số lá* chứ không phải độ sâu.

**CatBoost** (chữ Cat là *categorical*, cột chữ) lo việc đổi *khu Bến Phà* thành con số. Cách quen thuộc là lấy giá trung bình của khu đó, nhưng làm thế thì giá của chính căn nhà lọt vào đặc trưng của nó, đúng kiểu [rò rỉ](/lesson/dac-trung-va-du-lieu-bang) đã gặp. CatBoost xếp các hàng theo một thứ tự ngẫu nhiên, và hàng thứ 100 chỉ được nhìn giá của 99 hàng đứng trước:

$$
\tilde{x}_i = \frac{\sum_{j \in \mathcal{T}_i} y_j + a\,\bar{y}}{\lvert \mathcal{T}_i \rvert + a}
\tag{7}
$$

- $\mathcal{T}_i$: những hàng đứng trước hàng $i$ và cùng khu với nó, $\lvert \mathcal{T}_i \rvert$ là số hàng đó.
- $a$: một số dương nhỏ, kéo những khu còn ít hàng về giá trung bình chung $\bar{y}$. $\tilde{x}_i$ là một con số.

| | XGBoost | LightGBM | CatBoost |
|---|---|---|---|
| Cây lớn lên | từng tầng một | chẻ tiếp lá lời nhất | cả tầng dùng chung một câu hỏi |
| Núm vặn chính | `max_depth` | `num_leaves` | `depth` |
| Cột chữ | khai báo kiểu `category` | khai báo kiểu `category` | công thức (7), làm sẵn |
| Nên thử khi | cần một mốc mạnh | bảng hàng triệu dòng | nhiều cột chữ, ít thời gian chỉnh |

XGBoost từ bản 2.0 cũng mặc định gom bậc như LightGBM. Ngày nay ba thư viện thường cho điểm sát nhau, nên hãy chọn theo sự tiện tay.

Còn mạng nơ-ron thì sao? Trên ảnh và chữ nó thắng tuyệt đối, nhưng trên *bảng* thì boosting vẫn là mốc rất khó vượt: các cột mỗi cái một kiểu, dữ liệu thường ít, và quan hệ hay gãy khúc theo ngưỡng, đúng sở trường của cây. Hai hướng đáng để mắt là **FT-Transformer**, coi mỗi cột như một token, và **TabPFN**, một mô hình đã học sẵn từ hàng triệu bảng nhân tạo nên đoán được ngay trên bảng vài nghìn dòng mà không cần chỉnh gì. Khi nghe ai nói mô hình mới của họ hơn hẳn, hãy hỏi XGBoost đã được chỉnh tử tế chưa.

### Xếp chồng: ba người thợ và một thợ trưởng

Công thức (3) nói rằng ghép càng lời khi các thành viên càng khác nhau. Vậy sao chỉ ghép cây với cây? Hỏi một mô hình tuyến tính, một rừng cây và một mô hình láng giềng, rồi gộp lại. Cách đơn giản là lấy trung bình. Cách khéo hơn là **xếp chồng** (stacking): cho một mô hình nhỏ, gọi là thợ trưởng, học xem nên nghe ai bao nhiêu:

$$
\hat{y}_i = b + \sum_{m=1}^{M} a_m Z_{im}
\tag{8}
$$

- $\mathbf{Z}$: $(n \times M)$, ô $Z_{im}$ là câu trả lời của mô hình $m$ cho mẫu $i$. $\mathbf{a}$: $(M)$, mức tin vào từng mô hình.

Điểm sống còn: $Z_{im}$ phải do mô hình $m$ trả lời khi **chưa từng học mẫu $i$**. Muốn vậy, chia tập train làm năm phần như cross-validation, học bốn phần, trả lời phần còn lại, xoay đủ năm lượt. Nếu cho thợ trả lời ngay những đề đã học, người học vẹt sẽ trông như thiên tài và thợ trưởng dồn hết niềm tin vào người đó.

## Trực quan hóa và video

![Ba bản đồ quyết định trên cùng một bộ dữ liệu hai vầng trăng. Trái: một cây sâu cho ranh giới vuông góc, có các ô nhỏ bao quanh từng điểm nhiễu. Giữa: random forest cho ranh giới mềm hơn. Phải: gradient boosting cho ranh giới gọn, ít ô lẻ.](/images/ranh-gioi-cay-va-ensemble.svg)

Mọi ranh giới đều ghép từ các đoạn ngang và dọc, vì mỗi câu hỏi chỉ nhìn một cột. Cây đơn lẻ dựng riêng những ô hẹp để chiều theo vài điểm nhiễu. Ở hai hình còn lại, vùng tối ở giữa là nơi xác suất gần 0,5, tức là mô hình biết mình không chắc.

**Tự thử:** trả lời trước khi chạy code.

1. Nhóm có 8 mẫu A và 2 mẫu B. Tính Gini. Một câu hỏi chia thành (8 A, 0 B) và (0 A, 2 B) thì $\Delta$ bằng bao nhiêu?
2. Hai lớp ngăn cách bởi đường chéo $x_1 = x_2$. Hồi quy logistic cần 3 tham số. Cây thì sao? Bạn thêm cột nào để cây chỉ cần một câu hỏi?
3. Trong (3), đặt $\rho = 0{,}5$. Tăng từ 100 lên 1.000 cây thì phương sai giảm được bao nhiêu phần trăm?

````solution title="Đáp án phần Tự thử"
1. $1 - 0{,}8^2 - 0{,}2^2 = 0{,}32$. Hai nhóm con đều thuần nên Gini bằng 0, và $\Delta = 0{,}32$. Không câu hỏi nào làm tốt hơn được nữa.
2. Cây chỉ kẻ được đường ngang và đường dọc, nên phải xếp nhiều câu hỏi thành bậc thang để bám theo đường chéo. Thêm cột $x_1 - x_2$ thì chỉ cần hỏi một câu: "cột này có nhỏ hơn hoặc bằng 0 không?".
3. Từ $0{,}505\,\sigma^2$ xuống $0{,}5005\,\sigma^2$, giảm chưa tới 1%. Phần $\rho\,\sigma^2$ còn nguyên, nên muốn giảm tiếp thì phải làm các cây khác nhau hơn, chứ không phải thêm cây.
````

```video
{
  "title": "Gradient Boosting là gì? | Giải thích dễ hiểu [PODCAST]",
  "source": "Gà AI",
  "youtubeId": "fKjouFxdXmo",
  "searchQuery": "Gà AI Gradient Boosting là gì Giải thích dễ hiểu [PODCAST]",
  "length": "11:34",
  "lang": "vi",
  "note": "Gradient boosting kể như podcast, nghe trên đường đi cũng được."
}
```

```video
{
  "title": "Cơ bản về XGBoost - thuật toán thường chiến thắng trong các cuộc thi - Mì AI",
  "source": "Mì AI",
  "youtubeId": "a4jzMCXkQ0U",
  "searchQuery": "Mì AI Cơ bản về XGBoost - thuật toán thường chiến thắng trong các cuộc thi - Mì AI",
  "length": "46:10",
  "lang": "vi",
  "note": "XGBoost từ lý thuyết tới code, 46 phút."
}
```

```video
{
  "title": "Tìm hiểu và code Cây quyết định - Decision Tree - Mì AI",
  "source": "Mì AI",
  "youtubeId": "88rhJ3ow3Us",
  "searchQuery": "Mì AI Tìm hiểu và code Cây quyết định - Decision Tree - Mì AI",
  "length": "59:30",
  "lang": "vi",
  "note": "Vừa giải thích vừa viết code cây quyết định, gần một giờ."
}
```

```video
{
  "title": "Decision and Classification Trees, Clearly Explained!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "_L39rN6gz7Y",
  "searchQuery": "StatQuest with Josh Starmer Decision and Classification Trees, Clearly Explained",
  "length": "18:08",
  "lang": "en",
  "note": "Dựng cây phân loại từng bước với bảng tính tay."
}
```

```video
{
  "title": "Gradient Boost Part 1 (of 4): Regression Main Ideas",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "3CC4N4z3GJc",
  "searchQuery": "StatQuest with Josh Starmer Gradient Boost Part 1 (of 4): Regression Main Ideas",
  "length": "15:52",
  "lang": "en",
  "note": "Phần 1 trong loạt 4 phần về gradient boosting của StatQuest."
}
```

```video
{
  "title": "Lecture 9 - Decision Trees and Ensemble Methods | Stanford CS229: Machine Learning",
  "source": "Stanford Online",
  "searchQuery": "Stanford Online Lecture 9 - Decision Trees and Ensemble Methods Stanford CS229 Machine Learning",
  "length": "1:20:41",
  "lang": "en",
  "note": "Bài giảng đại học đầy đủ, xem khi muốn đi sâu."
}
```

## Code thực hành

### Tìm câu hỏi hay nhất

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

Hai thước đo chọn cùng một câu hỏi. Trong thực tế chúng hiếm khi cho kết quả khác nhau đáng kể.

### Cây quyết định từ đầu

Mỗi **nút** là một câu hỏi, có hai nút con. Hàm `grow` tự gọi lại chính nó cho từng nhóm con, đó là đệ quy mà bạn đã gặp ở [bài tư duy thuật toán](/lesson/tu-duy-thuat-toan):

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

Không có dòng chuẩn hóa nào, vì cây chỉ quan tâm số nào lớn hơn số nào. Cây 10 tầng thuộc lòng toàn bộ tập train (đúng 100%) mà lên tập test lại không hơn cây 3 tầng.

Đừng vội tin vào khoảng cách ở một lần chia. Thử 30 cách chia khác nhau, cây 3 tầng được trung bình 0,929 và cây 10 tầng 0,925, dao động cỡ 0,02. Nói đúng ra là: *hỏi thêm 7 tầng nữa chẳng được lợi gì*.

### Random forest: hội đồng phải khác nhau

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

Che bớt cột làm từng cây **kém đi** gần 3 điểm phần trăm, nhưng cả rừng không kém theo, vì các cây bớt giống nhau. Bỏ phiếu hơn một cây đơn lẻ khoảng 10 điểm phần trăm trở lên. Điểm OOB gần với điểm test dù không tốn mẫu nào để chấm.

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

Với $\nu = 1$, sai số trên test chạm đáy sau vài cây rồi tăng, vì các cây sau chỉ học nhiễu. Với $\nu = 0{,}1$ thì cần nhiều cây hơn, nhưng sai số thấp hơn hẳn. Số của bạn có thể lệch chút ít ở những dòng nhiều cây: khi hai câu hỏi hay ngang nhau, sai số làm tròn quyết định cây chọn câu nào.

### XGBoost thật

Thư viện này chưa chạy được trong trình duyệt. Trên máy bạn, cài bằng `pip install xgboost`:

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

Giá trị ở lá khớp đúng công thức (6). **Early stopping** là dừng khi 50 cây liên tiếp không cải thiện điểm validation. Số cây dừng lại còn tùy phiên bản và máy (có máy dừng ở 547 cây với MSE 2,425), nên đừng ngạc nhiên nếu bạn ra số khác.

### Gom bậc: thử ít ngưỡng đi gần 800 lần

```python title="Tìm ngưỡng trên 200.000 căn, hai cách"
import numpy as np

rng = np.random.default_rng(0)
n = 200_000
x = rng.normal(50, 15, n)                        # diện tích, số lẻ tới ly
y = np.where(x > 62.3, 9.0, 5.0) + rng.normal(0, 3, n)


def diem_chia(tong_trai, dem_trai, tong, dem):
    """Phần loss giảm được của mọi ngưỡng, bỏ hằng số chung."""
    phai, dem_phai = tong - tong_trai, dem - dem_trai
    return tong_trai**2 / dem_trai + phai**2 / dem_phai


# Cách kỹ: sắp xếp rồi thử mọi khe giữa hai căn kề nhau
xep = np.argsort(x)
diem = diem_chia(np.cumsum(y[xep])[:-1], np.arange(1, n), y.sum(), n)
k = diem.argmax()
print(f"thử hết: {n - 1:7d} ngưỡng, chọn {x[xep][k:k + 2].mean():.3f}")

# Cách gom: chia sẵn 255 bậc đều người, mỗi bậc chỉ nhớ tổng và số đếm
vach = np.quantile(x, np.arange(1, 255) / 255)   # 254 vạch
bac = np.searchsorted(vach, x)                   # số từ 0 tới 254
tong = np.bincount(bac, weights=y, minlength=255)
dem = np.bincount(bac, minlength=255)
gom = diem_chia(np.cumsum(tong)[:-1], np.cumsum(dem)[:-1], y.sum(), n)
print(f"gom bậc: {len(gom):7d} ngưỡng, chọn {vach[gom.argmax()]:.3f}")
goc = y.sum() ** 2 / n                           # điểm khi không chia
giu = (gom.max() - goc) / (diem.max() - goc)
print(f"giữ được {giu:.1%} phần loss giảm được")
print(f"bộ nhớ một cột: {x.nbytes:,} byte xuống "
      f"{bac.astype(np.uint8).nbytes:,} byte")
```

```output
thử hết:  199999 ngưỡng, chọn 62.300
gom bậc:     254 ngưỡng, chọn 62.199
giữ được 98.8% phần loss giảm được
bộ nhớ một cột: 1,600,000 byte xuống 200,000 byte
```

Ngưỡng thật do mình đặt là 62,3. Cách gom chỉ lệch 0,1 m² mà gần như không mất gì, trong khi số phép thử giảm gần 800 lần và bộ nhớ còn một phần tám.

### Ba thư viện trên cùng một bảng giá thuê

Dữ liệu là 1.200 tin cho thuê phòng của [bài dự án dữ liệu bảng](/lesson/du-an-du-lieu-bang): học trên 720 tin cũ nhất, dừng sớm theo 240 tin tiếp theo, thi trên 240 tin mới nhất. Cả ba nhận thẳng cột chữ, không cần one-hot. Cài thêm bằng `pip install lightgbm catboost`:

```python no-run title="XGBoost, LightGBM và CatBoost với cột chữ"
import catboost as cb
import lightgbm as lgb
import numpy as np
import pandas as pd
import xgboost as xgb

df = pd.read_csv("data/nha-tro-sach.csv", parse_dates=["ngay_dang"])
df = df.sort_values("ngay_dang", ignore_index=True)
chu = ["khu", "loai", "noi_that"]                # ba cột chữ
so = ["dien_tich", "cach_trung_tam", "tang", "wc_rieng", "gac_lung",
      "tuoi_nha"]
df[chu] = df[chu].fillna("không ghi")
X = df[so + chu].astype({c: "category" for c in chu})
y = np.log(df["gia"])
hoc, dung, thi = slice(0, 720), slice(720, 960), slice(960, None)

chung = {"n_estimators": 3000, "learning_rate": 0.05, "random_state": 0}
mo_hinh = {
    "XGBoost": xgb.XGBRegressor(
        max_depth=5, early_stopping_rounds=50, enable_categorical=True,
        n_jobs=1, **chung),
    "LightGBM": lgb.LGBMRegressor(
        num_leaves=15, min_child_samples=10, early_stopping_round=50,
        n_jobs=1, verbose=-1, **chung),
    "CatBoost": cb.CatBoostRegressor(
        depth=5, cat_features=chu, early_stopping_rounds=50,
        thread_count=1, verbose=0, allow_writing_files=False, **chung),
}
for ten, m in mo_hinh.items():
    if ten == "LightGBM":                        # bản cũ: eval_set=[(X, y)]
        m.fit(X[hoc], y[hoc], eval_X=X[dung], eval_y=y[dung])
    else:
        m.fit(X[hoc], y[hoc], eval_set=[(X[dung], y[dung])], verbose=False)
    lech = np.abs(np.exp(m.predict(X[thi])) - np.exp(y[thi])).mean()
    print(f"{ten:<9} lệch trung bình {lech:.3f} triệu mỗi phòng")
```

```output
XGBoost   lệch trung bình 0.420 triệu mỗi phòng
LightGBM  lệch trung bình 0.382 triệu mỗi phòng
CatBoost  lệch trung bình 0.400 triệu mỗi phòng
```

Chênh nhau chưa tới 40 nghìn đồng mỗi phòng. Mình đổi `random_state` hai lần nữa thì riêng CatBoost đã chạy từ 0,381 tới 0,400. Vậy đừng mất một tuần để chọn thư viện: chọn một cái, rồi dành thời gian đó cho [đặc trưng](/lesson/dac-trung-va-du-lieu-bang).

### Thợ trưởng nên tin ai?

```python title="Trung bình, xếp chồng đúng và xếp chồng sai"
import numpy as np
from sklearn.datasets import make_friedman1
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.model_selection import cross_val_predict
from sklearn.neighbors import KNeighborsRegressor
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler

X, y = make_friedman1(n_samples=1300, noise=1.0, random_state=0)
X_hoc, X_thi, y_hoc, y_thi = X[:300], X[300:], y[:300], y[300:]
tho = {
    "ridge bậc hai": make_pipeline(PolynomialFeatures(2), StandardScaler(),
                                   Ridge(3.0)),
    "rừng": RandomForestRegressor(200, min_samples_leaf=2, random_state=0),
    "láng giềng": make_pipeline(StandardScaler(),
                                KNeighborsRegressor(1)),
}


def mse(a, b):
    return np.mean((a - b) ** 2)


tren_thi = np.column_stack([m.fit(X_hoc, y_hoc).predict(X_thi)
                            for m in tho.values()])         # (1000, 3)
for ten, cot in zip(tho, tren_thi.T):
    print(f"{ten:<16} {mse(cot, y_thi):.2f}")
print(f"{'cộng chia ba':<16} {mse(tren_thi.mean(axis=1), y_thi):.2f}")

# Đúng: thợ trưởng chỉ xem câu trả lời trên những mẫu thợ chưa được học
ngoai = np.column_stack([cross_val_predict(m, X_hoc, y_hoc, cv=5)
                         for m in tho.values()])            # (300, 3)
# Sai: cho thợ làm lại đúng đề đã học
trong = np.column_stack([m.predict(X_hoc) for m in tho.values()])
for ten, bang in (("xếp chồng, đúng", ngoai), ("xếp chồng, sai", trong)):
    truong = LinearRegression(positive=True).fit(bang, y_hoc)
    print(f"{ten:<16} {mse(truong.predict(tren_thi), y_thi):.2f}"
          f"   trọng số {truong.coef_.round(2)}")
```

```output
ridge bậc hai    3.56
rừng             4.79
láng giềng       18.67
cộng chia ba     5.29
xếp chồng, đúng  3.10   trọng số [0.63 0.47 0.01]
xếp chồng, sai   18.67   trọng số [0. 0. 1.]
```

Ở đây cộng chia ba còn tệ hơn hỏi riêng người giỏi nhất, vì mô hình láng giềng quá kém kéo cả nhóm xuống. Thợ trưởng học đúng cách thì gần như bỏ qua nó, và kết quả tốt hơn mọi người thợ.

Còn dòng cuối là một tai nạn. Mô hình láng giềng với một hàng xóm luôn trả lời đúng 100% những mẫu đã học, vì hàng xóm gần nhất của một mẫu chính là nó. Thợ trưởng nhìn bảng điểm đó, trao trọn niềm tin cho người học vẹt, và sai số vọt lên đúng bằng người kém nhất.

Xếp chồng thường cho thêm một chút điểm, đổi lại bạn phải nuôi ba mô hình thay vì một. Trong cuộc thi thì đáng, trong sản phẩm thì hãy cân nhắc kỹ.

## Bẫy thường gặp trong production

### Cây không biết nhìn ra ngoài vùng đã thấy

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

Mỗi lá trả về trung bình những nhãn đã thấy, nên mọi tháng trong tương lai đều nhận cùng một con số. Với dữ liệu có xu hướng, hãy dự đoán **mức thay đổi** so với kỳ trước, hoặc để mô hình tuyến tính học xu hướng rồi cho cây học phần dư.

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

Mã khách hàng hoàn toàn vô nghĩa mà được chấm quan trọng gấp bốn lần cột có ích. Lý do: `feature_importances_` cộng dồn điểm trên tập **train**, và cột có nhiều giá trị khác nhau cho cây vô số chỗ để học vẹt. **Permutation importance** hỏi đúng câu hơn: trên dữ liệu chưa thấy, xáo trộn cột này thì kết quả tệ đi bao nhiêu? Và hãy bỏ các cột mã số ngay từ đầu.

### Dừng sớm bằng tập test

Early stopping chọn số cây theo điểm trên một tập. Tập đó đã tham gia chọn mô hình nên không còn là đề thi thật. Khối XGBoost ở trên chia làm ba phần chính vì lý do này.

### Đánh số nhóm khác nhau giữa lúc học và lúc dùng

Lúc huấn luyện `Hà Nội` là 0 và `Đà Nẵng` là 1, nhưng dịch vụ chạy thật lại tự đánh số theo thứ tự gặp. Cây nhận mọi con số mà không phàn nàn, nên nó vẫn chạy và trả lời sai. Hãy lưu bảng mã cùng mô hình, và viết test so dự đoán của hai phía trên cùng vài trăm mẫu.

### Rừng quá to

Mặc định random forest không giới hạn độ sâu. Với vài triệu mẫu, file mô hình có thể lên tới nhiều GB, nạp chậm và tốn RAM. Đặt `min_samples_leaf` hoặc `max_leaf_nodes` rồi đo lại: chất lượng thường gần như không đổi.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "them-cay-khong-giup",
    "prompt": "Random forest của bạn có 300 cây, tương quan trung bình giữa các cây là 0,7. Tăng lên 3.000 cây mà điểm validation không nhúc nhích. Hướng nào có cơ sở nhất?",
    "options": [
      { "text": "Tăng tiếp lên 30.000 cây để giảm thêm variance", "explanation": "Theo (3), phần giảm được nhờ thêm cây chỉ còn $0{,}3/300 = 0{,}001\\sigma^2$. Thêm nữa chỉ tốn giờ." },
      { "text": "Giảm `max_features` để các cây khác nhau hơn", "explanation": "Đúng. Phần còn lại là $\\rho\\sigma^2 = 0{,}7\\sigma^2$, muốn giảm phải giảm $\\rho$. Hãy thử vài giá trị, vì che quá nhiều cột thì từng cây lại quá yếu.", "correct": true },
      { "text": "Giảm learning rate để từng cây học chậm mà chắc", "explanation": "Random forest không có learning rate. Đó là của boosting." },
      { "text": "Chuẩn hóa các cột để cây dễ tìm ngưỡng chia hơn", "explanation": "Cây chỉ dùng thứ tự lớn nhỏ, nên chuẩn hóa không đổi gì." }
    ]
  },
  {
    "id": "boosting-test-tang",
    "prompt": "Gradient boosting với $\\nu = 0{,}1$: sau 200 cây, validation loss là 0,31. Sau 2.000 cây, train loss gần 0 còn validation loss là 0,38. Nên làm gì?",
    "options": [
      { "text": "Bật early stopping theo validation loss để dừng ở đúng số cây", "explanation": "Đúng. Boosting cứ tiếp tục sửa \"phần còn sai\" ngay cả khi phần đó chỉ là nhiễu, nên hãy dừng ở đáy. Sau đó có thể thử $\\nu$ nhỏ hơn với nhiều cây hơn.", "correct": true },
      { "text": "Giữ 2.000 cây, vì thêm cây không bao giờ gây học vẹt", "explanation": "Điều đó đúng với random forest. Trong boosting, mỗi cây làm mô hình phức tạp thêm." },
      { "text": "Tăng độ sâu của mỗi cây để validation loss giảm theo train loss", "explanation": "Cây sâu hơn học nhiễu còn nhanh hơn. Train loss đã gần 0 rồi, thiếu sức mạnh không phải là vấn đề." }
    ]
  },
  {
    "id": "gia-nha-tang",
    "prompt": "Random forest đoán giá nhà, học từ dữ liệu tới năm 2023. Năm 2025 giá tăng 40% và mô hình luôn đoán thấp. Cả nhóm đề xuất thêm cột `nam_ban` mà giữ nguyên dữ liệu cũ. Vì sao không ăn thua?",
    "options": [
      { "text": "Vì cây chỉ chia được cột số thực, không chia được cột số nguyên như năm", "explanation": "Cây xử lý số nguyên bình thường. Vấn đề là nó làm gì với giá trị chưa thấy bao giờ." },
      { "text": "Vì cột năm có giá trị rất lớn, phải chuẩn hóa thì cây mới dùng được", "explanation": "Chuẩn hóa không đổi thứ tự nên không đổi cây." },
      { "text": "Vì 2025 lớn hơn mọi ngưỡng đã học, nên rơi vào cùng lá với năm 2023", "explanation": "Đúng. Cây không nhìn ra ngoài vùng đã thấy. Cần dữ liệu mới, hoặc dự đoán tỉ lệ giữa giá nhà và chỉ số giá của khu vực.", "correct": true },
      { "text": "Vì thêm một cột thì phải thêm nhiều cây, và sâu hơn, mới học hết", "explanation": "Cây nào cũng có cùng giới hạn này, nên trung bình của chúng cũng vậy." }
    ]
  },
  {
    "id": "phan-du-boosting",
    "prompt": "Bạn viết boosting cho bài toán có/không với cross-entropy, và để mỗi cây học $y - F$, trong đó $F$ là tổng đầu ra các cây (logit). Mô hình học kém, logit cứ quanh quẩn từ 0 tới 1. Lỗi ở đâu?",
    "options": [
      { "text": "Số cây còn ít, phải thêm cây thì logit mới vượt ra khỏi khoảng 0 tới 1", "explanation": "Với mục tiêu $y - F$, khi $F$ tới 1 thì phần dư của mẫu dương bằng 0 và việc học dừng lại. Thêm cây không giúp." },
      { "text": "Phần còn sai phải là $y - \\sigma(F)$, vì đó mới là âm gradient của cross-entropy", "explanation": "Đúng. $y - F$ là của loss bình phương. Với cross-entropy, phải đưa logit qua sigmoid rồi mới so với nhãn.", "correct": true },
      { "text": "Bài toán có/không thì phải dùng cây phân loại thay cho cây hồi quy", "explanation": "Phần còn sai là số thực, nên dùng cây hồi quy là đúng, kể cả khi bài toán gốc là phân loại." }
    ]
  }
]
```

### Bài tập

Viết phần cốt lõi của XGBoost cho một cột:

1. Hàm `leaf_weight(g, h, lam)` theo công thức (6), rồi kiểm chứng bằng cách thử hết trên lưới hàm $Gw + \frac{1}{2}(H + \lambda)w^2$.
2. Hàm `best_split(x, g, h, lam, gamma)` trả về gain và ngưỡng tốt nhất, hoặc `None` nếu không câu hỏi nào có gain dương.
3. Áp dụng cho cross-entropy tại $F = 0$. Quan sát kết quả khi tăng $\gamma$.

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

Luyện thêm:

- Viết code có máy chấm: [chia nút tốt nhất](/practice/chia-nut-tot-nhat), [boosting với gốc cây](/practice/boosting-goc-cay).
- [Bộ đề học có giám sát](/problems/hoc-co-giam-sat): tính tay Gini, information gain và một vòng boosting.

Tới đây mọi mô hình đều học từ nhãn. Bài [K-Means và PCA](/lesson/kmeans-va-pca) bỏ nhãn đi và hỏi: chỉ nhìn dữ liệu thôi thì thấy được gì?
