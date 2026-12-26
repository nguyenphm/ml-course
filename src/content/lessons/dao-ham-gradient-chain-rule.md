## Trực giác

Bạn nấu một nồi phở và có một ông bạn sành ăn ngồi chấm điểm. Ông chỉ nói đúng **một con số**: "dở 7,2 điểm". Không nói mặn hay nhạt. Trước mặt bạn là hàng chục hũ gia vị. Làm sao để con số đó giảm xuống?

Cách dễ nghĩ nhất: thêm một nhúm muối, nếm lại, xem điểm lên hay xuống. Rồi thử với đường, với hồi, với quế. Thử xong hết thì biết nên thêm gì, bớt gì.

Huấn luyện mô hình ML y như vậy. Con số chấm độ dở gọi là **loss**, còn các hũ gia vị là **tham số** của mô hình. Khác một điểm: mô hình có hàng triệu, hàng tỉ hũ. Nếu mỗi lần nếm mất 0,1 giây thì thử hết một triệu hũ mất hơn 27 giờ, và đó mới là *một* lần chỉnh. Huấn luyện cần hàng nghìn lần chỉnh như thế.

Bài này đi tới cách làm nhanh hơn, qua ba bước:

1. **Đạo hàm riêng:** đo ảnh hưởng của *một* hũ gia vị, giữ yên những hũ còn lại.
2. **Gradient:** gom câu trả lời của mọi hũ vào một vector. Nó chỉ hướng làm loss tăng nhanh nhất, nên ta đi ngược lại.
3. **Chain rule** (quy tắc dây chuyền): tính trọn vector đó chỉ với công sức bằng vài lần nếm, dù có một triệu hay một tỉ hũ. Nhờ nó mà ChatGPT huấn luyện được.

```video
{
  "title": "04 - Giải tích cho AI Engineer (phần 1): Đạo hàm, Gradient, Gradient Descent",
  "source": "AI Engineer Học Gì?",
  "youtubeId": "ilF5XrAGVxU",
  "searchQuery": "AI Engineer Học Gì 04 - Giải tích cho AI Engineer (phần 1): Đạo hàm, Gradient, Gradient Descent",
  "length": "16:04",
  "lang": "vi",
  "note": "Đạo hàm và gradient giảng bằng tiếng Việt cho người học AI, 16 phút, gần như trùng với nửa đầu bài này."
}
```

Nếu bạn quên đạo hàm là gì, hãy xem lại bài [giới hạn, đạo hàm và tích phân](/lesson/gioi-han-dao-ham-tich-phan) trước. Bài này chỉ dùng ba điều từ đó: đạo hàm là **độ nhạy**, bảng đạo hàm, và quy tắc hàm hợp.

## Nền tảng toán học

### Đạo hàm riêng: chỉ động vào một thứ

Hàm $f(x_1, x_2)$ có hai đầu vào. **Đạo hàm riêng** (partial derivative) theo $x_1$, viết là $\frac{\partial f}{\partial x_1}$, là đạo hàm bình thường khi coi $x_2$ là một con số cố định. Ký hiệu $\partial$ đọc là "đê" hoặc "đạo hàm riêng của".

Thử với $f(x_1, x_2) = x_1^2 x_2$ tại điểm $(3, 2)$:

- Theo $x_1$: coi $x_2$ là hằng số, $\frac{\partial f}{\partial x_1} = 2x_1 x_2 = 12$. Nhích $x_1$ lên 0,01 thì $f$ tăng khoảng 0,12.
- Theo $x_2$: coi $x_1^2$ là hằng số, $\frac{\partial f}{\partial x_2} = x_1^2 = 9$. Nhích $x_2$ lên 0,01 thì $f$ tăng khoảng 0,09.

Vậy tại chỗ này, $f$ nhạy với $x_1$ hơn.

### Gradient: gom tất cả vào một vector

$$
\nabla f(\mathbf{x}) =
\begin{bmatrix}
\dfrac{\partial f}{\partial x_1} & \cdots & \dfrac{\partial f}{\partial x_d}
\end{bmatrix}^\top
\tag{1}
$$

- $\mathbf{x}$: $(d)$, các đầu vào. $f(\mathbf{x})$: một con số.
- $\nabla f(\mathbf{x})$: $(d)$, đọc là "gradient của f". Ký hiệu $\nabla$ tên là "nabla".

Ở ví dụ trên, $\nabla f(3, 2) = (12, 9)$.

Đây là quy tắc hữu ích nhất của cả bài: **gradient của một con số theo biến nào thì có đúng shape của biến đó**. Loss theo ma trận trọng số $(m \times n)$ có gradient $(m \times n)$, mỗi trọng số một đạo hàm riêng. Code ra shape khác thì chắc chắn code sai.

### Vì sao đi ngược gradient

Với một biến, ta có xấp xỉ $f(x + h) \approx f(x) + f'(x)h$. Với nhiều biến, cộng ảnh hưởng của từng biến lại:

$$
f(\mathbf{x} + \boldsymbol{\delta}) \approx f(\mathbf{x}) + \nabla f(\mathbf{x})^\top \boldsymbol{\delta}
= f(\mathbf{x}) + \lVert \nabla f(\mathbf{x}) \rVert_2 \, \lVert \boldsymbol{\delta} \rVert_2 \cos\theta
\tag{2}
$$

- $\boldsymbol{\delta}$ (đọc "đen-ta"): $(d)$, bước nhích nhỏ theo mọi biến cùng lúc.
- $\theta$: góc giữa bước nhích và gradient. Vế phải dùng công thức hình học của [tích vô hướng](/lesson/vector-va-ma-tran).

