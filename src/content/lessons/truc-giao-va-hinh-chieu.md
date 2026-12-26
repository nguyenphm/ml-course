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

### Cái bóng không bao giờ dài hơn vật

Hình chiếu $\mathbf{p}$ là cái bóng của $\mathbf{b}$ in lên đường thẳng theo hướng $\mathbf{a}$. Bóng này dài $\lvert \mathbf{a}^\top\mathbf{b} \rvert / \lVert \mathbf{a} \rVert$. Theo Pythagore, cạnh góc vuông không dài hơn cạnh huyền, nên bóng không dài hơn vật. Nhân hai vế với $\lVert \mathbf{a} \rVert$, ta có **bất đẳng thức Cauchy–Schwarz** (đề thi ở Việt Nam hay gọi là Bunhiacopxki):

$$
\lvert \mathbf{a}^\top\mathbf{b} \rvert \le \lVert \mathbf{a} \rVert\,\lVert \mathbf{b} \rVert
$$

Dấu bằng xảy ra đúng khi hai vector nằm trên cùng một đường thẳng, tức là $\mathbf{b}$ trùng với bóng của nó. Dòng ngắn này đứng sau nhiều thứ bạn đã dùng:

- [Cosine similarity](/lesson/vector-va-ma-tran) là $\mathbf{a}^\top\mathbf{b}$ chia cho $\lVert \mathbf{a} \rVert\,\lVert \mathbf{b} \rVert$, nên luôn nằm trong khoảng từ −1 tới 1.
- Hệ số tương quan là cosine của hai cột dữ liệu đã trừ trung bình, nên cũng vậy. Tính ra 1,2 là code sai, không cần nhìn dữ liệu.
- Đi vòng không ngắn hơn đi thẳng: $\lVert \mathbf{a} + \mathbf{b} \rVert \le \lVert \mathbf{a} \rVert + \lVert \mathbf{b} \rVert$. Muốn chứng minh, bạn khai triển bình phương như ở phần Pythagore rồi chặn số hạng ở giữa bằng Cauchy–Schwarz.

Nó còn tìm được giá trị lớn nhất mà không cần đạo hàm. Bạn có ngân sách để hai đặc trưng thỏa $x^2 + y^2 = 25$ và muốn $3x + 4y$ lớn nhất. Đặt $\mathbf{a} = (3, 4)$ dài 5 và $\mathbf{b} = (x, y)$ cũng dài 5, thì $3x + 4y \le 25$. Dấu bằng xảy ra khi $\mathbf{b}$ cùng hướng với $\mathbf{a}$, tức là $x = 3$, $y = 4$. Cùng lý do đó, đi theo hướng [gradient](/lesson/dao-ham-gradient-chain-rule) là leo dốc nhanh nhất.

### Khoảng cách từ một điểm tới mặt phẳng

Mặt phẳng ở đây không cần đi qua gốc. Nó gồm mọi điểm $\mathbf{x}$ thỏa

$$
\mathbf{w}^\top\mathbf{x} + b = 0
$$

với $\mathbf{w}$ có shape $(d)$ và $b$ là một số. Lấy hai điểm bất kỳ của mặt phẳng rồi trừ hai phương trình cho nhau, ta được $\mathbf{w}^\top(\mathbf{x}_1 - \mathbf{x}_2) = 0$. Vậy $\mathbf{w}$ vuông góc với mọi hướng nằm trong mặt phẳng. Nó gọi là **vector pháp tuyến** (normal vector). Trong mặt phẳng hai chiều thì "mặt phẳng" này là một đường thẳng, còn khi $d > 3$ người ta gọi là **siêu phẳng**.

Từ một điểm $\mathbf{z}$ ở ngoài, đường ngắn nhất là đi dọc theo $\mathbf{w}$. Đi $\mathbf{z} - c\,\mathbf{w}$ cho tới khi chạm mặt phẳng:

$$
\mathbf{w}^\top(\mathbf{z} - c\,\mathbf{w}) + b = 0
\quad\Rightarrow\quad
c = \frac{\mathbf{w}^\top\mathbf{z} + b}{\lVert \mathbf{w} \rVert^2}
$$

