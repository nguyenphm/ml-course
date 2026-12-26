## Trực giác

Bạn đi thuê nhà. Chủ một căn 70 m² ra giá 13 triệu. Đắt hay rẻ? Bạn hỏi thêm được giá năm căn trong khu:

| Diện tích (m²) | 30 | 45 | 60 | 75 | 90 |
|---|---|---|---|---|---|
| Giá thuê (triệu/tháng) | 6,0 | 8,1 | 9,8 | 12,4 | 13,7 |

Không có căn nào đúng 70 m². Nhưng nhìn dãy số, cứ thêm 15 m² thì giá tăng khoảng 2 triệu. Vậy căn 70 m² chắc cỡ 11 tới 11,5 triệu. Giá 13 triệu là hơi cao, trả giá thôi!

Bạn vừa làm **hồi quy tuyến tính** (linear regression) trong đầu: kẻ một đường thẳng qua các điểm, rồi đọc giá trị trên đường đó. Chữ "hồi quy" nghe đáng sợ nhưng chỉ có nghĩa là *dự đoán một con số*.

```video
{
  "title": "Machine Learning Cơ Bản: Linear Regression (Hồi Quy Tuyến Tính) trong 10 PHÚT",
  "source": "Học Lập Trình cùng Phát",
  "youtubeId": "Hw4OHKkrsAI",
  "searchQuery": "Học Lập Trình cùng Phát Machine Learning Cơ Bản: Linear Regression (Hồi Quy Tuyến Tính) trong 10 PHÚT",
  "length": "8:40",
  "lang": "vi",
  "note": "Hồi quy tuyến tính trong 9 phút, tiếng Việt. Xem trước để có hình ảnh trong đầu."
}
```

Có điều năm điểm kia không nằm thẳng hàng tuyệt đối, nên có vô số đường trông "cũng được". Chọn đường nào? Cần ba thứ, và *mọi* mô hình trong khóa học này đều có đủ ba thứ đó:

1. **Mô hình:** công thức biến đầu vào thành dự đoán, có vài con số chưa biết gọi là **tham số**.
2. **Loss:** một con số đo xem bộ tham số đang sai tới đâu.
3. **Cách tìm tham số** để loss nhỏ nhất.

Nắm chắc ba thứ này ở bài đơn giản nhất, thì những mô hình khổng lồ sau này chỉ là thay từng món một.

## Nền tảng toán học

### Mô hình: một đường thẳng

Với một đặc trưng là diện tích $x$:

$$
\hat{y} = w x + b
$$

- $\hat{y}$ (đọc "y mũ"): giá dự đoán. Dấu mũ để phân biệt với giá thật $y$.
- $w$: **trọng số** (weight), thêm 1 m² thì giá tăng bao nhiêu.
- $b$: **bias** hay hệ số chặn, giá "khởi điểm" khi diện tích bằng 0.

Thực tế giá còn tùy vào khoảng cách tới trung tâm, tuổi nhà và nhiều thứ khác. Có $d$ đặc trưng thì mỗi đặc trưng một trọng số, và tổng $w_1x_1 + \dots + w_dx_d$ chính là một [tích vô hướng](/lesson/vector-va-ma-tran):

$$
\hat{y} = \mathbf{w}^\top \mathbf{x} + b,
\qquad
\hat{\mathbf{y}} = \mathbf{X}\mathbf{w} + b
\tag{1}
$$

- $\mathbf{x}$: $(d)$, một căn hộ. $\mathbf{w}$: $(d)$, các trọng số.
- $\mathbf{X}$: $(n \times d)$, bảng $n$ căn hộ, mỗi hàng một căn. $\hat{\mathbf{y}}$: $(n)$, dự đoán cho cả bảng.

Để khỏi xử lý riêng $b$, người ta gắn thêm vào bảng một cột toàn số 1, rồi coi $b$ là trọng số của cột đó:

$$
\tilde{\mathbf{X}} = \begin{bmatrix} \mathbf{1} & \mathbf{X} \end{bmatrix},
\qquad
\boldsymbol{\theta} = \begin{bmatrix} b \\ \mathbf{w} \end{bmatrix},
\qquad
\hat{\mathbf{y}} = \tilde{\mathbf{X}}\boldsymbol{\theta}
\tag{2}
$$

- $\tilde{\mathbf{X}}$: $(n \times (d+1))$, $\boldsymbol{\theta}$: $(d + 1)$. Từ giờ mọi tham số nằm chung trong $\boldsymbol{\theta}$.

### Loss: sai bao nhiêu?

Với mỗi căn, lấy giá thật trừ giá dự đoán. Phần chênh đó gọi là **phần dư** (residual), $r_i = y_i - \hat{y}_i$. Bình phương lên cho hết âm dương, rồi lấy trung bình:

$$
\mathcal{L}(\boldsymbol{\theta}) = \frac{1}{n}\sum_{i=1}^{n} r_i^2
= \frac{1}{n}\,\lVert \mathbf{y} - \tilde{\mathbf{X}}\boldsymbol{\theta} \rVert_2^2
\tag{3}
$$

- $\mathbf{y}$: $(n)$, giá thật. $\mathcal{L}$ là một con số, tên là **mean squared error** (MSE).

Sai 4 triệu bị phạt gấp 16 lần sai 1 triệu, nên MSE rất để ý tới các mẫu lệch xa. Vì sao bình phương mà không lấy trị tuyệt đối? [Bài MLE và MAP](/lesson/uoc-luong-mle-va-map) đã trả lời: dùng bình phương là ngầm tin rằng sai lệch có hình chuông.

```video
{
  "title": "Tự học Machine Learning | 3.2. Bình phương tối thiểu | Thân Quang Khoát",
  "source": "Thân Quang Khoát",
  "youtubeId": "fEYG6n26KjU",
  "searchQuery": "Thân Quang Khoát Tự học Machine Learning 3.2. Bình phương tối thiểu Thân Quang Khoát",
  "length": "13:01",
  "lang": "vi",
  "note": "Đi từng bước từ đường thẳng tới hàm loss, giảng bằng tiếng Việt."
}
```

### Một đặc trưng: tính bằng tay được

Cho đạo hàm của (3) theo $w$ và $b$ bằng 0 rồi rút gọn, ta có công thức sẵn:

$$
w = \frac{\sum_i (x_i - \bar{x})(y_i - \bar{y})}{\sum_i (x_i - \bar{x})^2},
\qquad
b = \bar{y} - w\,\bar{x}
\tag{4}
$$

- $\bar{x}, \bar{y}$ (đọc "x ngang", "y ngang"): trung bình của $x$ và của $y$.