Cho phép bước một đoạn dài cố định theo hướng nào cũng được. Nên chọn hướng nào?

- **Cùng hướng gradient** ($\cos\theta = 1$): $f$ tăng nhiều nhất.
- **Ngược hướng gradient** ($\cos\theta = -1$): $f$ giảm nhiều nhất. Đây là hướng ta cần.
- **Vuông góc với gradient** ($\cos\theta = 0$): $f$ gần như không đổi. Giống đi ngang sườn đồi, không lên không xuống.

Nhớ chữ "bước nhích nhỏ". Bước quá dài thì xấp xỉ hỏng và loss có thể tăng. Đó là chuyện chọn learning rate ở [bài tối ưu](/lesson/toi-uu-voi-gradient-descent).

### Đạo hàm theo hướng: đi lối này thì dốc bao nhiêu?

Công thức (2) còn trả lời được một câu rộng hơn: đứng tại đây, đi theo **một hướng bất kỳ** thì dốc bao nhiêu? Ghi hướng đi bằng một vector $\mathbf{u}$: $(d)$ có độ dài đúng bằng 1. Độ dốc theo hướng đó gọi là **đạo hàm theo hướng** (directional derivative):

$$
D_{\mathbf{u}} f(\mathbf{x}) = \lim_{h \to 0} \frac{f(\mathbf{x} + h\mathbf{u}) - f(\mathbf{x})}{h} = \nabla f(\mathbf{x})^\top \mathbf{u},
\qquad
\lVert \mathbf{u} \rVert_2 = 1
$$

Thử lại với $f(x_1, x_2) = x_1^2 x_2$ tại $(3, 2)$, nơi $\nabla f = (12, 9)$:

| Đi hướng nào | $\mathbf{u}$ | Độ dốc |
|---|---|---|
| Dọc theo trục $x_1$ | $(1;\, 0)$ | $12$, chính là đạo hàm riêng theo $x_1$ |
| Chéo lên | $(0{,}6;\, 0{,}8)$ | $12 \cdot 0{,}6 + 9 \cdot 0{,}8 = 14{,}4$ |
| Đúng hướng gradient | $(0{,}8;\, 0{,}6)$ | $12 \cdot 0{,}8 + 9 \cdot 0{,}6 = 15$ |
| Vuông góc với gradient | $(-0{,}6;\, 0{,}8)$ | $-7{,}2 + 7{,}2 = 0$ |

Không hướng nào dốc hơn 15, và 15 đúng bằng độ dài của gradient: $\sqrt{12^2 + 9^2} = 15$. Vậy gradient cho biết hai thứ cùng lúc: **hướng** của nó là hướng dốc nhất, **độ dài** của nó là dốc bao nhiêu.

Dòng cuối của bảng cũng đáng nhớ. Đi vuông góc với gradient thì $f$ đứng yên, tức là bạn đang đi dọc **đường đồng mức**, như đi trên đường cùng độ cao của bản đồ leo núi. Vì vậy gradient luôn vuông góc với đường đồng mức. Bài sau dùng đúng hình ảnh này để tối ưu khi có [ràng buộc](/lesson/ham-loi-va-lagrange?muc=nhan-tu-lagrange).

Bẫy khi làm bài tập: đề cho hướng $(3, 4)$ thì phải chia cho độ dài 5 trước. Quên chia, bạn ra $12 \cdot 3 + 9 \cdot 4 = 72$ thay vì $14{,}4$, to gấp 5 lần.

```video
{
  "title": "Giải tích 2_ Đạo hàm theo hướng",
  "source": "Thầy Đặng Văn Vinh",
  "youtubeId": "6pIhobMnXO0",
  "searchQuery": "Thầy Đặng Văn Vinh Giải tích 2_ Đạo hàm theo hướng",
  "length": "13:27",
  "lang": "vi",
  "note": "Đạo hàm theo hướng và gradient trong môn Giải tích 2, có ví dụ tính tay."
}
```

### Chain rule: ảnh hưởng qua một chuỗi thì nhân với nhau

Tỉ giá tăng 1% làm giá nhập tăng 2%. Giá nhập tăng 1% làm giá bán tăng 0,5%. Vậy tỉ giá tăng 1% làm giá bán tăng khoảng $2 \cdot 0{,}5 = 1$ phần trăm. Với đạo hàm cũng thế:

$$
\frac{dy}{dx} = \frac{dy}{du} \cdot \frac{du}{dx}
\tag{3}
$$

- $x$ ảnh hưởng tới $u$, rồi $u$ ảnh hưởng tới $y$. Cả ba đều là con số.

Nếu $x$ ảnh hưởng tới $y$ qua **nhiều đường**, thì tính riêng từng đường rồi **cộng** lại. Ví dụ $u = x^2$, $v = 3x$ và $y = u \cdot v$. Đường qua $u$ góp $v \cdot 2x = 6x^2$, đường qua $v$ góp $u \cdot 3 = 3x^2$. Tổng là $9x^2$, đúng bằng đạo hàm của $3x^3$.

Tóm lại: **dọc theo một đường thì nhân, nhiều đường thì cộng.**

