## Trực giác

Một tấm ảnh đen trắng 500 × 500 là 250.000 con số. Nhưng ảnh thật không ngẫu nhiên: hàng này na ná hàng kia, bầu trời có hàng trăm hàng gần như giống hệt. Có cách nào ghi lại ngắn hơn không?

Có một cách rất đẹp. Lấy **một cột** và **một hàng**, nhân chúng lại thành một ảnh 500 × 500 đơn giản. Ảnh đó chỉ tốn 1.000 con số. Một lớp thì quá thô, vậy chồng thêm lớp thứ hai, lớp thứ ba, lớp nào quan trọng nhất đặt trước. Với ảnh vẽ đơn giản, vài chục lớp là đủ. Với ảnh chụp thật thì cần cỡ 100 tới 200 lớp mới khó nhận ra khác biệt, tức 100.000 tới 200.000 con số thay vì 250.000.

Phép toán tìm ra các lớp đó, xếp sẵn theo độ quan trọng, tên là **SVD** (singular value decomposition, phân tích giá trị suy biến). Nó áp dụng cho **mọi** ma trận, và là con dao đa năng của ML: giảm chiều dữ liệu, gợi ý phim, nén mô hình đều dựa trên nó. LoRA, cách tinh chỉnh mô hình ngôn ngữ lớn, cũng mượn cùng một ý: vài lớp là đủ.

Nửa đầu của bài nói về một họ ma trận dễ thương hơn, là **ma trận đối xứng**. Chúng xuất hiện khắp nơi: ma trận hiệp phương sai, ma trận đạo hàm bậc hai. Hiểu chúng rồi thì SVD chỉ còn cách một bước.

```video
{
  "title": "Lecture 3 | Nén ảnh bằng thuật toán SVD",
  "source": "Tiệp Nguyễn Vinh",
  "youtubeId": "eyAnKcSlKJ8",
  "searchQuery": "Tiệp Nguyễn Vinh Lecture 3 Nén ảnh bằng thuật toán SVD",
  "length": "25:49",
  "lang": "vi",
  "note": "Nén ảnh bằng SVD, giảng bằng tiếng Việt kèm hình cho từng số lớp."
}
```

## Nền tảng toán học

### Ma trận đối xứng

$\mathbf{S}$ $(d \times d)$ là **đối xứng** khi $\mathbf{S}^\top = \mathbf{S}$, tức ô $(i, j)$ bằng ô $(j, i)$. Bảng khoảng cách giữa các thành phố là ví dụ dễ thấy nhất. Với mọi ma trận $\mathbf{A}$, tích $\mathbf{A}^\top\mathbf{A}$ luôn đối xứng.

**Định lý phổ** (spectral theorem) nói rằng ma trận đối xứng có hai điều tốt đẹp: mọi trị riêng đều là số thực, và chọn được $d$ vector riêng trực chuẩn. Xếp chúng thành cột của $\mathbf{Q}$, xếp trị riêng lên đường chéo của $\boldsymbol{\Lambda}$, cả hai cùng shape $(d \times d)$:

$$
\mathbf{S} = \mathbf{Q}\boldsymbol{\Lambda}\mathbf{Q}^\top = \sum_{i=1}^{d} \lambda_i\,\mathbf{q}_i\mathbf{q}_i^\top \tag{1}
$$

Đọc từ phải sang: xoay về hệ trục riêng, kéo giãn mỗi trục $\lambda_i$ lần, xoay trở lại.

**Vì sao vector riêng vuông góc?** Lấy hai cặp với $\lambda_1 \ne \lambda_2$. Tính $\mathbf{q}_1^\top\mathbf{S}\mathbf{q}_2$ theo hai cách: một cách được $\lambda_2\,\mathbf{q}_1^\top\mathbf{q}_2$, cách kia nhờ đối xứng được $\lambda_1\,\mathbf{q}_1^\top\mathbf{q}_2$. Hai kết quả bằng nhau mà $\lambda_1 \ne \lambda_2$, nên $\mathbf{q}_1^\top\mathbf{q}_2 = 0$.

