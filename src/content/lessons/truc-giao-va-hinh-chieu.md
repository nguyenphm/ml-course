## Trực giác

Bạn đứng giữa cánh đồng, trước mặt là một con đường thẳng. Đi hướng nào để ra tới đường nhanh nhất? Đi **vuông góc** với con đường. Ai cũng biết điều này mà không cần chứng minh, và cả bài học này chỉ là câu trả lời đó, phát biểu cho không gian nhiều chiều.

Bây giờ nhìn sang một việc của ML. Bạn cân một túi gạo ba lần, được 5,1 kg, 4,9 kg và 5,3 kg. Túi gạo nặng $m$ thì phải có $m = 5{,}1$ và $m = 4{,}9$ và $m = 5{,}3$. Hệ ba phương trình một ẩn, vô nghiệm. Nhưng không ai bó tay cả, ta lấy trung bình 5,1.

Vì sao lại là trung bình? Coi ba lần cân là một điểm $\mathbf{b} = (5{,}1;\ 4{,}9;\ 5{,}3)$ trong không gian ba chiều. Những điểm "hợp lý" là $(m, m, m)$, nằm trên một đường thẳng. Điểm $\mathbf{b}$ không nằm trên đường đó, nên ta tìm điểm **gần nhất** trên đường. Đi vuông góc xuống, và bạn sẽ chạm đúng $(5{,}1;\ 5{,}1;\ 5{,}1)$.

Hồi quy tuyến tính làm y hệt như vậy, chỉ là thay đường thẳng bằng một mặt phẳng nhiều chiều. Dữ liệu thật có nhiễu nên hệ phương trình gần như luôn vô nghiệm, và ta phải đi tìm điểm gần nhất.

```video
{
  "title": "Orthogonal Projection of Vectors | Linear Algebra",
  "source": "Wrath of Math",
  "youtubeId": "7-QZVtxa7gk",
  "searchQuery": "Wrath of Math Orthogonal Projection of Vectors Linear Algebra",
  "length": "10:09",
  "lang": "en",
  "note": "Hình chiếu vuông góc của một vector lên vector khác, dựng từng bước."
}
```

## Nền tảng toán học

### Vuông góc nghĩa là tích vô hướng bằng 0

Hai vector $\mathbf{a}, \mathbf{b} \in \mathbb{R}^n$ **trực giao** (orthogonal, tức vuông góc) khi

$$
\mathbf{a}^\top \mathbf{b} = \sum_{i=1}^{n} a_i b_i = 0
$$

Lý do là định lý Pythagore. Khai triển $\lVert \mathbf{a} + \mathbf{b} \rVert^2 = \lVert \mathbf{a} \rVert^2 + 2\,\mathbf{a}^\top\mathbf{b} + \lVert \mathbf{b} \rVert^2$. Tam giác có góc vuông khi số hạng ở giữa biến mất.

Ví dụ $(1, 2)$ và $(4, -2)$ vuông góc vì $4 - 4 = 0$.

### Chiếu lên một đường thẳng

Cho vector $\mathbf{a}$ chỉ hướng của đường thẳng, và điểm $\mathbf{b}$. Hình chiếu $\mathbf{p}$ nằm trên đường nên $\mathbf{p} = c\,\mathbf{a}$ với một số $c$ nào đó. Đoạn nối $\mathbf{b} - c\,\mathbf{a}$ phải vuông góc với $\mathbf{a}$:

$$
\mathbf{a}^\top(\mathbf{b} - c\,\mathbf{a}) = 0
\quad\Rightarrow\quad
c = \frac{\mathbf{a}^\top\mathbf{b}}{\mathbf{a}^\top\mathbf{a}}
\quad\Rightarrow\quad
\mathbf{p} = \frac{\mathbf{a}^\top\mathbf{b}}{\mathbf{a}^\top\mathbf{a}}\,\mathbf{a}
$$

Cả $\mathbf{a}$, $\mathbf{b}$, $\mathbf{p}$ đều có shape $(n)$, còn $c$ là vô hướng.

Thử với ba lần cân: $\mathbf{a} = (1, 1, 1)$, nên $\mathbf{a}^\top\mathbf{b} = 15{,}3$ và $\mathbf{a}^\top\mathbf{a} = 3$, được $c = 5{,}1$. **Trung bình cộng chính là một phép chiếu.**