Đọc tử số: với mỗi căn, nó rộng hơn trung bình bao nhiêu, nhân với đắt hơn trung bình bao nhiêu. Rộng hơn mà cũng đắt hơn thì cộng điểm. Mẫu số chỉ để chia về đúng đơn vị.

````solution title="Rút gọn ra (4) như thế nào?"
Với một đặc trưng, (3) là $\frac{1}{n}\sum_i (y_i - w x_i - b)^2$. Cho đạo hàm theo $b$ bằng 0:

$$
-\frac{2}{n}\sum_i (y_i - w x_i - b) = 0
\quad\Rightarrow\quad
b = \bar{y} - w\,\bar{x}
$$

Thay $b$ này vào thì phần dư gọn lại thành $(y_i - \bar{y}) - w\,(x_i - \bar{x})$. Giờ cho đạo hàm theo $w$ bằng 0:

$$
\sum_i x_i \bigl[(y_i - \bar{y}) - w\,(x_i - \bar{x})\bigr] = 0
$$

Các ngoặc vuông cộng lại bằng 0. Vì vậy thay $x_i$ đứng ngoài bằng $x_i - \bar{x}$ thì tổng không đổi. Tách ra hai vế:

$$
\sum_i (x_i - \bar{x})(y_i - \bar{y}) = w \sum_i (x_i - \bar{x})^2
$$

Chia hai vế là được (4).
````

Áp vào năm căn hộ. Trung bình là $\bar{x} = 60$ và $\bar{y} = 10$:

| $x$ | $y$ | $x - 60$ | $y - 10$ | Tích | $(x-60)^2$ |
|---|---|---|---|---|---|
| 30 | 6,0 | $-30$ | $-4{,}0$ | 120 | 900 |
| 45 | 8,1 | $-15$ | $-1{,}9$ | 28,5 | 225 |
| 60 | 9,8 | 0 | $-0{,}2$ | 0 | 0 |
| 75 | 12,4 | 15 | 2,4 | 36 | 225 |
| 90 | 13,7 | 30 | 3,7 | 111 | 900 |
| | | | **Tổng** | **295,5** | **2250** |

Vậy $w = 295{,}5 / 2250 \approx 0{,}131$ và $b = 10 - 0{,}131 \cdot 60 \approx 2{,}12$. Mỗi mét vuông đáng khoảng 131 nghìn đồng. Căn 70 m² được dự đoán $2{,}12 + 0{,}1313 \cdot 70 \approx 11{,}3$ triệu. Đúng như bạn nhẩm.

### Nhiều đặc trưng: phương trình chuẩn

[Bài chain rule](/lesson/dao-ham-gradient-chain-rule) đã tìm ra gradient của MSE:

$$
\nabla \mathcal{L}(\boldsymbol{\theta}) = \frac{2}{n}\,\tilde{\mathbf{X}}^\top(\tilde{\mathbf{X}}\boldsymbol{\theta} - \mathbf{y})
\tag{5}
$$

Shape: $((d+1) \times n)(n) = (d + 1)$, đúng bằng shape của $\boldsymbol{\theta}$. MSE là cái bát lồi, nên chỗ gradient bằng 0 chính là đáy. Cho (5) bằng $\mathbf{0}$ thì được **normal equation** (phương trình chuẩn):

$$
\tilde{\mathbf{X}}^\top\tilde{\mathbf{X}}\,\boldsymbol{\theta} = \tilde{\mathbf{X}}^\top\mathbf{y}
\tag{6}
$$

- $\tilde{\mathbf{X}}^\top\tilde{\mathbf{X}}$: $((d+1) \times (d+1))$. $\tilde{\mathbf{X}}^\top\mathbf{y}$: $(d+1)$.

Đây chỉ là một [hệ phương trình bậc nhất](/lesson/he-phuong-trinh-va-hang) với $d + 1$ ẩn. Nó có đúng một nghiệm khi không cột nào của $\tilde{\mathbf{X}}$ tính ra được từ các cột khác.

Hồi quy tuyến tính là trường hợp hiếm hoi có công thức giải thẳng như vậy. Đa số mô hình khác không có, và phải dò từng bước.

### Cái bóng, lần nữa

Viết lại (6) thành $\tilde{\mathbf{X}}^\top(\mathbf{y} - \tilde{\mathbf{X}}\boldsymbol{\theta}) = \mathbf{0}$. Đọc từng dòng: vector phần dư **vuông góc với mọi cột** của bảng dữ liệu. Đây đúng là [phép chiếu](/lesson/truc-giao-va-hinh-chieu): dự đoán $\hat{\mathbf{y}}$ là cái bóng của $\mathbf{y}$ lên không gian mà các cột tạo ra. Chữ "normal" trong tên gọi nghĩa là vuông góc.

Có hai điều kiểm tra được ngay trên dữ liệu huấn luyện:

- Vuông góc với cột toàn số 1 nghĩa là các phần dư cộng lại bằng 0. Đoán thừa và đoán thiếu bù nhau.
- Vuông góc với một đặc trưng nghĩa là phần dư không còn liên hệ *tuyến tính* nào với đặc trưng đó. Thông tin đã được vắt kiệt.

### Giải thẳng hay đi từng bước?

Ngoài cách giải (6), ta có thể dùng [gradient descent](/lesson/toi-uu-voi-gradient-descent): lặp $\boldsymbol{\theta} \leftarrow \boldsymbol{\theta} - \eta\,\nabla\mathcal{L}(\boldsymbol{\theta})$.

| | Giải thẳng (6) | Gradient descent |
|---|---|---|
| Công sức | $O(nd^2 + d^3)$, một lần | $O(nd)$ mỗi bước, nhiều bước |
| Phải chọn learning rate | Không | Có |
| Phải chuẩn hóa đặc trưng | Không bắt buộc | Gần như bắt buộc |
| Dùng cho mô hình khác | Chỉ khi loss là bậc hai | Mọi loss có gradient |

Có vài trăm đặc trưng thì giải thẳng nhanh và chính xác hơn. Có trăm nghìn đặc trưng thì riêng ma trận $\tilde{\mathbf{X}}^\top\tilde{\mathbf{X}}$ đã chiếm khoảng 80 GB, đành phải đi từng bước.

### Chuẩn hóa, rồi đổi về đơn vị gốc

Muốn gradient descent chạy nhanh thì đưa mọi đặc trưng về cùng thang: trừ trung bình rồi chia độ lệch chuẩn, $z_j = (x_j - \mu_j)/s_j$. Học xong trên $\mathbf{z}$ được $\tilde{\mathbf{w}}, \tilde{b}$, thay ngược lại để có hệ số theo đơn vị gốc:

$$
w_j = \frac{\tilde{w}_j}{s_j},
\qquad
b = \tilde{b} - \sum_{j=1}^{d} \frac{\tilde{w}_j\,\mu_j}{s_j}
\tag{7}
$$

