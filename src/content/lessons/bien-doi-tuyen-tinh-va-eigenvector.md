## Trực giác

Mở một tấm ảnh trên điện thoại rồi bấm "Lật ngang". Mọi điểm ảnh bên trái nhảy sang phải. Bấm "Xoay" thì cả tấm quay đi. Kéo góc ảnh thì nó giãn ra.

Ba thao tác khác nhau, nhưng máy làm chúng bằng đúng một phép tính: nhân tọa độ của từng điểm với một bảng **bốn con số**. Đổi bốn con số là đổi thao tác. Vậy ngoài cách nhìn "ma trận là bảng số", còn một cách nhìn nữa: **ma trận là một phép di chuyển**. Nó nói cho mỗi điểm biết phải đi về đâu.

Chuyện thú vị xảy ra khi lặp lại *cùng một* phép di chuyển nhiều lần. Lấy ví dụ một ứng dụng có hai gói, miễn phí và trả phí. Mỗi tháng, 10% người dùng miễn phí nâng cấp, còn 30% người trả phí bỏ gói. Hiện có 900 người miễn phí và 100 người trả phí. Vài năm nữa sẽ ra sao?

Tháng sau có $0{,}9 \cdot 900 + 0{,}3 \cdot 100 = 840$ người miễn phí và $0{,}1 \cdot 900 + 0{,}7 \cdot 100 = 160$ người trả phí. Đây lại là nhân ma trận:

$$
\begin{bmatrix} 840 \\ 160 \end{bmatrix}
=
\begin{bmatrix} 0{,}9 & 0{,}3 \\ 0{,}1 & 0{,}7 \end{bmatrix}
\begin{bmatrix} 900 \\ 100 \end{bmatrix}
$$

Cứ nhân tiếp như thế, con số dừng ở 750 và 250 rồi đứng yên. Bạn thử bắt đầu từ 0 và 1.000 xem: vẫn dừng đúng ở 750 và 250! Điểm dừng không phụ thuộc vào điểm xuất phát. Nó nằm sẵn trong **ma trận**.

Những hướng đặc biệt như $(750, 250)$, nhân với ma trận xong vẫn chỉ đúng hướng cũ, gọi là **vector riêng** (eigenvector). Google từng dùng chính ý tưởng này để xếp hạng trang web, và cuối bài bạn sẽ tự viết lại nó.

```video
{
  "title": "Giá trị riêng & Vectơ riêng — Toán Học Đằng Sau Google PageRank | Ma trận Phần 3",
  "source": "Mat-chan",
  "youtubeId": "qMeLnzz0Z3Y",
  "searchQuery": "Mat-chan Giá trị riêng & Vectơ riêng — Toán Học Đằng Sau Google PageRank Ma trận Phần 3",
  "length": "6:29",
  "lang": "vi",
  "note": "Vector riêng và cách Google xếp hạng trang web, chỉ hơn 6 phút."
}
```

## Nền tảng toán học

### Đọc ma trận theo cột

Trong mặt phẳng có hai mũi tên cơ bản: $\mathbf{e}_1 = (1, 0)$ đi sang phải một bước và $\mathbf{e}_2 = (0, 1)$ đi lên một bước. Chúng gọi là **vector cơ sở** (basis vector). Mọi điểm đều ghép được từ hai mũi tên đó, ví dụ $(3, 2)$ là 3 lần $\mathbf{e}_1$ cộng 2 lần $\mathbf{e}_2$.

Vậy chỉ cần biết hai mũi tên cơ bản đi về đâu là biết mọi điểm đi về đâu. Và ma trận ghi đúng thông tin đó, mỗi mũi tên một cột:

$$
\mathbf{A}\mathbf{x}
=
\begin{bmatrix} a & b \\ c & d \end{bmatrix}
\begin{bmatrix} x_1 \\ x_2 \end{bmatrix}
=
x_1 \begin{bmatrix} a \\ c \end{bmatrix}
+
x_2 \begin{bmatrix} b \\ d \end{bmatrix}
\tag{1}
$$

- $\mathbf{A}$: $(2 \times 2)$. Cột thứ nhất là nơi $\mathbf{e}_1$ tới, cột thứ hai là nơi $\mathbf{e}_2$ tới.
- $\mathbf{x}$: $(2)$ là điểm ban đầu, $\mathbf{A}\mathbf{x}$: $(2)$ là điểm sau khi di chuyển.

Nhờ vậy bạn tự viết được ma trận cho từng thao tác, khỏi phải học thuộc:

| Thao tác | $\mathbf{e}_1$ tới | $\mathbf{e}_2$ tới | Ma trận |
|---|---|---|---|
| Kéo giãn ngang gấp đôi | $(2, 0)$ | $(0, 1)$ | $\begin{bmatrix} 2 & 0 \\ 0 & 1 \end{bmatrix}$ |
| Lật ngang | $(-1, 0)$ | $(0, 1)$ | $\begin{bmatrix} -1 & 0 \\ 0 & 1 \end{bmatrix}$ |
| Xoay ngược chiều kim đồng hồ góc $\theta$ | $(\cos\theta, \sin\theta)$ | $(-\sin\theta, \cos\theta)$ | $\begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix}$ |
| Trượt | $(1, 0)$ | $(1, 1)$ | $\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$ |

Dòng xoay lấy thẳng từ [cây kim trên vòng tròn](/lesson/toan-pho-thong-cho-ml?muc=sin-va-cos-toa-do-tren-mot-vong-tron): quay góc $\theta$ thì mũi tên chỉ sang phải tới $(\cos\theta, \sin\theta)$. Mũi tên thứ hai đi trước nó đúng một góc vuông nên tới $(-\sin\theta, \cos\theta)$. Trong code, góc tính bằng [radian](/lesson/toan-pho-thong-cho-ml?muc=radian-do-goc-bang-quang-duong).

```video
{
  "title": "Linear transformations and matrices | Chapter 3, Essence of linear algebra",
  "source": "3Blue1Brown",
  "youtubeId": "kYB8IZa5AuE",
  "searchQuery": "3Blue1Brown Linear transformations and matrices Chapter 3, Essence of linear algebra",
  "length": "10:59",
  "lang": "en",
  "note": "Xem các điểm thật sự di chuyển. Video quan trọng nhất của bài, có phụ đề."
}
```

