## Trực giác

Trên xe máy có hai con số: **đồng hồ tốc độ** và **đồng hồ quãng đường**. Biết quãng đường theo từng giây thì tính ra được tốc độ. Biết tốc độ tại từng giây thì cộng dồn ra được quãng đường. Hai con số đó nói cùng một câu chuyện theo hai chiều.

- Từ quãng đường suy ra tốc độ là **đạo hàm** (derivative).
- Từ tốc độ suy ra quãng đường là **tích phân** (integral).

Vậy là xong phần ý tưởng của môn giải tích. Phần còn lại là làm cho chính xác.

ML cần cả hai. Huấn luyện mô hình là hỏi: *nếu vặn tham số này lên một chút thì độ sai tăng hay giảm, nhanh hay chậm?* Đó là đạo hàm. Còn xác suất của một biến liên tục, như "khách đợi từ 5 tới 10 phút", là diện tích dưới một đường cong. Đó là tích phân.

```video
{
  "title": "Đạo Hàm Thực Sự Là Gì? | Học Bản Chất Trong 10 Phút",
  "source": "Thầy dạy Toán của em",
  "youtubeId": "U_nCPhVO0BM",
  "searchQuery": "Thầy dạy Toán của em Đạo Hàm Thực Sự Là Gì Học Bản Chất Trong 10 Phút",
  "length": "13:33",
  "lang": "vi",
  "note": "Đạo hàm thật ra là gì, giải thích bằng tiếng Việt, không cần nhớ công thức nào trước."
}
```

## Nền tảng toán học

### Giới hạn: tới gần mà không cần chạm

Tốc độ **ngay lúc này** là gì? Trong 0 giây, xe đi 0 mét, và $0/0$ thì vô nghĩa. Cách thoát ra là không đứng yên tại 0, mà nhìn xem con số **tiến về đâu** khi khoảng thời gian nhỏ dần.

$$
\lim_{x \to a} f(x) = L
$$

đọc là: khi $x$ tiến gần $a$, $f(x)$ tiến gần $L$. Bản thân giá trị tại $a$ không quan trọng.

**Ví dụ.** $f(x) = \frac{x^2 - 1}{x - 1}$ không tính được tại $x = 1$. Nhưng với mọi $x \ne 1$ thì $f(x) = \frac{(x-1)(x+1)}{x-1} = x + 1$, nên giới hạn là 2.

Có ba trường hợp giới hạn **không tồn tại**: tiến về hai giá trị khác nhau từ hai phía, chạy ra vô cùng, hoặc dao động mãi. Hàm $f$ gọi là **liên tục** (continuous) tại $a$ nếu $\lim_{x \to a} f(x) = f(a)$, tức vẽ qua đó không phải nhấc bút.

Vài giới hạn đáng nhớ:

$$
\lim_{x \to 0} \frac{\sin x}{x} = 1
\qquad
\lim_{n \to \infty}\left(1 + \frac{1}{n}\right)^n = e
\qquad
\lim_{x \to \infty} \frac{x^k}{e^x} = 0
$$

Cái cuối cùng nói rằng hàm mũ luôn thắng mọi lũy thừa.

### Đạo hàm

$$
f'(x) = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}
$$

Phân số là độ dốc của đường thẳng nối hai điểm trên đồ thị. Cho hai điểm nhập lại, đường nối trở thành **tiếp tuyến**, và đạo hàm là độ dốc của tiếp tuyến. Còn viết là $\frac{df}{dx}$.

**Tính thử với $f(x) = x^2$:**

$$
\frac{(x+h)^2 - x^2}{h} = \frac{2xh + h^2}{h} = 2x + h \;\to\; 2x
$$

Tại $x = 3$, đạo hàm bằng 6. Có ba cách đọc con số 6 đó, và bạn nên thuộc cả ba:

1. **Độ dốc:** đồ thị tại đó dốc lên, cứ sang phải 1 thì lên khoảng 6.
2. **Độ nhạy:** nhích $x$ lên 0,01 thì $f$ tăng khoảng 0,06.
3. **Xấp xỉ:** $f(x + h) \approx f(x) + f'(x)\,h$ khi $h$ nhỏ. Mọi đường cong trơn, phóng to đủ gần, đều trông như đường thẳng.