- $\mu_j, s_j$: trung bình và độ lệch chuẩn của đặc trưng thứ $j$. $\tilde{\mathbf{w}}$: $(d)$.

Hai loại hệ số trả lời hai câu hỏi khác nhau. $w_j$: thêm **một đơn vị** (1 m², 1 km) thì giá đổi bao nhiêu, khi các thứ khác giữ nguyên. $\tilde{w}_j$: thêm **một độ lệch chuẩn** thì giá đổi bao nhiêu. Loại sau so được giữa các đặc trưng khác đơn vị.

### Mô hình tốt cỡ nào?

**RMSE** là căn bậc hai của MSE, cùng đơn vị với giá nên dễ kể cho người khác: "thường lệch cỡ 1 triệu". **Hệ số xác định** $R^2$ so mô hình với cách đoán lười nhất, là lúc nào cũng trả lời giá trung bình $\bar{y}$:

$$
R^2 = 1 - \frac{\sum_i (y_i - \hat{y}_i)^2}{\sum_i (y_i - \bar{y})^2}
\tag{8}
$$

Bằng 1 là hoàn hảo. Bằng 0 là ngang với đoán trung bình. Và trên dữ liệu mới, nó **có thể âm**: mô hình tệ hơn cả người đoán lười.

### Hệ số ấy chắc tới đâu?

Mô hình nói "mỗi m² thêm 0,146 triệu". Nếu khảo sát 60 căn khác thì con số có còn vậy không? Cũng như [mọi con số tính từ mẫu](/lesson/thong-ke-suy-luan), hệ số có **sai số chuẩn** của nó. Khi chỉ có một đặc trưng, công thức rất dễ đọc:

$$
\mathrm{SE}(w) = \frac{\hat{\sigma}}{\sqrt{n}\;\mathrm{std}(x)}
\tag{9}
$$

- $\hat{\sigma}$: độ lệch chuẩn của phần dư, tức nhiễu to cỡ nào. $n$: số mẫu. $\mathrm{std}(x)$: đặc trưng trải rộng ra sao.

Vậy có ba cách để hệ số chắc hơn: bớt nhiễu, thêm mẫu, và chọn mẫu **trải rộng**. Khảo sát toàn căn 58 tới 62 m² thì dù đo cả nghìn căn cũng khó biết giá một m².

Với nhiều đặc trưng, công thức gom thành một ma trận:

$$
\widehat{\operatorname{Var}}(\hat{\boldsymbol{\theta}}) = \hat{\sigma}^2 \left(\tilde{\mathbf{X}}^\top \tilde{\mathbf{X}}\right)^{-1},
\qquad
\hat{\sigma}^2 = \frac{\sum_i (y_i - \hat{y}_i)^2}{n - d - 1}
\tag{10}
$$

- $\tilde{\mathbf{X}}$: $(n \times (d+1))$, bảng dữ liệu có thêm cột 1. Kết quả là ma trận $((d+1) \times (d+1))$, căn bậc hai của đường chéo là sai số chuẩn của từng hệ số.
- Chia cho $n - d - 1$ chứ không phải $n$, vì ta đã dùng $d + 1$ con số để ép đường thẳng khớp với dữ liệu, nên phần dư trông nhỏ hơn thật.

Hệ số cộng trừ khoảng 2 lần sai số chuẩn cho **khoảng tin cậy 95%**. Khoảng này chứa số 0 nghĩa là chưa có bằng chứng cột đó liên quan tới giá, khi đã tính tới các cột còn lại.

### Một điểm có thể kéo cả đường thẳng

Mỗi căn hộ "bỏ phiếu" cho đường thẳng, nhưng lá phiếu không nặng bằng nhau. **Đòn bẩy** (leverage) của mẫu thứ $i$ đo xem dự đoán tại đó bị chính nó quyết định bao nhiêu:

$$
h_i = \tilde{\mathbf{x}}_i^\top \left(\tilde{\mathbf{X}}^\top \tilde{\mathbf{X}}\right)^{-1} \tilde{\mathbf{x}}_i,
\qquad
r_i^{\text{(-i)}} = \frac{y_i - \hat{y}_i}{1 - h_i}
\tag{11}
$$

- $\tilde{\mathbf{x}}_i$: $(d + 1)$, hàng thứ $i$ viết thành cột. $h_i$ là một số từ 0 tới 1, và tổng mọi $h_i$ đúng bằng số tham số $d + 1$.
- $r_i^{\text{(-i)}}$: phần dư của mẫu $i$ khi mô hình được huấn luyện mà **không có** mẫu đó.

Vế phải là một món hời: muốn biết mô hình đoán mỗi mẫu ra sao khi chưa từng thấy nó, đáng lẽ phải huấn luyện lại $n$ lần. Với hồi quy tuyến tính thì một lần là đủ.

### Đường cong cũng làm được

Mô hình $\hat{y} = b + w_1 x + w_2 x^2$ vẽ ra một đường cong, nhưng vẫn gọi là hồi quy *tuyến tính*. Chữ tuyến tính nói về tham số $b, w_1, w_2$, chứ không nói về $x$. Chỉ cần thêm cột $x^2$ vào bảng là mọi công thức ở trên dùng lại y nguyên. Vì vậy nghĩ ra đặc trưng tốt thường đáng giá hơn đổi sang mô hình phức tạp.

## Trực quan hóa và video

![Hai biểu đồ. Trái: năm căn hộ và đường hồi quy, các đoạn thẳng đứng nối điểm với đường là phần dư. Phải: phần dư theo giá trị dự đoán; mô hình đúng dạng cho phần dư rải ngẫu nhiên quanh 0, mô hình thiếu số hạng bậc hai cho phần dư uốn thành hình chữ U.](/images/hoi-quy-phan-du.svg)

Bên trái: đường hồi quy là đường có tổng bình phương các đoạn thẳng đứng nhỏ nhất. Các đoạn này đo theo trục giá, không phải khoảng cách vuông góc tới đường.

Bên phải là **biểu đồ phần dư**, thứ đầu tiên nên vẽ sau khi huấn luyện. Mô hình đã lấy hết quy luật thì phần dư trông như rắc muối. Còn thấy hình dạng gì đó, chẳng hạn chữ U, thì vẫn còn quy luật bị bỏ sót.

**Tự thử:** trả lời trước, rồi sửa khối code đầu tiên ở phần dưới để kiểm tra.