**Ví dụ tay.** Với $\mathbf{S} = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$, phương trình $(2 - \lambda)^2 - 1 = 0$ cho $\lambda = 3$ và $\lambda = 1$. Vector riêng tương ứng là $\frac{1}{\sqrt{2}}(1, 1)$ và $\frac{1}{\sqrt{2}}(1, -1)$, đúng là vuông góc.

### Dạng toàn phương và hình cái bát

Với $\mathbf{x} \in \mathbb{R}^d$, biểu thức $\mathbf{x}^\top\mathbf{S}\mathbf{x}$ cho ra một con số, gọi là **dạng toàn phương** (quadratic form). Với ví dụ trên:

$$
\mathbf{x}^\top\mathbf{S}\mathbf{x} = 2x_1^2 + 2x_1x_2 + 2x_2^2
$$

Đổi sang tọa độ theo trục riêng, $\mathbf{z} = \mathbf{Q}^\top\mathbf{x}$, thì các số hạng chéo biến mất:

$$
\mathbf{x}^\top\mathbf{S}\mathbf{x} = \sum_{i=1}^{d} \lambda_i z_i^2
$$

Nhìn công thức này là biết hình dạng của mặt cong chỉ từ **dấu của các trị riêng**:

| Trị riêng | Tên gọi | Hình dạng | Ý nghĩa khi tối ưu |
|---|---|---|---|
| tất cả dương | xác định dương (positive definite) | cái bát | có đúng một đáy |
| không âm, có số 0 | nửa xác định dương | cái máng | đáy là cả một đường |
| có dương có âm | không xác định | yên ngựa | đi hướng này lên, hướng kia xuống |
| tất cả âm | xác định âm | cái bát úp | có đúng một đỉnh |

Ma trận $\mathbf{A}^\top\mathbf{A}$ luôn nửa xác định dương, vì $\mathbf{x}^\top\mathbf{A}^\top\mathbf{A}\mathbf{x} = \lVert \mathbf{A}\mathbf{x} \rVert^2 \ge 0$. Đó là lý do loss của hồi quy tuyến tính luôn có hình bát hoặc máng, không bao giờ có hố lõm giả.

Cách kiểm tra nhanh nhất trên máy là thử **phân tích Cholesky** $\mathbf{S} = \mathbf{L}\mathbf{L}^\top$ với $\mathbf{L}$ tam giác dưới, đường chéo toàn số dương. Phân tích được như vậy khi và chỉ khi $\mathbf{S}$ xác định dương.

### SVD: định lý phổ cho mọi ma trận

Ma trận $\mathbf{A}$ $(m \times n)$ bất kỳ, không cần vuông, không cần đối xứng, đều viết được thành

$$
\mathbf{A} = \mathbf{U}\boldsymbol{\Sigma}\mathbf{V}^\top \tag{2}
$$

Đặt $r = \min(m, n)$, dạng rút gọn có:

- $\mathbf{U}$: $(m \times r)$, các cột trực chuẩn, gọi là vector suy biến trái;
- $\boldsymbol{\Sigma}$: $(r \times r)$, đường chéo $\sigma_1 \ge \sigma_2 \ge \dots \ge 0$, gọi là **giá trị suy biến** (singular value);
- $\mathbf{V}$: $(n \times r)$, các cột trực chuẩn, gọi là vector suy biến phải.

Tìm chúng ở đâu ra? Nhân thử:

$$
\mathbf{A}^\top\mathbf{A} = \mathbf{V}\boldsymbol{\Sigma}\mathbf{U}^\top\mathbf{U}\boldsymbol{\Sigma}\mathbf{V}^\top = \mathbf{V}\boldsymbol{\Sigma}^2\mathbf{V}^\top
$$