### Bảng đạo hàm cần thuộc

| $f(x)$ | $f'(x)$ | | $f(x)$ | $f'(x)$ |
|---|---|---|---|---|
| hằng số $c$ | $0$ | | $e^x$ | $e^x$ |
| $x^n$ | $n x^{n-1}$ | | $\log x$ | $1/x$ |
| $\sqrt{x}$ | $\frac{1}{2\sqrt{x}}$ | | $\sin x$ | $\cos x$ |
| $1/x$ | $-1/x^2$ | | $\cos x$ | $-\sin x$ |

Hai dòng của sin và cos chỉ gọn như vậy khi $x$ tính bằng [radian](/lesson/toan-pho-thong-cho-ml?muc=radian-do-goc-bang-quang-duong). Tính bằng độ thì phải nhân thêm $\frac{\pi}{180}$.

Và bốn quy tắc ghép:

$$
\begin{aligned}
(c f)' &= c f' &\qquad (f + g)' &= f' + g' \\
(f g)' &= f' g + f g' &\qquad \left(\frac{f}{g}\right)' &= \frac{f' g - f g'}{g^2}
\end{aligned}
$$

### Quy tắc hàm hợp

Bánh răng lớn quay 1 vòng thì bánh giữa quay 3 vòng, bánh giữa quay 1 vòng thì bánh nhỏ quay 2 vòng. Vậy bánh lớn quay 1 vòng làm bánh nhỏ quay $3 \times 2 = 6$ vòng. Tốc độ thay đổi qua nhiều tầng thì **nhân** với nhau:

$$
\frac{d}{dx} f(g(x)) = f'(g(x)) \cdot g'(x) \tag{1}
$$

**Ví dụ.** $(3x + 1)^2$: lớp ngoài $u^2$ có đạo hàm $2u$, lớp trong có đạo hàm 3. Kết quả là $2(3x+1) \cdot 3 = 18x + 6$.

**Ví dụ quan trọng nhất khóa học.** Hàm sigmoid $\sigma(x) = \frac{1}{1 + e^{-x}} = (1 + e^{-x})^{-1}$:

$$
\sigma'(x) = -(1 + e^{-x})^{-2} \cdot (-e^{-x}) = \frac{1}{1 + e^{-x}} \cdot \frac{e^{-x}}{1 + e^{-x}} = \sigma(x)\,(1 - \sigma(x))
$$

Đạo hàm của sigmoid tính được từ chính giá trị của nó. Giá trị lớn nhất là $0{,}25$ tại $x = 0$. Nhân nhiều con số nhỏ hơn 0,25 với nhau qua hàng chục lớp thì gần như bằng 0, và đó là lý do mạng sâu dùng sigmoid từng rất khó huấn luyện.

### Khi y không tách ra được: đạo hàm hàm ẩn

Có những đường không viết gọn thành $y = f(x)$ được. Đường tròn $x^2 + y^2 = 25$ là ví dụ quen nhất: mỗi $x$ có tới hai $y$. Muốn biết độ dốc tại một điểm thì không cần tách $y$ ra. Cứ coi $y$ là một hàm của $x$ mà bạn chưa biết công thức, rồi lấy đạo hàm **cả hai vế**. Gặp $y$ thì nhân thêm $y'$, đúng theo quy tắc hàm hợp:

$$
2x + 2y\,y' = 0 \quad\Longrightarrow\quad y' = -\frac{x}{y}
$$

Tại điểm $(3, 4)$, độ dốc là $-\frac{3}{4}$. Thử lại bằng máy tính bỏ túi: đi dọc đường tròn, $x$ nhích từ 3 lên 3,01 thì $y$ từ 4 xuống 3,99248. Lấy phần giảm chia cho 0,01 được khoảng 0,752, sát với 0,75.

Cách này tên là **đạo hàm hàm ẩn** (implicit differentiation). Trong ML, bạn cần nó mỗi khi đáp số chỉ được biết qua *một phương trình*. Ví dụ một mô hình chỉ có một trọng số $w$, và trọng số tốt nhất với mức phạt $\lambda$ thỏa $(a + \lambda)\,w = b$. Tăng mức phạt lên một chút thì $w$ đổi bao nhiêu? Lấy đạo hàm hai vế theo $\lambda$:

$$
w + (a + \lambda)\,w' = 0 \quad\Longrightarrow\quad w' = -\frac{w}{a + \lambda}
$$

Dấu trừ nói rằng phạt nặng hơn thì trọng số bị kéo về 0. Mẫu số lớn dần nói rằng càng phạt nặng, mỗi lần tăng thêm càng kéo được ít. Mức phạt này là gì thì tới bài [chấm điểm mô hình](/lesson/overfitting-va-danh-gia-mo-hinh) bạn sẽ biết.

### Tìm chỗ thấp nhất

Ở đáy hay ở đỉnh, tiếp tuyến nằm ngang, nên $f'(x) = 0$. Muốn biết là đáy hay đỉnh thì xem **đạo hàm bậc hai** $f''$, tức đạo hàm của đạo hàm:

- $f'' > 0$: đồ thị cong lên như cái bát, đó là **cực tiểu**;
- $f'' < 0$: cong xuống, đó là **cực đại**;
- $f'' = 0$: chưa kết luận được, như $x^3$ tại 0.

**Ví dụ.** $f(x) = x^3 - 3x$ có $f'(x) = 3x^2 - 3 = 0$ tại $x = \pm 1$. Vì $f''(x) = 6x$, nên $x = 1$ là cực tiểu và $x = -1$ là cực đại.

### Khai triển Taylor: đổi hàm khó thành đa thức

Đường thẳng xấp xỉ tốt ở gần. Thêm số hạng bậc hai thì tốt hơn, bậc ba tốt hơn nữa:

$$
f(x + h) = f(x) + f'(x)\,h + \frac{f''(x)}{2!}h^2 + \frac{f'''(x)}{3!}h^3 + \dots
$$

Dấu bằng cần hai điều kiện: $f$ lấy đạo hàm mãi được, và $h$ đủ nhỏ. Với $e^h$ và $\sin h$ thì $h$ nào cũng được, còn với $\log(1 + h)$ thì chỉ khi $-1 < h \le 1$. Trong ML ta chỉ giữ vài số hạng đầu, nên cứ đọc nó là "xấp xỉ, đúng khi ở gần".

Ba khai triển quanh 0 hay dùng:

$$
e^h \approx 1 + h + \frac{h^2}{2}
\qquad
\log(1 + h) \approx h - \frac{h^2}{2}
\qquad
\sin h \approx h - \frac{h^3}{6}
$$

Kiểm tra: $e^{0{,}1} = 1{,}10517$, còn $1 + 0{,}1 + 0{,}005 = 1{,}105$. Gradient descent dựa trên khai triển bậc nhất, phương pháp Newton dựa trên khai triển bậc hai.

### Tích phân: cộng vô số lát mỏng

Muốn tính diện tích dưới đường cong từ $a$ tới $b$, cắt thành $n$ lát rộng $\Delta x$, mỗi lát gần như hình chữ nhật, cộng lại rồi cho lát mỏng dần:

$$
\int_a^b f(x)\,dx = \lim_{n \to \infty} \sum_{i=1}^{n} f(x_i)\,\Delta x
$$

Ký hiệu $\int$ là chữ S kéo dài, viết tắt của "sum".

Cách tính không cần cắt lát là **định lý cơ bản của giải tích**: nếu $F' = f$ thì

$$
\int_a^b f(x)\,dx = F(b) - F(a) \tag{2}
$$

Tích phân và đạo hàm là hai phép ngược nhau, đúng như hai chiếc đồng hồ trên xe.

**Ví dụ.** $\int_0^3 x^2\,dx = \frac{3^3}{3} - 0 = 9$. Và $\int_0^\infty e^{-x}\,dx = \left[-e^{-x}\right]_0^\infty = 0 - (-1) = 1$, một vùng kéo dài vô tận mà diện tích hữu hạn.

Trong xác suất, biến liên tục $X$ được mô tả bằng **hàm mật độ** $p(x) \ge 0$ có $\int_{-\infty}^{\infty} p(x)\,dx = 1$. Khi đó

