## Trực giác

Bịt mắt thả bạn vào một cái **bát**. Cứ bước xuống dốc, chắc chắn bạn tới đáy. Thả bạn vào một **vỉ trứng** thì khác: bước xuống dốc chỉ đưa bạn tới đáy của cái hố gần nhất, và bạn không biết hố bên cạnh có sâu hơn không.

Hàm có hình cái bát gọi là **hàm lồi** (convex function). Loss của hồi quy tuyến tính và hồi quy logistic là hàm lồi, nên chạy bao nhiêu lần cũng ra cùng một mức loss. Loss của mạng nơ-ron thì là vỉ trứng khổng lồ. Biết mình đang ở cái bát hay vỉ trứng quyết định bạn có thể tin kết quả tới đâu.

Nửa sau của bài nói về chuyện **bị ràng buộc**. Bạn có 40 mét lưới, muốn rào một mảnh vườn hình chữ nhật sao cho diện tích lớn nhất. Không có giới hạn 40 mét thì câu hỏi vô nghĩa, cứ rào to mãi. Cuộc sống toàn những bài như thế: ngân sách có hạn, tổng xác suất phải bằng 1, mô hình không được vượt quá 100 MB. Công cụ cho loại bài này tên là **nhân tử Lagrange**, và ý tưởng của nó đẹp tới mức nhìn hình là hiểu.

```video
{
  "title": "Tối ưu hóa trong toán học là gì? Tối ưu hóa lồi là gì?",
  "source": "Alpha Data",
  "youtubeId": "cGsy92GCiaY",
  "searchQuery": "Alpha Data Tối ưu hóa trong toán học là gì Tối ưu hóa lồi là gì",
  "length": "11:35",
  "lang": "vi",
  "note": "Tối ưu là gì, tối ưu lồi là gì, kể bằng tiếng Việt với ví dụ đời thường."
}
```

## Nền tảng toán học

### Tập lồi và hàm lồi

**Tập lồi:** lấy hai điểm bất kỳ trong tập, đoạn thẳng nối chúng nằm trọn trong tập. Hình tròn, hình vuông là lồi. Hình trăng khuyết thì không.

**Hàm lồi:** lấy hai điểm trên đồ thị, đoạn thẳng nối chúng (gọi là dây cung) nằm **trên hoặc chạm** đồ thị. Viết thành công thức, với mọi $\mathbf{x}, \mathbf{y} \in \mathbb{R}^d$ và mọi $t \in [0, 1]$:

$$
f\big(t\mathbf{x} + (1-t)\mathbf{y}\big) \le t f(\mathbf{x}) + (1-t) f(\mathbf{y}) \tag{1}
$$

Vế trái là đồ thị, vế phải là dây cung. Nếu hàm khả vi thì có hai cách kiểm tra dễ hơn:

- mọi tiếp tuyến nằm **dưới** đồ thị;
- với một biến: $f''(x) \ge 0$ ở mọi nơi. Với nhiều biến: ma trận Hessian nửa xác định dương ở mọi nơi.

Những hàm lồi hay gặp: $x^2$, $e^x$, $-\log x$, $\lvert x \rvert$, $\max(0, x)$, mọi chuẩn $\lVert \mathbf{x} \rVert$. Có ba phép ghép giữ được tính lồi: cộng các hàm lồi với hệ số không âm, lấy $\max$ của các hàm lồi, và thay biến bằng một biểu thức bậc nhất, $f(\mathbf{A}\mathbf{x} + \mathbf{b})$.

Dùng ba phép đó là thấy ngay MSE của hồi quy tuyến tính lồi: bình phương là lồi, thay biến bằng biểu thức bậc nhất, rồi cộng lại.

**Điều đáng giá nhất:** với hàm lồi, mọi cực tiểu địa phương đều là cực tiểu toàn cục. Lý do chỉ cần một câu: nếu còn điểm $\mathbf{y}$ thấp hơn, thì dây cung nối tới $\mathbf{y}$ đi xuống ngay từ bước đầu, mà đồ thị nằm dưới dây cung, nên điểm đang đứng không thể là cực tiểu địa phương.

### Hessian: độ cong theo mọi hướng