Nếu $\mathbf{a}$ có độ dài 1 thì mẫu số biến mất, còn $\mathbf{p} = (\mathbf{a}^\top\mathbf{b})\,\mathbf{a}$. Đó là lý do người ta thích vector đơn vị.

### Chiếu lên cả một không gian

Giờ có $d$ vector cột xếp thành ma trận $\mathbf{A}$ $(n \times d)$. Ta tìm tổ hợp $\mathbf{A}\hat{\mathbf{x}}$ gần $\mathbf{b}$ nhất. Lập luận cũ dùng lại được nguyên vẹn: phần dư $\mathbf{b} - \mathbf{A}\hat{\mathbf{x}}$ phải vuông góc với **mọi** cột của $\mathbf{A}$. Gom $d$ điều kiện đó thành một dòng:

$$
\mathbf{A}^\top(\mathbf{b} - \mathbf{A}\hat{\mathbf{x}}) = \mathbf{0}
\quad\Longleftrightarrow\quad
\mathbf{A}^\top\mathbf{A}\,\hat{\mathbf{x}} = \mathbf{A}^\top\mathbf{b} \tag{1}
$$

Phương trình (1) gọi là **phương trình chuẩn** (normal equation). Kiểm tra shape: $\mathbf{A}^\top\mathbf{A}$ là $(d \times d)$, $\hat{\mathbf{x}}$ là $(d)$, $\mathbf{A}^\top\mathbf{b}$ là $(d)$. Từ một hệ vô nghiệm $n$ phương trình, ta có hệ $d$ phương trình $d$ ẩn, và nó có đúng một nghiệm khi các cột của $\mathbf{A}$ độc lập tuyến tính.

Điểm gần nhất tìm được là $\mathbf{p} = \mathbf{A}\hat{\mathbf{x}}$. Thay $\hat{\mathbf{x}}$ vào:

$$
\mathbf{p} = \underbrace{\mathbf{A}(\mathbf{A}^\top\mathbf{A})^{-1}\mathbf{A}^\top}_{\mathbf{P}}\,\mathbf{b}
$$

$\mathbf{P}$ $(n \times n)$ là **ma trận chiếu**. Nó có hai tính chất dễ kiểm tra: $\mathbf{P}^2 = \mathbf{P}$, vì chiếu xong chiếu nữa thì vẫn ở đó, và $\mathbf{P}^\top = \mathbf{P}$.

### Cơ sở trực chuẩn

Các vector $\mathbf{q}_1, \dots, \mathbf{q}_d$ là **trực chuẩn** (orthonormal) nếu đôi một vuông góc và mỗi cái dài đúng 1. Xếp chúng làm cột của $\mathbf{Q}$ $(n \times d)$ thì cả hai điều đó gói trong một dòng:

$$
\mathbf{Q}^\top\mathbf{Q} = \mathbf{I}
$$

Với cơ sở như vậy, mọi thứ trở nên rẻ. Tọa độ của $\mathbf{b}$ theo hướng $\mathbf{q}_i$ chỉ là $\mathbf{q}_i^\top\mathbf{b}$, không phải giải hệ nào. Phép chiếu còn $\mathbf{P} = \mathbf{Q}\mathbf{Q}^\top$.

Khi $\mathbf{Q}$ vuông $(n \times n)$, nó gọi là **ma trận trực giao**, và $\mathbf{Q}^{-1} = \mathbf{Q}^\top$. Nhân với nó là xoay hoặc lật, không làm đổi độ dài:

$$
\lVert \mathbf{Q}\mathbf{x} \rVert^2 = \mathbf{x}^\top\mathbf{Q}^\top\mathbf{Q}\mathbf{x} = \lVert \mathbf{x} \rVert^2
$$

Tính chất này được dùng khi khởi tạo mạng nơ-ron sâu: tín hiệu đi qua trăm lớp mà không phình to hay teo mất.

### Gram–Schmidt: biến cơ sở bất kỳ thành trực chuẩn

Ý tưởng rất tự nhiên. Lấy vector đầu, chỉnh độ dài về 1. Lấy vector thứ hai, **bỏ đi phần nằm theo hướng vector đầu**, rồi chỉnh độ dài. Vector thứ ba thì bỏ phần theo cả hai hướng trước, và cứ thế tiếp:

$$
\mathbf{u}_k = \mathbf{a}_k - \sum_{i=1}^{k-1} (\mathbf{q}_i^\top\mathbf{a}_k)\,\mathbf{q}_i
\qquad
\mathbf{q}_k = \frac{\mathbf{u}_k}{\lVert \mathbf{u}_k \rVert}
$$

Làm tay với $\mathbf{a}_1 = (3, 4)$ và $\mathbf{a}_2 = (5, 0)$:

- $\mathbf{q}_1 = (0{,}6;\ 0{,}8)$ vì $\lVert \mathbf{a}_1 \rVert = 5$.
- $\mathbf{q}_1^\top\mathbf{a}_2 = 3$, nên $\mathbf{u}_2 = (5, 0) - 3(0{,}6;\ 0{,}8) = (3{,}2;\ -2{,}4)$.
- $\lVert \mathbf{u}_2 \rVert = 4$, nên $\mathbf{q}_2 = (0{,}8;\ -0{,}6)$. Kiểm tra: $0{,}48 - 0{,}48 = 0$, đúng là vuông góc.

Ghi lại các hệ số đã dùng, ta được phân tích **QR**: $\mathbf{A} = \mathbf{Q}\mathbf{R}$, với $\mathbf{R}$ $(d \times d)$ là ma trận tam giác trên. Thay vào phương trình chuẩn thì nó gọn lại thành

$$
\mathbf{R}\,\hat{\mathbf{x}} = \mathbf{Q}^\top\mathbf{b}
$$

và giải bằng thế ngược. Các thư viện giải bình phương tối thiểu theo cách này hoặc bằng SVD, chứ không tính $\mathbf{A}^\top\mathbf{A}$.

## Trực quan hóa và video

![Trái: vector b nằm ngoài mặt phẳng tạo bởi các cột của A, hình chiếu p nằm trong mặt phẳng, đoạn nối b với p vuông góc với mặt phẳng. Phải: ba lần cân và đường ngang tại trung bình 5,1, các đoạn dọc là phần dư.](/images/hinh-chieu-len-mat-phang.svg)

Hai hình nói cùng một chuyện. Bên trái, mỗi **trục** là một mẫu dữ liệu và ta thấy phép chiếu. Bên phải, mỗi **chấm** là một mẫu và ta thấy các phần dư. Phần dư bên phải ghép lại thành đúng đoạn nét đứt bên trái.

Trong bài [hồi quy tuyến tính](/lesson/hoi-quy-tuyen-tinh) bạn sẽ gặp lại phương trình (1) với tên khác: $\mathbf{A}$ là bảng dữ liệu $\mathbf{X}$, $\mathbf{b}$ là đáp án $\mathbf{y}$, và $\hat{\mathbf{x}}$ là bộ trọng số.

```video
{
  "title": "Trực giao hóa Gram-Schmidt",
  "source": "Cuong Nguyen",
  "youtubeId": "av4LlsDilmM",
  "searchQuery": "Cuong Nguyen Trực giao hóa Gram-Schmidt",
  "length": "6:39",
  "lang": "vi",
  "note": "Quy trình Gram–Schmidt trong sáu phút, làm trên ví dụ số."
}
```

```video
{
  "title": "[LÝ THUYẾT] BÌNH PHƯƠNG TỐI THIỂU",
  "source": "Nguyễn Đức Ngà (Math for Students)",
  "youtubeId": "kjLP8vYyTXQ",
  "searchQuery": "Nguyễn Đức Ngà (Math for Students) [LÝ THUYẾT] BÌNH PHƯƠNG TỐI THIỂU",
  "length": "10:20",
  "lang": "vi",
  "note": "Bình phương tối thiểu nhìn từ đại số tuyến tính."
}
```

```video
{
  "title": "Projection into Subspaces",
  "source": "MIT OpenCourseWare",
  "youtubeId": "t-n4a18AW08",
  "searchQuery": "MIT OpenCourseWare Projection into Subspaces",
  "length": "9:51",
  "lang": "en",
  "note": "Một bài tập mẫu của MIT: chiếu lên không gian con, tính tay tới đáp số."
}
```