$$
P(a \le X \le b) = \int_a^b p(x)\,dx
\qquad
\mathbb{E}[X] = \int_{-\infty}^{\infty} x\,p(x)\,dx
$$

Bạn sẽ hiếm khi phải tính tích phân bằng tay trong nghề ML. Nhưng thấy ký hiệu này mà đọc ngay được "cộng dồn", "diện tích", "trung bình có trọng số" thì đọc tài liệu nhẹ đi rất nhiều.

### Hai mẹo khi không nhìn ra nguyên hàm

Đạo hàm có công thức cho mọi trường hợp, còn tích phân thì phải khéo. Hai mẹo dưới đây đủ để bạn đọc hiểu phần lớn chứng minh trong các bài sau.

**Đổi biến** là đọc ngược quy tắc hàm hợp (1). Nếu trong tích phân có một cụm $u = g(x)$ mà đạo hàm $g'(x)$ của nó cũng nằm sẵn ở đó, thì gom cả hai lại:

$$
\int_a^b f(g(x))\,g'(x)\,dx = \int_{g(a)}^{g(b)} f(u)\,du \tag{3}
$$

**Ví dụ.** Tích phân của sigmoid. Nhân cả tử và mẫu với $e^x$ thì $\sigma(x) = \frac{e^x}{1 + e^x}$. Đặt $u = 1 + e^x$, đạo hàm của nó là $e^x$, đúng bằng tử số:

$$
\int \sigma(x)\,dx = \int \frac{1}{u}\,du = \log u + C = \log(1 + e^x) + C
$$

Hàm $\log(1 + e^x)$ tên là **softplus**, một bản "bo tròn góc" của ReLU. Đạo hàm của softplus là sigmoid, và bạn vừa thấy vì sao. Chữ $C$ là một hằng số bất kỳ: cộng thêm hằng số thì đạo hàm không đổi.

Đổi biến có một hệ quả hay bị quên. Cho $X$ có mật độ $p_X$ và $Y = 2X$. Trục số bị kéo dài gấp đôi, nên mật độ phải mỏng đi một nửa để tổng diện tích vẫn bằng 1:

$$
p_Y(y) = p_X\!\left(\frac{y}{2}\right) \cdot \frac{1}{2}
$$

Tổng quát, với $Y = g(X)$ trong đó $g$ luôn tăng hoặc luôn giảm, ta nhân mật độ cũ với $\left\lvert \frac{dx}{dy} \right\rvert$. Một họ mô hình sinh dữ liệu tên là normalizing flow được xây trên đúng dòng này.

**Từng phần** là đọc ngược quy tắc đạo hàm của tích $(fg)' = f'g + fg'$. Lấy tích phân hai vế rồi chuyển vế:

$$
\int_a^b f(x)\,g'(x)\,dx = \Big[f(x)\,g(x)\Big]_a^b - \int_a^b f'(x)\,g(x)\,dx \tag{4}
$$

Dùng khi một trong hai thừa số trở nên đơn giản hơn sau khi lấy đạo hàm.

**Ví dụ.** Thời gian chờ khách kế tiếp có mật độ $\lambda e^{-\lambda x}$. Chờ trung bình bao lâu? Chọn $f = x$ (đạo hàm chỉ còn 1) và $g' = \lambda e^{-\lambda x}$, tức $g = -e^{-\lambda x}$:

$$
\int_0^\infty x\,\lambda e^{-\lambda x}\,dx = \Big[-x\,e^{-\lambda x}\Big]_0^\infty + \int_0^\infty e^{-\lambda x}\,dx = 0 + \frac{1}{\lambda}
$$

Trung bình 5 khách mỗi giờ thì chờ trung bình $1/5$ giờ, tức 12 phút, đúng như linh cảm. Phần trong ngoặc vuông bằng 0 ở cả hai đầu: tại 0 thì $x = 0$, còn ra xa thì $e^{-\lambda x}$ teo nhanh hơn $x$ lớn lên.

## Trực quan hóa và video