### Thế nào là "tuyến tính"?

Bẻ cong tấm ảnh thành hình cầu thì không ma trận nào làm được. Ma trận chỉ làm được những phép **tuyến tính**, nhận ra bằng mắt như sau: đường thẳng vẫn thẳng, các vạch lưới vẫn song song và cách đều, gốc tọa độ đứng yên.

Viết thành công thức: trộn trước rồi di chuyển, hay di chuyển trước rồi trộn, đều ra như nhau.

$$
T(\alpha\mathbf{x} + \beta\mathbf{y}) = \alpha T(\mathbf{x}) + \beta T(\mathbf{y})
\tag{2}
$$

- $T$: phép di chuyển. $\mathbf{x}, \mathbf{y}$: $(d)$, hai điểm bất kỳ. $\alpha, \beta$ (đọc "an-pha", "bê-ta"): hai con số bất kỳ.

Để ý: **dời cả tấm ảnh sang phải** không phải phép tuyến tính, vì gốc tọa độ bị dời theo. Muốn dời thì phải cộng thêm một vector: $\mathbf{A}\mathbf{x} + \mathbf{b}$. Mỗi lớp của mạng nơ-ron làm đúng phép này, và $\mathbf{b}$ ở đó tên là **bias**.

Làm hai phép nối tiếp nhau thì nhân hai ma trận. $\mathbf{B}\mathbf{A}\mathbf{x}$ nghĩa là làm $\mathbf{A}$ trước, $\mathbf{B}$ sau, đọc từ phải sang trái. Xoay rồi lật khác với lật rồi xoay, nên $\mathbf{B}\mathbf{A} \neq \mathbf{A}\mathbf{B}$.

### Định thức: hình to ra mấy lần

Kéo giãn ngang gấp đôi thì mọi hình có diện tích gấp đôi. Con số "gấp mấy lần" đó gọi là **định thức** (determinant):

$$
\det\begin{bmatrix} a & b \\ c & d \end{bmatrix} = ad - bc
\tag{3}
$$

Thử ngay: ma trận kéo giãn ở bảng trên có định thức $2 \cdot 1 - 0 \cdot 0 = 2$. Đúng là gấp đôi.

- **Bằng 1:** diện tích không đổi. Xoay và trượt là hai ví dụ.
- **Số âm:** tấm ảnh bị lật như soi gương. Lật ngang có định thức $-1$: diện tích giữ nguyên, nhưng lật.
- **Bằng 0:** cả mặt phẳng bị ép bẹp thành một đường thẳng, diện tích mất hết. Nhiều điểm khác nhau dồn về cùng một chỗ, nên **không có cách nào quay lại**. Đây chính là trường hợp ma trận không có nghịch đảo ở bài [hệ phương trình và hạng](/lesson/he-phuong-trinh-va-hang).

Làm hai phép liên tiếp thì hai hệ số nhân với nhau: $\det(\mathbf{A}\mathbf{B}) = \det(\mathbf{A})\det(\mathbf{B})$. Trong không gian ba chiều, định thức đo thể tích.

### Định thức của ma trận 3 × 3 và lớn hơn

Với ma trận $3 \times 3$, ta **khai triển theo một hàng**. Lấy từng số của hàng đầu, che đi hàng và cột chứa nó, nhân nó với định thức của phần còn lại, rồi cộng với dấu xen kẽ $+, -, +$:

$$
\begin{vmatrix} a & b & c \\ d & e & f \\ g & h & i \end{vmatrix}
= a\begin{vmatrix} e & f \\ h & i \end{vmatrix}
- b\begin{vmatrix} d & f \\ g & i \end{vmatrix}
+ c\begin{vmatrix} d & e \\ g & h \end{vmatrix}
$$

Thử với ma trận ba ẩn ở bài hệ phương trình:

$$
\begin{vmatrix} 1 & 1 & 1 \\ 2 & 3 & 1 \\ 1 & 2 & 3 \end{vmatrix}
= 1\,(9 - 2) - 1\,(6 - 1) + 1\,(4 - 3) = 7 - 5 + 1 = 3
$$

Kết quả bằng đúng tích đường chéo của $\mathbf{U}$ ở [phân rã LU](/lesson/he-phuong-trinh-va-hang?muc=phan-ra-lu-khu-mot-lan-dung-ca-nghin-lan). Ý nghĩa hình học: cái hộp nghiêng dựng từ ba cột có thể tích gấp 3 lần khối lập phương cạnh 1.

Khai triển theo hàng nào hay cột nào cũng ra cùng một số. Dấu của ô ở hàng $i$, cột $j$ là $(-1)^{i+j}$. Mẹo khi làm bài tập: chọn hàng hoặc cột có nhiều số 0 nhất, vì ô bằng 0 thì khỏi tính.

Bốn tính chất giúp tính nhanh:

- đổi chỗ hai hàng thì định thức **đổi dấu**;
- nhân một hàng với $k$ thì định thức cũng nhân $k$;
- cộng vào một hàng bội của hàng khác thì định thức **không đổi**, nên khử Gauss không làm hỏng nó;
- $\det(\mathbf{A}^\top) = \det(\mathbf{A})$, nên cả ba câu trên cũng đúng với cột.

Từ câu thứ hai suy ra một lỗi hay gặp: $\det(2\mathbf{A})$ không phải $2\det(\mathbf{A})$ mà là $2^d\det(\mathbf{A})$, vì cả $d$ hàng đều bị nhân đôi.

Khai triển thì đẹp khi tính tay, nhưng ma trận $20 \times 20$ cho ra $20! \approx 2{,}4 \cdot 10^{18}$ số hạng. Máy cộng một tỉ số hạng mỗi giây cũng phải chạy hơn 70 năm. Vì vậy máy khử Gauss rồi nhân các số trên đường chéo, với cỡ này chỉ cần vài nghìn phép tính.

```video
{
  "title": "Một số ứng dụng của định thức: Ma trận phụ hợp và Hệ phương trình tuyến tính Cramer",
  "source": "Cuong Nguyen",
  "youtubeId": "v22jnLmsa8s",
  "searchQuery": "Cuong Nguyen Một số ứng dụng của định thức Ma trận phụ hợp và Hệ phương trình tuyến tính Cramer",
  "length": "13:14",
  "lang": "vi",
  "note": "Định thức dùng để làm gì trong bài tập: ma trận phụ hợp, nghịch đảo và hệ Cramer."
}
```