```video
{
  "title": "16. Projection Matrices and Least Squares",
  "source": "MIT OpenCourseWare",
  "youtubeId": "osh80YCg_GM",
  "searchQuery": "MIT OpenCourseWare 16. Projection Matrices and Least Squares",
  "length": "48:05",
  "lang": "en",
  "note": "Bài giảng đầy đủ của Gilbert Strang về ma trận chiếu và bình phương tối thiểu."
}
```

## Code thực hành

### Chiếu và kiểm tra bằng số

```python title="Chiếu lên không gian cột"
import numpy as np

A = np.array([[1, 0], [1, 1], [1, 2], [1, 3]], dtype=float)  # (4, 2)
b = np.array([1.0, 2.0, 2.0, 4.0])                           # (4,)

x_hat = np.linalg.solve(A.T @ A, A.T @ b)     # phương trình chuẩn
p = A @ x_hat                                 # hình chiếu của b
du = b - p                                    # phần dư
print("x_hat:", x_hat.round(3))
print("A^T (b - p):", (A.T @ du).round(10) + 0.0)

P = A @ np.linalg.inv(A.T @ A) @ A.T          # ma trận chiếu (4, 4)
print("P P = P:", np.allclose(P @ P, P), "| P^T = P:", np.allclose(P.T, P))
print("Pythagore:", np.isclose(b @ b, p @ p + du @ du))
```

```output
x_hat: [0.9 0.9]
A^T (b - p): [0. 0.]
P P = P: True | P^T = P: True
Pythagore: True
```

### Gram–Schmidt từ đầu

```python title="Tự viết phân tích QR"
import numpy as np


def gram_schmidt(A: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Phân tích A = QR. A: (n, d), cột độc lập. Q: (n, d), R: (d, d)."""
    n, d = A.shape
    Q, R = np.zeros((n, d)), np.zeros((d, d))
    for k in range(d):
        u = A[:, k].astype(float)
        for i in range(k):
            R[i, k] = Q[:, i] @ u          # phần của u theo hướng q_i
            u = u - R[i, k] * Q[:, i]      # bỏ phần đó đi
        R[k, k] = np.linalg.norm(u)
        Q[:, k] = u / R[k, k]
    return Q, R


Q, R = gram_schmidt(np.array([[3.0, 5.0], [4.0, 0.0]]))
print(Q.round(3))
print(R.round(3))

# Dùng QR để giải bình phương tối thiểu, so với hàm có sẵn
A = np.array([[1, 0], [1, 1], [1, 2], [1, 3]], dtype=float)
b = np.array([1.0, 2.0, 2.0, 4.0])
Q, R = gram_schmidt(A)
print("QR:   ", np.linalg.solve(R, Q.T @ b).round(3))
print("lstsq:", np.linalg.lstsq(A, b)[0].round(3))
```

```output
[[ 0.6  0.8]
 [ 0.8 -0.6]]
[[5. 3.]
 [0. 4.]]
QR:    [0.9 0.9]
lstsq: [0.9 0.9]
```

Trong vòng lặp, `R[i, k]` được tính từ `u` đã trừ dần chứ không phải từ cột gốc. Về lý thuyết hai cách như nhau. Trên máy thì cách này, gọi là Gram–Schmidt **cải tiến**, giữ được độ vuông góc tốt hơn hẳn.

## Bẫy thường gặp trong production

**1. Dùng thẳng phương trình chuẩn cho dữ liệu xấu.** Nhân $\mathbf{A}^\top\mathbf{A}$ làm số điều kiện bị **bình phương**. Dữ liệu có số điều kiện $10^8$ thì $\mathbf{A}^\top\mathbf{A}$ lên tới $10^{16}$, hết sạch độ chính xác của `float64`. Hãy gọi `np.linalg.lstsq` hoặc để scikit-learn lo:

```python title="Phương trình chuẩn mất chính xác trước lstsq"
import numpy as np

t = np.linspace(0, 1, 50)
A = np.vander(t, 12, increasing=True)      # các cột 1, t, t^2, ..., t^11
x = np.ones(12)
b = A @ x                                  # nghiệm đúng là toàn số 1

loi_chuan = np.abs(np.linalg.solve(A.T @ A, A.T @ b) - x).max()
loi_lstsq = np.abs(np.linalg.lstsq(A, b)[0] - x).max()
print(f"cond(A)     cỡ 10^{np.log10(np.linalg.cond(A)):.0f}")
print("phương trình chuẩn sai quá 1%:", loi_chuan > 0.01)
print("lstsq sai dưới 0,001%:        ", loi_lstsq < 1e-5)
```