```video
{
  "title": "Chain Rule Là Gì? Hiểu Quy Tắc Dây Chuyền Trong Deep Learning",
  "source": "Gà AI",
  "youtubeId": "sWGQYxkirHM",
  "searchQuery": "Gà AI Chain Rule Là Gì Hiểu Quy Tắc Dây Chuyền Trong Deep Learning",
  "length": "15:54",
  "lang": "vi",
  "note": "Chain rule trong mạng nơ-ron, giảng chậm bằng tiếng Việt."
}
```

### Ví dụ quan trọng nhất: một neuron

Một neuron nhận $x$, nhân với trọng số $w$, cộng $b$, rồi cho qua hàm sigmoid để ra dự đoán $\hat{y}$ (đọc "y mũ"). Loss đo dự đoán lệch bao nhiêu:

$$
z = wx + b
\quad\to\quad
\hat{y} = \sigma(z)
\quad\to\quad
\mathcal{L} = (\hat{y} - y)^2
$$

Muốn biết $w$ ảnh hưởng tới $\mathcal{L}$ ra sao thì nhân đạo hàm của từng chặng:

$$
\frac{\partial \mathcal{L}}{\partial w}
= \underbrace{2(\hat{y} - y)}_{\partial \mathcal{L} / \partial \hat{y}}
\cdot \underbrace{\hat{y}(1 - \hat{y})}_{\partial \hat{y} / \partial z}
\cdot \underbrace{x}_{\partial z / \partial w}
\tag{4}
$$

Thay số. Cho $x = 2$, $y = 1$, $w = -0{,}5$, $b = 0{,}3$:

1. **Tính xuôi:** $z = -0{,}7$, rồi $\hat{y} = \sigma(-0{,}7) \approx 0{,}332$, rồi $\mathcal{L} \approx 0{,}446$.
2. **Tính ngược:** ba chặng lần lượt là $2(0{,}332 - 1) \approx -1{,}336$, rồi $0{,}332 \cdot 0{,}668 \approx 0{,}222$, rồi $2$.
3. **Nhân lại:** $-1{,}336 \cdot 0{,}222 \cdot 2 \approx -0{,}593$. Số âm, nghĩa là tăng $w$ thì loss giảm. Hợp lý, vì dự đoán đang thấp hơn đáp án.

Còn $b$ thì sao? Hai chặng đầu y hệt, chỉ chặng cuối đổi thành $\partial z / \partial b = 1$. Khỏi tính lại từ đầu. **Tính một lần, dùng cho mọi tham số** là toàn bộ bí quyết của thuật toán backpropagation.

### Ba hàm hay gặp trong mạng nơ-ron

Mạng nơ-ron cần những hàm "bẻ cong" gọi là hàm kích hoạt. Đạo hàm của chúng có mặt trong mọi chuỗi như (4):

| Hàm | Công thức | Đầu ra | Đạo hàm |
|---|---|---|---|
| Sigmoid | $\sigma(x) = \dfrac{1}{1 + e^{-x}}$ | từ 0 tới 1 | $\sigma(x)\,(1 - \sigma(x))$ |
| Tanh | $\tanh x = \dfrac{e^x - e^{-x}}{e^x + e^{-x}}$ | từ $-1$ tới 1 | $1 - \tanh^2 x$ |
| ReLU | $\max(0, x)$ | từ 0 trở lên | 1 nếu $x > 0$, 0 nếu $x < 0$ |

Đạo hàm của sigmoid đã được chứng minh ở [bài trước](/lesson/gioi-han-dao-ham-tich-phan). Với tanh, dùng quy tắc chia. Gọi tử là $s$, mẫu là $c$, để ý $s' = c$ và $c' = s$:

$$
\left(\frac{s}{c}\right)' = \frac{s'c - s\,c'}{c^2} = \frac{c^2 - s^2}{c^2} = 1 - \tanh^2 x
$$

### Jacobian: khi đầu ra cũng là vector

Hàm nhận $d$ số và trả về $m$ số thì có $m \times d$ đạo hàm riêng, xếp thành một bảng gọi là **ma trận Jacobian**:

$$
\mathbf{J} = \frac{\partial \mathbf{f}}{\partial \mathbf{x}},
\qquad
J_{ij} = \frac{\partial f_i}{\partial x_j}
\tag{5}
$$

- $\mathbf{J}$: $(m \times d)$. Mỗi hàng là một đầu ra, mỗi cột là một đầu vào.
- Với hàm tuyến tính $\mathbf{f}(\mathbf{x}) = \mathbf{A}\mathbf{x}$, Jacobian chính là $\mathbf{A}$.
- Với hàm làm trên từng phần tử như sigmoid, đầu ra thứ $i$ chỉ phụ thuộc đầu vào thứ $i$, nên Jacobian là ma trận chéo $(d \times d)$.

Chain rule cho vector chỉ là nhân các Jacobian, y hệt (3) nhưng với ma trận:

$$
\frac{\partial \mathbf{y}}{\partial \mathbf{x}} =
\frac{\partial \mathbf{y}}{\partial \mathbf{u}} \,
\frac{\partial \mathbf{u}}{\partial \mathbf{x}}
\tag{6}
$$

- Với $\mathbf{x}$: $(d)$, $\mathbf{u}$: $(k)$, $\mathbf{y}$: $(m)$ thì shape là $(m \times d) = (m \times k)(k \times d)$.

Còn chuyện "nhiều đường thì cộng"? Phép nhân ma trận đã làm sẵn: tổng chạy qua $k$ biến trung gian chính là cộng $k$ đường.

### Đi từ đầu nào của chuỗi?