### Vector riêng: hướng không bị xoay

Nhân một mũi tên với ma trận thì thường nó vừa đổi độ dài vừa đổi hướng. Nhưng có vài hướng đặc biệt chỉ bị kéo dài hay co ngắn:

$$
\mathbf{A}\mathbf{v} = \lambda \mathbf{v},
\qquad
\mathbf{v} \neq \mathbf{0}
\tag{4}
$$

- $\mathbf{A}$: $(d \times d)$, phải là ma trận vuông. $\mathbf{v}$: $(d)$ là **vector riêng** (eigenvector).
- $\lambda$ (đọc "lam-đa") là một con số, gọi là **trị riêng** (eigenvalue): $\mathbf{v}$ dài ra mấy lần. Nếu $\lambda = 2$ thì dài gấp đôi, $\lambda = 0{,}5$ thì còn một nửa, $\lambda < 0$ thì quay ngược đầu.
- $\mathbf{v}$ là vector riêng thì $5\mathbf{v}$ và $-\mathbf{v}$ cũng vậy. Thứ có ý nghĩa là *phương*, không phải độ dài hay dấu.

Ma trận hai gói dịch vụ có $(3, 1)$ là vector riêng, vì $0{,}9 \cdot 3 + 0{,}3 \cdot 1 = 3$ và $0{,}1 \cdot 3 + 0{,}7 \cdot 1 = 1$. Nhân vào ra y nguyên, tức là $\lambda = 1$. Tỉ lệ $3 : 1$ chính là 750 và 250.

```video
{
  "title": "Eigenvectors and eigenvalues | Chapter 14, Essence of linear algebra",
  "source": "3Blue1Brown",
  "youtubeId": "PFDu9oVAE-g",
  "searchQuery": "3Blue1Brown Eigenvectors and eigenvalues Chapter 14, Essence of linear algebra",
  "length": "17:16",
  "lang": "en",
  "note": "Vector riêng bằng hình động. Xem tới phút thứ 5 là nắm được ý chính."
}
```

### Tìm trị riêng bằng tay

Chuyển vế (4): $(\mathbf{A} - \lambda\mathbf{I})\mathbf{v} = \mathbf{0}$, với $\mathbf{I}$: $(d \times d)$ là ma trận đơn vị. Đọc thành lời: ma trận $\mathbf{A} - \lambda\mathbf{I}$ đưa một vector khác 0 về gốc tọa độ. Chỉ ma trận "ép bẹp" mới làm được vậy, tức là định thức của nó bằng 0. Trừ $\lambda$ trên đường chéo rồi áp dụng (3): với ma trận $(2 \times 2)$, định thức đó là $(a - \lambda)(d - \lambda) - bc$. Nhân ra thì thành một phương trình bậc hai:

$$
\lambda^2 - (a + d)\lambda + (ad - bc) = 0
\tag{5}
$$

Ví dụ $\mathbf{A} = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$:

1. Phương trình là $\lambda^2 - 4\lambda + 3 = 0$, ra $\lambda_1 = 3$ và $\lambda_2 = 1$.
2. Thay $\lambda_1 = 3$ vào $(\mathbf{A} - 3\mathbf{I})\mathbf{v} = \mathbf{0}$: được $-v_1 + v_2 = 0$, tức là phương $(1, 1)$.
3. Thay $\lambda_2 = 1$: được $v_1 + v_2 = 0$, tức là phương $(1, -1)$.
4. Kiểm tra: $\mathbf{A}(1, 1)^\top = (3, 3)^\top$, đúng là dài gấp 3.

Có hai phép thử nhanh. Tổng các trị riêng bằng tổng đường chéo, gọi là **vết** (trace): $3 + 1 = 2 + 2$. Tích các trị riêng bằng định thức: $3 \cdot 1 = 4 - 1$.

Phương trình bậc hai có khi vô nghiệm thực. Phép xoay $60°$ là một ví dụ: mọi mũi tên đều đổi hướng nên chẳng có hướng nào đứng yên. Khi đó hai nghiệm là **số phức**, tức số có dạng $p + qi$ với $i^2 = -1$. Khóa này không bắt bạn tính toán với số phức. Chỉ cần nhớ: thấy trị riêng phức thì hiểu là ma trận có phần xoay.

### Chéo hóa: chọn góc nhìn dễ tính

Nếu $\mathbf{A}$: $(d \times d)$ có đủ $d$ vector riêng độc lập, xếp chúng thành các cột của $\mathbf{V}$, xếp trị riêng lên đường chéo của $\boldsymbol{\Lambda}$. Viết (4) cho tất cả các cột cùng lúc:

$$
\mathbf{A}\mathbf{V} = \mathbf{V}\boldsymbol{\Lambda}
\quad\Rightarrow\quad
\mathbf{A} = \mathbf{V}\boldsymbol{\Lambda}\mathbf{V}^{-1}
\quad\Rightarrow\quad
\mathbf{A}^{k} = \mathbf{V}\boldsymbol{\Lambda}^{k}\mathbf{V}^{-1}
\tag{6}
$$

- $\mathbf{V}, \boldsymbol{\Lambda}$: $(d \times d)$. $\boldsymbol{\Lambda}$ là ma trận chéo, nên $\boldsymbol{\Lambda}^{k}$ chỉ là lũy thừa từng số trên đường chéo.

Đọc từ phải sang trái: đổi sang góc nhìn của các vector riêng ($\mathbf{V}^{-1}$), kéo giãn theo từng trục ($\boldsymbol{\Lambda}$), rồi đổi về ($\mathbf{V}$). Việc này gọi là **chéo hóa** (diagonalization). Muốn nhân ma trận với chính nó 100 lần thì chỉ cần lũy thừa vài con số.

Vì sao nhân dồn $k$ lần thành ra gọn như vậy? Vì $\mathbf{V}^{-1}\mathbf{V}$ ở giữa triệt tiêu: $\mathbf{V}\boldsymbol{\Lambda}\mathbf{V}^{-1} \cdot \mathbf{V}\boldsymbol{\Lambda}\mathbf{V}^{-1} = \mathbf{V}\boldsymbol{\Lambda}^2\mathbf{V}^{-1}$.