Hàm nhiều biến có gradient là vector đạo hàm bậc nhất. Đạo hàm bậc hai của nó là một bảng, gọi là **Hessian**:

$$
\mathbf{H}_{ij} = \frac{\partial^2 f}{\partial x_i\,\partial x_j}
\qquad \mathbf{H}: (d \times d)
$$

Thứ tự lấy đạo hàm không quan trọng nên $\mathbf{H}$ đối xứng, và mọi điều ở [bài về ma trận đối xứng](/lesson/ma-tran-doi-xung-va-svd) dùng được ngay: tất cả trị riêng dương là cái bát, có dương có âm là yên ngựa.

**Ví dụ.** $f(x, y) = x^2 + 3xy + y^2$. Đạo hàm riêng: $\frac{\partial f}{\partial x} = 2x + 3y$, $\frac{\partial f}{\partial y} = 3x + 2y$. Vậy

$$
\mathbf{H} = \begin{bmatrix} 2 & 3 \\ 3 & 2 \end{bmatrix}
\qquad \lambda_1 = 5,\; \lambda_2 = -1
$$

Gốc tọa độ có gradient bằng 0 nhưng là điểm yên ngựa. Để ý cả $x^2$ và $y^2$ đều cong lên, vậy mà đi theo đường chéo $y = -x$ thì hàm bằng $-x^2$, cong xuống. Chỉ nhìn đường chéo của Hessian là bị lừa.

### Phương pháp Newton

Khai triển Taylor bậc hai quanh điểm hiện tại $\mathbf{x}$, với $\mathbf{g}$ $(d)$ là gradient:

$$
f(\mathbf{x} + \mathbf{s}) \approx f(\mathbf{x}) + \mathbf{g}^\top\mathbf{s} + \frac{1}{2}\mathbf{s}^\top\mathbf{H}\,\mathbf{s}
$$

Đây là một cái bát, và đáy của nó tìm được ngay bằng cách cho đạo hàm theo $\mathbf{s}$ bằng $\mathbf{0}$: $\mathbf{g} + \mathbf{H}\mathbf{s} = \mathbf{0}$. Nhảy thẳng tới đó:

$$
\mathbf{x} \leftarrow \mathbf{x} - \mathbf{H}^{-1}\mathbf{g} \tag{2}
$$

So với gradient descent, bước đi được chia cho độ cong: hướng nào cong gắt thì đi ngắn, hướng nào thoai thoải thì đi dài. Không cần learning rate.

**Ví dụ.** Tìm $\sqrt{2}$ bằng cách cho $f'(x) = x^2 - 2$ về 0. Công thức thành $x \leftarrow x - \frac{x^2 - 2}{2x}$. Từ $x = 1{,}5$: bước một được 1,41667, bước hai được 1,4142157. Số chữ số đúng **nhân đôi** sau mỗi bước.

Vậy sao không dùng Newton cho mạng nơ-ron? Vì với $d$ tham số, Hessian có $d^2$ ô. Mô hình một triệu tham số cần một nghìn tỉ ô. Các optimizer như Adam chỉ giữ một ước lượng độ cong rất thô cho từng tham số.

### Nhân tử Lagrange

Bài toán: làm $f(\mathbf{x})$ nhỏ nhất, với điều kiện $g(\mathbf{x}) = 0$.

Hãy nhìn bản đồ đường đồng mức của $f$, và vẽ đường cong $g = 0$ lên đó. Bạn chỉ được đi trên đường cong. Khi nào thì không đi xuống thấp hơn được nữa? Khi đường cong **chạm** một đường đồng mức mà không cắt qua. Hai đường tiếp xúc nhau thì hai gradient, vốn vuông góc với chúng, phải cùng phương:

$$
\nabla f(\mathbf{x}) = \lambda\,\nabla g(\mathbf{x})
\qquad
g(\mathbf{x}) = 0 \tag{3}
$$

Số $\lambda$ gọi là **nhân tử Lagrange**. Cách viết gọn là đặt $L(\mathbf{x}, \lambda) = f(\mathbf{x}) - \lambda\,g(\mathbf{x})$ rồi cho mọi đạo hàm riêng của $L$ bằng 0.