Mạng nhiều lớp thì gradient là tích của nhiều Jacobian. Bài [vector và ma trận](/lesson/vector-va-ma-tran) đã cho thấy đặt ngoặc ở đâu quyết định công sức. Loss là một con số, nên bảng ngoài cùng bên trái chỉ có **một hàng**. Với một hàng $(1 \times 1000)$ và hai bảng $(1000 \times 1000)$:

- **Đi từ phía loss về:** lúc nào cũng nhân một hàng với một bảng, khoảng 2 triệu phép nhân. Cách này gọi là **reverse mode**, hay **backpropagation**.
- **Đi từ phía đầu vào tới:** phải nhân hai bảng lớn với nhau, khoảng 1 tỉ phép nhân. Cách này gọi là **forward mode**.

Vì loss là một số còn tham số thì hàng triệu, đi ngược thắng áp đảo. Cái giá là bộ nhớ: phải giữ lại các kết quả trung gian của lượt tính xuôi để lượt ngược dùng.

### Vài gradient dạng ma trận nên thuộc

| $f(\mathbf{x})$ | $\nabla f(\mathbf{x})$ | Gặp ở |
|---|---|---|
| $\mathbf{a}^\top\mathbf{x}$ | $\mathbf{a}$ | Mô hình tuyến tính |
| $\lVert \mathbf{x} \rVert_2^2$ | $2\mathbf{x}$ | Regularization L2 |
| $\mathbf{x}^\top\mathbf{A}\mathbf{x}$, $\mathbf{A}$ đối xứng | $2\mathbf{A}\mathbf{x}$ | PCA, tối ưu |
| $\lVert \mathbf{X}\mathbf{w} - \mathbf{y} \rVert_2^2$, theo $\mathbf{w}$ | $2\mathbf{X}^\top(\mathbf{X}\mathbf{w} - \mathbf{y})$ | Hồi quy tuyến tính |

- $\mathbf{x}, \mathbf{a}$: $(d)$; $\mathbf{A}$: $(d \times d)$; $\mathbf{X}$: $(n \times d)$; $\mathbf{w}$: $(d)$; $\mathbf{y}$: $(n)$.

Chúng trông y như công thức một biến: $(ax)' = a$, $(x^2)' = 2x$, $(ax^2)' = 2ax$. Ta suy ra dòng cuối để thấy cách làm. Đặt $\mathbf{r} = \mathbf{X}\mathbf{w} - \mathbf{y}$, shape $(n)$. Chuỗi gồm hai chặng:

- Đạo hàm của $\sum_i r_i^2$ theo $\mathbf{r}$ là hàng $2\mathbf{r}^\top$, shape $(1 \times n)$.
- Đạo hàm của $\mathbf{r}$ theo $\mathbf{w}$ là $\mathbf{X}$, shape $(n \times d)$.

Nhân lại được hàng $2\mathbf{r}^\top\mathbf{X}$ shape $(1 \times d)$, chuyển vị thành cột $2\mathbf{X}^\top\mathbf{r}$ shape $(d)$. Đúng shape của $\mathbf{w}$. Loss MSE có thêm $\frac{1}{n}$ ở trước, nên

$$
\mathcal{L}(\mathbf{w}) = \frac{1}{n} \lVert \mathbf{X}\mathbf{w} - \mathbf{y} \rVert_2^2,
\qquad
\nabla \mathcal{L}(\mathbf{w}) = \frac{2}{n}\, \mathbf{X}^\top (\mathbf{X}\mathbf{w} - \mathbf{y})
\tag{7}
$$

## Trực quan hóa và video

![Bên trái: đường cong x bình phương và tiếp tuyến tại x bằng 1,5 có độ dốc 3. Bên phải: các đường đồng mức hình elip, tại mỗi điểm mũi tên gradient vuông góc với đường đồng mức và chỉ ra ngoài, mũi tên ngược lại chỉ vào trong.](/images/gradient-va-duong-dong-muc.svg)

Hình phải giống bản đồ địa hình của hàm $f(x_1, x_2) = \frac{1}{2}(x_1^2 + 3x_2^2)$, nhìn từ trên xuống. Mỗi vòng elip nối những điểm có cùng độ cao, gọi là **đường đồng mức**. Gradient tại mỗi điểm là $(x_1, 3x_2)$, luôn vuông góc với đường đồng mức.

Nhìn kỹ các mũi tên xanh lá, tức hướng ngược gradient. Chúng **không** chỉ thẳng vào đáy (dấu +). Hướng dốc nhất ngay dưới chân bạn chưa chắc là đường ngắn nhất tới thung lũng.

**Tự thử:**

1. Ở hình trái, tại $x = 0$ tiếp tuyến nằm ngang. Đạo hàm bằng bao nhiêu, và điều đó nói gì về điểm này?
2. Ở hình phải, có những điểm nào mà mũi tên xanh lá chỉ đúng vào đáy? Gợi ý: khi nào $(x_1, 3x_2)$ cùng phương với $(x_1, x_2)$?
3. Mở [mô phỏng đường đi của các optimizer](/playground?id=optimizer-arena), chọn "Convex bowl", và xem SGD đi lòng vòng vì lý do vừa nêu.