### Đổi cơ sở: cùng một điểm, hai địa chỉ

Cụm "đổi sang góc nhìn khác" ở trên có tên riêng là **đổi cơ sở** (change of basis), và nó đáng có một ví dụ riêng.

Bạn chỉ đường theo bản đồ: đi 3 ô sang đông, 1 ô lên bắc. Người ở khu phố xây chéo thì chỉ theo phố của họ: đi 2 ô dọc phố, 1 ô ngang phố. Hai cách nói, cùng một ngôi nhà. Nếu một ô dọc phố là mũi tên $(1, 1)$ và một ô ngang phố là $(1, -1)$ thì đúng thế thật:

$$
2 \begin{bmatrix} 1 \\ 1 \end{bmatrix} + 1 \begin{bmatrix} 1 \\ -1 \end{bmatrix} = \begin{bmatrix} 3 \\ 1 \end{bmatrix}
$$

Xếp các mũi tên của cơ sở mới thành cột của ma trận $\mathbf{V}$, ta có cách dịch qua lại giữa hai địa chỉ:

$$
\mathbf{x} = \mathbf{V}\mathbf{c}
\qquad\Longleftrightarrow\qquad
\mathbf{c} = \mathbf{V}^{-1}\mathbf{x}
$$

- $\mathbf{x}$: $(d)$ là địa chỉ cũ, ở đây là $(3, 1)$. $\mathbf{c}$: $(d)$ là địa chỉ mới, ở đây là $(2, 1)$.
- $\mathbf{V}$: $(d \times d)$, các cột phải độc lập thì mới dịch ngược được.

Một phép di chuyển cũng có hai cách viết. Phép di chuyển viết là $\mathbf{A}$ ở cơ sở cũ thì ở cơ sở mới viết là

$$
\mathbf{B} = \mathbf{V}^{-1}\mathbf{A}\mathbf{V}
$$

Đọc từ phải sang trái: dịch địa chỉ mới sang cũ, di chuyển, rồi dịch kết quả về địa chỉ mới. Hai ma trận như vậy gọi là **đồng dạng** (similar). Chúng có cùng định thức, cùng vết và cùng các trị riêng, vì đó là tính chất của phép di chuyển, không phải của cách ghi địa chỉ.

Giờ nhìn lại chéo hóa: nó chính là đổi sang cơ sở gồm toàn vector riêng, và ở đó $\mathbf{B}$ là ma trận chéo $\boldsymbol{\Lambda}$. Với $\mathbf{A} = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$, hai mũi tên $(1, 1)$ và $(1, -1)$ của khu phố chéo lại đúng là hai vector riêng, nên $\mathbf{B} = \begin{bmatrix} 3 & 0 \\ 0 & 1 \end{bmatrix}$. Dọc phố thì dài gấp 3, ngang phố thì giữ nguyên.

Khi cơ sở mới gồm các vector đơn vị vuông góc nhau thì $\mathbf{V}^{-1} = \mathbf{V}^\top$, nên đổi địa chỉ chỉ là tính vài [tích vô hướng](/lesson/truc-giao-va-hinh-chieu). [PCA](/lesson/kmeans-va-pca) làm đúng việc này: xoay hệ trục cho khớp với hướng mà dữ liệu trải dài nhất.

```video
{
  "title": "Chương 3: Bài 4 - Bài toán đổi cơ sở",
  "source": "Thầy Lê Tùng Ưng",
  "youtubeId": "-cHUWkRIgzs",
  "searchQuery": "Thầy Lê Tùng Ưng Chương 3 Bài 4 - Bài toán đổi cơ sở",
  "length": "16:56",
  "lang": "vi",
  "note": "Ma trận chuyển cơ sở và công thức đổi tọa độ, theo đúng dạng bài thi đại học."
}
```

```video
{
  "title": "Change of basis | Chapter 13, Essence of linear algebra",
  "source": "3Blue1Brown",
  "youtubeId": "P2LTAUO1TdA",
  "searchQuery": "3Blue1Brown Change of basis Chapter 13 Essence of linear algebra",
  "length": "12:51",
  "lang": "en",
  "note": "Hai người dùng hai hệ trục nói chuyện với nhau thế nào. Xem để hiểu vì sao có hai chữ V trong công thức."
}
```

### Lặp lại nhiều lần thì trị riêng lớn nhất thắng

Viết điểm xuất phát thành tổng của các vector riêng: $\mathbf{x}_0 = c_1\mathbf{v}_1 + \dots + c_d\mathbf{v}_d$. Mỗi lần nhân với $\mathbf{A}$, phần thứ $i$ được nhân thêm $\lambda_i$. Sau $k$ lần:

$$
\mathbf{A}^{k}\mathbf{x}_0 = \sum_{i=1}^{d} c_i \lambda_i^{k} \mathbf{v}_i
\tag{7}
$$

- $c_i$: các con số, $\mathbf{v}_i$: $(d)$, $k$: số lần nhân.

Ma trận hai gói dịch vụ có hai trị riêng 1 và 0,6. Sau 12 tháng, $0{,}6^{12} \approx 0{,}002$, phần thứ hai gần như bốc hơi. Còn lại đúng phương $(3, 1)$. Đó là lý do điểm xuất phát không quan trọng.

Công thức (7) cũng giải thích một rắc rối lớn của mạng nơ-ron sâu, vốn cũng nhân ma trận nối tiếp nhau rất nhiều lần:

- $\lvert\lambda\rvert > 1$: tín hiệu **bùng nổ**. $1{,}1^{100} \approx 13\,781$.
- $\lvert\lambda\rvert < 1$: tín hiệu **tắt ngấm**. $0{,}9^{100} \approx 0{,}00003$.

Hai hiện tượng này có tên là exploding gradient và vanishing gradient. Bạn sẽ gặp lại chúng ở bài [huấn luyện mạng sâu](/lesson/huan-luyen-mang-sau) và [RNN](/lesson/mo-hinh-chuoi-rnn-lstm).

## Trực quan hóa và video

```visualizer
linear-transform
```

**Thử làm gì với visualizer này?**