![Ba hình. Trái: các đường nối hai điểm trên đồ thị x bình phương nghiêng dần về tiếp tuyến khi h nhỏ lại. Giữa: hàm sin và ba khai triển Taylor bậc 1, 3, 5 quanh 0, bậc càng cao càng bám xa. Phải: 12 hình chữ nhật xấp xỉ diện tích dưới một đường cong.](/images/dao-ham-taylor-tich-phan.svg)

Ba hình ứng với ba ý chính. Hình giữa đáng nhìn lâu nhất: đa thức bám rất sát quanh điểm khai triển rồi văng ra xa. Xấp xỉ nào cũng chỉ đúng **ở gần**. Vì vậy khi huấn luyện, bước đi quá dài sẽ làm loss tăng thay vì giảm.

```video
{
  "title": "ĐẠO HÀM và ý nghĩa hình học (Derivative Intro) | Vật Lý Chill",
  "source": "Vật Lý Chill",
  "youtubeId": "HIGllE3N-iw",
  "searchQuery": "Vật Lý Chill ĐẠO HÀM và ý nghĩa hình học (Derivative Intro) Vật Lý Chill",
  "length": "9:30",
  "lang": "vi",
  "note": "Ý nghĩa hình học của đạo hàm, có liên hệ với vận tốc trong vật lý."
}
```

```video
{
  "title": "The essence of calculus",
  "source": "3Blue1Brown",
  "youtubeId": "WUvTyaaNkzM",
  "searchQuery": "3Blue1Brown The essence of calculus",
  "length": "17:05",
  "lang": "en",
  "note": "Tập mở đầu loạt phim về giải tích nổi tiếng nhất. Bắt đầu từ diện tích hình tròn."
}
```

```video
{
  "title": "Derivative formulas through geometry | Chapter 3, Essence of calculus",
  "source": "3Blue1Brown",
  "youtubeId": "S0_qX4VJhMQ",
  "searchQuery": "3Blue1Brown Derivative formulas through geometry Chapter 3, Essence of calculus",
  "length": "17:34",
  "lang": "en",
  "note": "Vì sao đạo hàm của x bình phương là 2x, nhìn bằng hình vuông lớn dần."
}
```

```video
{
  "title": "Integration and the fundamental theorem of calculus | Chapter 8, Essence of calculus",
  "source": "3Blue1Brown",
  "youtubeId": "rfG8ce4nNh0",
  "searchQuery": "3Blue1Brown Integration and the fundamental theorem of calculus Chapter 8, Essence of calculus",
  "length": "20:46",
  "lang": "en",
  "note": "Tích phân và định lý cơ bản, kể bằng câu chuyện chiếc xe chạy."
}
```

```video
{
  "title": "Taylor series | Chapter 11, Essence of calculus",
  "source": "3Blue1Brown",
  "youtubeId": "3d6DsjIBzJ4",
  "searchQuery": "3Blue1Brown Taylor series Chapter 11, Essence of calculus",
  "length": "22:20",
  "lang": "en",
  "note": "Chuỗi Taylor, vì sao đa thức lại bắt chước được hàm khác."
}
```

```video
{
  "title": "Implicit differentiation, what's going on here? | Chapter 6, Essence of calculus",
  "source": "3Blue1Brown",
  "youtubeId": "qb40J4N1fa4",
  "searchQuery": "3Blue1Brown Implicit differentiation what s going on here Chapter 6 Essence of calculus",
  "length": "15:34",
  "lang": "en",
  "note": "Đạo hàm hàm ẩn nhìn bằng hình: cái thang trượt khỏi tường và đường tròn, vì sao lấy đạo hàm hai vế lại hợp lý."
}
```

```video
{
  "title": "Đạo hàm của hàm ẩn - Toán cho các nhà kinh tế NEU |👥 Phan An Hạnh",
  "source": "Ôn thi Sinh viên",
  "youtubeId": "MeBF31ji0N4",
  "searchQuery": "Ôn thi Sinh viên Đạo hàm của hàm ẩn - Toán cho các nhà kinh tế NEU Phan An Hạnh",
  "length": "9:31",
  "lang": "vi",
  "note": "Đạo hàm của hàm ẩn, giảng theo chương trình Toán cho các nhà kinh tế."
}
```

## Code thực hành

### Đạo hàm và tích phân bằng số