Đây đúng là định lý phổ của ma trận đối xứng $\mathbf{A}^\top\mathbf{A}$. Vậy cột của $\mathbf{V}$ là vector riêng của $\mathbf{A}^\top\mathbf{A}$, còn $\sigma_i = \sqrt{\lambda_i}$. Có $\mathbf{V}$ rồi thì $\mathbf{u}_i = \mathbf{A}\mathbf{v}_i / \sigma_i$ với những $\sigma_i > 0$.

Khi $\mathbf{A}$ rộng hơn cao ($m < n$), $\mathbf{A}^\top\mathbf{A}$ có $n$ trị riêng trong khi chỉ có $m$ giá trị suy biến. Phần dư ra, ít nhất $n - m$ trị riêng, đều bằng 0: chúng ứng với những hướng bị $\mathbf{A}$ ép bẹp hoàn toàn, nên dạng rút gọn bỏ đi mà không mất gì.

**Ví dụ tay.** Cho $\mathbf{A} = \begin{bmatrix} 3 & 0 \\ 4 & 5 \end{bmatrix}$.

- $\mathbf{A}^\top\mathbf{A} = \begin{bmatrix} 25 & 20 \\ 20 & 25 \end{bmatrix}$ có trị riêng 45 và 5, nên $\sigma_1 = \sqrt{45} \approx 6{,}71$ và $\sigma_2 = \sqrt{5} \approx 2{,}24$.
- $\mathbf{v}_1 = \frac{1}{\sqrt{2}}(1, 1)$, $\mathbf{v}_2 = \frac{1}{\sqrt{2}}(1, -1)$.
- $\mathbf{u}_1 = \mathbf{A}\mathbf{v}_1/\sigma_1 = \frac{1}{\sqrt{10}}(1, 3)$, và $\mathbf{u}_2 = \frac{1}{\sqrt{10}}(3, -1)$.

Kiểm tra nhanh: $\sigma_1\sigma_2 = \sqrt{225} = 15$, đúng bằng trị tuyệt đối của định thức.

### Chồng từng lớp, và lớp nào quan trọng nhất

Viết (2) thành tổng, ta gặp lại các lớp ảnh ở đầu bài:

$$
\mathbf{A} = \sum_{i=1}^{r} \sigma_i\,\mathbf{u}_i\mathbf{v}_i^\top
\qquad\qquad
\mathbf{A}_k = \sum_{i=1}^{k} \sigma_i\,\mathbf{u}_i\mathbf{v}_i^\top
$$

Mỗi $\mathbf{u}_i\mathbf{v}_i^\top$ là ma trận $(m \times n)$ hạng 1. Giữ $k$ lớp đầu được $\mathbf{A}_k$. **Định lý Eckart–Young** bảo đảm: trong mọi ma trận có hạng không quá $k$, $\mathbf{A}_k$ là cái gần $\mathbf{A}$ nhất, và sai số đúng bằng phần bỏ đi:

$$
\lVert \mathbf{A} - \mathbf{A}_k \rVert_F = \sqrt{\sigma_{k+1}^2 + \dots + \sigma_r^2}
$$

Ở đây $\lVert \mathbf{M} \rVert_F$ là chuẩn Frobenius: bình phương mọi ô, cộng lại, lấy căn.

Danh sách giá trị suy biến còn cho biết thêm nhiều thứ: số $\sigma_i$ khác 0 là hạng của ma trận, tỉ số $\sigma_1/\sigma_r$ là số điều kiện, và $\sigma_1$ là mức phóng đại lớn nhất mà ma trận có thể gây ra cho một vector.

### Chia cho một ma trận không chia được: giả nghịch đảo

Ma trận dẹt, ma trận cao, ma trận có hai hàng trùng nhau đều không có nghịch đảo. Nhìn qua SVD thì gỡ được: $\boldsymbol{\Sigma}$ chỉ là các phép kéo giãn, muốn làm ngược thì chia lại cho $\sigma_i$. Hướng nào đã bị ép bẹp ($\sigma_i = 0$) thì không cách nào khôi phục, đành bỏ qua:

$$
\mathbf{A}^{+} = \mathbf{V}\boldsymbol{\Sigma}^{+}\mathbf{U}^\top,
\qquad
\Sigma^{+}_{ii} = \begin{cases} 1/\sigma_i & \sigma_i > 0 \\ 0 & \sigma_i = 0 \end{cases}
$$

- $\mathbf{A}^{+}$: $(n \times m)$, gọi là **giả nghịch đảo** (pseudo-inverse) Moore–Penrose.

Nhờ nó, $\mathbf{x} = \mathbf{A}^{+}\mathbf{b}$ luôn cho một câu trả lời hợp lý. Hệ vô nghiệm thì ra nghiệm [bình phương tối thiểu](/lesson/truc-giao-va-hinh-chieu). Hệ có vô số nghiệm thì ra nghiệm **ngắn nhất**. Đó là việc `np.linalg.pinv` và `np.linalg.lstsq` làm.

Chỗ nguy hiểm là những $\sigma_i$ nhỏ xíu mà khác 0: chia cho $10^{-9}$ là nhân nhiễu lên một tỉ lần. Vì vậy cả hai hàm đều coi số đủ nhỏ là 0. [Ridge](/lesson/overfitting-va-danh-gia-mo-hinh) làm mềm hơn: thay $1/\sigma_i$ bằng $\sigma_i / (\sigma_i^2 + \lambda)$, không bao giờ nổ.

## Trực quan hóa và video

![Bốn ảnh cùng một hình vẽ 120 x 160, giữ 1, 4, 12 lớp và ảnh gốc; càng nhiều lớp càng rõ. Bên phải là giá trị suy biến theo thứ tự, trục đứng theo thang log, giảm rất nhanh.](/images/svd-nen-anh.svg)

Để ý ảnh một lớp: nó chỉ gồm các sọc ngang và dọc, vì mỗi hàng đều là một bản co giãn của cùng một hàng mẫu. Đường cong bên phải lao dốc là dấu hiệu ma trận nén được. Nếu là nhiễu hoàn toàn ngẫu nhiên thì đường này gần như nằm ngang, và không cách nào nén tốt.

Bạn có thể kéo từng con số của ma trận $2 \times 2$ trong [mô phỏng biến đổi tuyến tính](/playground?id=linear-transform). Thử đặt ma trận đối xứng và xem hai hướng riêng luôn vuông góc nhau.

```video
{
  "title": "SVD Visualized, Singular Value Decomposition explained | SEE Matrix , Chapter 3 #SoME2",
  "source": "Visual Kernel",
  "youtubeId": "vSczTbgc8Rc",
  "searchQuery": "Visual Kernel SVD Visualized, Singular Value Decomposition explained SEE Matrix , Chapter 3 SoME2",
  "length": "16:28",
  "lang": "en",
  "note": "Xoay, kéo giãn, xoay: SVD bằng hình động, xem xong là hiểu công thức (2)."
}
```

```video
{
  "title": "Symmetric Matrices and the Positive Definiteness",
  "source": "DataMListic",
  "youtubeId": "CgdJqxn0dlA",
  "searchQuery": "DataMListic Symmetric Matrices and the Positive Definiteness",
  "length": "6:22",
  "lang": "en",
  "note": "Ma trận đối xứng và xác định dương trong sáu phút."
}
```

```video
{
  "title": "Singular Value Decomposition (SVD): Overview",
  "source": "Steve Brunton",
  "youtubeId": "gXbThCXjZFM",
  "searchQuery": "Steve Brunton Singular Value Decomposition (SVD): Overview",
  "length": "6:44",
  "lang": "en",
  "note": "Tổng quan về SVD và lý do nó có mặt ở khắp nơi trong phân tích dữ liệu."
}
```