1. Chọn **Đối xứng**, đúng ma trận trong ví dụ ở trên. Kéo thanh "Tiến trình biến đổi" từ 0% tới 100%. Hai đường màu đứng yên trong khi mọi thứ khác xoay đi, và hệ số ghi trên chúng tiến tới 3 và 1. Diện tích ô vuông thành 3, bằng tích hai trị riêng.
2. Chọn **Suy biến**. Cả mặt phẳng sập xuống một đường thẳng, định thức bằng 0, một trị riêng bằng 0. Kéo ĵ (mũi tên $\mathbf{e}_2$) lệch khỏi đường thẳng đó một chút: phép biến đổi lại đảo ngược được.
3. So sánh **Trượt** với **Xoay 60°**. Trượt chỉ còn một phương đứng yên, xoay thì không còn phương nào. Hãy đoán định thức của phép xoay trước khi nhìn số.

```video
{
  "title": "Đại số tuyến tính - Chương 4. Bài 3. Giá trị riêng, véc tơ riêng",
  "source": "Giang Le",
  "youtubeId": "iyRCRb-pLy4",
  "searchQuery": "Giang Le Đại số tuyến tính - Chương 4. Bài 3. Giá trị riêng, véc tơ riêng",
  "length": "48:21",
  "lang": "vi",
  "note": "Bài giảng đại số tuyến tính bằng tiếng Việt, tính tay từng bước với nhiều ví dụ. Hợp khi bạn muốn luyện giải."
}
```

## Code thực hành

### Hai mũi tên đi về đâu, hình to ra mấy lần

```python title="Kiểm chứng công thức (1) và (3)"
import numpy as np


def det2(A: np.ndarray) -> float:
    """Định thức của ma trận (2, 2): ad - bc."""
    (a, b), (c, d) = A
    return a * d - b * c


def polygon_area(points: np.ndarray) -> float:
    """Diện tích có dấu của đa giác. points: (số đỉnh, 2)."""
    x, y = points.T  # mỗi mảng có shape (số đỉnh,)
    return 0.5 * np.sum(x * np.roll(y, -1) - y * np.roll(x, -1))


A = np.array([[2.0, 1.0], [1.0, 2.0]])
print("ảnh của e1:", A @ np.array([1.0, 0.0]))  # đúng bằng cột 0
print("ảnh của e2:", A @ np.array([0.0, 1.0]))  # đúng bằng cột 1

square = np.array([[0, 0], [1, 0], [1, 1], [0, 1]], dtype=float)
moved = square @ A.T  # mỗi hàng là một điểm nên nhân với A chuyển vị
print("diện tích sau biến đổi:", polygon_area(moved))
print("định thức:", det2(A), "| NumPy:", round(np.linalg.det(A), 6))
```

```output
ảnh của e1: [2. 1.]
ảnh của e2: [1. 2.]
diện tích sau biến đổi: 3.0
định thức: 3.0 | NumPy: 3.0
```

Để ý dòng `square @ A.T`. Công thức viết $\mathbf{A}\mathbf{x}$ với $\mathbf{x}$ là *cột*, còn trong code mỗi điểm thường là một *hàng*. Chuyển vị hai vế ta có $(\mathbf{A}\mathbf{x})^\top = \mathbf{x}^\top\mathbf{A}^\top$, nên phải nhân với `A.T`.

### Định thức lớn: khai triển hay khử Gauss?

```python title="Hai cách tính, đếm số hạng và số phép tính"
import math

import numpy as np


def det_khai_trien(A: np.ndarray) -> int:
    """Khai triển theo hàng đầu, gọi lại chính mình với cỡ nhỏ hơn."""
    if len(A) == 1:
        return int(A[0, 0])
    tong = 0
    for j in range(len(A)):
        con = np.delete(A[1:], j, axis=1)  # che hàng đầu và cột j
        tong += (-1) ** j * int(A[0, j]) * det_khai_trien(con)
    return tong


rng = np.random.default_rng(1)
for n in (3, 5, 7):
    A = rng.integers(-3, 4, size=(n, n))
    may = np.linalg.det(A)  # NumPy dùng LU
    print(f"n = {n}: khai triển {det_khai_trien(A)}, NumPy {may:.6f}")

print(" n   số hạng khi khai triển   phép tính khi khử Gauss")
for n in (3, 10, 20):
    print(f"{n:2d}   {math.factorial(n):22.1e}   {2 / 3 * n**3:23.0f}")
```

```output
n = 3: khai triển 30, NumPy 30.000000
n = 5: khai triển 318, NumPy 318.000000
n = 7: khai triển -4104, NumPy -4104.000000
 n   số hạng khi khai triển   phép tính khi khử Gauss
 3                  6.0e+00                        18
10                  3.6e+06                       667
20                  2.4e+18                      5333
```

Khai triển số nguyên thì ra số nguyên chính xác. Khử Gauss phải chia nên có thể lệch vài đơn vị ở chữ số thứ 14 hay 15, đổi lại nó chạy được với ma trận hàng nghìn cột.

### Trị riêng của ma trận hai nhân hai

```python title="Giải phương trình (5), đối chiếu với NumPy"
import cmath

import numpy as np


def eigenvalues2(A: np.ndarray) -> tuple[complex, complex]:
    """Nghiệm của lambda^2 - trace * lambda + det = 0."""
    trace = A[0, 0] + A[1, 1]
    det = A[0, 0] * A[1, 1] - A[0, 1] * A[1, 0]
    root = cmath.sqrt(trace**2 - 4 * det)  # cmath nhận cả số âm
    return (trace + root) / 2, (trace - root) / 2


angle = np.pi / 3  # 60 độ, tính bằng radian
cases = {
    "đối xứng": np.array([[2.0, 1.0], [1.0, 2.0]]),
    "suy biến": np.array([[1.0, 2.0], [0.5, 1.0]]),
    "xoay 60": np.array(
        [[np.cos(angle), -np.sin(angle)], [np.sin(angle), np.cos(angle)]]
    ),
}
for name, A in cases.items():
    mine = np.array(eigenvalues2(A))  # shape: (2,)
    reference = np.linalg.eigvals(A).astype(complex)
    same = np.allclose(np.sort_complex(mine), np.sort_complex(reference))
    print(f"{name}: {mine.round(3)} | khớp NumPy: {same}")
```