**Mảnh vườn 40 mét lưới.** Làm $f(x, y) = xy$ lớn nhất, với $g(x, y) = 2x + 2y - 40 = 0$.

$$
\begin{aligned}
\nabla f = (y, x), \quad \nabla g = (2, 2)
&\;\Rightarrow\; y = 2\lambda, \; x = 2\lambda \;\Rightarrow\; x = y \\
2x + 2x = 40 &\;\Rightarrow\; x = y = 10, \; \lambda = 5
\end{aligned}
$$

Vườn hình vuông 10 × 10, diện tích 100 mét vuông. Còn $\lambda = 5$ có ý nghĩa rất thực tế: **thêm 1 mét lưới thì diện tích tăng khoảng 5 mét vuông**. Nó là cái giá của ràng buộc, và nếu lưới bán rẻ hơn giá trị 5 mét vuông đất thì bạn nên mua thêm.

### Ràng buộc bất đẳng thức và điều kiện KKT

Khi điều kiện là $g(\mathbf{x}) \le 0$, có hai khả năng:

- đáy tự do của $f$ đã nằm trong vùng cho phép: ràng buộc vô dụng, $\lambda = 0$;
- đáy tự do nằm ngoài: lời giải nằm sát biên, $g(\mathbf{x}) = 0$ và $\lambda > 0$.

Gộp cả hai lại, với $L = f + \lambda g$, ta có **điều kiện KKT**. Dấu trừ ở mục trước nay thành dấu cộng: khi $g = 0$ thì viết dấu nào cũng được vì $\lambda$ âm hay dương tùy ý, còn khi $g \le 0$ thì viết dấu cộng để $\lambda$ không bao giờ âm.

$$
\nabla f + \lambda\,\nabla g = \mathbf{0}
\qquad
g(\mathbf{x}) \le 0
\qquad
\lambda \ge 0
\qquad
\lambda\,g(\mathbf{x}) = 0
$$

Dòng cuối nói rằng ít nhất một trong hai phải bằng 0. Với bài toán lồi thông thường, bốn điều kiện này là cần và đủ.

Bạn sẽ gặp lại KKT ở hai mô hình của module sau. [Hồi quy ridge](/lesson/overfitting-va-danh-gia-mo-hinh) tìm nơi $\text{MSE} + \lambda\lVert\mathbf{w}\rVert^2$ nhỏ nhất. Đó cũng chính là tìm MSE nhỏ nhất với điều kiện $\lVert\mathbf{w}\rVert^2 \le c$, và mỗi mức giới hạn $c$ ứng với một $\lambda$. [SVM](/lesson/knn-naive-bayes-svm) thì dùng dòng cuối: phần lớn điểm dữ liệu có $\lambda = 0$ và chẳng ảnh hưởng gì, chỉ vài điểm chạm biên quyết định lời giải.

## Trực quan hóa và video

![Ba hình. Trái: hàm lồi, dây cung nằm trên đồ thị. Giữa: hàm không lồi, dây cung cắt qua đồ thị, có hai hố nông sâu khác nhau. Phải: các đường đồng mức của diện tích xy và đường ràng buộc x + y = 20, hai đường tiếp xúc nhau tại (10, 10), nơi hai gradient cùng phương.](/images/ham-loi-va-lagrange.svg)

Ở hình phải, thử tưởng tượng bạn đi dọc theo đường ràng buộc từ góc trên bên trái. Mỗi lần cắt qua một đường đồng mức là diện tích tăng lên một nấc. Tới $(10, 10)$ thì đường ràng buộc chỉ còn chạm chứ không cắt nữa, đi tiếp là bắt đầu giảm.

```video
{
  "title": "Convex Functions - Explained",
  "source": "DataMListic",
  "youtubeId": "LohbRSjnBRQ",
  "searchQuery": "DataMListic Convex Functions - Explained",
  "length": "9:44",
  "lang": "en",
  "note": "Ba định nghĩa của hàm lồi và vì sao chúng tương đương."
}
```