Quãng đường đã đi là $\lvert c \rvert\,\lVert \mathbf{w} \rVert$, tức là

$$
\text{dist}(\mathbf{z}) = \frac{\lvert \mathbf{w}^\top\mathbf{z} + b \rvert}{\lVert \mathbf{w} \rVert}
$$

Thử với đường thẳng $3x + 4y - 10 = 0$ và điểm $(6, 3)$. Tử số là $\lvert 18 + 12 - 10 \rvert = 20$, mẫu số là $\sqrt{9 + 16} = 5$, nên khoảng cách bằng 4. Ở đây $c = 20/25 = 0{,}8$, nên chân đường vuông góc là $(6, 3) - 0{,}8\,(3, 4) = (3{,}6;\ -0{,}2)$. Thay vào kiểm tra: $10{,}8 - 0{,}8 - 10 = 0$.

Bỏ dấu giá trị tuyệt đối thì được **khoảng cách có dấu**: dương là ở phía $\mathbf{w}$ chỉ tới, âm là ở phía bên kia. Bộ phân loại tuyến tính nào cũng hoạt động như vậy. Dấu cho biết điểm thuộc lớp nào, còn độ lớn cho biết nó cách ranh giới bao xa. [SVM](/lesson/knn-naive-bayes-svm) đi xa thêm một bước: chọn mặt phẳng sao cho khoảng cách tới điểm gần nhất là lớn nhất.

### Tích có hướng: tìm hướng vuông góc với cả hai

Trong không gian ba chiều, hai cây bút đặt chéo nhau trên bàn đều nằm trong mặt bàn. Hướng nào vuông góc với cả hai? Hướng thẳng đứng. **Tích có hướng** (cross product) tính ra đúng hướng đó:

$$
\mathbf{u} \times \mathbf{v} =
\begin{bmatrix}
u_2 v_3 - u_3 v_2 \\
u_3 v_1 - u_1 v_3 \\
u_1 v_2 - u_2 v_1
\end{bmatrix}
$$

Cả ba vector đều có shape $(3)$. Đây là phép tính chỉ dành cho ba chiều, nên bạn ít gặp nó trong đại số của mạng nơ-ron. Trong đồ họa, robot và dữ liệu 3D thì gặp hằng ngày.

Lấy $\mathbf{u} = (1, 1, 0)$ và $\mathbf{v} = (1, 0, 1)$:

- Dòng một: $1 \cdot 1 - 0 \cdot 0 = 1$.
- Dòng hai: $0 \cdot 1 - 1 \cdot 1 = -1$.
- Dòng ba: $1 \cdot 0 - 1 \cdot 1 = -1$.

Vậy $\mathbf{u} \times \mathbf{v} = (1, -1, -1)$. Nhân thử với $\mathbf{u}$ được $1 - 1 + 0 = 0$, với $\mathbf{v}$ được $1 + 0 - 1 = 0$, đúng là vuông góc với cả hai.

Kết quả còn hai điều đáng nhớ:

- **Độ dài** của nó là diện tích hình bình hành có hai cạnh $\mathbf{u}$, $\mathbf{v}$, ở đây là $\sqrt{3} \approx 1{,}73$. Chia đôi thì được diện tích tam giác. Hai vector cùng phương thì diện tích bằng 0, và tích có hướng là vector 0.
- **Thứ tự** quyết định chiều: $\mathbf{v} \times \mathbf{u} = -(\mathbf{u} \times \mathbf{v})$. Quy ước quen thuộc là bàn tay phải: khum các ngón từ $\mathbf{u}$ sang $\mathbf{v}$, ngón cái chỉ hướng của $\mathbf{u} \times \mathbf{v}$.

Ghép với mục trước, bạn viết được mặt phẳng đi qua ba điểm. Lấy hai cạnh xuất phát từ một điểm, tích có hướng của chúng là $\mathbf{w}$, rồi thay một trong ba điểm vào để tìm $b$.

```video
{
  "title": "Vì sao nhân hai vectơ lại ra một VECTƠ? | Tích có hướng — Toán 12",
  "source": "Toán Thầy Việt",
  "youtubeId": "v_gsssplrAg",
  "searchQuery": "Toán Thầy Việt Vì sao nhân hai vectơ lại ra một VECTƠ Tích có hướng Toán 12",
  "length": "8:46",
  "lang": "vi",
  "note": "Vì sao nhân hai vector lại ra một vector, giảng theo chương trình lớp 12."
}
```