```python title="Kiểm tra công thức bằng số"
import numpy as np


def derivative(f, x: float, h: float = 1e-5) -> float:
    """Đạo hàm bằng hiệu trung tâm: nhìn đều sang hai phía."""
    return (f(x + h) - f(x - h)) / (2 * h)


def integrate(f, a: float, b: float, n: int = 1000) -> float:
    """Tích phân bằng quy tắc hình thang."""
    x = np.linspace(a, b, n + 1)
    y = f(x)
    return float(((y[:-1] + y[1:]) / 2 * np.diff(x)).sum())


def sigmoid(x):
    return 1 / (1 + np.exp(-x))


print("Đạo hàm x^2 tại 3:", round(derivative(lambda x: x**2, 3.0), 6))
s = sigmoid(0.7)
print("Sigmoid bằng số: ", round(derivative(sigmoid, 0.7), 6))
print("Theo công thức:  ", round(s * (1 - s), 6))
dien_tich = integrate(lambda x: x**2, 0, 3)
print("Tích phân x^2 từ 0 tới 3:", round(dien_tich, 4))


def chuan(x):                                 # mật độ phân phối chuẩn
    return np.exp(-(x**2) / 2) / np.sqrt(2 * np.pi)


print("P(-1 <= Z <= 1):", round(integrate(chuan, -1, 1), 4))
print("Tổng diện tích:", round(integrate(chuan, -10, 10), 6))
```

```output
Đạo hàm x^2 tại 3: 6.0
Sigmoid bằng số:  0.221713
Theo công thức:   0.221713
Tích phân x^2 từ 0 tới 3: 9.0
P(-1 <= Z <= 1): 0.6827
Tổng diện tích: 1.0
```

### Kiểm tra hai mẹo tính tích phân

```python title="Đổi biến và từng phần, máy cộng lát để đối chiếu"
import numpy as np


def dien_tich(f, a, b, n=200_001):
    """Cộng các lát hình thang mỏng."""
    x = np.linspace(a, b, n)
    return np.trapezoid(f(x), x)


def sigmoid(x):
    return 1 / (1 + np.exp(-x))


# Đổi biến: tích phân của sigmoid là softplus
may = dien_tich(sigmoid, -2, 3)
tay = np.log(1 + np.exp(3)) - np.log(1 + np.exp(-2))
print(f"sigmoid từ -2 tới 3: máy {may:.6f}   tay {tay:.6f}")

# Từng phần: chờ trung bình 1 / lam. Cận trên 60 đủ lớn thay cho vô cực
lam = 0.5
may = dien_tich(lambda x: x * lam * np.exp(-lam * x), 0, 60)
print(f"thời gian chờ trung bình: máy {may:.6f}   tay {1 / lam:.6f}")

# Mật độ của Y = 2X không phải p(y / 2), mà là p(y / 2) / 2
def p(x):
    return np.exp(-x**2 / 2) / np.sqrt(2 * np.pi)

print("quên chia 2:", round(dien_tich(lambda y: p(y / 2), -30, 30), 4))
print("có chia 2:  ", round(dien_tich(lambda y: p(y / 2) / 2, -30, 30), 4))
```

```output
sigmoid từ -2 tới 3: máy 2.921659   tay 2.921659
thời gian chờ trung bình: máy 2.000000   tay 2.000000
quên chia 2: 2.0
có chia 2:   1.0
```

Hai dòng cuối là cái bẫy ở trên. Kéo dài trục số mà quên chia 2 thì tổng xác suất thành 200%, một con số không thể có. Khi tự viết mật độ cho một biến mới, cộng thử toàn bộ diện tích là phép kiểm tra rẻ nhất.

### Taylor tốt tới đâu?

```python title="Sai số của khai triển Taylor"
import math

print("    h      e^h    bậc 1    bậc 2    bậc 3")
for h in (0.1, 0.5, 1.0, 2.0):
    bac1 = 1 + h
    bac2 = bac1 + h**2 / 2
    bac3 = bac2 + h**3 / 6
    dong = (math.exp(h), bac1, bac2, bac3)
    print(f"{h:5.1f}" + "".join(f"{v:9.4f}" for v in dong))
```