## Code thực hành

### SVD từ trị riêng

```python title="Dựng SVD từ định lý phổ"
import numpy as np


def svd_from_eigh(A: np.ndarray):
    """SVD rút gọn cho A hạng cột đầy đủ. A: (m, n), m >= n."""
    lam, V = np.linalg.eigh(A.T @ A)         # trị riêng tăng dần
    thu_tu = np.argsort(lam)[::-1]           # đổi thành giảm dần
    lam, V = lam[thu_tu], V[:, thu_tu]
    s = np.sqrt(lam)                         # giá trị suy biến
    U = A @ V / s                            # chia từng cột cho sigma_i
    return U, s, V.T


A = np.array([[3.0, 0.0], [4.0, 5.0]])
U, s, Vt = svd_from_eigh(A)
print("sigma tự tính:", s.round(4))
print("sigma NumPy:  ", np.linalg.svd(A)[1].round(4))
print("Dựng lại A:", np.allclose(U * s @ Vt, A))
print("U trực chuẩn:", np.allclose(U.T @ U, np.eye(2)))
```

```output
sigma tự tính: [6.7082 2.2361]
sigma NumPy:   [6.7082 2.2361]
Dựng lại A: True
U trực chuẩn: True
```

`U * s` nhân mỗi cột của `U` với một $\sigma_i$, gọn hơn việc dựng cả ma trận đường chéo.

### Nén ảnh

```python title="Nén một hình bằng vài lớp"
import numpy as np

# Vẽ một hình 120 x 160: nền chuyển sắc, một hình tròn, một khung chữ nhật
y, x = np.mgrid[0:120, 0:160]
anh = 0.3 * x / 160 + 0.2 * y / 120
anh[(x - 50) ** 2 + (y - 60) ** 2 < 900] += 0.5
anh[30:90, 100:140] += 0.4

U, s, Vt = np.linalg.svd(anh, full_matrices=False)
print("Shape:", U.shape, s.shape, Vt.shape)
for k in (1, 4, 12, 30):
    nen = U[:, :k] * s[:k] @ Vt[:k]
    sai = np.linalg.norm(anh - nen) / np.linalg.norm(anh)
    so_luong = k * (120 + 160 + 1)
    print(f"{k:>2} lớp: sai {sai:6.2%}, lưu {so_luong / anh.size:6.1%} số")
```

```output
Shape: (120, 120) (120,) (120, 160)
 1 lớp: sai 22.88%, lưu   1.5% số
 4 lớp: sai  8.79%, lưu   5.9% số
12 lớp: sai  3.31%, lưu  17.6% số
30 lớp: sai  0.00%, lưu  43.9% số
```

Khung chữ nhật chỉ cần một lớp vì nó đúng là tích của một cột và một hàng. Hình tròn thì cần nhiều lớp hơn hẳn. SVD không biết gì về hình tròn, nó chỉ biết cột nhân hàng.

## Bẫy thường gặp trong production

**1. Dùng `eig` cho ma trận đối xứng.** `np.linalg.eig` không biết ma trận của bạn đối xứng, nên có thể trả về số phức do sai số làm tròn, vector riêng không vuông góc hẳn, và thứ tự lộn xộn. Với ma trận hiệp phương sai, luôn dùng `np.linalg.eigh`. Nhớ là nó xếp **tăng dần**, ngược với SVD.

**2. Quên rằng NumPy trả về $\mathbf{V}^\top$.** Hàm `np.linalg.svd` trả về bộ `U, s, Vt`. Vector suy biến phải là các **hàng** của `Vt`. Lấy nhầm `Vt[:, 0]` thì code vẫn chạy, kết quả thì vô nghĩa. Với ma trận dữ liệu cao, nhớ thêm `full_matrices=False`, nếu không `U` sẽ có shape $(m \times m)$ và ngốn hết RAM.