```video
{
  "title": "Cross products | Chapter 10, Essence of linear algebra",
  "source": "3Blue1Brown",
  "youtubeId": "eu6i7WJeinw",
  "searchQuery": "3Blue1Brown Cross products Chapter 10 Essence of linear algebra",
  "length": "8:54",
  "lang": "en",
  "note": "Vì sao độ dài của tích có hướng là diện tích hình bình hành, nhìn bằng hình động."
}
```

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

Phép chiếu tách mỗi vector $\mathbf{b}$ thành đúng hai phần, và chỉ có một cách tách: phần $\mathbf{p}$ nằm trong không gian con, và phần $\mathbf{b} - \mathbf{p}$ vuông góc với cả không gian con đó. Tất cả những vector vuông góc với một không gian con $S$ gom lại cũng thành một không gian con, gọi là **phần bù trực giao** (orthogonal complement), ký hiệu $S^\perp$. Trong không gian ba chiều, phần bù trực giao của mặt sàn là đường thẳng đứng. Số chiều của hai bên cộng lại bằng số chiều của cả không gian: $2 + 1 = 3$. Bạn đã gặp một cặp như vậy ở bài trước: hạt nhân là phần bù trực giao của [không gian hàng](/lesson/he-phuong-trinh-va-hang?muc=khong-gian-con-nhung-vung-khep-kin).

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

### Cách thư viện làm QR: soi gương

Gram–Schmidt dễ hiểu, nhưng mỗi bước trừ lại để lọt một ít sai số làm tròn. Cột càng nhiều và càng gần cùng hướng thì các $\mathbf{q}_k$ càng lệch khỏi góc vuông. `np.linalg.qr` dùng cách khác, gọi là **phản xạ Householder**: đặt một tấm gương sao cho ảnh của cột đầu tiên nằm gọn trên trục thứ nhất.

Gương là mặt phẳng qua gốc, vuông góc với vector đơn vị $\mathbf{u}$. Từ $\mathbf{x}$ đi tới gương thì phải bỏ phần $(\mathbf{u}^\top\mathbf{x})\,\mathbf{u}$. Ảnh ở phía bên kia, xa đúng bằng ngần ấy, nên bỏ hai lần:

$$
\mathbf{x} - 2\,(\mathbf{u}^\top\mathbf{x})\,\mathbf{u} = \mathbf{H}\mathbf{x}
\qquad\text{,}\qquad
\mathbf{H} = \mathbf{I} - 2\,\mathbf{u}\mathbf{u}^\top
$$

$\mathbf{u}$ có shape $(n)$, còn $\mathbf{u}\mathbf{u}^\top$ và $\mathbf{H}$ là $(n \times n)$. Soi hai lần thì về chỗ cũ, nên $\mathbf{H}\mathbf{H} = \mathbf{I}$. Ngoài ra $\mathbf{H}^\top = \mathbf{H}$, vậy $\mathbf{H}$ là một ma trận trực giao.

Muốn gương đưa $\mathbf{a}$ tới $\mathbf{e}$ có cùng độ dài, chọn $\mathbf{u}$ theo hướng $\mathbf{a} - \mathbf{e}$. Ví dụ $\mathbf{a} = (3, 4)$ dài 5, ta muốn đưa nó tới $\mathbf{e} = (5, 0)$. Hướng cần tìm là $(-2, 4)$, chia cho độ dài $\sqrt{20}$ thì được $\mathbf{u}$. Khi đó $\mathbf{u}^\top\mathbf{a} = 10/\sqrt{20}$, phần phải bỏ là $2 \cdot \frac{10}{20}\,(-2, 4) = (-2, 4)$, và $\mathbf{a} - (-2, 4) = (5, 0)$, đúng ý.

Soi cột đầu xong thì làm tiếp với cột hai trên các hàng còn lại. Sau $d$ tấm gương, $\mathbf{A}$ biến thành ma trận tam giác trên $\mathbf{R}$, và tích của các tấm gương cho ra $\mathbf{Q}$. Soi gương không kéo dài vector nào, nên sai số không bị phóng to. Phần code bên dưới so ba cách trên cùng một ma trận khó.