```output
đối xứng: [3.+0.j 1.+0.j] | khớp NumPy: True
suy biến: [2.+0.j 0.+0.j] | khớp NumPy: True
xoay 60: [0.5+0.866j 0.5-0.866j] | khớp NumPy: True
```

Chữ `j` trong kết quả là cách Python viết số ảo. Phép xoay có trị riêng phức nên không có mũi tên thật nào giữ được hướng.

### Tìm vector riêng bằng cách nhân mãi

Công thức (7) gợi ý một thuật toán đơn giản tới bất ngờ, tên là **power iteration** (lũy thừa lặp): cứ nhân với $\mathbf{A}$, sau mỗi lần thì đưa độ dài về 1, tới khi hướng không đổi nữa.

```python title="Power iteration và bài toán hai gói dịch vụ"
import numpy as np


def power_iteration(
    A: np.ndarray, max_steps: int = 1000, seed: int = 0
) -> tuple[float, np.ndarray]:
    """A: (d, d) -> trị riêng trội và vector riêng của nó, shape (d,)."""
    rng = np.random.default_rng(seed)
    v = rng.normal(size=A.shape[0])  # hướng xuất phát ngẫu nhiên
    v /= np.linalg.norm(v)
    for _ in range(max_steps):
        w = A @ v  # phương trội được kéo dài nhiều nhất
        w /= np.linalg.norm(w)  # đưa về độ dài 1 để khỏi tràn số
        same_side = np.sign(w @ v) * w  # w và -w là cùng một phương
        if np.linalg.norm(same_side - v) < 1e-10:  # hướng đứng yên rồi
            return float(w @ A @ w), w  # w dài 1 nên w^T A w là lambda
        v = w
    raise RuntimeError("không hội tụ: ma trận không có trị riêng trội")


# Cột là gói hiện tại, hàng là gói tháng sau
P = np.array([[0.9, 0.3], [0.1, 0.7]])
state = np.array([900.0, 100.0])  # miễn phí, trả phí
for month in range(1, 13):
    state = P @ state
    if month in (1, 3, 12):
        print(f"tháng {month:2d}: {state.round(1)}")

value, vector = power_iteration(P)
share = vector / vector.sum()  # đổi độ dài để tổng bằng 1
print("lambda:", round(value, 6), "| tỉ lệ:", share.round(4))

angle = np.pi / 3
rotation = np.array([[np.cos(angle), -np.sin(angle)],
                     [np.sin(angle), np.cos(angle)]])
try:
    power_iteration(rotation)
except RuntimeError as error:
    print("xoay 60 độ:", error)
```

```output
tháng  1: [840. 160.]
tháng  3: [782.4 217.6]
tháng 12: [750.3 249.7]
lambda: 1.0 | tỉ lệ: [0.75 0.25]
xoay 60 độ: không hội tụ: ma trận không có trị riêng trội
```

Thuật toán này có điều kiện: phải có **đúng một** trị riêng lớn hơn hẳn các trị riêng khác về trị tuyệt đối. Phép xoay không có, nên nó quay mãi không dừng. Vì vậy hàm phải có giới hạn số bước và báo lỗi rõ ràng, thay vì lặng lẽ trả về một con số vô nghĩa.

### Chéo hóa để nhảy thẳng tới tháng thứ 100

```python title="Công thức (6)"
import numpy as np

P = np.array([[0.9, 0.3], [0.1, 0.7]])
values, V = np.linalg.eig(P)  # cột thứ i của V ứng với values[i]
values, V = values.real, V.real  # hai trị riêng này đều là số thực
print("trị riêng:", values.round(4))
rebuilt = V @ np.diag(values) @ np.linalg.inv(V)
print("P = V L V^-1:", np.allclose(rebuilt, P))


def jump(start: np.ndarray, k: int) -> np.ndarray:
    """Trạng thái sau k tháng, không cần vòng lặp."""
    coefficients = np.linalg.solve(V, start)  # các số c_i trong (7)
    return V @ (values**k * coefficients)


start = np.array([900.0, 100.0])
print("sau 12 tháng: ", jump(start, 12).round(1))
print("sau 100 tháng:", jump(start, 100).round(1))
print("từ (0, 1000): ", jump(np.array([0.0, 1000.0]), 100).round(1))
```

```output
trị riêng: [1.  0.6]
P = V L V^-1: True
sau 12 tháng:  [750.3 249.7]
sau 100 tháng: [750. 250.]
từ (0, 1000):  [750. 250.]
```

Hai điểm xuất phát khác hẳn nhau, cùng tới một chỗ.

### Cùng một phép di chuyển, hai cách viết

```python title="Đổi cơ sở rồi kiểm tra những thứ không đổi"
import numpy as np

A = np.array([[2.0, 1.0], [1.0, 2.0]])
V = np.array([[1.0, 1.0], [1.0, -1.0]])  # cột 0 dọc phố, cột 1 ngang phố

x = np.array([3.0, 1.0])
c = np.linalg.solve(V, x)  # địa chỉ mới của x
B = np.linalg.solve(V, A @ V)  # V^-1 A V mà không cần tính nghịch đảo
print("địa chỉ mới:", c)
print("B =", (B.round(6) + 0.0).tolist())
print("đi bằng B rồi dịch về:", V @ (B @ c), "| đi bằng A:", A @ x)

W = np.array([[1.0, 2.0], [0.0, 1.0]])  # một cơ sở bất kỳ khác
C = np.linalg.solve(W, A @ W)
print("C =", C.tolist())
for ten, M in (("A", A), ("B", B), ("C", C)):
    rieng = np.sort(np.linalg.eigvals(M)).round(6)
    print(ten, "vết", np.trace(M).round(6), "| trị riêng", rieng)
```

```output
địa chỉ mới: [2. 1.]
B = [[3.0, 0.0], [0.0, 1.0]]
đi bằng B rồi dịch về: [7. 5.] | đi bằng A: [7. 5.]
C = [[0.0, -3.0], [1.0, 4.0]]
A vết 4.0 | trị riêng [1. 3.]
B vết 4.0 | trị riêng [1. 3.]
C vết 4.0 | trị riêng [1. 3.]
```

Ma trận $\mathbf{C}$ nhìn chẳng giống $\mathbf{A}$ chút nào, nhưng vết và trị riêng y hệt. Muốn biết hai ma trận có phải cùng một phép di chuyển hay không, hãy so trị riêng trước: khác là chắc chắn không phải.