```output
cond(A)     cỡ 10^8
phương trình chuẩn sai quá 1%: True
lstsq sai dưới 0,001%:         True
```

**2. Quên cột hằng.** Không có cột toàn số 1 thì đường hồi quy bị ép đi qua gốc tọa độ. Hệ quả dễ kiểm tra: phần dư không còn tổng bằng 0, vì điều kiện "vuông góc với cột toàn số 1" đã biến mất. Thấy trung bình phần dư trên tập huấn luyện khác 0 rõ rệt thì nghĩ tới lỗi này đầu tiên.

**3. Tưởng phần dư trung bình bằng 0 là mô hình tốt.** Có cột hằng thì phần dư trên tập huấn luyện **luôn** có trung bình bằng 0, kể cả khi mô hình sai bét. Đó là hệ quả của phép chiếu, không phải bằng chứng chất lượng. Phải nhìn phần dư theo từng nhóm, hoặc trên dữ liệu mới.

**4. Chia cho độ dài gần bằng 0.** Chuẩn hóa embedding bằng `v / np.linalg.norm(v)` sẽ ra `nan` khi gặp vector toàn 0, ví dụ câu rỗng. Một dòng `nan` lọt vào cơ sở dữ liệu vector có thể làm hỏng cả kết quả tìm kiếm. Hãy chia cho `max(norm, 1e-12)`.

## Kiểm tra hiểu bài

```quiz id="truc-giao"
[
  {
    "id": "chieu-don-vi",
    "prompt": "$\\mathbf{q} = (0{,}6;\\ 0{,}8)$ và $\\mathbf{b} = (5, 10)$. Hình chiếu của $\\mathbf{b}$ lên hướng $\\mathbf{q}$ là gì?",
    "options": [
      { "text": "11", "explanation": "Đó là $\\mathbf{q}^\\top\\mathbf{b}$, độ dài của hình chiếu. Hình chiếu là một vector." },
      { "text": "$(6{,}6;\\ 8{,}8)$", "explanation": "Đúng. $\\mathbf{q}$ đã dài 1 nên lấy $11\\,\\mathbf{q}$.", "correct": true },
      { "text": "$(3;\\ 8)$", "explanation": "Đó là nhân từng phần tử, không phải phép chiếu." },
      { "text": "$(55;\\ 110)$", "explanation": "Bạn đã nhân 11 với $\\mathbf{b}$ thay vì với $\\mathbf{q}$." }
    ]
  },
  {
    "id": "phan-du",
    "prompt": "Sau khi giải bình phương tối thiểu, phần dư luôn có tính chất nào?",
    "options": [
      { "text": "Bằng $\\mathbf{0}$ ở mọi phần tử", "explanation": "Chỉ đúng khi hệ có nghiệm chính xác." },
      { "text": "Vuông góc với $\\mathbf{b}$", "explanation": "Phần dư là một phần của $\\mathbf{b}$, nhìn chung không vuông góc với nó." },
      { "text": "Vuông góc với mọi cột của $\\mathbf{A}$", "explanation": "Đúng. Đó chính là phương trình chuẩn. Nếu còn thành phần theo một cột nào thì vẫn cải thiện được.", "correct": true },
      { "text": "Có mọi phần tử bằng nhau và khác 0", "explanation": "Không có lý do gì để các phần dư bằng nhau." }
    ]
  },
  {
    "id": "chieu-hai-lan",
    "prompt": "Vì sao $\\mathbf{P}^2 = \\mathbf{P}$ với mọi ma trận chiếu?",
    "options": [
      { "text": "Vì ma trận chiếu nào cũng chính là ma trận đơn vị", "explanation": "Chỉ đúng khi chiếu lên toàn bộ không gian." },
      { "text": "Vì điểm đã nằm trong không gian con thì điểm gần nó nhất là chính nó", "explanation": "Đúng. Chiếu lần hai không làm gì cả.", "correct": true },
      { "text": "Vì $\\mathbf{P}$ có nghịch đảo, nhân hai vế với nghịch đảo là ra ngay", "explanation": "Ngược lại, ma trận chiếu lên không gian nhỏ hơn thì không có nghịch đảo vì đã làm mất thông tin." },
      { "text": "Vì các phần tử của $\\mathbf{P}$ chỉ là 0 hoặc 1, bình phương lên vẫn thế", "explanation": "Chiếu lên hướng $(1, 1)$ thì mọi phần tử của $\\mathbf{P}$ đều bằng 0,5, mà vẫn có $\\mathbf{P}^2 = \\mathbf{P}$." }
    ]
  },
  {
    "id": "bo-mot-huong",
    "prompt": "Embedding của các câu đều có chung một thành phần theo hướng đơn vị $\\mathbf{g}$ mà bạn muốn loại bỏ. Phép tính nào đúng?",
    "options": [
      { "text": "$\\mathbf{v} - \\mathbf{g}$", "explanation": "Trừ một lượng cố định, trong khi mỗi câu có thành phần theo $\\mathbf{g}$ khác nhau." },
      { "text": "$(\\mathbf{g}^\\top\\mathbf{v})\\,\\mathbf{g}$", "explanation": "Đây là phần cần bỏ đi, không phải phần cần giữ." },
      { "text": "$\\mathbf{v} - (\\mathbf{g}^\\top\\mathbf{v})\\,\\mathbf{g}$", "explanation": "Đúng. Trừ đi hình chiếu lên $\\mathbf{g}$, phần còn lại vuông góc với $\\mathbf{g}$.", "correct": true },
      { "text": "$\\mathbf{v} / \\lVert \\mathbf{v} \\rVert$", "explanation": "Chuẩn hóa độ dài không loại bỏ hướng nào." }
    ]
  }
]
```