1. Đổi giá căn 90 m² từ 13,7 thành 23,7. Độ dốc tăng bao nhiêu? So với khi đổi giá căn 60 m² thêm 10 triệu, trường hợp nào kéo lệch đường mạnh hơn? Gợi ý: nhìn cột "Tích" trong bảng.
2. Đổi diện tích từ m² sang cm² (nhân 10.000). Hệ số nào thay đổi, và dự đoán có thay đổi không?
3. Xóa hết, chỉ giữ hai căn. $R^2$ bằng bao nhiêu? Con số đó có đáng tin không?

````solution title="Đáp án phần Tự thử"
1. Căn 90 m² nằm lệch trung bình 30 m², nên thêm 10 triệu làm tử số của (4) tăng $30 \cdot 10 = 300$. Độ dốc tăng $300 / 2250 \approx 0{,}133$, tức là gấp đôi. Căn 60 m² nằm đúng ở trung bình, cột "Tích" của nó luôn bằng 0, nên độ dốc không đổi. Cả đường chỉ được nâng lên 2 triệu. Điểm càng nằm xa về hai đầu thì càng dễ kéo lệch đường.
2. Độ dốc chia cho 10.000, vì mỗi cm² đáng giá ít hơn mỗi m² đúng chừng đó lần. Hệ số $b$ và mọi dự đoán giữ nguyên.
3. $R^2 = 1$, vì qua hai điểm luôn vẽ được một đường thẳng đi trúng cả hai. Con số đó không nói gì về căn nhà thứ ba. Điểm số chỉ đáng tin khi đo trên dữ liệu mô hình chưa thấy, chuyện của [bài 2.3](/lesson/overfitting-va-danh-gia-mo-hinh).
````

```video
{
  "title": "Linear Regression, Clearly Explained!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "7ArmBVF2dCs",
  "searchQuery": "StatQuest with Josh Starmer Linear Regression, Clearly Explained",
  "length": "27:27",
  "lang": "en",
  "note": "Bình phương tối thiểu và ý nghĩa của hệ số xác định, giải thích rất chậm, có phụ đề."
}
```

```video
{
  "title": "Stanford CS229: Machine Learning - Linear Regression and Gradient Descent | Lecture 2",
  "source": "Stanford Online",
  "searchQuery": "Stanford CS229 Machine Learning Linear Regression and Gradient Descent Lecture 2",
  "length": "1:18:17",
  "lang": "en",
  "note": "Bài giảng đại học của Andrew Ng. Video này không cho nhúng nên phải mở trên YouTube."
}
```

```video
{
  "title": "Lecture 15: Projections onto Subspaces (MIT 18.06)",
  "source": "MIT OpenCourseWare",
  "youtubeId": "Y_Ac6KiQ1t0",
  "searchQuery": "MIT OpenCourseWare Lecture 15: Projections onto Subspaces (MIT 18.06)",
  "length": "48:51",
  "lang": "en",
  "note": "Gilbert Strang giảng góc nhìn \"cái bóng\" của hồi quy."
}
```

## Code thực hành

### Năm căn hộ, ba cách tính

```python title="Công thức (4), (6), và kiểm tra vuông góc"
import numpy as np

area = np.array([30.0, 45.0, 60.0, 75.0, 90.0])  # m2, shape: (5,)
price = np.array([6.0, 8.1, 9.8, 12.4, 13.7])  # triệu đồng, shape: (5,)

# Cách 1: công thức (4) cho một đặc trưng
dx, dy = area - area.mean(), price - price.mean()
w = (dx @ dy) / (dx @ dx)
b = price.mean() - w * area.mean()
print(f"công thức (4): w = {w:.4f}, b = {b:.4f}")

# Cách 2: normal equation (6), cột đầu toàn số 1 ứng với bias
X = np.column_stack([np.ones(5), area])  # shape: (5, 2)
theta = np.linalg.solve(X.T @ X, X.T @ price)  # shape: (2,)
print(f"công thức (6): w = {theta[1]:.4f}, b = {theta[0]:.4f}")

# Cách 3: lstsq dùng SVD, không tạo X^T X nên ổn định số học hơn
print("lstsq khớp:", np.allclose(np.linalg.lstsq(X, price)[0], theta))

residual = price - X @ theta  # shape: (5,)
print("phần dư:", residual.round(3))
print("X^T r bằng 0:", np.allclose(X.T @ residual, 0, atol=1e-9))
r2 = 1 - residual @ residual / (dy @ dy)  # công thức (8)
print(f"R2 = {r2:.4f}, căn 70 m2: {theta @ [1, 70]:.2f} triệu")
```

```output
công thức (4): w = 0.1313, b = 2.1200
công thức (6): w = 0.1313, b = 2.1200
lstsq khớp: True
phần dư: [-0.06  0.07 -0.2   0.43 -0.24]
X^T r bằng 0: True
R2 = 0.9926, căn 70 m2: 11.31 triệu
```

Trong việc thật, hãy dùng `lstsq`. Nhân $\tilde{\mathbf{X}}^\top\tilde{\mathbf{X}}$ làm condition number bị bình phương, nên khi các cột gần trùng nhau, cách 2 mất độ chính xác sớm hơn nhiều.

### Tự viết mô hình bằng gradient descent

```python title="Huấn luyện trên dữ liệu chuẩn hóa, đối chiếu scikit-learn"
import numpy as np
from sklearn.linear_model import LinearRegression


class LinearRegressionGD:
    """Hồi quy tuyến tính, tự chuẩn hóa đặc trưng bên trong."""

    def __init__(self, eta: float = 0.1, steps: int = 300) -> None:
        self.eta, self.steps = eta, steps

    def fit(self, X: np.ndarray, y: np.ndarray) -> "LinearRegressionGD":
        """X: (n, d), y: (n,)."""
        n, d = X.shape
        mean, std = X.mean(axis=0), X.std(axis=0)  # shape: (d,)
        std = np.where(std == 0, 1.0, std)  # cột không đổi: tránh chia 0
        Z = (X - mean) / std  # shape: (n, d)
        w, b = np.zeros(d), 0.0
        self.history = []  # loss ở từng bước, để theo dõi
        for _ in range(self.steps):
            error = Z @ w + b - y  # shape: (n,)
            self.history.append(float(np.mean(error**2)))  # công thức (3)
            w = w - self.eta * 2 / n * (Z.T @ error)  # công thức (5)
            b = b - self.eta * 2 * error.mean()
        self.scaled_coef = w
        self.coef = w / std  # công thức (7): về đơn vị gốc
        self.intercept = float(b - self.coef @ mean)
        return self

    def predict(self, X: np.ndarray) -> np.ndarray:
        return X @ self.coef + self.intercept  # công thức (1)


def r2_score(y: np.ndarray, y_hat: np.ndarray) -> float:
    """Công thức (8)."""
    return float(1 - np.sum((y - y_hat) ** 2) / np.sum((y - y.mean()) ** 2))


rng = np.random.default_rng(0)
n = 500
names = ["diện tích (m2)", "cách trung tâm (km)", "tuổi nhà (năm)"]
X = np.column_stack(
    [rng.normal(60, 15, n), rng.uniform(1, 15, n), rng.uniform(0, 30, n)]
)
y = 3 + 0.14 * X[:, 0] - 0.25 * X[:, 1] - 0.04 * X[:, 2]
y = y + rng.normal(0, 1, n)  # nhiễu có độ lệch chuẩn 1 triệu
X_train, X_test, y_train, y_test = X[:400], X[400:], y[:400], y[400:]

mine = LinearRegressionGD().fit(X_train, y_train)
reference = LinearRegression().fit(X_train, y_train)
print("loss ở bước 0, 10, 299:",
      [round(mine.history[t], 3) for t in (0, 10, 299)])
for name, coef, scaled in zip(names, mine.coef, mine.scaled_coef):
    print(f"{name:20s} gốc {coef:7.4f}   chuẩn hóa {scaled:6.3f}")
print("khớp sklearn:", np.allclose(mine.coef, reference.coef_)
      and np.isclose(mine.intercept, reference.intercept_))

y_hat = mine.predict(X_test)
rmse = np.sqrt(np.mean((y_test - y_hat) ** 2))
r2 = r2_score(y_test, y_hat)
print(f"tập test: RMSE = {rmse:.3f} triệu, R2 = {r2:.3f}")
```