````solution title="Đáp án phần Tự thử"
1. Đạo hàm bằng 0: nhích sang bên nào một chút thì hàm cũng gần như không đổi. Ở đây đó là đáy. Nhưng đạo hàm bằng 0 chưa chắc là đáy, vì đỉnh cũng có tiếp tuyến nằm ngang.
2. Những điểm nằm trên hai trục. Trên trục ngang, $(x_1, 0)$ cho gradient $(x_1, 0)$. Trên trục đứng, $(0, x_2)$ cho gradient $(0, 3x_2)$. Ở mọi chỗ khác, thành phần thứ hai bị nhân 3 nên mũi tên lệch về phía trục đứng.
3. Mặt cong đó dốc theo trục đứng gấp 10 lần trục ngang. SGD lao xuống theo trục đứng trước, rồi mới bò ngang về đáy. Tăng learning rate lên quá 0,1 thì nó còn nhảy qua nhảy lại giữa hai sườn.
````

```video
{
  "title": "Visualizing the chain rule and product rule | Chapter 4, Essence of calculus",
  "source": "3Blue1Brown",
  "youtubeId": "YG15m2VwSjA",
  "searchQuery": "3Blue1Brown Visualizing the chain rule and product rule Chapter 4, Essence of calculus",
  "length": "15:56",
  "lang": "en",
  "note": "Chain rule và quy tắc nhân bằng hình động. Có phụ đề."
}
```

## Code thực hành

### Gradient check: công cụ quan trọng nhất của bài

Tự suy ra gradient rất dễ nhầm dấu hay thiếu hệ số. May là có cách kiểm tra: quay lại trò "nhích từng hũ gia vị". Chậm, nhưng chắc chắn đúng, nên dùng để chấm bài cho công thức nhanh.

```python title="Công thức (7) và kiểm tra bằng cách nhích"
from collections.abc import Callable

import numpy as np


def mse(w: np.ndarray, X: np.ndarray, y: np.ndarray) -> float:
    """Trung bình bình phương sai số."""
    residual = X @ w - y  # (n, d) @ (d,) - (n,) -> (n,)
    return float(np.mean(residual**2))


def mse_grad(w: np.ndarray, X: np.ndarray, y: np.ndarray) -> np.ndarray:
    """Công thức (7), cùng shape với w."""
    residual = X @ w - y  # shape: (n,)
    return 2 / len(y) * X.T @ residual  # (d, n) @ (n,) -> (d,)


def numerical_grad(
    f: Callable[[np.ndarray], float], w: np.ndarray, h: float = 1e-5
) -> np.ndarray:
    """Nhích từng tham số một: cần 2d lần gọi f."""
    grad = np.zeros_like(w)
    for j in range(w.size):
        step = np.zeros_like(w)
        step[j] = h  # chỉ nhích tham số thứ j
        grad[j] = (f(w + step) - f(w - step)) / (2 * h)
    return grad


rng = np.random.default_rng(0)
X = rng.normal(size=(20, 4))  # n = 20, d = 4
y = rng.normal(size=20)
w = rng.normal(size=4)

analytic = mse_grad(w, X, y)
numeric = numerical_grad(lambda v: mse(v, X, y), w)
gap = np.linalg.norm(analytic - numeric)
relative = gap / (np.linalg.norm(analytic) + np.linalg.norm(numeric))
print("shape:", analytic.shape, "== shape của w:", w.shape)
print("sai số tương đối dưới 1e-7:", relative < 1e-7)

# Công thức (2): cùng độ dài bước, đi ngược gradient giảm nhiều nhất
length = 1e-3
steepest = mse(w - length * analytic / np.linalg.norm(analytic), X, y)
others = rng.normal(size=(1000, 4))  # 1000 hướng ngẫu nhiên
others *= length / np.linalg.norm(others, axis=1, keepdims=True)
best_random = min(mse(w + step, X, y) for step in others)
print("thắng cả 1000 hướng ngẫu nhiên:", steepest < best_random)
```

```output
shape: (4,) == shape của w: (4,)
sai số tương đối dưới 1e-7: True
thắng cả 1000 hướng ngẫu nhiên: True
```

Ta so bằng sai số **tương đối**, tức chênh lệch chia cho độ lớn của gradient, vì gradient có thể rất to hoặc rất bé. Mức tham khảo với `float64`: dưới $10^{-7}$ là tốt, trên $10^{-3}$ gần như chắc chắn có lỗi.

### Đi hướng nào dốc nhất?

```python title="Thử 360 hướng quanh điểm (3, 2)"
import numpy as np


def f(x):
    return x[0] ** 2 * x[1]


x = np.array([3.0, 2.0])
grad = np.array([2 * x[0] * x[1], x[0] ** 2])  # tính tay: (12, 9)

goc = np.deg2rad(np.arange(360))
U = np.column_stack([np.cos(goc), np.sin(goc)])  # (360, 2), dài bằng 1
h = 1e-5
do_doc = np.array([(f(x + h * u) - f(x - h * u)) / (2 * h) for u in U])
lech = abs(do_doc - U @ grad).max()
print(f"lệch nhiều nhất so với công thức: {lech:.0e}")

k = do_doc.argmax()
print(f"dốc nhất ở {k} độ: {do_doc[k]:.3f}")
print("độ dài gradient:", np.linalg.norm(grad))
print(f"góc của gradient: {np.rad2deg(np.arctan2(*grad[::-1])):.2f} độ")
print("gần bằng phẳng ở các góc:", np.where(abs(do_doc) < 0.2)[0])
```

```output
lệch nhiều nhất so với công thức: 4e-10
dốc nhất ở 37 độ: 15.000
độ dài gradient: 15.0
góc của gradient: 36.87 độ
gần bằng phẳng ở các góc: [127 307]
```