```video
{
  "title": "Giải tích 3.5 Cực trị Có điều kiện: Phương pháp Nhân tử Lagrange - Cực trị Hàm nhiều biến",
  "source": "Eureka! Uni",
  "youtubeId": "QSjU9z9YT-0",
  "searchQuery": "Eureka Uni Giải tích 3.5 Cực trị Có điều kiện: Phương pháp Nhân tử Lagrange - Cực trị Hàm nhiều biến",
  "length": "10:24",
  "lang": "vi",
  "note": "Nhân tử Lagrange theo chương trình đại học Việt Nam, giải mẫu từ đầu tới cuối."
}
```

```video
{
  "title": "Understanding Lagrange Multipliers Visually",
  "source": "Serpentine Integral",
  "youtubeId": "5A39Ht9Wcu0",
  "searchQuery": "Serpentine Integral Understanding Lagrange Multipliers Visually",
  "length": "13:18",
  "lang": "en",
  "note": "Nhìn hai gradient cùng phương trên bản đồ đường đồng mức."
}
```

```video
{
  "title": "Visually Explained: Newton's Method in Optimization",
  "source": "Visually Explained",
  "youtubeId": "W7S94pq5Xuo",
  "searchQuery": "Visually Explained Visually Explained: Newton's Method in Optimization",
  "length": "11:26",
  "lang": "en",
  "note": "Phương pháp Newton bằng hình: thay hàm bằng parabol rồi nhảy tới đáy."
}
```

```video
{
  "title": "The Karush–Kuhn–Tucker (KKT) Conditions and the Interior Point Method for Convex Optimization",
  "source": "Visually Explained",
  "youtubeId": "uh1Dk68cfWs",
  "searchQuery": "Visually Explained The Karush–Kuhn–Tucker (KKT) Conditions and the Interior Point Method for Convex Optimization",
  "length": "21:58",
  "lang": "en",
  "note": "Điều kiện KKT, xem khi bạn muốn đi sâu hơn."
}
```

```video
{
  "title": "What Is Mathematical Optimization?",
  "source": "Visually Explained",
  "youtubeId": "AM6BY4btj-M",
  "searchQuery": "Visually Explained What Is Mathematical Optimization",
  "length": "11:35",
  "lang": "en",
  "note": "Bức tranh chung của tối ưu toán học, từ bài toán tuyến tính tới bài toán lồi."
}
```

## Code thực hành

### Newton so với gradient descent

```python title="Cùng một bài, hai cách đi"
import numpy as np


def f(x):                            # cái bát dẹt: 0.5 (x^2 + 50 y^2)
    return 0.5 * (x[0] ** 2 + 50 * x[1] ** 2)


def grad(x):                         # (2,)
    return np.array([x[0], 50 * x[1]])


H = np.array([[1.0, 0.0], [0.0, 50.0]])     # Hessian (2, 2)

x = np.array([10.0, 1.0])
for buoc in range(1000):
    if f(x) < 1e-6:
        break
    x = x - 0.035 * grad(x)                 # learning rate chọn khá tốt
print("Gradient descent:", buoc, "bước")

x = np.array([10.0, 1.0])
x = x - np.linalg.solve(H, grad(x))         # không tính nghịch đảo
print("Newton: 1 bước, f =", f(x))
```

```output
Gradient descent: 249 bước
Newton: 1 bước, f = 0.0
```

Hàm bậc hai thì Newton tới đích trong đúng một bước, vì xấp xỉ bậc hai chính là hàm đó. Gradient descent thì phải chọn learning rate nhỏ để hướng dốc không văng, nên hướng thoải đi rất chậm.

### Lagrange bằng tay và bằng thư viện

```python title="Chia ngân sách quảng cáo"
import numpy as np
from scipy.optimize import minimize

# Lợi nhuận mỗi kênh: a_i * log(1 + x_i). Tổng tiền: 100 triệu.
a = np.array([30.0, 20.0, 10.0])
tong = 100.0


def am_loi_nhuan(x):                        # minimize chỉ biết tìm nhỏ nhất
    return -(a * np.log1p(x)).sum()


kq = minimize(
    am_loi_nhuan, x0=np.full(3, tong / 3), bounds=[(0, None)] * 3,
    constraints={"type": "eq", "fun": lambda x: x.sum() - tong},
)
print("SciPy:   ", kq.x.round(1))

# Lagrange: a_i / (1 + x_i) = lam với mọi kênh, nên 1 + x_i = a_i / lam
lam = a.sum() / (tong + 3)
print("Bằng tay:", (a / lam - 1).round(1))
print("lambda =", round(lam, 3), "lợi nhuận tăng khi thêm 1 triệu")
```