```output
loss ở bước 0, 10, 299: [81.722, 1.979, 1.043]
diện tích (m2)       gốc  0.1372   chuẩn hóa  2.048
cách trung tâm (km)  gốc -0.2443   chuẩn hóa -0.957
tuổi nhà (năm)       gốc -0.0366   chuẩn hóa -0.323
khớp sklearn: True
tập test: RMSE = 1.034 triệu, R2 = 0.869
```

RMSE trên tập test xấp xỉ 1 triệu, đúng bằng độ lệch chuẩn của phần nhiễu mà ta đã cố tình cộng vào. Không mô hình nào làm tốt hơn mức này được lâu, vì phần còn lại là may rủi. Cột "chuẩn hóa" cho thấy diện tích ảnh hưởng mạnh nhất, dù hệ số gốc của nó nhỏ hơn hệ số của khoảng cách.

### Nhìn phần dư để biết mô hình thiếu gì

Tiền điện thấp nhất khi trời mát, tăng khi quá lạnh hoặc quá nóng. Đường thẳng không theo nổi:

```python title="Quan hệ cong, và cột bình phương"
import numpy as np


def fit_predict(X: np.ndarray, y: np.ndarray) -> np.ndarray:
    """Thêm cột 1, giải bình phương tối thiểu, trả về dự đoán (n,)."""
    design = np.column_stack([np.ones(len(X)), X])
    return design @ np.linalg.lstsq(design, y)[0]


rng = np.random.default_rng(0)
temp = np.sort(rng.uniform(10, 38, 300))  # nhiệt độ ngoài trời
# Tiền điện thấp nhất quanh 22 độ, tăng khi quá lạnh hoặc quá nóng
bill = 0.6 + 0.008 * (temp - 22) ** 2 + rng.normal(0, 0.15, 300)

linear = temp[:, None]  # shape: (300, 1)
quadratic = np.column_stack([temp, temp**2])  # shape: (300, 2)
for name, X in (("bậc 1", linear), ("bậc 2", quadratic)):
    residual = bill - fit_predict(X, bill)
    thirds = [part.mean() for part in np.split(residual, 3)]
    print(f"{name}: RMSE = {np.sqrt(np.mean(residual**2)):.3f}, "
          f"phần dư lạnh/vừa/nóng = {np.round(thirds, 2)}")
```

```output
bậc 1: RMSE = 0.503, phần dư lạnh/vừa/nóng = [ 0.18 -0.48  0.3 ]
bậc 2: RMSE = 0.145, phần dư lạnh/vừa/nóng = [-0.  0.  0.]
```

Cả hai mô hình đều có phần dư trung bình bằng 0. Nhưng khi chia theo nhiệt độ, mô hình bậc 1 đoán thấp ở hai đầu và đoán cao ở giữa. Thêm đúng một cột là quy luật đó biến mất.

### Khoảng tin cậy của từng hệ số

Giá thật dưới đây do mình đặt: 0,14 triệu mỗi m², mỗi năm tuổi trừ 0,03 triệu, và **số nhà** thì chẳng liên quan gì. Để kiểm tra công thức (10), mình làm lại theo cách không cần công thức: bốc lại 60 căn (có hoàn lại) 2.000 lần, mỗi lần huấn luyện một mô hình, rồi xem hệ số dao động bao nhiêu.

```python title="Công thức (10) và 2.000 lần bốc lại"
import numpy as np
from scipy import stats

rng = np.random.default_rng(3)
n = 60
dien_tich = rng.uniform(20, 90, n)               # m2
tuoi_nha = rng.uniform(0, 30, n)                 # năm
so_nha = rng.integers(1, 200, n)                 # chẳng liên quan gì
gia = 2 + 0.14 * dien_tich - 0.03 * tuoi_nha + rng.normal(0, 1, n)

A = np.column_stack([np.ones(n), dien_tich, tuoi_nha, so_nha])  # (60, 4)
theta = np.linalg.lstsq(A, gia)[0]
du = gia - A @ theta
bac = n - A.shape[1]                             # 60 - 4 = 56
sigma2 = du @ du / bac                           # phương sai của nhiễu
sai_so = np.sqrt(sigma2 * np.linalg.inv(A.T @ A).diagonal())
moc = stats.t(bac).ppf(0.975)                    # khoảng 2,00

# Kiểm tra bằng cách bốc lại căn hộ 2.000 lần rồi huấn luyện lại
lap = []
for _ in range(2000):
    i = rng.integers(0, n, n)
    lap.append(np.linalg.lstsq(A[i], gia[i])[0])
boc_lai = np.std(lap, axis=0)

print(f"{'cột':<11}{'hệ số':>8}{'± công thức':>13}{'± bốc lại':>11}"
      f"{'khoảng 95%':>19}")
for ten, h, s, b in zip(["hằng số", "diện tích", "tuổi nhà", "số nhà"],
                        theta, sai_so, boc_lai):
    khoang = f"[{h - moc * s:.3f}; {h + moc * s:.3f}]"
    print(f"{ten:<11}{h:8.3f}{s:13.4f}{b:11.4f}{khoang:>19}")
```