```output
    h      e^h    bậc 1    bậc 2    bậc 3
  0.1   1.1052   1.1000   1.1050   1.1052
  0.5   1.6487   1.5000   1.6250   1.6458
  1.0   2.7183   2.0000   2.5000   2.6667
  2.0   7.3891   3.0000   5.0000   6.3333
```

## Bẫy thường gặp trong production

**1. Chọn $h$ quá nhỏ khi tính đạo hàm bằng số.** Theo định nghĩa thì $h$ càng nhỏ càng đúng. Trên máy thì không, vì $f(x+h)$ và $f(x)$ trở nên giống nhau tới mức phép trừ chỉ còn lại sai số làm tròn:

```python title="h nhỏ quá thì hỏng"
import numpy as np

dung = np.cos(1.0)                      # đạo hàm đúng của sin tại 1
for h in (1e-1, 1e-3, 1e-5, 1e-8, 1e-12, 1e-15):
    trung_tam = (np.sin(1 + h) - np.sin(1 - h)) / (2 * h)
    sai = abs(trung_tam - dung)
    print(f"h = {h:.0e}   sai số cỡ 10^{np.floor(np.log10(sai)):.0f}")
```

```output
h = 1e-01   sai số cỡ 10^-4
h = 1e-03   sai số cỡ 10^-8
h = 1e-05   sai số cỡ 10^-11
h = 1e-08   sai số cỡ 10^-9
h = 1e-12   sai số cỡ 10^-5
h = 1e-15   sai số cỡ 10^-2
```

Với `float64`, $h$ khoảng $10^{-5}$ là hợp lý cho hiệu trung tâm. Với `float32` thì chỉ nên cỡ $10^{-2}$ tới $10^{-3}$. Khi kiểm tra gradient của mạng nơ-ron, hãy đổi hết sang `float64` trước.

**2. Mất chính xác khi $x$ gần 0.** `math.log(1 + 1e-17)` trả về đúng 0 vì `1 + 1e-17` đã bị làm tròn thành 1. NumPy có sẵn `np.log1p(x)` cho $\log(1 + x)$ và `np.expm1(x)` cho $e^x - 1$, cả hai chính xác với $x$ rất nhỏ. Loss trong các thư viện đều dùng chúng.

**3. Tin rằng đạo hàm bằng 0 là đã xong.** Nó có thể là cực đại, là điểm yên ngựa, hoặc chỉ là một vùng phẳng. Khi loss đứng yên, đừng vội kết luận mô hình đã học xong: sigmoid bị bão hòa cũng cho gradient gần 0.

**4. Hàm có góc nhọn.** ReLU $\max(0, x)$ không có đạo hàm tại 0. Các thư viện quy ước lấy 0 ở đó. Trong thực tế chuyện này gần như vô hại, nhưng nếu bạn kiểm tra gradient bằng số đúng tại điểm gãy thì hai kết quả sẽ lệch nhau, và đó không phải lỗi code.

## Kiểm tra hiểu bài