```output
SciPy:    [50.5 33.3 16.2]
Bằng tay: [50.5 33.3 16.2]
lambda = 0.583 lợi nhuận tăng khi thêm 1 triệu
```

Điều kiện Lagrange ở đây đọc thành lời rất hợp lý: **chia tiền sao cho đồng cuối cùng ở kênh nào cũng đem lại lợi như nhau**. Nếu kênh này còn lợi hơn kênh kia thì phải chuyển tiền sang.

## Bẫy thường gặp trong production

**1. Newton chạy tới điểm yên ngựa hoặc cực đại.** Công thức (2) chỉ tìm chỗ gradient bằng 0, không quan tâm đó là đáy hay đỉnh. Khi Hessian có trị riêng âm, bước Newton có thể đi **lên**. Các thư viện dùng bản có bảo vệ: giới hạn độ dài bước, hoặc cộng thêm $\epsilon\mathbf{I}$ vào Hessian. Đừng tự viết Newton trần cho hàm không lồi.

**2. `success=True` không có nghĩa là tốt nhất.** SciPy báo thành công khi tìm được một cực tiểu **địa phương**. Với hàm không lồi, hãy chạy từ nhiều điểm xuất phát rồi so giá trị hàm:

```python title="Hai điểm xuất phát, hai kết quả"
import numpy as np
from scipy.optimize import minimize


def vi_trung(x):
    return (x[0] ** 2 - 1) ** 2 + 0.3 * x[0]


for x0 in (2.0, -2.0):
    kq = minimize(vi_trung, [x0])
    print(f"Từ {x0:4}: x = {kq.x[0]:.2f}, f = {kq.fun:.3f}, {kq.success}")
```

```output
Từ  2.0: x = 0.96, f = 0.294, True
Từ -2.0: x = -1.04, f = -0.305, True
```

**3. Ép ràng buộc bằng cách cắt sau khi giải.** Muốn xác suất cộng lại bằng 1 mà chỉ cắt về đoạn $[0, 1]$ rồi thôi thì tổng không còn đúng. Hãy đổi biến để ràng buộc tự động thỏa: dùng softmax cho xác suất, $e^x$ cho số dương. Cách này đơn giản và hợp với gradient descent hơn nhiều so với giải bài toán có ràng buộc.

## Kiểm tra hiểu bài