```output
cột           hệ số  ± công thức  ± bốc lại         khoảng 95%
hằng số       1.863       0.4975     0.4485     [0.867; 2.860]
diện tích     0.146       0.0065     0.0062     [0.133; 0.159]
tuổi nhà     -0.040       0.0149     0.0154   [-0.070; -0.010]
số nhà        0.001       0.0022     0.0023    [-0.003; 0.006]
```

Hai cột "±" gần như trùng nhau, dù một cột ra từ một dòng đại số còn cột kia từ 2.000 lần huấn luyện. Khoảng của diện tích và tuổi nhà không chứa 0, và đều ôm lấy giá trị thật. Khoảng của số nhà chứa 0: mô hình thú nhận là nó không thấy gì.

Công thức (10) giả định nhiễu to đều nhau ở mọi căn. Ngoài đời, căn đắt thường dao động nhiều hơn căn rẻ. Khi biểu đồ phần dư xòe ra như cái quạt, hãy tin cột "bốc lại" hơn, hoặc dùng loại sai số chuẩn chịu được chuyện đó (`cov_type="HC3"` trong thư viện statsmodels).

### Căn hộ 200 m² làm gì với đường thẳng?

```python title="Đòn bẩy, và bỏ một mẫu ra mà không phải huấn luyện lại"
import numpy as np

x = np.array([30.0, 45, 50, 60, 65, 70, 200])    # căn cuối rất rộng
y = np.array([5.5, 7.5, 8.6, 10.1, 10.8, 12.0, 21.0])
A = np.column_stack([np.ones(len(x)), x])        # (7, 2)

theta = np.linalg.lstsq(A, y)[0]
du = y - A @ theta
# Đường chéo của ma trận chiếu: mỗi căn tự kéo dự đoán của mình bao nhiêu
h = np.einsum("ij,jk,ik->i", A, np.linalg.inv(A.T @ A), A)
bo_ra = du / (1 - h)                             # sai số khi bỏ căn đó ra

print("diện tích  đòn bẩy  phần dư  phần dư khi bỏ ra  (huấn luyện lại)")
for i in range(len(x)):
    con = np.arange(len(x)) != i                 # mọi căn trừ căn i
    lai = np.linalg.lstsq(A[con], y[con])[0]
    print(f"{x[i]:9.0f}{h[i]:9.2f}{du[i]:9.2f}{bo_ra[i]:14.2f}"
          f"{y[i] - A[i] @ lai:18.2f}")
print("tổng đòn bẩy:", round(h.sum(), 6), "= số tham số")
```

```output
diện tích  đòn bẩy  phần dư  phần dư khi bỏ ra  (huấn luyện lại)
       30     0.24    -1.49         -1.97             -1.97
       45     0.19    -0.78         -0.96             -0.96
       50     0.17    -0.11         -0.13             -0.13
       60     0.15     0.54          0.64              0.64
       65     0.15     0.81          0.95              0.95
       70     0.14     1.58          1.85              1.85
      200     0.95    -0.55        -11.62            -11.62
tổng đòn bẩy: 2.0 = số tham số
```

Hai cột cuối khớp nhau tới từng số, vậy vế phải của (11) đúng. Còn hàng cuối kể một chuyện hay: căn 200 m² có phần dư rất nhỏ, chỉ −0,55, nhìn biểu đồ phần dư thì thấy nó "ngoan". Nó ngoan vì đã **kéo cả đường thẳng về phía mình** (đòn bẩy 0,95 trên tối đa 1). Bỏ nó ra thì mô hình đoán lệch tới 11,6 triệu. Phần dư nhỏ chưa chắc là vô hại, nên hãy xem đòn bẩy cùng với phần dư.

### Cùng mô hình trong PyTorch

```python no-run title="nn.Linear là công thức (1)"
import numpy as np
import torch
from torch import nn

rng = np.random.default_rng(0)
X = rng.normal(size=(400, 3))  # đã ở thang chuẩn hóa
y = X @ np.array([2.0, -1.0, 0.5]) + 10 + rng.normal(0, 1, 400)
design = np.column_stack([X, np.ones(400)])  # cột cuối ứng với bias
exact = np.linalg.lstsq(design, y)[0]  # shape: (4,)

torch.manual_seed(0)
inputs = torch.tensor(X, dtype=torch.float32)  # shape: (400, 3)
targets = torch.tensor(y, dtype=torch.float32)[:, None]  # (400, 1)
model = nn.Linear(3, 1)  # weight: (1, 3), bias: (1,)
optimizer = torch.optim.SGD(model.parameters(), lr=0.1)
loss_fn = nn.MSELoss()

for _ in range(200):
    optimizer.zero_grad()  # xóa gradient cũ
    loss = loss_fn(model(inputs), targets)  # cả hai cùng (400, 1)
    loss.backward()  # autograd tính công thức (5)
    optimizer.step()  # một bước gradient descent

learned = torch.cat([model.weight[0], model.bias]).detach().numpy()
print("PyTorch:", learned.round(3))
print("lstsq:  ", exact.round(3))
```

```output
PyTorch: [ 2.101 -1.031  0.46  10.078]
lstsq:   [ 2.101 -1.031  0.46  10.078]
```

Dòng `[:, None]` rất quan trọng. `model(inputs)` có shape `(400, 1)`. Nếu `targets` có shape `(400,)` thì phép trừ sinh ra bảng `(400, 400)`, đúng cái bẫy ở [bài NumPy](/lesson/numpy-va-vectorization), và mô hình học ra một hằng số.

## Bẫy thường gặp trong production

### Hai cột gần giống nhau: dự đoán tốt, hệ số vô nghĩa

Diện tích tim tường và diện tích thông thủy gần như là một. Dữ liệu không đủ để chia công giữa chúng. Hiện tượng này tên là **đa cộng tuyến** (multicollinearity).

```python title="Hai cột gần trùng nhau, huấn luyện trên các mẫu khác nhau"
import numpy as np

rng = np.random.default_rng(0)
n = 200
built = rng.normal(60, 15, n)  # diện tích tim tường
usable = 0.92 * built + rng.normal(0, 0.3, n)  # diện tích thông thủy
price = 3 + 0.14 * built + rng.normal(0, 1, n)
X = np.column_stack([np.ones(n), built, usable])  # shape: (200, 3)

print("tương quan:", np.corrcoef(built, usable)[0, 1].round(4))
flat = np.array([1.0, 70.0, 64.4])  # căn hộ cần định giá
for trial in range(4):
    rows = rng.integers(0, n, n)  # lấy mẫu lại có hoàn lại
    theta = np.linalg.lstsq(X[rows], price[rows])[0]
    print(f"lần {trial}: hệ số {theta[1]:6.2f} và {theta[2]:6.2f}, "
          f"tổng hợp {theta[1] + 0.92 * theta[2]:.3f}, "
          f"dự đoán {flat @ theta:.2f}")
```