```quiz id="giai-tich"
[
  {
    "id": "doc-dao-ham",
    "prompt": "Loss $\\mathcal{L}(w)$ có $\\mathcal{L}'(w) = -4$ tại giá trị $w$ hiện tại. Bạn nên làm gì để loss giảm?",
    "options": [
      { "text": "Tăng $w$ một chút", "explanation": "Đúng. Đạo hàm âm nghĩa là $w$ tăng thì loss giảm, mỗi 0,01 giảm khoảng 0,04.", "correct": true },
      { "text": "Giảm $w$ một chút", "explanation": "Đi hướng này thì loss tăng, vì $f(w - h) \\approx f(w) + 4h$." },
      { "text": "Giữ nguyên vì loss đang âm", "explanation": "Con số âm là độ dốc, không phải loss." },
      { "text": "Tăng $w$ thêm đúng 4 đơn vị", "explanation": "Đạo hàm cho biết hướng và độ dốc tại chỗ, không cho biết đi bao xa thì tới đáy." }
    ]
  },
  {
    "id": "ham-hop",
    "prompt": "Đạo hàm của $\\log(1 + x^2)$ là gì?",
    "options": [
      { "text": "$\\frac{1}{1 + x^2}$", "explanation": "Bạn quên nhân với đạo hàm của lớp trong." },
      { "text": "$\\frac{2x}{1 + x^2}$", "explanation": "Đúng. Lớp ngoài cho $\\frac{1}{u}$, lớp trong cho $2x$.", "correct": true },
      { "text": "$\\frac{1}{2x}$", "explanation": "Không phải lấy đạo hàm của lớp trong rồi thay vào mẫu số." },
      { "text": "$2x \\log(1 + x^2)$", "explanation": "Đạo hàm của log là một phần u, không phải chính nó." }
    ]
  },
  {
    "id": "taylor",
    "prompt": "Với $h$ rất nhỏ, xấp xỉ nào đúng tới bậc nhất?",
    "options": [
      { "text": "$\\sqrt{1 + h} \\approx 1 + h$", "explanation": "Độ dốc của căn bậc hai tại 1 là 0,5, không phải 1." },
      { "text": "$\\sqrt{1 + h} \\approx 1 + h/2$", "explanation": "Đúng. Đạo hàm của $\\sqrt{x}$ tại 1 là $\\frac{1}{2}$.", "correct": true },
      { "text": "$e^h \\approx h$", "explanation": "Tại $h = 0$ thì $e^0 = 1$, không phải 0." },
      { "text": "$\\log(1 + h) \\approx 1 + h$", "explanation": "Tại $h = 0$ thì $\\log 1 = 0$." }
    ]
  },
  {
    "id": "mat-do",
    "prompt": "Hàm mật độ của một biến liên tục có giá trị 2,5 tại $x = 0{,}1$. Điều này có thể không?",
    "options": [
      { "text": "Không, vì xác suất không bao giờ vượt quá 1", "explanation": "Mật độ không phải xác suất. Diện tích dưới đường cong mới là xác suất." },
      { "text": "Có, miễn là tổng diện tích dưới đường cong bằng 1", "explanation": "Đúng. Phân phối đều trên đoạn dài 0,4 có mật độ đúng bằng 2,5.", "correct": true },
      { "text": "Có, nhưng chỉ khi biến nhận toàn giá trị nguyên", "explanation": "Biến liên tục nhận mọi giá trị thực." },
      { "text": "Có, và khi đó xác suất để biến đúng bằng 0,1 là 2,5", "explanation": "Xác suất tại đúng một điểm của biến liên tục bằng 0." }
    ]
  }
]
```

**Bài tập nhỏ.** Một cửa hàng bán $q = 100 - 2p$ ly mỗi ngày khi giá là $p$ nghìn đồng. Vốn mỗi ly là 10 nghìn. Tìm giá bán cho lời nhiều nhất bằng đạo hàm, rồi kiểm tra bằng code.

````solution
Lời mỗi ngày là $g(p) = (p - 10)(100 - 2p) = -2p^2 + 120p - 1000$. Đạo hàm $g'(p) = -4p + 120$ bằng 0 tại $p = 30$. Vì $g'' = -4 < 0$ nên đó là cực đại, lời $20 \times 40 = 800$ nghìn.

```python title="Kiểm tra giá bán tốt nhất"
import numpy as np


def loi(p):
    return (p - 10) * (100 - 2 * p)


p = np.arange(10, 51)
print("Giá tốt nhất:", p[loi(p).argmax()], "nghìn")
print("Tiền lời:", loi(p).max(), "nghìn")
h = 1e-5
doc = (loi(30 + h) - loi(30 - h)) / (2 * h)
print("Đạo hàm tại 30:", round(doc, 6) + 0.0)
```

```output
Giá tốt nhất: 30 nghìn
Tiền lời: 800 nghìn
Đạo hàm tại 30: 0.0
```
````

Bài tính tay: [bộ đề đạo hàm và tích phân](/problems/dao-ham-tich-phan). Bài sau mở rộng sang hàm có hàng nghìn biến, nơi đạo hàm trở thành [gradient](/lesson/dao-ham-gradient-chain-rule). Phần giải tích còn lại của trường kỹ thuật, gồm chuỗi, tích phân kép và phương trình vi phân, nằm trong [bài giải tích 2](/lesson/giai-tich-2). Để dành đọc sau cũng được.