Hướng dốc nhất trong 360 hướng là 37 độ, sát với góc 36,87 độ của gradient. Hai hướng gần như bằng phẳng nằm lệch đúng 90 độ về hai bên.

### Một neuron, tính xuôi rồi tính ngược

```python title="Làm lại ví dụ thay số ở công thức (4)"
import math

x, y = 2.0, 1.0  # một mẫu dữ liệu
w, b = -0.5, 0.3  # tham số hiện tại

# Lượt xuôi: giữ lại mọi giá trị trung gian
z = w * x + b
y_hat = 1 / (1 + math.exp(-z))
loss = (y_hat - y) ** 2
print(f"z = {z:.4f}, y_hat = {y_hat:.4f}, loss = {loss:.4f}")

# Lượt ngược: bắt đầu từ loss, nhân dần đạo hàm của từng khâu
d_y_hat = 2 * (y_hat - y)  # dL / dy_hat
d_z = d_y_hat * y_hat * (1 - y_hat)  # nhân thêm dy_hat / dz
d_w = d_z * x  # nhân thêm dz / dw
d_b = d_z * 1.0  # dùng lại d_z, không tính lại từ đầu
print(f"dL/dw = {d_w:.6f}, dL/db = {d_b:.6f}")
```

```output
z = -0.7000, y_hat = 0.3318, loss = 0.4465
dL/dw = -0.592583, dL/db = -0.296292
```

Khớp với phép tính tay ở trên. PyTorch làm đúng việc này cho bạn: nó ghi lại các phép tính của lượt xuôi, rồi đi ngược chuỗi khi bạn gọi `backward()`. Trình duyệt không chạy được PyTorch, nên khối sau chỉ để đọc:

```python no-run title="Đối chiếu với autograd của PyTorch"
import torch

x, y = torch.tensor(2.0), torch.tensor(1.0)
w = torch.tensor(-0.5, requires_grad=True)  # yêu cầu theo dõi gradient
b = torch.tensor(0.3, requires_grad=True)

loss = (torch.sigmoid(w * x + b) - y) ** 2  # lượt xuôi, đồ thị được ghi
loss.backward()  # lượt ngược, kết quả nằm trong .grad
print(f"dL/dw = {w.grad.item():.6f}, dL/db = {b.grad.item():.6f}")
```

```output
dL/dw = -0.592583, dL/db = -0.296292
```

### Đi từ loss về, hay từ đầu vào tới

```python title="Hai thứ tự nhân, cùng một kết quả"
import numpy as np

rng = np.random.default_rng(0)
A = rng.normal(size=(5, 3))  # lớp 1: R^3 -> R^5
B = rng.normal(size=(4, 5))  # lớp 2: R^5 -> R^4
x = rng.normal(size=3)

# Lượt xuôi: loss = tổng bình phương của B tanh(A x)
u = np.tanh(A @ x)  # shape: (5,)
v = B @ u  # shape: (4,)
loss = np.sum(v**2)  # vô hướng

# Jacobian của từng chặng, theo công thức (5)
J_loss = 2 * v[None, :]  # shape: (1, 4)
J_tanh = np.diag(1 - u**2)  # từng phần tử -> ma trận chéo (5, 5)

reverse = ((J_loss @ B) @ J_tanh) @ A  # từ loss về: luôn là một hàng
forward = J_loss @ (B @ (J_tanh @ A))  # từ đầu vào ra: luôn là ma trận
print("shape:", reverse.shape)
print("bằng nhau:", np.allclose(reverse, forward))

# Thực tế không ai tạo ma trận chéo: nhân từng phần tử là đủ
grad = A.T @ ((B.T @ (2 * v)) * (1 - u**2))  # shape: (3,)
print("cách viết gọn:", np.allclose(grad, reverse[0]))
```

```output
shape: (1, 3)
bằng nhau: True
cách viết gọn: True
```

Dòng gần cuối chính là backpropagation: đi ngược từng lớp, qua lớp tuyến tính thì nhân với ma trận chuyển vị, qua hàm kích hoạt thì nhân từng phần tử với đạo hàm của nó. Bài [mạng nơ-ron và backpropagation](/lesson/mang-neural-va-backpropagation) áp dụng nó cho một mạng hoàn chỉnh.

## Bẫy thường gặp trong production

### Gradient tắt dần khi chuỗi dài

Đạo hàm của sigmoid lớn nhất cũng chỉ là 0,25. Chain rule nhân các đạo hàm với nhau, nên riêng phần sigmoid của 20 lớp đã nhân gradient với tối đa $0{,}25^{20} \approx 9 \times 10^{-13}$. Các lớp gần đầu vào hầu như không học được gì. Loss vẫn giảm chút ít nhờ các lớp cuối, nên rất dễ tưởng mô hình đã hết khả năng.

Cách phát hiện là ghi lại độ lớn của gradient **theo từng lớp**. Cách chữa có ở bài [huấn luyện mạng sâu ổn định](/lesson/huan-luyen-mang-sau).

### Loss bình thường mà gradient là `nan`

Hàm $\sqrt{x}$ và $\log x$ có đạo hàm lớn vô hạn tại 0. Chain rule nhân vô hạn với 0 thì ra `nan` (không phải số). Che giá trị xấu đi *sau khi* tính cũng không cứu được, vì lượt ngược vẫn đi qua nhánh bị che:

```python no-run title="Loss đúng, gradient hỏng"
import torch

x = torch.tensor([0.0, 1.0], requires_grad=True)
zero = torch.zeros(2)

masked = torch.where(x > 0, torch.log(x), zero)  # che SAU khi tính log
masked.sum().backward()
print("loss:", masked.sum().item(), "| grad:", x.grad.tolist())

x.grad = None  # xóa gradient cũ
safe = torch.where(x > 0, x, torch.ones(2))  # thay đầu vào TRƯỚC log
torch.where(x > 0, torch.log(safe), zero).sum().backward()
print("grad sau khi sửa:", x.grad.tolist())
```

```output
loss: 0.0 | grad: [nan, 1.0]
grad sau khi sửa: [0.0, 1.0]
```

Một batch như thế đủ biến toàn bộ trọng số thành `nan`. Hãy thay đầu vào *trước* khi đưa vào hàm nguy hiểm, hoặc cộng một số nhỏ: `torch.sqrt(s + 1e-12)`. Khi cần truy tìm, `torch.autograd.set_detect_anomaly(True)` chỉ ra phép tính gây lỗi. Nó làm chậm nên chỉ bật lúc gỡ lỗi.

### Gradient check báo sai dù công thức đúng

Ba nguyên nhân thường gặp:

- Đang chạy ở `float32`. Sai số làm tròn lấn át kết quả, hãy đổi sang `float64`.
- Trong hàm có phần ngẫu nhiên, nên hai lần gọi cho hai kết quả khác nhau. Cố định seed hoặc tắt nó đi.
- Điểm kiểm tra nằm sát chỗ gãy của ReLU. Thử một điểm khác.

### Quên rằng gradient cộng dồn

Trong PyTorch, `backward()` **cộng thêm** vào `.grad` chứ không ghi đè, đúng theo quy tắc "nhiều đường thì cộng". Quên gọi `optimizer.zero_grad()` thì mỗi bước lại dùng tổng gradient của mọi bước trước. Loss thường giảm lúc đầu rồi dao động ngày càng mạnh, trông rất giống learning rate quá lớn.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "grad-shape",
    "prompt": "Trọng số `W` có shape `(64, 10)`, dữ liệu `X` có shape `(32, 64)`, và loss là một con số. Đồng nghiệp tự tính gradient theo `W` và được shape `(32, 64, 10)`. Nhận xét nào đúng?",
    "options": [
      { "text": "Đúng, vì mỗi mẫu trong 32 mẫu có một gradient riêng", "explanation": "Đó là gradient của 32 loss riêng lẻ. Loss đã gộp thành một số, nên phần góp của các mẫu phải được cộng hoặc lấy trung bình lại." },
      { "text": "Sai: gradient của một con số theo `W` phải có shape `(64, 10)`", "explanation": "Đúng. Mỗi trọng số có đúng một đạo hàm riêng. Khả năng cao là code quên gộp theo trục mẫu.", "correct": true },
      { "text": "Sai: gradient phải có shape `(10, 64)` vì công thức có chuyển vị", "explanation": "Chuyển vị trong công thức để shape khớp khi nhân, không phải để đảo shape của kết quả. Phép cập nhật `W - lr * grad` cần cùng shape với `W`." },
      { "text": "Không kết luận được khi chưa biết loss tính bằng công thức nào", "explanation": "Quy tắc shape đúng với mọi loss là một con số." }
    ]
  },
  {
    "id": "hai-duong",
    "prompt": "Cho $u = 2x$, $v = x^2$ và $y = u + v$. Đạo hàm $dy/dx$ tại $x = 3$ bằng bao nhiêu?",
    "options": [
      { "text": "12, vì hai đường nhân với nhau: $2 \\cdot 6$", "explanation": "Nhân là dọc theo một đường. Ở đây $x$ tới $y$ bằng hai đường riêng, nên phải cộng." },
      { "text": "8, vì hai đường cộng lại: $2 + 6$", "explanation": "Đúng. Đường qua $u$ góp 2, đường qua $v$ góp $2x = 6$.", "correct": true },
      { "text": "6, vì chỉ đường qua $v$ mới phụ thuộc $x$", "explanation": "$u = 2x$ cũng phụ thuộc $x$, và góp thêm 2." }
    ]
  },
  {
    "id": "lop-dau-khong-hoc",
    "prompt": "Mạng 15 lớp dùng sigmoid. Gradient của lớp cuối có độ lớn cỡ $10^{-2}$, của lớp đầu cỡ $10^{-11}$. Cách nào nhắm đúng nguyên nhân?",
    "options": [
      { "text": "Tăng learning rate lên $10^{9}$ lần để bù cho lớp đầu", "explanation": "Lớp cuối cũng nhận learning rate đó và hỏng ngay. Chênh lệch giữa các lớp mới là vấn đề." },
      { "text": "Huấn luyện lâu hơn", "explanation": "Gradient nhỏ hơn một tỉ lần thì lớp đầu cần thời gian dài gấp khoảng một tỉ lần để đi được cùng quãng đường." },
      { "text": "Đổi sigmoid sang ReLU, hàm có đạo hàm bằng 1 ở phần dương", "explanation": "Đúng. Mỗi lớp sigmoid nhân gradient với một số không quá 0,25. ReLU nhân với 1 ở phần dương nên không làm nó teo đi. Các mạng rất sâu còn thêm những \"đường tắt\" cho gradient, bạn sẽ học ở Module 3.", "correct": true },
      { "text": "Đổi từ `float32` sang `float64`", "explanation": "`float32` biểu diễn được $10^{-11}$ bình thường. Gradient nhỏ là do nhân dây chuyền, không phải do kiểu số." }
    ]
  },
  {
    "id": "reverse-mode",
    "prompt": "Một hàm nhận 3 thông số thiết kế và trả về 5.000 số đo cảm biến. Bạn cần toàn bộ Jacobian. Đi chiều nào rẻ hơn?",
    "options": [
      { "text": "Đi ngược, vì backpropagation luôn nhanh nhất", "explanation": "Đi ngược cần một lượt cho mỗi *đầu ra*, tức 5.000 lượt. Nó chỉ thắng khi đầu ra ít, như một loss duy nhất." },
      { "text": "Đi xuôi, vì chỉ cần một lượt cho mỗi *đầu vào*", "explanation": "Đúng. Jacobian có shape $(5000 \\times 3)$. Đi xuôi tính mỗi lượt một cột, nên chỉ cần 3 lượt.", "correct": true },
      { "text": "Như nhau, vì kết quả giống nhau", "explanation": "Kết quả giống nhau, nhưng công sức phụ thuộc vào thứ tự nhân." }
    ]
  }
]
```

### Bài tập

Mô hình hồi quy logistic dự đoán xác suất $\mathbf{p} = \sigma(\mathbf{X}\mathbf{w})$. Nó dùng loss sau, tên là binary cross-entropy, phạt rất nặng khi đoán sai mà lại tự tin:

$$
\mathcal{L}(\mathbf{w}) = -\frac{1}{n}\sum_{i=1}^{n} \bigl[\, y_i \log p_i + (1 - y_i)\log(1 - p_i) \,\bigr]
$$

- $\mathbf{X}$: $(n \times d)$, $\mathbf{w}$: $(d)$, $\mathbf{p}, \mathbf{y}$: $(n)$, với $y_i$ bằng 0 hoặc 1.

Dùng chain rule tìm $\nabla \mathcal{L}(\mathbf{w})$, viết hàm `bce_grad(w, X, y)`, rồi kiểm tra bằng gradient check. Gợi ý: làm với **một mẫu** trước, chuỗi có ba chặng: $\mathbf{w} \to z_i \to p_i \to \mathcal{L}_i$.

````solution title="Lời giải"
Xét một mẫu, với $z_i = \mathbf{x}_i^\top\mathbf{w}$ và $p_i = \sigma(z_i)$. Hai chặng đầu của chuỗi là

$$
\frac{\partial \mathcal{L}_i}{\partial p_i} = \frac{p_i - y_i}{p_i(1 - p_i)},
\qquad
\frac{\partial p_i}{\partial z_i} = p_i(1 - p_i)
$$

Nhân lại, mẫu số triệt tiêu và chỉ còn $p_i - y_i$. Chặng cuối $\partial z_i / \partial \mathbf{w}$ là $\mathbf{x}_i$. Cộng mọi mẫu:

$$
\nabla \mathcal{L}(\mathbf{w}) = \frac{1}{n}\, \mathbf{X}^\top(\mathbf{p} - \mathbf{y})
$$

Shape: $(d \times n)(n) = (d)$.

```python title="Gradient của BCE và gradient check"
import numpy as np