```output
tương quan: 0.9997
lần 0: hệ số  -0.12 và   0.29, tổng hợp 0.147, dự đoán 12.82
lần 1: hệ số  -0.25 và   0.43, tổng hợp 0.143, dự đoán 12.77
lần 2: hệ số   0.06 và   0.09, tổng hợp 0.143, dự đoán 12.84
lần 3: hệ số   0.23 và  -0.09, tổng hợp 0.140, dự đoán 12.75
```

Hệ số nhảy lung tung, có lần còn đổi dấu, trong khi dự đoán gần như đứng yên. Nếu chỉ cần dự đoán thì chấp nhận được. Còn nếu báo cáo "thêm 1 m² thông thủy làm giảm giá" thì bạn đang đọc nhiễu. Cách xử lý: bỏ bớt một cột, gộp chúng lại, hoặc dùng ridge.

Có nhiều cột thì nhìn từng cặp chưa đủ, vì một cột có thể bằng *tổng* của ba cột khác. Hãy lấy từng cột $j$ làm nhãn, hồi quy nó theo các cột còn lại, được $R_j^2$. **Hệ số phóng đại phương sai** (variance inflation factor, VIF) cho biết phương sai của hệ số $j$ bị thổi lên mấy lần:

$$
\mathrm{VIF}_j = \frac{1}{1 - R_j^2}
$$

Ở ví dụ trên, tương quan 0,9997 cho VIF khoảng 1.900, tức là sai số chuẩn rộng ra hơn 40 lần. Người ta thường bắt đầu lo khi VIF vượt 10. Bạn có thể [tự viết hàm này](/practice/cot-nao-thua).

### Đoán ra ngoài vùng đã thấy

Mô hình học từ căn 30 tới 90 m² vẫn trả lời rất tự tin cho căn 500 m², và cho giá *âm* với một phòng 10 m² cũ kỹ ở xa. Công thức (1) không biết nói "tôi chưa gặp trường hợp này". Hãy lưu khoảng giá trị của từng đặc trưng lúc huấn luyện, rồi cảnh báo khi đầu vào nằm ngoài khoảng đó.

### Chuẩn hóa lúc học, quên lúc phục vụ

Mô hình học trên $\mathbf{z}$ nhưng dịch vụ gửi vào $\mathbf{x}$ thô. Không có lỗi nào hiện ra: diện tích 70 được hiểu là "cao hơn trung bình 70 độ lệch chuẩn". Hãy đóng gói bộ chuẩn hóa và mô hình thành một khối, như `Pipeline` của scikit-learn, hoặc đổi hệ số về đơn vị gốc bằng (7) trước khi đem dùng.

### Mừng vì hệ số xác định tăng trên tập train

Thêm bất kỳ cột nào, kể cả một cột số ngẫu nhiên, thì $R^2$ trên tập train cũng không giảm: tệ nhất mô hình cho cột đó hệ số 0. Vì vậy "thêm 50 đặc trưng, $R^2$ tăng từ 0,81 lên 0,84" chưa chứng minh được gì. Chỉ so sánh trên dữ liệu mà mô hình chưa thấy, như bài [đánh giá mô hình](/lesson/overfitting-va-danh-gia-mo-hinh) sẽ dạy.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "phan-du-hinh-u",
    "prompt": "Mô hình đoán thời gian giao hàng có $R^2 = 0{,}88$ trên tập test. Vẽ phần dư ($y - \\hat{y}$) theo khoảng cách thì thấy hình chữ U: dương ở hai đầu, âm ở giữa. Nên làm gì tiếp?",
    "options": [
      { "text": "Không cần làm gì, vì $R^2$ đã cao", "explanation": "$R^2$ cao chỉ nói mô hình hơn hẳn việc đoán trung bình. Hình chữ U cho thấy còn quy luật chưa được dùng." },
      { "text": "Thêm một cột là bình phương của khoảng cách", "explanation": "Đúng. Phần dư cong nghĩa là quan hệ thật cong hơn đường thẳng. Thêm cột $x^2$ vẫn giữ bài toán là hồi quy tuyến tính.", "correct": true },
      { "text": "Thu thập thêm dữ liệu cùng loại", "explanation": "Thêm dữ liệu làm đường thẳng ổn định hơn, nhưng đường thẳng tốt nhất vẫn không cong được." },
      { "text": "Trừ trung bình của phần dư khỏi dự đoán", "explanation": "Mô hình có bias thì trung bình phần dư trên tập train đã bằng 0. Vấn đề nằm ở hình dạng." }
    ]
  },
  {
    "id": "he-so-doi-dau",
    "prompt": "Mỗi tuần mô hình giá nhà được huấn luyện lại. RMSE ổn định, nhưng hệ số của `so_phong_ngu` lúc thì $+0{,}8$, lúc thì $-0{,}6$. Mô hình có cả cột `dien_tich`. Nguyên nhân dễ xảy ra nhất?",
    "options": [
      { "text": "Số phòng ngủ và diện tích đi sát nhau, khó tách riêng công của từng cột", "explanation": "Đúng. Nhiều cặp hệ số cho dự đoán gần như nhau, nên may rủi trong mẫu quyết định cặp nào được chọn. RMSE vì thế vẫn ổn định.", "correct": true },
      { "text": "Learning rate quá lớn nên mỗi tuần thuật toán dừng ở một chỗ khác", "explanation": "Quá lớn thì loss dao động hoặc nổ, và RMSE không thể ổn định." },
      { "text": "Thị trường đổi chiều mỗi tuần, tuần thích nhiều phòng, tuần thì không", "explanation": "Nếu quan hệ thật đảo chiều hằng tuần, mô hình tuần trước sẽ đoán sai rõ rệt ở tuần sau." }
    ]
  },
  {
    "id": "so-sanh-he-so",
    "prompt": "Trong bảng dữ liệu, diện tích có độ lệch chuẩn 15 m², khoảng cách có độ lệch chuẩn 4 km. Hệ số theo đơn vị gốc là $0{,}14$ (triệu trên m²) và $-0{,}25$ (triệu trên km). Đặc trưng nào ảnh hưởng mạnh hơn?",
    "options": [
      { "text": "Khoảng cách, vì $0{,}25 > 0{,}14$", "explanation": "Hai con số khác đơn vị. Đổi km sang mét là hệ số khoảng cách chỉ còn $-0{,}00025$ dù mô hình không hề thay đổi." },
      { "text": "Diện tích, vì hệ số của khoảng cách là số âm", "explanation": "Dấu âm chỉ cho biết chiều: càng xa càng rẻ. Mạnh yếu nằm ở độ lớn." },
      { "text": "Diện tích, vì $0{,}14 \\cdot 15 = 2{,}1$ còn $0{,}25 \\cdot 4 = 1$", "explanation": "Đúng. Nhân với độ lệch chuẩn để đưa về cùng thang: một mức chênh điển hình về diện tích làm giá đổi 2,1 triệu, về khoảng cách chỉ 1 triệu.", "correct": true }
    ]
  },
  {
    "id": "r2-am",
    "prompt": "Mô hình có $R^2 = 0{,}92$ trên dữ liệu năm ngoái và $R^2 = -0{,}4$ trên dữ liệu tháng này. Đồng nghiệp nói $R^2$ không thể âm nên chắc code đo bị lỗi. Bạn trả lời sao?",
    "options": [
      { "text": "Đồng ý, vì $R^2$ là bình phương của một số nên không thể nhỏ hơn 0", "explanation": "Tên gọi gây hiểu nhầm. Theo định nghĩa (8) thì không có gì chặn nó ở 0 trên dữ liệu mới." },
      { "text": "Âm nghĩa là còn tệ hơn việc lúc nào cũng đoán giá trung bình tháng này", "explanation": "Đúng. Vậy phải xem dữ liệu tháng này đã đổi ra sao. Ví dụ giá tăng đồng loạt 30%: mô hình vẫn xếp đúng căn nào đắt hơn nhưng lệch hẳn mức giá.", "correct": true },
      { "text": "Âm nghĩa là mô hình đoán ngược chiều, chỉ cần nhân dự đoán với $-1$", "explanation": "Đảo dấu cho giá âm. $R^2$ âm nói về độ lớn của sai số, không nói rằng dự đoán ngược chiều." }
    ]
  }
]
```

### Bài tập

Giá thuê tháng trước đáng tin hơn giá của hai năm trước. Hãy cho mỗi mẫu một độ quan trọng $a_i > 0$ rồi tìm $\boldsymbol{\theta}$ làm nhỏ nhất

$$
\mathcal{L}(\boldsymbol{\theta}) = \sum_{i=1}^{n} a_i\,(y_i - \tilde{\mathbf{x}}_i^\top\boldsymbol{\theta})^2
$$

- $\tilde{\mathbf{x}}_i$: $(d + 1)$, hàng $i$ của $\tilde{\mathbf{X}}$ viết dạng cột. $\mathbf{a}$: $(n)$.

Cách này tên là **bình phương tối thiểu có trọng số** (weighted least squares).

1. Tìm phương trình chuẩn tương ứng.
2. Viết hàm `weighted_fit(X, y, a)` mà không tạo ma trận chéo $(n \times n)$, rồi đối chiếu với `LinearRegression().fit(X, y, sample_weight=a)`.
3. Dữ liệu 24 tháng, giá tăng dần theo thời gian. So sánh dự đoán cho hiện tại khi mọi mẫu quan trọng như nhau, và khi độ quan trọng giảm một nửa sau mỗi 6 tháng.

````solution title="Lời giải"
Đưa $a_i$ vào trong bình phương: $a_i r_i^2 = (\sqrt{a_i}\,r_i)^2$. Vậy chỉ cần nhân mỗi hàng của $\tilde{\mathbf{X}}$ và mỗi phần tử của $\mathbf{y}$ với $\sqrt{a_i}$ rồi giải bài toán thường. Với $\mathbf{A} = \operatorname{diag}(\mathbf{a})$, shape $(n \times n)$, normal equation là

$$
\tilde{\mathbf{X}}^\top\mathbf{A}\tilde{\mathbf{X}}\,\boldsymbol{\theta} = \tilde{\mathbf{X}}^\top\mathbf{A}\,\mathbf{y}
$$

Trong code không cần tạo $\mathbf{A}$: broadcasting nhân từng hàng là đủ, tốn $O(nd)$ bộ nhớ thay vì $O(n^2)$.

```python title="Bình phương tối thiểu có trọng số"
import numpy as np
from sklearn.linear_model import LinearRegression