### Khi vector là cả một hàm số: chuỗi Fourier

Đàn guitar và sáo cùng chơi một nốt La, bạn nhắm mắt vẫn phân biệt được. Cùng độ cao nhưng hình dạng sóng khác nhau. Năm 1807, Joseph Fourier nêu một ý táo bạo: sóng lặp lại nào cũng ghép được từ những sóng sin đơn giản. Muốn biết trong đó có bao nhiêu sóng nào, ta chỉ cần **chiếu**.

Nhưng hàm số thì có liên quan gì tới vector? Đo $f(t)$ tại $n$ thời điểm, bạn có một vector $n$ số. Đo càng dày, vector càng dài. Tích vô hướng là "nhân từng cặp rồi cộng", và khi các điểm đo sít vào nhau thì phép cộng trở thành [tích phân](/lesson/gioi-han-dao-ham-tich-phan):

$$
\langle f, g \rangle = \int_0^{2\pi} f(t)\,g(t)\,dt
$$

Dùng tích vô hướng này, các sóng $1$, $\cos t$, $\sin t$, $\cos 2t$, $\sin 2t$, ... vuông góc với nhau từng đôi một. Ví dụ $\sin t$ nhân $\sin 2t$ có phần dương bằng đúng phần âm, cộng lại thành 0. Mỗi sóng $\sin kt$ có bình phương độ dài là $\int_0^{2\pi} \sin^2 kt\,dt = \pi$.

Đã có các hướng vuông góc thì công thức chiếu lên một đường thẳng dùng lại được y nguyên. Hệ số của $f$ theo sóng $\sin kt$ là

$$
b_k = \frac{\langle f, \sin kt \rangle}{\langle \sin kt, \sin kt \rangle} = \frac{1}{\pi}\int_0^{2\pi} f(t)\,\sin kt\,dt
$$

Hệ số $a_k$ của $\cos kt$ tính tương tự, còn $a_0$ là giá trị trung bình của $f$. Cộng tất cả các hình chiếu lại, ta được **chuỗi Fourier**:

$$
f(t) = a_0 + \sum_{k=1}^{\infty} \left( a_k \cos kt + b_k \sin kt \right)
$$

Hàm liên tục và có đạo hàm từng khúc thì dấu bằng đúng tại mọi điểm. Tại chỗ $f$ nhảy bậc, chuỗi chạy về điểm chính giữa bậc.

Làm thử với **sóng vuông**: bằng 1 ở nửa vòng đầu, bằng −1 ở nửa vòng sau. Hai nửa góp phần như nhau, nên

$$
b_k = \frac{2}{\pi}\int_0^{\pi} \sin kt\,dt = \frac{2}{\pi} \cdot \frac{1 - \cos k\pi}{k}
$$

Với $k$ chẵn thì $\cos k\pi = 1$ và $b_k = 0$. Với $k$ lẻ thì $\cos k\pi = -1$ và $b_k = \frac{4}{\pi k}$. Các $a_k$ đều bằng 0. Vậy sóng vuông là

$$
\frac{4}{\pi}\left( \sin t + \frac{\sin 3t}{3} + \frac{\sin 5t}{5} + \cdots \right)
$$

Vì các sóng vuông góc với nhau, Pythagore cho biết mỗi sóng giữ bao nhiêu phần **năng lượng** (bình phương độ dài) của cả hàm. Riêng $\sin t$ đã giữ $8/\pi^2 \approx 81\%$, năm sóng lẻ đầu tiên giữ 96%. Đây là ý tưởng chung của việc nén ảnh và âm thanh: đổi sang tọa độ theo sóng, giữ vài hệ số lớn, bỏ hàng nghìn hệ số nhỏ. JPEG dùng một họ hàng gần của chuỗi này, chỉ gồm các sóng cos.