## Bẫy thường gặp trong production

### Kiểm tra "đảo ngược được không" bằng định thức

`if np.linalg.det(A) == 0` là cách kiểm tra sai cả hai chiều. Định thức phụ thuộc đơn vị đo và số chiều, nên có thể bé tí dù ma trận hoàn toàn ổn. Còn sai số làm tròn thì khiến nó hiếm khi bằng đúng 0.

Thứ cần xem là **condition number** (số điều kiện): hướng bị kéo dài nhất gấp mấy lần hướng bị co ngắn nhất. Con số này càng lớn, sai số nhỏ ở đầu vào càng bị khuếch đại.

```python title="Định thức đánh lừa, condition number thì không"
import numpy as np

fine = 0.1 * np.eye(100)  # chỉ co mọi trục 10 lần, đảo ngược dễ dàng
print(f"ổn:      det = {np.linalg.det(fine):.0e}, "
      f"cond = {np.linalg.cond(fine):.0f}")

risky = np.array([[1.0, 1.0], [1.0, 1.0 + 1e-10]])  # hai cột gần trùng
print(f"nguy hiểm: det = {np.linalg.det(risky):.0e}, "
      f"cond = {np.linalg.cond(risky):.0e}")
```

```output
ổn:      det = 1e-100, cond = 1
nguy hiểm: det = 1e-10, cond = 4e+10
```

Với số `float64` có khoảng 16 chữ số, condition number cỡ $10^{10}$ nghĩa là bạn có thể mất tới 10 chữ số chính xác.

### Nhân nhầm phía, và bài test không phát hiện

Dữ liệu xếp mỗi điểm một hàng thì phải viết `X @ A.T`. Viết nhầm thành `X @ A` vẫn chạy, vẫn đúng shape. Tệ hơn, nếu bài test dùng ma trận đối xứng thì hai cách ra như nhau và test vẫn xanh.

```python title="Test bằng ma trận đối xứng thì không bắt được lỗi"
import numpy as np

X = np.array([[1.0, 0.0], [0.0, 1.0], [2.0, 1.0]])  # ba điểm, (3, 2)
symmetric = np.array([[2.0, 1.0], [1.0, 2.0]])
shear = np.array([[1.0, 1.0], [0.0, 1.0]])
for name, A in {"đối xứng": symmetric, "trượt": shear}.items():
    print(f"{name}: hai cách giống nhau?", np.allclose(X @ A, X @ A.T))
```

```output
đối xứng: hai cách giống nhau? True
trượt: hai cách giống nhau? False
```

Khi viết test cho phép biến đổi, hãy chọn ma trận **không đối xứng**.

### Nhân dồn nhiều lần mà không chuẩn hóa

Nhân lặp với một ma trận có trị riêng 1,5 thì số lớn lên rất nhanh. Kiểu `float32` tràn sau khoảng 219 lần nhân, còn `float16`, kiểu tiết kiệm bộ nhớ hay dùng trên GPU, tràn chỉ sau 28 lần. Kết quả là `inf`, rồi `nan` lan khắp nơi. Chuẩn hóa sau mỗi bước, như trong power iteration, là cách chữa đơn giản. Mạng nơ-ron sâu cũng chữa theo ý đó, bằng các lớp chuẩn hóa.

### Tin vào dấu của vector riêng