**3. Dấu của vector là tùy ý.** $\mathbf{u}_i$ và $\mathbf{v}_i$ cùng đổi dấu thì tích không đổi. Hai phiên bản thư viện có thể trả về hai bộ dấu khác nhau, làm biểu đồ PCA tuần này lật ngược so với tuần trước, hoặc làm bài kiểm tra tự động thất bại. Hãy so sánh $\mathbf{A}_k$ hoặc trị tuyệt đối, hoặc quy ước phần tử lớn nhất luôn dương.

**4. Ma trận hiệp phương sai không xác định dương.** Khi ít mẫu, hoặc khi mỗi ô được tính từ một tập hàng khác nhau vì thiếu dữ liệu, trị riêng nhỏ nhất có thể bằng 0 hay hơi âm, và Cholesky báo lỗi. Cách chữa thông dụng là cộng thêm một chút vào đường chéo, $\mathbf{S} + \epsilon\mathbf{I}$, làm mọi trị riêng tăng thêm $\epsilon$:

```python title="Cộng thêm đường chéo để Cholesky chạy được"
import numpy as np

# Ba hệ số tương quan, mỗi cái tính từ một tập hàng khác nhau
S = np.array([[1.0, 0.9, 0.2],
              [0.9, 1.0, 0.8],
              [0.2, 0.8, 1.0]])
print("Trị riêng:", np.linalg.eigvalsh(S).round(3))

for eps in (0.0, 0.2):
    try:
        np.linalg.cholesky(S + eps * np.eye(3))
        print(f"eps = {eps}: phân tích được")
    except np.linalg.LinAlgError:
        print(f"eps = {eps}: không xác định dương")
```

```output
Trị riêng: [-0.109  0.801  2.308]
eps = 0.0: không xác định dương
eps = 0.2: phân tích được
```

Bảng trên vô lý theo một nghĩa rất đời thường: nếu biến 1 đi sát biến 2, và biến 2 đi sát biến 3, thì biến 1 với biến 3 không thể gần như không liên quan. Trị riêng âm phát hiện ra mâu thuẫn đó.

## Kiểm tra hiểu bài