Trong khóa học này, bạn sẽ gặp lại nó khi vẽ phổ của [âm thanh và giọng nói](/lesson/am-thanh-va-giong-noi), khi bắt nhịp theo mùa của [chuỗi thời gian](/lesson/arima-va-du-bao-bang-ml), và khi [Transformer](/lesson/kien-truc-transformer) đánh số vị trí bằng các sóng sin, cos nhanh chậm khác nhau.

## Trực quan hóa và video

![Trái: vector b nằm ngoài mặt phẳng tạo bởi các cột của A, hình chiếu p nằm trong mặt phẳng, đoạn nối b với p vuông góc với mặt phẳng. Phải: ba lần cân và đường ngang tại trung bình 5,1, các đoạn dọc là phần dư.](/images/hinh-chieu-len-mat-phang.svg)

Hai hình nói cùng một chuyện. Bên trái, mỗi **trục** là một mẫu dữ liệu và ta thấy phép chiếu. Bên phải, mỗi **chấm** là một mẫu và ta thấy các phần dư. Phần dư bên phải ghép lại thành đúng đoạn nét đứt bên trái.

Trong bài [hồi quy tuyến tính](/lesson/hoi-quy-tuyen-tinh) bạn sẽ gặp lại phương trình (1) với tên khác: $\mathbf{A}$ là bảng dữ liệu $\mathbf{X}$, $\mathbf{b}$ là đáp án $\mathbf{y}$, và $\hat{\mathbf{x}}$ là bộ trọng số.

![Trái: đồ thị sin t nhân sin 2t, phần dương bằng phần âm nên tổng bằng 0. Giữa: ghép 1, 3 rồi 15 sóng sin thành sóng vuông, càng nhiều sóng càng sát. Phải: hệ số của sin kt với k từ 1 tới 9, chỉ k lẻ khác 0, lần lượt giữ 81%, 9%, 3%, 2% và 1% năng lượng.](/images/chuoi-fourier-song-vuong.svg)

Hình giữa có một chi tiết hay bị hỏi: ngay cạnh chỗ nhảy bậc, đường ghép luôn vọt lố khoảng 9% độ cao của bậc. Thêm sóng không làm chỗ lố thấp đi, chỉ làm nó hẹp lại. Đây là **hiện tượng Gibbs**. Nó cũng là một lý do khiến ảnh JPEG nén mạnh có vệt gợn quanh các nét chữ.

```video
{
  "title": "TTV: Chuỗi Fourier - Chuỗi có thể vẽ bất kỳ hình dạng gì mà bạn muốn",
  "source": "Toán Thú Vị",
  "youtubeId": "Ya-feoX0Qkk",
  "searchQuery": "Toán Thú Vị TTV Chuỗi Fourier - Chuỗi có thể vẽ bất kỳ hình dạng gì mà bạn muốn",
  "length": "16:48",
  "lang": "vi",
  "note": "Ghép các vòng tròn quay để vẽ ra hình bất kỳ: chuỗi Fourier bằng hình động, thuyết minh tiếng Việt."
}
```

```video
{
  "title": "But what is a Fourier series?  From heat flow to drawing with circles | DE4",
  "source": "3Blue1Brown",
  "youtubeId": "r6sGWTCMz2k",
  "searchQuery": "3Blue1Brown But what is a Fourier series From heat flow to drawing with circles DE4",
  "length": "24:47",
  "lang": "en",
  "note": "Chuỗi Fourier từ bài toán truyền nhiệt, có đoạn tính hệ số của sóng vuông."
}
```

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

Hơn được bao nhiêu? Thử trên một ma trận khó, có các cột $1, t, t^2, \dots, t^{11}$ gần cùng hướng. Nếu $\mathbf{Q}$ thật sự trực chuẩn thì $\mathbf{Q}^\top\mathbf{Q} - \mathbf{I}$ phải toàn số 0:

```python title="Ba cách làm QR trên cùng một ma trận khó"
import numpy as np


def gram_schmidt(A, cai_tien):
    """Trả về Q (n, d). cai_tien: tính hệ số từ phần còn lại."""
    Q = np.zeros_like(A)
    for k in range(A.shape[1]):
        u = A[:, k].copy()
        for i in range(k):
            nguon = u if cai_tien else A[:, k]
            u -= (Q[:, i] @ nguon) * Q[:, i]
        Q[:, k] = u / np.linalg.norm(u)
    return Q


t = np.linspace(0, 1, 50)
A = np.vander(t, 12, increasing=True)      # (50, 12)
cac_cach = {
    "Gram-Schmidt gốc": gram_schmidt(A, False),
    "Gram-Schmidt cải tiến": gram_schmidt(A, True),
    "np.linalg.qr (Householder)": np.linalg.qr(A)[0],
}
for ten, Q in cac_cach.items():
    lech = np.abs(Q.T @ Q - np.eye(12)).max()
    print(f"{ten:27} lệch {lech:.1f}, dưới 1e-14: {lech < 1e-14}")

# Một tấm gương đưa (3, 4) về trục thứ nhất
a, e = np.array([3.0, 4.0]), np.array([5.0, 0.0])
u = (a - e) / np.linalg.norm(a - e)
H = np.eye(2) - 2 * np.outer(u, u)
print("H a =", (H @ a).round(10) + 0.0)
print("H H = I:", np.allclose(H @ H, np.eye(2)))
```

```output
Gram-Schmidt gốc            lệch 1.0, dưới 1e-14: False
Gram-Schmidt cải tiến       lệch 0.0, dưới 1e-14: False
np.linalg.qr (Householder)  lệch 0.0, dưới 1e-14: True
H a = [5. 0.]
H H = I: True
```

Ở bản gốc, có hai cột đáng lẽ vuông góc mà tích vô hướng của chúng lên tới 1,0, tức là gần như trùng nhau. Bản cải tiến còn lệch cỡ một phần tỉ. Householder lệch ngang mức sai số làm tròn của `float64`.

### Tách sóng vuông thành các sóng sin

```python title="Chiếu sóng vuông lên từng sóng sin"
import numpy as np


def he_so(f, g):
    """Hệ số khi chiếu f lên g. Hai dãy giá trị cùng độ dài (n,)."""
    return (f @ g) / (g @ g)


n = 100_000
t = (np.arange(n) + 0.5) * 2 * np.pi / n      # chia đều một vòng
vuong = np.where(t < np.pi, 1.0, -1.0)        # sóng vuông

print("sin t và sin 2t vuông góc:",
      np.isclose(np.sin(t) @ np.sin(2 * t), 0))
print("hệ số của sin 2t bằng 0:  ",
      np.isclose(he_so(vuong, np.sin(2 * t)), 0))

gan_dung = np.zeros(n)
for k in (1, 3, 5, 7, 9):
    b = he_so(vuong, np.sin(k * t))
    gan_dung += b * np.sin(k * t)             # cộng thêm một hình chiếu
    giu = (gan_dung @ gan_dung) / (vuong @ vuong)
    print(f"k = {k}: b = {b:.4f}, 4/(πk) = {4 / np.pi / k:.4f}, "
          f"giữ {giu:.1%}")
```

```output
sin t và sin 2t vuông góc: True
hệ số của sin 2t bằng 0:   True
k = 1: b = 1.2732, 4/(πk) = 1.2732, giữ 81.1%
k = 3: b = 0.4244, 4/(πk) = 0.4244, giữ 90.1%
k = 5: b = 0.2546, 4/(πk) = 0.2546, giữ 93.3%
k = 7: b = 0.1819, 4/(πk) = 0.1819, giữ 95.0%
k = 9: b = 0.1415, 4/(πk) = 0.1415, giữ 96.0%
```