def weighted_fit(X: np.ndarray, y: np.ndarray, a: np.ndarray) -> np.ndarray:
    """X: (n, d), y và a: (n,). Trả về theta (d + 1,), bias đứng đầu."""
    if np.any(a < 0) or a.sum() == 0:
        raise ValueError("trọng số phải không âm và có tổng dương")
    root = np.sqrt(a)  # shape: (n,)
    design = np.column_stack([np.ones(len(X)), X])  # shape: (n, d + 1)
    # root[:, None] có shape (n, 1) nên nhân vào từng hàng
    return np.linalg.lstsq(design * root[:, None], y * root)[0]


rng = np.random.default_rng(0)
n = 600
area = rng.normal(60, 15, n)
months_ago = rng.integers(0, 24, n)  # mẫu cách đây bao nhiêu tháng
# Giá mỗi m2 tăng từ khoảng 0,12 lên 0,18 trong hai năm
price = 2 + (0.18 - 0.0025 * months_ago) * area + rng.normal(0, 1, n)
X = area[:, None]  # shape: (600, 1)

uniform = np.ones(n)
decayed = 0.5 ** (months_ago / 6)  # giảm một nửa sau mỗi 6 tháng
print(f"giá thật hiện nay của căn 60 m2: {2 + 0.18 * 60:.2f}")
for name, a in (("đều nhau", uniform), ("giảm dần", decayed)):
    theta = weighted_fit(X, price, a)
    model = LinearRegression().fit(X, price, sample_weight=a)
    assert np.allclose(theta, [model.intercept_, *model.coef_])
    print(f"trọng số {name}: dự đoán {theta @ [1, 60]:.2f}")
```

```output
giá thật hiện nay của căn 60 m2: 12.80
trọng số đều nhau: dự đoán 10.99
trọng số giảm dần: dự đoán 11.72
```

Trọng số giảm dần kéo dự đoán lại gần hiện tại nhưng không xóa hết độ trễ, vì dữ liệu cũ vẫn có tiếng nói. Rút ngắn chu kỳ bán rã thì bám sát hơn, đổi lại số mẫu hữu hiệu ít đi và ước lượng nhiễu hơn. Một cách khác là đưa thẳng thời gian vào làm đặc trưng.
````

Luyện thêm:

- [Bộ đề học có giám sát](/problems/hoc-co-giam-sat): tính tay hồi quy, tính $R^2$, và nhiều câu của các bài sau.
- Viết code có máy chấm: [hồi quy một biến](/practice/hoi-quy-mot-bien), [phương trình chuẩn](/practice/phuong-trinh-chuan), [ridge](/practice/ridge).

Bài tiếp theo, [hồi quy logistic](/lesson/hoi-quy-logistic-va-cross-entropy), đổi câu hỏi từ "bao nhiêu tiền?" sang "có hay không?".