$\mathbf{v}$ và $-\mathbf{v}$ đều đúng, thư viện trả về cái nào cũng được. Nâng cấp NumPy hay đổi máy có thể làm dấu lật ngược. Nếu mô hình phía sau dùng tọa độ theo vector riêng làm đặc trưng, nó hỏng mà không báo lỗi. Hãy lưu ma trận $\mathbf{V}$ cùng mô hình và dùng lại, đừng tính lại lúc phục vụ.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "rnn-bung-no",
    "prompt": "Một mạng nhân tín hiệu với cùng ma trận $\\mathbf{W}$ ở mỗi bước. Trị riêng lớn nhất của $\\mathbf{W}$ là 1,1. Sau 100 bước, phần tín hiệu nằm theo vector riêng đó thay đổi thế nào?",
    "options": [
      { "text": "Tăng khoảng 10%", "explanation": "10% là mức tăng sau một bước. Các bước nhân dồn với nhau chứ không cộng lại." },
      { "text": "Tăng khoảng 110 lần", "explanation": "Đây là 1,1 nhân 100, tức coi các bước là phép cộng. Công thức (7) dùng lũy thừa." },
      { "text": "Tăng khoảng 13.800 lần", "explanation": "Đúng. $1{,}1^{100} \\approx 13\\,781$. Chỉ hơn 1 một chút cũng đủ bùng nổ khi lặp nhiều bước.", "correct": true },
      { "text": "Không đổi, vì cùng một ma trận", "explanation": "Cùng một ma trận nhưng nhân 100 lần. Tín hiệu chỉ giữ nguyên độ dài khi trị riêng có trị tuyệt đối bằng 1." }
    ]
  },
  {
    "id": "thu-tu-thao-tac",
    "prompt": "Bạn muốn xoay tấm ảnh bằng ma trận $\\mathbf{R}$ rồi mới lật bằng ma trận $\\mathbf{F}$. Điểm $\\mathbf{x}$ (viết dạng cột) sẽ tới đâu?",
    "options": [
      { "text": "$\\mathbf{R}\\mathbf{F}\\mathbf{x}$", "explanation": "Đọc từ phải sang trái, đây là lật trước rồi mới xoay." },
      { "text": "$\\mathbf{F}\\mathbf{R}\\mathbf{x}$", "explanation": "Đúng. Ma trận đứng sát $\\mathbf{x}$ tác động trước: $\\mathbf{R}\\mathbf{x}$ là điểm đã xoay, rồi $\\mathbf{F}$ lật nó.", "correct": true },
      { "text": "Cả hai như nhau, vì đều gồm một lần xoay và một lần lật", "explanation": "Thử với điểm $(1, 0)$, xoay 90° và lật ngang: hai thứ tự cho hai kết quả khác nhau." },
      { "text": "$\\mathbf{R}\\mathbf{x} + \\mathbf{F}\\mathbf{x}$", "explanation": "Phép cộng này trung bình hai kết quả riêng lẻ, không phải làm nối tiếp." }
    ]
  },
  {
    "id": "diem-dung",
    "prompt": "Một ma trận chuyển trạng thái có trị riêng 1 và 0,95. Ma trận khác có trị riêng 1 và 0,2. Hệ nào tới trạng thái ổn định nhanh hơn?",
    "options": [
      { "text": "Hệ thứ nhất, vì 0,95 gần 1 hơn", "explanation": "Gần 1 nghĩa là phần thừa tắt rất chậm. Sau 12 bước nó vẫn còn $0{,}95^{12} \\approx 54\\%$." },
      { "text": "Hệ thứ hai, vì phần thừa tắt theo $0{,}2^k$", "explanation": "Đúng. Theo (7), tốc độ do trị riêng lớn *thứ hai* quyết định. Sau 3 bước chỉ còn 0,8%.", "correct": true },
      { "text": "Như nhau, vì trị riêng lớn nhất đều bằng 1", "explanation": "Trị riêng lớn nhất cho biết điểm dừng. Còn mất bao lâu để tới đó thì do trị riêng tiếp theo." }
    ]
  },
  {
    "id": "det-gan-0",
    "prompt": "Chương trình dừng với cảnh báo `det(A) = 1e-80, ma trận không đảo ngược được` cho một ma trận $(80 \\times 80)$. Bạn in `np.linalg.cond(A)` thì thấy 12. Nên làm gì?",
    "options": [
      { "text": "Bỏ bớt cột cho tới khi định thức lớn hơn", "explanation": "Số điều kiện bằng 12 cho thấy không cột nào thừa. Bỏ đi là mất thông tin mà không được gì." },
      { "text": "Đổi phép kiểm tra sang condition number", "explanation": "Đúng. Định thức là tích của 80 trị riêng. Mỗi cái cỡ 0,1 thì tích đã là $10^{-80}$, dù ma trận rất dễ đảo ngược.", "correct": true },
      { "text": "Nhân $\\mathbf{A}$ với một số thật lớn để định thức bằng 1", "explanation": "Condition number không đổi, tức là chẳng có gì tốt lên. Vấn đề nằm ở phép kiểm tra." },
      { "text": "Dùng `np.linalg.pinv` vì $\\mathbf{A}$ không có nghịch đảo", "explanation": "$\\mathbf{A}$ có nghịch đảo và còn rất ổn định." }
    ]
  }
]
```

### Bài tập: tự viết PageRank

Bốn trang web A, B, C, D trỏ link tới nhau: A trỏ tới B và C, B trỏ tới C, C trỏ tới A, D trỏ tới C. Trang nào quan trọng nhất?

Ý tưởng của Google năm 1998: tưởng tượng một người lướt web mãi. Mỗi lần, với xác suất 85% họ bấm ngẫu nhiên một link trong trang đang xem, với 15% còn lại họ chán và nhảy tới một trang bất kỳ. Trang nào người đó ghé nhiều nhất là trang quan trọng nhất.

Viết hàm `pagerank(links, damping=0.85)` nhận dict như `{"A": ["B", "C"], ...}`, trả về dict tên trang và tỉ lệ thời gian ở trang đó, tổng bằng 1. Trang không có link nào thì coi như nhảy tới mọi trang với xác suất đều nhau.

````solution title="Lời giải"
Dựng ma trận $\mathbf{P}$: $(d \times d)$ với $P_{ij}$ là xác suất đi **từ** trang $j$ **tới** trang $i$, giống ma trận hai gói dịch vụ: cột là hiện tại, hàng là bước sau. Mỗi cột có tổng bằng 1. Rồi cứ nhân tới khi đứng yên.

```python title="PageRank bằng power iteration"
import numpy as np


def pagerank(
    links: dict[str, list[str]], damping: float = 0.85
) -> dict[str, float]:
    """Tỉ lệ thời gian một người lướt web ngẫu nhiên ở mỗi trang."""
    pages = sorted(links)
    index = {page: i for i, page in enumerate(pages)}
    d = len(pages)
    follow = np.zeros((d, d))  # xác suất khi bấm link
    for page, targets in links.items():
        if targets:
            for target in targets:
                follow[index[target], index[page]] += 1 / len(targets)
        else:  # trang cụt: nhảy đi bất kỳ đâu
            follow[:, index[page]] = 1 / d
    P = damping * follow + (1 - damping) / d  # cộng phần nhảy ngẫu nhiên

    rank = np.full(d, 1 / d)  # bắt đầu chia đều
    for _ in range(1000):
        new = P @ rank  # cột nào cũng có tổng 1 nên tổng vẫn là 1
        if np.abs(new - rank).sum() < 1e-12:
            break
        rank = new
    return {page: float(rank[index[page]]) for page in pages}


web = {"A": ["B", "C"], "B": ["C"], "C": ["A"], "D": ["C"]}
for page, share in sorted(pagerank(web).items(), key=lambda x: -x[1]):
    print(f"{page}: {share:.4f}")
print("tổng:", round(sum(pagerank(web).values()), 6))
```

```output
C: 0.3941
A: 0.3725
B: 0.1958
D: 0.0375
tổng: 1.0
```

Trang C đứng đầu vì được nhiều trang trỏ tới nhất. Trang A chỉ có **một** link trỏ tới, nhưng link đó đến từ trang C đang rất nổi tiếng, nên A gần ngang C. Đó là điểm hay của PageRank: link từ trang quan trọng có giá trị hơn. D không ai trỏ tới, chỉ còn phần nhảy ngẫu nhiên $0{,}15 / 4 = 0{,}0375$.

Phần nhảy ngẫu nhiên không chỉ cho giống đời thật. Nhờ nó, mọi ô của $\mathbf{P}$ đều dương, và một định lý (Perron–Frobenius) bảo đảm trị riêng trội là duy nhất, nên thuật toán luôn hội tụ.
````

Luyện thêm: [bộ đề trị riêng và vector riêng](/problems/tri-rieng), bài code [tìm trị riêng lớn nhất](/practice/luy-thua-lap).

Luyện thêm có chấm tự động: [định thức bằng khử Gauss](/practice/dinh-thuc-khu-gauss). Bài tiếp theo, [ma trận đối xứng và SVD](/lesson/ma-tran-doi-xung-va-svd), dùng vector riêng để nén một tấm ảnh.