**Bài tập nhỏ.** Hai vector `u`, `v` không vuông góc với nhau, và một điểm `b`, đều có shape `(3,)`. Viết hàm `project_plane(b, u, v)` trả về điểm gần `b` nhất trên mặt phẳng đi qua gốc tọa độ và chứa `u`, `v`. Chỉ dùng tích vô hướng, không gọi `solve` hay `lstsq`.

Trước khi viết, hãy thử trả lời: chiếu `b` lên `u`, chiếu `b` lên `v`, rồi cộng hai cái bóng lại thì có đúng không?

````solution
Không đúng, vì `u` và `v` có một phần cùng hướng, và phần đó bị đếm hai lần. Làm một bước Gram–Schmidt trước: bỏ khỏi `v` phần nằm theo `u`. Hai hướng còn lại vuông góc với nhau, nên cộng hai cái bóng được.

```python title="Chiếu lên mặt phẳng tạo bởi hai vector"
import numpy as np


def project(b, a):
    """Hình chiếu của b lên đường thẳng theo hướng a. Đều (3,)."""
    return (a @ b) / (a @ a) * a


def project_plane(b, u, v):
    """Điểm gần b nhất trên mặt phẳng chứa u và v. Đều (3,)."""
    v_sach = v - project(v, u)             # bỏ phần của v nằm theo u
    return project(b, u) + project(b, v_sach)


u, v = np.array([1.0, 1.0, 0.0]), np.array([1.0, 0.0, 1.0])
b = np.array([1.0, 2.0, 3.0])

p = project_plane(b, u, v)
print("hình chiếu:", p.round(3))
print("phần dư vuông góc:", np.allclose([u @ (b - p), v @ (b - p)], 0))

A = np.column_stack([u, v])                # (3, 2), đối chiếu với NumPy
print("khớp lstsq:", np.allclose(p, A @ np.linalg.lstsq(A, b)[0]))

sai = project(b, u) + project(b, v)        # cộng thẳng hai cái bóng
print("cộng thẳng:", sai, "cách b", np.linalg.norm(b - sai).round(3))
print("đúng cách: cách b", np.linalg.norm(b - p).round(3))
```

```output
hình chiếu: [2.333 0.667 1.667]
phần dư vuông góc: True
khớp lstsq: True
cộng thẳng: [3.5 1.5 2. ] cách b 2.739
đúng cách: cách b 2.309
```
````

Luyện tay thêm với [bộ đề trực giao và hình chiếu](/problems/truc-giao-hinh-chieu). Bài sau nói về ma trận như một [phép biến đổi không gian](/lesson/bien-doi-tuyen-tinh-va-eigenvector).