Không có công thức nào mới trong đoạn code này. Hàm `he_so` chính là công thức $c$ ở phần chiếu lên một đường thẳng. Bạn thử thay `vuong` bằng sóng răng cưa `t - np.pi` xem: lần này sóng chẵn cũng góp mặt, và hệ số của $\sin kt$ là $-2/k$.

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
  },
  {
    "id": "khoang-cach-co-dau",
    "prompt": "Một mô hình tuyến tính có $\\lVert \\mathbf{w} \\rVert = 3$. Với điểm $\\mathbf{z}$, bạn tính được $\\mathbf{w}^\\top\\mathbf{z} + b = -6$. Điểm này ở đâu so với ranh giới?",
    "options": [
      { "text": "Cách ranh giới 6 đơn vị, ở phía mà $\\mathbf{w}$ chỉ tới", "explanation": "Con số 6 chưa chia cho độ dài của $\\mathbf{w}$, và dấu âm cho biết phía ngược lại." },
      { "text": "Cách ranh giới 2 đơn vị, ở phía mà $\\mathbf{w}$ chỉ tới", "explanation": "Độ lớn đúng, nhưng dấu âm nghĩa là điểm nằm ở phía bên kia." },
      { "text": "Cách ranh giới 2 đơn vị, ở phía ngược với $\\mathbf{w}$", "explanation": "Đúng. Chia $-6$ cho 3 được $-2$: độ lớn là khoảng cách, dấu là phía.", "correct": true },
      { "text": "Nằm ngay trên ranh giới, vì giá trị nhỏ hơn 0", "explanation": "Chỉ khi giá trị bằng đúng 0 thì điểm mới nằm trên ranh giới." }
    ]
  },
  {
    "id": "tuong-quan-sai",
    "prompt": "Đồng nghiệp tự viết hàm tính hệ số tương quan và ra 1,07 trên một cặp cột. Bạn kết luận gì?",
    "options": [
      { "text": "Hai cột tương quan rất mạnh, mạnh hơn cả mức 1", "explanation": "Không có mức nào cao hơn 1. Cauchy–Schwarz chặn điều đó." },
      { "text": "Dữ liệu có giá trị ngoại lai, cần bỏ bớt rồi tính lại", "explanation": "Ngoại lai làm hệ số lệch đi, nhưng không bao giờ đẩy nó ra ngoài khoảng từ −1 tới 1." },
      { "text": "Cột có đơn vị đo quá lớn, cần chuẩn hóa trước", "explanation": "Đổi đơn vị không làm đổi hệ số tương quan, vì tử và mẫu cùng nhân lên như nhau." },
      { "text": "Hàm viết sai, ví dụ tử chia cho $n - 1$ còn mẫu chia cho $n$", "explanation": "Đúng. Theo Cauchy–Schwarz, kết quả không thể vượt quá 1. Vượt nhiều hơn sai số làm tròn thì lỗi nằm ở code.", "correct": true }
    ]
  }
]
```

**Bài tập nhỏ.** Hai vector `u`, `v` không vuông góc với nhau, và một điểm `b`, đều có shape `(3,)`. Viết hàm `project_plane(b, u, v)` trả về điểm gần `b` nhất trên mặt phẳng đi qua gốc tọa độ và chứa `u`, `v`. Chỉ dùng tích vô hướng, không gọi `solve` hay `lstsq`.

Trước khi viết, hãy thử trả lời: chiếu `b` lên `u`, chiếu `b` lên `v`, rồi cộng hai cái bóng lại thì có đúng không?

````solution
Không đúng, vì `u` và `v` có một phần cùng hướng, và phần đó bị đếm hai lần. Làm một bước Gram–Schmidt trước: bỏ khỏi `v` phần nằm theo `u`. Hai hướng còn lại vuông góc với nhau, nên cộng hai cái bóng được.

Trong ba chiều còn một đường tắt: tích có hướng cho ngay pháp tuyến `w` của mặt phẳng, rồi bỏ khỏi `b` phần nằm theo `w`. Đoạn code dưới đây so cả hai cách.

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

w = np.cross(u, v)                         # vuông góc với cả mặt phẳng
print("cách của pháp tuyến:", np.allclose(p, b - project(b, w)))

sai = project(b, u) + project(b, v)        # cộng thẳng hai cái bóng
print("cộng thẳng:", sai, "cách b", np.linalg.norm(b - sai).round(3))
print("đúng cách: cách b", np.linalg.norm(b - p).round(3))
```

```output
hình chiếu: [2.333 0.667 1.667]
phần dư vuông góc: True
khớp lstsq: True
cách của pháp tuyến: True
cộng thẳng: [3.5 1.5 2. ] cách b 2.739
đúng cách: cách b 2.309
```
````

Luyện tay thêm với [bộ đề trực giao và hình chiếu](/problems/truc-giao-hinh-chieu). Bài sau nói về ma trận như một [phép biến đổi không gian](/lesson/bien-doi-tuyen-tinh-va-eigenvector).