```quiz id="loi-lagrange"
[
  {
    "id": "ham-loi",
    "prompt": "Hàm nào dưới đây KHÔNG lồi trên toàn trục số?",
    "options": [
      { "text": "$x^2 + e^x$", "explanation": "Tổng của hai hàm lồi thì lồi." },
      { "text": "$\\max(x, -2x)$", "explanation": "max của các hàm bậc nhất luôn lồi." },
      { "text": "$x^3$", "explanation": "Đúng. $f''(x) = 6x$ âm khi $x < 0$, nên phần bên trái cong xuống.", "correct": true },
      { "text": "$\\lvert x - 5 \\rvert$", "explanation": "Trị tuyệt đối của biểu thức bậc nhất là lồi, dù có góc nhọn." }
    ]
  },
  {
    "id": "hai-lan-chay",
    "prompt": "Hồi quy logistic chạy từ hai điểm khởi tạo khác nhau, hội tụ xong cho hai giá trị loss khác nhau rõ rệt. Giải thích hợp lý nhất?",
    "options": [
      { "text": "Bình thường, vì loss có nhiều cực tiểu địa phương", "explanation": "Loss của hồi quy logistic là hàm lồi, không có cực tiểu địa phương giả." },
      { "text": "Ít nhất một lần chưa hội tụ thật hoặc có lỗi trong code", "explanation": "Đúng. Với hàm lồi, hai lần chạy đúng phải cho cùng một loss.", "correct": true },
      { "text": "Do dữ liệu có nhiễu", "explanation": "Nhiễu nằm trong dữ liệu, cả hai lần dùng chung dữ liệu đó." },
      { "text": "Vì hàm sigmoid không lồi", "explanation": "Đúng là sigmoid không lồi, nhưng cross-entropy ghép với nó thì lồi." }
    ]
  },
  {
    "id": "y-nghia-lambda",
    "prompt": "Tối ưu lợi nhuận với ngân sách 100 triệu cho $\\lambda = 0{,}58$ (tính bằng triệu lợi nhuận trên triệu chi). Nên làm gì nếu được vay thêm 1 triệu với chi phí 0,2 triệu?",
    "options": [
      { "text": "Nên vay, vì lợi nhuận tăng khoảng 0,58 triệu, nhiều hơn chi phí 0,2 triệu", "explanation": "Đúng. Nhân tử Lagrange là giá trị của việc nới ràng buộc thêm một đơn vị.", "correct": true },
      { "text": "Không nên, vì điểm tối ưu nghĩa là không cách nào lời thêm được nữa", "explanation": "Tối ưu trong ngân sách cũ. Nới ngân sách thì có điểm tốt hơn." },
      { "text": "Chưa kết luận được, vì $\\lambda$ chỉ là biến phụ để giải bài toán", "explanation": "$\\lambda$ chính là thông tin đang cần." },
      { "text": "Nên vay càng nhiều càng tốt, vì triệu nào cũng lời thêm 0,38 triệu", "explanation": "$\\lambda$ chỉ đúng gần mức hiện tại và giảm dần khi ngân sách tăng." }
    ]
  },
  {
    "id": "kkt-khong-chat",
    "prompt": "Lời giải của bài toán có ràng buộc $g(\\mathbf{x}) \\le 0$ thỏa $g(\\mathbf{x}^*) = -3$. Nhân tử $\\lambda$ bằng bao nhiêu?",
    "options": [
      { "text": "3", "explanation": "$\\lambda$ không phải khoảng cách tới biên." },
      { "text": "0", "explanation": "Đúng. Từ $\\lambda\\,g = 0$ và $g \\ne 0$. Ràng buộc còn dư nên không ảnh hưởng tới lời giải.", "correct": true },
      { "text": "Số âm", "explanation": "KKT yêu cầu $\\lambda \\ge 0$." },
      { "text": "Không xác định được", "explanation": "Điều kiện bù trừ cho biết chính xác giá trị này." }
    ]
  }
]
```

**Bài tập nhỏ.** Tung xúc xắc $K$ mặt với xác suất $p_1, \dots, p_K$ cộng lại bằng 1. Chứng minh entropy $H = -\sum_i p_i \log p_i$ lớn nhất khi mọi mặt có xác suất bằng nhau, rồi kiểm tra bằng code với $K = 6$.

````solution
Đặt $L = -\sum_i p_i \log p_i - \lambda\left(\sum_i p_i - 1\right)$. Đạo hàm theo $p_i$:

$$
-\log p_i - 1 - \lambda = 0 \quad\Rightarrow\quad p_i = e^{-1-\lambda}
$$

Vế phải không phụ thuộc $i$, nên mọi $p_i$ bằng nhau và bằng $1/K$. Hàm $-p\log p$ có đạo hàm bậc hai $-1/p < 0$, tức là hàm lõm, nên điểm tìm được là lớn nhất toàn cục.

```python title="Entropy lớn nhất khi đều nhau"
import numpy as np

rng = np.random.default_rng(0)
P = rng.dirichlet(np.ones(6), size=100_000)   # 100.000 xúc xắc
H = -(P * np.log(P)).sum(axis=1)
print("Lớn nhất trong 100.000 lần thử:", H.max().round(4))
print("Xúc xắc đều, log 6 =          ", np.log(6).round(4))
```

```output
Lớn nhất trong 100.000 lần thử: 1.7894
Xúc xắc đều, log 6 =           1.7918
```
````

Có thêm bài ở [bộ đề hàm lồi và Lagrange](/problems/ham-loi-lagrange). Bài sau đem tất cả vào thực tế: [gradient descent và các biến thể](/lesson/toi-uu-voi-gradient-descent). Khi nào muốn hiểu vì sao nhân tử Lagrange lại là một cái giá, hãy đọc bài đào sâu về [quy hoạch tuyến tính và đối ngẫu](/lesson/quy-hoach-tuyen-tinh-va-doi-ngau).