def sigmoid(z: np.ndarray) -> np.ndarray:
    return 1 / (1 + np.exp(-z))


def bce(w: np.ndarray, X: np.ndarray, y: np.ndarray) -> float:
    """Binary cross-entropy trung bình."""
    p = sigmoid(X @ w)  # shape: (n,)
    return float(-np.mean(y * np.log(p) + (1 - y) * np.log(1 - p)))


def bce_grad(w: np.ndarray, X: np.ndarray, y: np.ndarray) -> np.ndarray:
    """X^T (p - y) / n, cùng shape với w."""
    return X.T @ (sigmoid(X @ w) - y) / len(y)


rng = np.random.default_rng(0)
X = rng.normal(size=(30, 3))
y = rng.integers(0, 2, size=30).astype(float)
w = rng.normal(size=3)

h = 1e-5
numeric = np.array(
    [
        (bce(w + h * e, X, y) - bce(w - h * e, X, y)) / (2 * h)
        for e in np.eye(3)  # e là vector cơ sở: nhích từng tham số
    ]
)
print("shape:", bce_grad(w, X, y).shape)
print("khớp sai phân:", np.allclose(bce_grad(w, X, y), numeric, atol=1e-8))
```

```output
shape: (3,)
khớp sai phân: True
```

Sự triệt tiêu này rất quan trọng trong thực tế. Nếu dùng bình phương sai số với sigmoid như ở (4), thừa số $p_i(1 - p_i)$ còn nguyên, nên mẫu bị đoán sai một cách tự tin lại gần như không có gradient. Với cross-entropy, sai càng nhiều thì gradient càng lớn. Bài [Hồi quy logistic](/lesson/hoi-quy-logistic-va-cross-entropy) dùng lại kết quả này.
````

Luyện thêm:

- [Bộ đề gradient và chain rule](/problems/gradient-chain-rule): tính tay, từ một đạo hàm riêng tới đi lùi trên đồ thị.
- [Gradient bằng số](/practice/gradient-bang-so) và [backprop hai lớp](/practice/backprop-hai-lop): viết code, máy chấm.
- [Autograd tí hon](/practice/autograd-ti-hon): tự viết một PyTorch thu nhỏ, thử thách đáng làm nhất.

Bài tiếp theo, [hàm lồi và tối ưu có ràng buộc](/lesson/ham-loi-va-lagrange), hỏi: khi gradient bằng 0, ta đã tới đáy thật chưa?