```quiz id="svd-doi-xung"
[
  {
    "id": "yen-ngua",
    "prompt": "$\\mathbf{S}$ đối xứng có hai trị riêng 5 và −2. Vẽ $\\mathbf{x}^\\top\\mathbf{S}\\mathbf{x}$ thành một mặt cong thì được hình gì?",
    "options": [
      { "text": "Cái bát, có một đáy", "explanation": "Cái bát cần mọi trị riêng dương. Ở đây có một hướng đi xuống mãi." },
      { "text": "Cái bát úp, có một đỉnh", "explanation": "Cái bát úp cần mọi trị riêng âm. Ở đây có một hướng đi lên mãi." },
      { "text": "Yên ngựa", "explanation": "Đúng. Theo vector riêng thứ nhất thì mặt cong lên, theo vector riêng thứ hai thì cong xuống.", "correct": true },
      { "text": "Cái máng, đáy là cả một đường", "explanation": "Cái máng cần một trị riêng bằng 0, tức là có một hướng hoàn toàn bằng phẳng." }
    ]
  },
  {
    "id": "dung-luong-svd",
    "prompt": "Ma trận trọng số $4096 \\times 4096$ được thay bằng xấp xỉ hạng 16. Số tham số giảm còn khoảng bao nhiêu phần trăm?",
    "options": [
      { "text": "0,4%", "explanation": "Bạn chỉ tính một trong hai ma trận thừa số." },
      { "text": "0,8%", "explanation": "Đúng. $2 \\times 4096 \\times 16 = 131\\,072$ trên $16\\,777\\,216$. Đây là mức tiết kiệm của LoRA.", "correct": true },
      { "text": "16%", "explanation": "Phần trăm không bằng số hạng." },
      { "text": "50%", "explanation": "Con số này ứng với hạng khoảng 1024." }
    ]
  },
  {
    "id": "gia-tri-suy-bien-phang",
    "prompt": "Giá trị suy biến của bảng dữ liệu gần như bằng nhau hết. Điều này nói gì?",
    "options": [
      { "text": "Dữ liệu nén rất tốt, chỉ cần giữ vài giá trị suy biến đầu là đủ", "explanation": "Ngược lại, nén tốt khi vài giá trị đầu lớn vượt trội." },
      { "text": "Không hướng nào quan trọng hơn hẳn, giảm chiều sẽ mất nhiều thông tin", "explanation": "Đúng. Nhiễu ngẫu nhiên hoặc dữ liệu đã được làm trắng (whitening) trông như vậy.", "correct": true },
      { "text": "Ma trận có hạng 1, vì mọi giá trị suy biến đều như nhau", "explanation": "Hạng 1 nghĩa là chỉ có một giá trị khác 0." },
      { "text": "Có lỗi khi tính SVD, vì các giá trị suy biến phải giảm thật nhanh", "explanation": "Danh sách phẳng hoàn toàn có thể xảy ra." }
    ]
  },
  {
    "id": "eig-eigh",
    "prompt": "Đồng nghiệp chạy `np.linalg.eig` trên ma trận hiệp phương sai và lấy hai vector riêng **đầu tiên** làm hai trục chính. Lỗi nằm ở đâu?",
    "options": [
      { "text": "Không có lỗi, vì eig luôn trả về vector riêng quan trọng nhất trước", "explanation": "eig không hứa trả về theo thứ tự nào cả." },
      { "text": "eig không sắp xếp trị riêng, nên hai vector đầu chưa chắc là hai trục chính", "explanation": "Đúng. Dùng eigh rồi lấy hai cột cuối, hoặc tự sắp xếp.", "correct": true },
      { "text": "eig xếp trị riêng tăng dần, nên phải lấy hai vector cuối mới đúng", "explanation": "Thứ tự của eig không xác định, lấy đầu hay cuối đều là may rủi." },
      { "text": "Ma trận hiệp phương sai không có vector riêng, phải dùng SVD thay thế", "explanation": "Ma trận đối xứng luôn có đủ bộ vector riêng trực chuẩn." }
    ]
  }
]
```

**Bài tập nhỏ.** Viết hàm `rank_for_energy(A, ratio)` trả về số lớp $k$ nhỏ nhất sao cho $\sum_{i \le k} \sigma_i^2 \ge$ `ratio` $\cdot \sum_i \sigma_i^2$.

````solution
```python title="Cần bao nhiêu lớp để giữ 95%?"
import numpy as np


def rank_for_energy(A: np.ndarray, ratio: float) -> int:
    s = np.linalg.svd(A, compute_uv=False)       # chỉ cần giá trị suy biến
    tich_luy = np.cumsum(s**2) / np.sum(s**2)    # tỉ lệ giữ được
    return int(np.searchsorted(tich_luy, ratio) + 1)


A = np.diag([10.0, 5.0, 1.0, 0.1])
for ratio in (0.79, 0.95, 0.999):
    print(ratio, "->", rank_for_energy(A, ratio), "lớp")
```

```output
0.79 -> 1 lớp
0.95 -> 2 lớp
0.999 -> 3 lớp
```

Bình phương các giá trị là 100, 25, 1 và 0,01. Một lớp giữ được 79,4%, hai lớp 99,2%, ba lớp 99,99%. Nhớ cộng 1 vì `searchsorted` trả về vị trí đếm từ 0.
````

Bài tính tay nằm ở [bộ đề SVD và xác định dương](/problems/svd-xac-dinh-duong). Bài sau chuyển từ đại số sang giải tích: [giới hạn, đạo hàm và tích phân](/lesson/gioi-han-dao-ham-tich-phan).
