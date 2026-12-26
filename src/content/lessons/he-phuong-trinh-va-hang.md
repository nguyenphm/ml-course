## Trực giác

Quán không ghi giá. Bàn bên gọi 2 ly trà sữa và 1 cái bánh, trả 70 nghìn. Bàn kia gọi 1 ly trà sữa và 3 cái bánh, trả 85 nghìn. Giá mỗi món là bao nhiêu?

Bạn giải được ngay từ hồi cấp hai: gọi giá trà là $x$, giá bánh là $y$, viết hai phương trình, khử bớt một ẩn. Kết quả là trà 25, bánh 20.

Bây giờ đổi đề một chút. Bàn thứ hai gọi 4 ly trà và 2 cái bánh, trả 140. Bạn tính mãi không ra, vì hóa đơn đó chỉ là hóa đơn đầu nhân đôi. **Có hai phương trình nhưng chỉ có một mẩu thông tin.** Còn nếu bàn thứ hai trả 150 thì hai hóa đơn mâu thuẫn, chắc có ai tính nhầm.

Vậy một hệ phương trình có đúng ba khả năng:

- **một nghiệm:** thông tin vừa đủ,
- **vô số nghiệm:** thông tin bị trùng, còn thiếu,
- **vô nghiệm:** thông tin mâu thuẫn.

Con số đếm "có bao nhiêu mẩu thông tin thật sự" gọi là **hạng** (rank). Đó là nhân vật chính của bài này.

Trong ML bạn gặp nó liên tục. Bảng dữ liệu có cột "diện tích mét vuông" và cột "diện tích feet vuông" thì hai cột chỉ mang một thông tin, và mô hình không biết nên chia trọng số cho cột nào. Kỹ thuật LoRA để tinh chỉnh mô hình ngôn ngữ lớn thì cố ý ép hạng xuống thấp cho rẻ. Cả hai chuyện đều là chuyện về hạng.

```video
{
  "title": "Gaussian Elimination",
  "source": "Leios",
  "youtubeId": "2tlwSqblrvU",
  "searchQuery": "Leios Gaussian Elimination",
  "length": "5:45",
  "lang": "en",
  "note": "Năm phút xem phép khử Gauss bằng hình, hợp để xem trước phần tính tay ở dưới."
}
```

## Nền tảng toán học

### Viết gọn cả hệ thành một dòng

Hai hóa đơn ở trên viết thành ma trận:

$$
\underbrace{\begin{bmatrix} 2 & 1 \\ 1 & 3 \end{bmatrix}}_{\mathbf{A}}
\underbrace{\begin{bmatrix} x \\ y \end{bmatrix}}_{\mathbf{x}}
=
\underbrace{\begin{bmatrix} 70 \\ 85 \end{bmatrix}}_{\mathbf{b}}
$$

- $\mathbf{A}$: $(m \times d)$, mỗi hàng là một phương trình, mỗi cột là một ẩn. Ở đây $m = d = 2$.
- $\mathbf{x}$: $(d)$, các ẩn cần tìm.
- $\mathbf{b}$: $(m)$, vế phải.

Có hai cách nhìn $\mathbf{A}\mathbf{x} = \mathbf{b}$, và cách thứ hai quan trọng hơn cho ML:

- **Nhìn theo hàng:** mỗi phương trình là một đường thẳng, nghiệm là chỗ các đường cắt nhau.
- **Nhìn theo cột:** tìm xem phải lấy bao nhiêu phần cột thứ nhất, bao nhiêu phần cột thứ hai để cộng lại thành $\mathbf{b}$.

$$
x \begin{bmatrix} 2 \\ 1 \end{bmatrix} + y \begin{bmatrix} 1 \\ 3 \end{bmatrix} = \begin{bmatrix} 70 \\ 85 \end{bmatrix}
$$

### Khử Gauss: làm có hệ thống

Có ba thao tác không làm đổi nghiệm: đổi chỗ hai hàng, nhân một hàng với số khác 0, cộng vào một hàng bội của hàng khác. Mục tiêu là tạo ra dạng bậc thang, mỗi hàng dưới bớt đi ít nhất một ẩn.

Thử với ba ẩn. Viết gộp $\mathbf{A}$ và $\mathbf{b}$ vào một bảng:

$$
\left[\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\ 2 & 3 & 1 & 11 \\ 1 & 2 & 3 & 14 \end{array}\right]
\;\to\;
\left[\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\ 0 & 1 & -1 & -1 \\ 0 & 1 & 2 & 8 \end{array}\right]
\;\to\;
\left[\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\ 0 & 1 & -1 & -1 \\ 0 & 0 & 3 & 9 \end{array}\right]
$$

Bước đầu: hàng 2 trừ 2 lần hàng 1, hàng 3 trừ hàng 1. Bước sau: hàng 3 trừ hàng 2. Giờ đi ngược từ dưới lên:

$$
\begin{aligned}
3z &= 9 &&\Rightarrow z = 3 \\
y - z &= -1 &&\Rightarrow y = 2 \\
x + y + z &= 6 &&\Rightarrow x = 1
\end{aligned}
$$

Số khác 0 đầu tiên của mỗi hàng bậc thang, ở đây là 1, 1, 3, gọi là **phần tử trụ** (pivot). Đếm số trụ là biết hạng.

```video
{
  "title": "TOÁN CAO CẤP - GIẢI HỆ PHƯƠNG TRÌNH TUYẾN TÍNH BẰNG PHƯƠNG PHÁP GAUSS - THẦY KENKA - BT1",
  "source": "Học Toán Cùng Thầy Kenka - Tiến Sĩ Trần Hoan",
  "youtubeId": "0XeU4Li5p9M",
  "searchQuery": "Học Toán Cùng Thầy Kenka - Tiến Sĩ Trần Hoan TOÁN CAO CẤP - GIẢI HỆ PHƯƠNG TRÌNH TUYẾN TÍNH BẰNG PHƯƠNG PHÁP GAUSS - THẦY KENKA - BT1",
  "length": "10:51",
  "lang": "vi",
  "note": "Giải tay một hệ bằng phương pháp Gauss, trình bày như khi đi thi."
}
```

### Tổ hợp tuyến tính và span

Lấy vài vector, nhân mỗi cái với một số rồi cộng lại, ta được một **tổ hợp tuyến tính** (linear combination):

$$
c_1 \mathbf{v}_1 + c_2 \mathbf{v}_2 + \dots + c_k \mathbf{v}_k
$$

Tập hợp mọi điểm tới được bằng cách đó gọi là **span** của các vector. Trong không gian ba chiều, span của một vector là một đường thẳng, của hai vector không cùng phương là một mặt phẳng.

Nhìn theo cột, câu hỏi "hệ có nghiệm không" trở thành: $\mathbf{b}$ có nằm trong span của các cột của $\mathbf{A}$ không?

### Độc lập tuyến tính, cơ sở, số chiều

Các vector $\mathbf{v}_1, \dots, \mathbf{v}_k$ là **độc lập tuyến tính** (linearly independent) nếu không vector nào viết được từ những vector còn lại. Định nghĩa dùng để tính toán là: phương trình

$$
c_1 \mathbf{v}_1 + \dots + c_k \mathbf{v}_k = \mathbf{0}
$$

chỉ có nghiệm $c_1 = \dots = c_k = 0$.

Ví dụ $(1, 2)$ và $(2, 4)$ thì phụ thuộc, vì cái sau gấp đôi cái trước. Còn $(1, 2)$ và $(2, 5)$ thì độc lập.

**Cơ sở** (basis) của một không gian là bộ vector vừa độc lập vừa có span phủ hết không gian đó. Nói dễ hiểu là bộ hướng dẫn đường ngắn gọn nhất: không thừa hướng nào, không thiếu hướng nào. Số vector trong cơ sở luôn như nhau và gọi là **số chiều** (dimension).

### Hạng

**Hạng** của $\mathbf{A}$, viết $\operatorname{rank}(\mathbf{A})$, là số cột độc lập tuyến tính nhiều nhất chọn ra được. Nó cũng đúng bằng số hàng độc lập, và bằng số phần tử trụ sau khi khử Gauss. Vài tính chất hay dùng:

$$
\begin{aligned}
\operatorname{rank}(\mathbf{A}) &\le \min(m, d) \\
\operatorname{rank}(\mathbf{A}\mathbf{B}) &\le \min(\operatorname{rank}\mathbf{A}, \operatorname{rank}\mathbf{B}) \\
\operatorname{rank}(\mathbf{A}^\top \mathbf{A}) &= \operatorname{rank}(\mathbf{A})
\end{aligned}
$$

Bất đẳng thức ở giữa đáng nhớ: nhân thêm ma trận không tạo ra thông tin mới. Nếu ép dữ liệu 1000 chiều qua một lớp chỉ có 10 nơ-ron rồi phóng lại lên 1000 chiều, kết quả vẫn chỉ có hạng tối đa 10.

### Khi nào có nghiệm, có mấy nghiệm?

Gọi $r = \operatorname{rank}(\mathbf{A})$ và $r' = \operatorname{rank}([\mathbf{A} \mid \mathbf{b}])$, trong đó $[\mathbf{A} \mid \mathbf{b}]$ là bảng gộp thêm cột $\mathbf{b}$.

| Tình huống | Số nghiệm | Ví dụ hóa đơn |
|---|---|---|
| $r < r'$ | không có | hai hóa đơn mâu thuẫn |
| $r = r' = d$ | đúng một | thông tin vừa đủ |
| $r = r' < d$ | vô số | hóa đơn thứ hai là bản nhân đôi |

Khi có vô số nghiệm, hiệu của hai nghiệm bất kỳ là một vector $\mathbf{z}$ thỏa $\mathbf{A}\mathbf{z} = \mathbf{0}$. Tập các $\mathbf{z}$ như thế gọi là **không gian hạt nhân** (null space). Số chiều của nó là phần còn thiếu:

$$
\operatorname{rank}(\mathbf{A}) + \dim \operatorname{null}(\mathbf{A}) = d \tag{1}
$$

Đọc là: số hướng thấy được cộng số hướng bị mù bằng tổng số hướng. Nếu $\mathbf{z}$ nằm trong hạt nhân của lớp đầu tiên trong mạng nơ-ron, thì cộng $\mathbf{z}$ vào đầu vào, mô hình không hề nhận ra.

### Không gian con: những vùng khép kín

Đứng ở gốc tọa độ, bạn chỉ được đi dọc theo vài hướng cho trước, tới lui bao xa tùy ý. Những chỗ tới được làm thành một vùng **khép kín**: cộng hai điểm trong vùng, hay nhân một điểm với một số, thì vẫn ở trong vùng. Vùng như vậy gọi là **không gian con** (subspace). Nó luôn chứa gốc tọa độ, vì nhân với 0 là về gốc.

Trong không gian ba chiều chỉ có bốn loại không gian con: riêng điểm gốc, một đường thẳng qua gốc, một mặt phẳng qua gốc, hoặc cả không gian. Mặt phẳng không đi qua gốc thì không tính, vì lấy một điểm của nó nhân đôi là đã văng ra ngoài.

Mỗi ma trận $\mathbf{A}$ $(m \times d)$ hạng $r$ có sẵn ba không gian con đáng nhớ:

| Tên | Gồm những gì | Mỗi vector có | Số chiều |
|---|---|---|---|
| **Không gian cột** (column space) | mọi $\mathbf{A}\mathbf{x}$, tức mọi vế phải làm hệ có nghiệm | $m$ số | $r$ |
| **Không gian hàng** (row space) | mọi tổ hợp tuyến tính của các hàng | $d$ số | $r$ |
| **Hạt nhân** (null space) | mọi $\mathbf{z}$ thỏa $\mathbf{A}\mathbf{z} = \mathbf{0}$ | $d$ số | $d - r$ |

Thử với hai hóa đơn trùng nhau ở đầu bài, $\mathbf{A} = \begin{bmatrix} 2 & 1 \\ 4 & 2 \end{bmatrix}$:

- **Không gian cột** là đường thẳng theo hướng $(1, 2)$, vì cả hai cột đều nằm trên đó. Hai bàn trả $(70, 140)$ thì nằm trên đường này. Trả $(70, 150)$ thì không, nên hệ vô nghiệm.
- **Không gian hàng** là đường thẳng theo hướng $(2, 1)$.
- **Hạt nhân** là đường thẳng theo hướng $(1, -2)$. Trà đắt lên 1 nghìn và bánh rẻ đi 2 nghìn thì cả hai hóa đơn y nguyên, nên nhìn hóa đơn không thể phát hiện.

Để ý $(2, 1)$ và $(1, -2)$ vuông góc với nhau: $2 \cdot 1 + 1 \cdot (-2) = 0$. Lúc nào cũng vậy, vì $\mathbf{A}\mathbf{z} = \mathbf{0}$ có nghĩa là $\mathbf{z}$ có tích vô hướng bằng 0 với từng hàng của $\mathbf{A}$.

### Ma trận nghịch đảo

Ma trận vuông $\mathbf{A}$ $(d \times d)$ có hạng đầy đủ thì có **nghịch đảo** $\mathbf{A}^{-1}$, cùng shape, thỏa $\mathbf{A}^{-1}\mathbf{A} = \mathbf{I}$, với $\mathbf{I}$ là ma trận đơn vị. Khi đó $\mathbf{x} = \mathbf{A}^{-1}\mathbf{b}$. Với ma trận $2 \times 2$:

$$
\begin{bmatrix} a & b \\ c & d \end{bmatrix}^{-1}
= \frac{1}{ad - bc}\begin{bmatrix} d & -b \\ -c & a \end{bmatrix}
$$

Con số $ad - bc$ là **định thức** (determinant). Nó bằng 0 đúng khi hai cột cùng phương, và lúc đó công thức chia cho 0, tức không có nghịch đảo. Bài [biến đổi tuyến tính](/lesson/bien-doi-tuyen-tinh-va-eigenvector) sẽ cho thấy định thức có nghĩa hình học rất đẹp.

Hai quy tắc tính: $(\mathbf{A}\mathbf{B})^{-1} = \mathbf{B}^{-1}\mathbf{A}^{-1}$, đảo thứ tự như khi cởi giày trước rồi mới cởi vớ, và $(\mathbf{A}^\top)^{-1} = (\mathbf{A}^{-1})^\top$.

### Phân rã LU: khử một lần, dùng cả nghìn lần

Quán đổi giá mỗi ngày, nhưng ba bàn khách quen thì hôm nào cũng gọi y như cũ. Vế trái $\mathbf{A}$ không đổi, chỉ vế phải $\mathbf{b}$ đổi. Ngày nào cũng khử Gauss lại từ đầu thì phí, vì các bước khử chỉ phụ thuộc vào $\mathbf{A}$. Vậy hãy **ghi lại các bước khử** để dùng lại.

Ở ví dụ ba ẩn phía trên, ta đã lấy hàng 2 trừ 2 lần hàng 1, lấy hàng 3 trừ 1 lần hàng 1, rồi lấy hàng 3 trừ 1 lần hàng 2. Ghi ba con số 2, 1, 1 đó vào đúng những ô vừa bị khử thành 0, thêm số 1 trên đường chéo, ta được ma trận $\mathbf{L}$. Bảng bậc thang còn lại là ma trận $\mathbf{U}$. Nhân hai cái với nhau thì ra đúng $\mathbf{A}$:

$$
\underbrace{\begin{bmatrix} 1 & 1 & 1 \\ 2 & 3 & 1 \\ 1 & 2 & 3 \end{bmatrix}}_{\mathbf{A}}
=
\underbrace{\begin{bmatrix} 1 & 0 & 0 \\ 2 & 1 & 0 \\ 1 & 1 & 1 \end{bmatrix}}_{\mathbf{L}}
\underbrace{\begin{bmatrix} 1 & 1 & 1 \\ 0 & 1 & -1 \\ 0 & 0 & 3 \end{bmatrix}}_{\mathbf{U}}
$$

- $\mathbf{L}$: $(d \times d)$, chữ L của "lower", vì mọi số khác 0 nằm từ đường chéo trở xuống.
- $\mathbf{U}$: $(d \times d)$, chữ U của "upper", vì mọi số khác 0 nằm từ đường chéo trở lên.

Có $\mathbf{L}$ và $\mathbf{U}$ rồi thì giải $\mathbf{A}\mathbf{x} = \mathbf{b}$ chỉ còn hai lượt thế số. Lượt đầu tìm $\mathbf{y}$ từ $\mathbf{L}\mathbf{y} = \mathbf{b}$, đi từ trên xuống. Lượt sau tìm $\mathbf{x}$ từ $\mathbf{U}\mathbf{x} = \mathbf{y}$, đi từ dưới lên. Với $\mathbf{b} = (6, 11, 14)$, lượt đầu là:

$$
\begin{aligned}
y_1 &= 6 \\
y_2 &= 11 - 2 \cdot 6 = -1 \\
y_3 &= 14 - 1 \cdot 6 - 1 \cdot (-1) = 9
\end{aligned}
$$

Ba số $6, -1, 9$ chính là cột vế phải của bảng bậc thang lúc nãy. Lượt sau y như phần thế ngược đã làm, ra $\mathbf{x} = (1, 2, 3)$.

Tiết kiệm được bao nhiêu? Khử để có $\mathbf{L}$ và $\mathbf{U}$ tốn khoảng $\frac{2}{3}d^3$ phép tính, còn hai lượt thế số chỉ tốn khoảng $2d^2$. Với $d = 1000$, khử tốn 667 triệu phép, còn thêm một vế phải mới chỉ tốn 2 triệu. Giải cho 1000 vế phải thì khử một lần rẻ hơn khử lại từ đầu khoảng 250 lần.

Có hai điều nên biết thêm:

- **Phải đổi hàng khi trụ bằng 0.** Lúc đó ghi thêm thứ tự hàng vào một **ma trận hoán vị** $\mathbf{P}$ $(d \times d)$, mỗi hàng và mỗi cột có đúng một số 1, và công thức thành $\mathbf{P}\mathbf{A} = \mathbf{L}\mathbf{U}$. Thư viện luôn đưa trụ lớn nhất lên trên, kể cả khi không bắt buộc, để đỡ sai số.
- **Có luôn định thức.** Định thức của ma trận tam giác là tích các số trên đường chéo. Vậy $\det(\mathbf{A})$ là tích đường chéo của $\mathbf{U}$, đổi dấu một lần cho mỗi lần đổi chỗ hai hàng. Ở ví dụ là $1 \cdot 1 \cdot 3 = 3$. Máy tính định thức bằng đúng cách này.

```video
{
  "title": "PHƯƠNG PHÁP TÍNH - CHƯƠNG 3 - phần 1 - PHÂN TÍCH LU",
  "source": "Lê Quang Dũng",
  "youtubeId": "ixeqKtLK1_E",
  "searchQuery": "Lê Quang Dũng PHƯƠNG PHÁP TÍNH - CHƯƠNG 3 - phần 1 - PHÂN TÍCH LU",
  "length": "14:00",
  "lang": "vi",
  "note": "Phân tích LU theo kiểu môn phương pháp tính của trường kỹ thuật, làm từng số bằng tay."
}
```

```video
{
  "title": "LU Decomposition | MIT 18.06SC Linear Algebra, Fall 2011",
  "source": "MIT OpenCourseWare",
  "youtubeId": "rhNKncraJMk",
  "searchQuery": "MIT OpenCourseWare LU Decomposition MIT 18 06SC Linear Algebra Fall 2011",
  "length": "9:35",
  "lang": "en",
  "note": "Buổi chữa bài của MIT: tìm L và U cho một ma trận có chứa tham số."
}
```

### Quy tắc Cramer: đẹp trên giấy, chậm trên máy

Đề thi đại số tuyến tính hay hỏi quy tắc này. Ẩn thứ $i$ bằng tỉ số của hai định thức:

$$
x_i = \frac{\det(\mathbf{A}_i)}{\det(\mathbf{A})}
$$

- $\mathbf{A}_i$: $(d \times d)$, là $\mathbf{A}$ nhưng cột thứ $i$ bị thay bằng $\mathbf{b}$.

Với hai hóa đơn, $\det(\mathbf{A}) = 2 \cdot 3 - 1 \cdot 1 = 5$. Cặp gạch đứng dưới đây là cách viết gọn của định thức:

$$
x = \frac{1}{5}\begin{vmatrix} 70 & 1 \\ 85 & 3 \end{vmatrix} = \frac{210 - 85}{5} = 25
\qquad
y = \frac{1}{5}\begin{vmatrix} 2 & 70 \\ 1 & 85 \end{vmatrix} = \frac{170 - 70}{5} = 20
$$

Quy tắc này hợp với hệ hai hoặc ba ẩn, và hợp với chứng minh, vì nó cho sẵn công thức của từng ẩn. Hệ lớn thì đừng dùng: mỗi ẩn cần thêm một định thức, tức là thêm một lần khử Gauss, nên hệ 1000 ẩn tốn công gấp khoảng 1000 lần so với LU. Ngoài ra, khi định thức bằng 0 thì công thức bó tay, còn khử Gauss vẫn cho biết hệ vô nghiệm hay vô số nghiệm.

```video
{
  "title": "ĐẠI SỐ TUYẾN TÍNH- PHƯƠNG PHÁP GIẢI HỆ CRAMER",
  "source": "STUDY ZONE",
  "youtubeId": "SqyETkv0WGo",
  "searchQuery": "STUDY ZONE ĐẠI SỐ TUYẾN TÍNH- PHƯƠNG PHÁP GIẢI HỆ CRAMER",
  "length": "11:28",
  "lang": "vi",
  "note": "Giải hệ bằng quy tắc Cramer, có ví dụ tính tay đủ các bước."
}
```

```video
{
  "title": "Cramer's rule, explained geometrically | Chapter 12, Essence of linear algebra",
  "source": "3Blue1Brown",
  "youtubeId": "jBsC34PxzoM",
  "searchQuery": "3Blue1Brown Cramer s rule explained geometrically Chapter 12 Essence of linear algebra",
  "length": "12:12",
  "lang": "en",
  "note": "Vì sao Cramer đúng, nhìn bằng diện tích. Xem sau khi đã học định thức ở bài 1.5."
}
```

## Trực quan hóa và video

![Hai cách nhìn cùng một hệ. Trái: hai đường thẳng 2x + y = 70 và x + 3y = 85 cắt nhau tại (25, 20). Phải: đi 25 lần cột thứ nhất rồi 20 lần cột thứ hai thì tới đúng điểm b = (70, 85).](/images/he-phuong-trinh-hai-cach-nhin.svg)

Hình trái là cách nhìn theo hàng, hình phải là cách nhìn theo cột. Hãy tưởng tượng xoay cột thứ hai cho tới khi nó cùng phương với cột thứ nhất. Lúc đó mọi tổ hợp chỉ nằm trên một đường thẳng, và nếu $\mathbf{b}$ không nằm trên đường ấy thì hệ vô nghiệm. Ở hình trái, đó là lúc hai đường thẳng trở nên song song.

```video
{
  "title": "Linear combinations, span, and basis vectors | Chapter 2, Essence of linear algebra",
  "source": "3Blue1Brown",
  "youtubeId": "k7RM-ot2NWY",
  "searchQuery": "3Blue1Brown Linear combinations, span, and basis vectors Chapter 2, Essence of linear algebra",
  "length": "9:59",
  "lang": "en",
  "note": "Tổ hợp tuyến tính, span và cơ sở bằng hình động. Nên xem bằng được."
}
```

```video
{
  "title": "Inverse matrices, column space and null space | Chapter 7, Essence of linear algebra",
  "source": "3Blue1Brown",
  "youtubeId": "uQhTuRlWMxw",
  "searchQuery": "3Blue1Brown Inverse matrices, column space and null space Chapter 7, Essence of linear algebra",
  "length": "12:09",
  "lang": "en",
  "note": "Nghịch đảo, không gian cột và hạt nhân: ma trận hạng thấp ép bẹp không gian ra sao."
}
```

```video
{
  "title": "Đại số 2.2 Hệ véc-tơ độc lập, phụ thuộc tuyến tính",
  "source": "Eureka! Uni",
  "youtubeId": "fk_x44A7MOw",
  "searchQuery": "Eureka Uni Đại số 2.2 Hệ véc-tơ độc lập, phụ thuộc tuyến tính",
  "length": "19:05",
  "lang": "vi",
  "note": "Độc lập và phụ thuộc tuyến tính theo giáo trình đại học Việt Nam, có bài tập mẫu."
}
```

```video
{
  "title": "The Gaussian Algorithm Visualized",
  "source": "Dr. Trefor Bazett",
  "youtubeId": "vhm1bPMAgyU",
  "searchQuery": "Dr. Trefor Bazett The Gaussian Algorithm Visualized",
  "length": "13:37",
  "lang": "en",
  "note": "Phép khử Gauss nhìn bằng các mặt phẳng trong không gian ba chiều."
}
```

```video
{
  "title": "2. Elimination with Matrices.",
  "source": "MIT OpenCourseWare",
  "youtubeId": "QVKj3LADCnA",
  "searchQuery": "MIT OpenCourseWare 2. Elimination with Matrices.",
  "length": "47:42",
  "lang": "en",
  "note": "Bài giảng của Gilbert Strang ở MIT về phép khử, cho người muốn học đúng kiểu trường đại học."
}
```

## Code thực hành

### Tự viết phép khử Gauss

Bản dưới đây có thêm một chi tiết mà cách làm tay không cần: trước mỗi bước, chọn hàng có trụ **lớn nhất về trị tuyệt đối** đưa lên trên. Chia cho số quá nhỏ làm sai số phình to, nên máy phải tránh.

```python title="Giải hệ bằng khử Gauss"
import numpy as np


def gauss_solve(A: np.ndarray, b: np.ndarray) -> np.ndarray:
    """Giải Ax = b với A vuông, hạng đầy đủ. A: (d, d), b: (d,)."""
    d = len(b)
    M = np.column_stack([A, b]).astype(float)       # bảng gộp (d, d+1)
    for k in range(d):
        p = k + np.argmax(np.abs(M[k:, k]))         # hàng có trụ lớn nhất
        if np.isclose(M[p, k], 0):
            raise ValueError("Ma trận không đủ hạng")
        M[[k, p]] = M[[p, k]]                       # đổi chỗ hai hàng
        for i in range(k + 1, d):                   # khử ẩn thứ k ở dưới
            M[i] -= M[i, k] / M[k, k] * M[k]
    x = np.zeros(d)
    for k in range(d - 1, -1, -1):                  # thế ngược từ dưới lên
        x[k] = (M[k, d] - M[k, k + 1:d] @ x[k + 1:]) / M[k, k]
    return x


A = np.array([[1, 1, 1], [2, 3, 1], [1, 2, 3]])
b = np.array([6, 11, 14])
print("Tự viết:", gauss_solve(A, b))
print("NumPy:  ", np.linalg.solve(A, b))

try:
    gauss_solve(np.array([[2, 1], [4, 2]]), np.array([70, 140]))
except ValueError as loi:
    print("Hai hóa đơn trùng nhau:", loi)
```

```output
Tự viết: [1. 2. 3.]
NumPy:   [1. 2. 3.]
Hai hóa đơn trùng nhau: Ma trận không đủ hạng
```

### Đếm hạng và tìm hướng bị mù

Mã hóa một cột phân loại thành nhiều cột 0 và 1 là việc rất thường làm. Đoạn dưới cho thấy vì sao thêm cả ba cột quận lẫn cột toàn số 1 lại gây rắc rối:

```python title="Hạng của bảng dữ liệu"
import numpy as np

quan = np.array([0, 1, 2, 0, 1, 2])           # ba quận
mot_hot = np.eye(3)[quan]                     # (6, 3), mỗi hàng một số 1
X = np.column_stack([np.ones(6), mot_hot])    # thêm cột hằng: (6, 4)
print("Số cột:", X.shape[1], " hạng:", np.linalg.matrix_rank(X))

# Vector trong hạt nhân lấy từ SVD (có bài riêng giải thích)
z = np.linalg.svd(X)[2][-1]
z = z / z[0]
print("Hướng bị mù:", z.round(2))
print("X @ z =", (X @ z).round(10) + 0.0)

w = np.array([5.0, 1.0, 2.0, 3.0])            # hai bộ trọng số khác nhau
print("Dự đoán giống hệt:", np.allclose(X @ w, X @ (w + 100 * z)))
```

```output
Số cột: 4  hạng: 3
Hướng bị mù: [ 1. -1. -1. -1.]
X @ z = [0. 0. 0. 0. 0. 0.]
Dự đoán giống hệt: True
```

Cột hằng bằng tổng của ba cột quận, nên 4 cột chỉ có hạng 3. Cộng thêm 100 vào cột hằng rồi trừ 100 ở cả ba quận thì dự đoán không đổi. Vậy bộ trọng số "đúng" không tồn tại, và đọc ý nghĩa từng trọng số là vô nghĩa.

### Phân rã LU, có đổi hàng

```python title="Khử một lần, giải cho nhiều vế phải"
import numpy as np


def lu(A: np.ndarray):
    """Trả về p, L, U sao cho A[p] = L @ U. A: (d, d), đủ hạng."""
    U = A.astype(float)
    d = len(U)
    L = np.eye(d)
    p = np.arange(d)                            # thứ tự hàng sau khi đổi
    for k in range(d - 1):
        m = k + np.argmax(np.abs(U[k:, k]))     # hàng có trụ lớn nhất
        U[[k, m]] = U[[m, k]]
        p[[k, m]] = p[[m, k]]
        L[[k, m], :k] = L[[m, k], :k]           # đổi cả các hệ số đã ghi
        L[k + 1:, k] = U[k + 1:, k] / U[k, k]   # ghi lại bước khử
        U[k + 1:] -= np.outer(L[k + 1:, k], U[k])
    return p, L, U


def giai(p, L, U, b):
    """Hai lượt thế số. b: (d,)."""
    d = len(b)
    y, x = np.zeros(d), np.zeros(d)
    for i in range(d):                          # từ trên xuống: Ly = b
        y[i] = b[p[i]] - L[i, :i] @ y[:i]
    for i in range(d - 1, -1, -1):              # từ dưới lên: Ux = y
        x[i] = (y[i] - U[i, i + 1:] @ x[i + 1:]) / U[i, i]
    return x


A = np.array([[1, 1, 1], [2, 3, 1], [1, 2, 3]])
p, L, U = lu(A)
print("Thứ tự hàng:", p)
print(L)
print(U)
print("Nhân lại đúng A:", np.allclose(L @ U, A[p]))
for b in ([6, 11, 14], [3, 6, 6]):              # hai ngày, cùng một A
    print("b =", b, " x =", giai(p, L, U, np.array(b)))
```

```output
Thứ tự hàng: [1 0 2]
[[ 1.   0.   0. ]
 [ 0.5  1.   0. ]
 [ 0.5 -1.   1. ]]
[[ 2.   3.   1. ]
 [ 0.  -0.5  0.5]
 [ 0.   0.   3. ]]
Nhân lại đúng A: True
b = [6, 11, 14]  x = [1. 2. 3.]
b = [3, 6, 6]  x = [1. 1. 1.]
```

Máy đưa hàng 2 lên đầu vì cột đầu của nó có số 2, lớn nhất trong ba hàng. Vì vậy $\mathbf{L}$ và $\mathbf{U}$ khác bản làm tay ở trên. Cả hai bản đều đúng, và nghiệm vẫn là một.

Đi làm thì dùng hàm có sẵn của SciPy. Giữ kết quả của `lu_factor` lại, mỗi khi có vế phải mới thì gọi `lu_solve`:

```python title="Cùng ý đó bằng SciPy, kèm phép đếm công"
import numpy as np
from scipy.linalg import lu_factor, lu_solve

rng = np.random.default_rng(0)
A = rng.normal(size=(200, 200))
B = rng.normal(size=(200, 1000))                # mỗi cột là một b
kho = lu_factor(A)                              # khử đúng một lần
X = lu_solve(kho, B)
print("Khớp với solve:", np.allclose(X, np.linalg.solve(A, B)))

d, so_b = 1000, 1000
khu, the_so = 2 / 3 * d**3, 2 * d**2
print(f"Khử lại từ đầu mỗi lần: {so_b * (khu + the_so) / 1e9:6.1f} tỉ")
print(f"Khử một lần:            {(khu + so_b * the_so) / 1e9:6.1f} tỉ")
```

```output
Khớp với solve: True
Khử lại từ đầu mỗi lần:  668.7 tỉ
Khử một lần:               2.7 tỉ
```

## Bẫy thường gặp trong production

**1. Tính nghịch đảo chỉ để giải hệ.** Công thức viết $\mathbf{A}^{-1}\mathbf{b}$ nhưng code thì nên gọi `np.linalg.solve(A, b)`. Tính nghịch đảo tốn hơn, và khi ma trận gần suy biến thì sai số lớn hơn:

```python title="inv và solve trên ma trận gần suy biến"
import numpy as np

n = 12                                  # ma trận Hilbert, gần suy biến
i = np.arange(1, n + 1)
A = 1.0 / (i[:, None] + i - 1)
b = A @ np.ones(n)                      # nghiệm đúng là toàn số 1

x_inv = np.linalg.inv(A) @ b
x_solve = np.linalg.solve(A, b)
du_inv = np.abs(A @ x_inv - b).max()    # phần dư: thay vào có khớp không
du_solve = np.abs(A @ x_solve - b).max()
print(f"Số điều kiện: 10^{np.log10(np.linalg.cond(A)):.0f}")
print("Phần dư của solve nhỏ hơn 1000 lần:", du_inv > 1000 * du_solve)
print("Nghiệm của inv lệch quá 1%:  ", np.abs(x_inv - 1).max() > 0.01)
print("Nghiệm của solve lệch quá 1%:", np.abs(x_solve - 1).max() > 0.01)
```

```output
Số điều kiện: 10^16
Phần dư của solve nhỏ hơn 1000 lần: True
Nghiệm của inv lệch quá 1%:   True
Nghiệm của solve lệch quá 1%: True
```

Thay nghiệm của `solve` vào thì hệ khớp gần như hoàn hảo, còn của `inv` thì kém hẳn. Nhưng nghiệm của **cả hai** đều lệch xa số 1. Trên máy mình, `inv` lệch 325%, `solve` lệch 13%. Vậy hãy dùng `solve`, và nhớ nhìn số điều kiện trước khi tin vào nghiệm.

**Số điều kiện** (condition number) đo mức khuếch đại sai số. Cỡ $10^{k}$ thì bạn mất khoảng $k$ chữ số chính xác, mà `float64` chỉ có 16 chữ số. Ma trận trên có số điều kiện $10^{16}$, nên gần như không còn chữ số nào đáng tin.

**2. Đa cộng tuyến (multicollinearity).** Hai cột gần như bằng nhau, như diện tích thô và diện tích sử dụng, làm trọng số nhảy lung tung mỗi khi huấn luyện lại, có khi một dương to một âm to. Dự đoán vẫn ổn nên không ai để ý, cho tới khi có người đọc trọng số để ra quyết định kinh doanh. Cách xử lý: bỏ bớt cột, gộp lại, hoặc dùng ridge regression.

**3. Hạng tính bằng máy phụ thuộc ngưỡng.** Dữ liệu thật có nhiễu nên hạng gần như luôn "đầy đủ". `np.linalg.matrix_rank` coi những hướng nhỏ hơn một ngưỡng là 0. Thay vì hỏi "hạng bao nhiêu", hãy nhìn số điều kiện hoặc danh sách singular value để biết ma trận **gần** mất hạng tới mức nào.

**4. Ít mẫu hơn đặc trưng.** Có 50 bệnh nhân và 20.000 gen thì hạng không vượt quá 50, nên có vô số mô hình khớp hoàn hảo dữ liệu. Mô hình khớp 100% ở đây không chứng minh được gì.

## Kiểm tra hiểu bài

```quiz id="he-phuong-trinh"
[
  {
    "id": "ba-bai-hai-an",
    "prompt": "Hệ có 3 phương trình, 2 ẩn. Khử Gauss xong được một hàng $[\\,0\\;\\;0 \\mid 5\\,]$. Kết luận?",
    "options": [
      { "text": "Hệ có vô số nghiệm", "explanation": "Vô số nghiệm ứng với hàng toàn số 0, kể cả vế phải." },
      { "text": "Hệ vô nghiệm", "explanation": "Đúng. Hàng đó nói 0 bằng 5, tức các phương trình mâu thuẫn nhau.", "correct": true },
      { "text": "Hệ có một nghiệm vì số trụ bằng số ẩn", "explanation": "Phải xét cả cột vế phải. Hạng của bảng gộp lớn hơn hạng của A." },
      { "text": "Tính sai, khử lại", "explanation": "Hàng kiểu này hoàn toàn có thể xuất hiện khi dữ liệu mâu thuẫn." }
    ]
  },
  {
    "id": "hang-tich",
    "prompt": "$\\mathbf{A}$ có shape $(1000 \\times 8)$, $\\mathbf{B}$ có shape $(8 \\times 1000)$. Hạng của $\\mathbf{A}\\mathbf{B}$ nhiều nhất là bao nhiêu?",
    "options": [
      { "text": "1000", "explanation": "Kết quả có shape 1000 × 1000 nhưng thông tin bị thắt lại ở số 8." },
      { "text": "16", "explanation": "Hạng của tích không phải tổng hai hạng." },
      { "text": "8", "explanation": "Đúng. Hạng của tích không vượt quá hạng của từng thừa số, mà mỗi thừa số có hạng tối đa 8. Đây là ý tưởng của LoRA.", "correct": true },
      { "text": "64", "explanation": "Số 64 không xuất hiện trong bất đẳng thức nào về hạng." }
    ]
  },
  {
    "id": "trong-so-khong-on",
    "prompt": "Huấn luyện hồi quy tuyến tính hai lần trên hai mẫu gần giống nhau. Dự đoán gần như nhau nhưng trọng số của hai cột \"chiều cao cm\" và \"chiều cao inch\" thay đổi dữ dội. Vì sao?",
    "options": [
      { "text": "Số mẫu quá ít, thêm dữ liệu cùng loại là trọng số đứng yên", "explanation": "Có thể góp phần, nhưng thêm dữ liệu cũng không sửa được vì hai cột vẫn trùng thông tin." },
      { "text": "Learning rate quá lớn nên hai lần dừng ở hai chỗ khác nhau", "explanation": "Learning rate lớn làm loss dao động, dự đoán cũng sẽ thay đổi." },
      { "text": "Hai cột cùng phương nên có cả một đường các bộ trọng số cho cùng dự đoán", "explanation": "Đúng. Đi dọc theo hướng trong hạt nhân, dự đoán không đổi còn trọng số thì chạy xa tùy ý.", "correct": true },
      { "text": "Hai cột khác đơn vị đo, chuẩn hóa xong thì trọng số sẽ ổn định lại", "explanation": "Chuẩn hóa xong hai cột còn giống hệt nhau, vấn đề vẫn nguyên." }
    ]
  },
  {
    "id": "nghich-dao",
    "prompt": "Cần giải $\\mathbf{A}\\mathbf{x} = \\mathbf{b}$ cho 1000 vector $\\mathbf{b}$ khác nhau với cùng một $\\mathbf{A}$. Cách nào hợp lý nhất?",
    "options": [
      { "text": "Gọi inv(A) một lần rồi nhân kết quả với từng b", "explanation": "Chạy được nhưng kém chính xác hơn, và không nhanh hơn cách phân tích một lần." },
      { "text": "Gộp các b thành một ma trận rồi gọi solve(A, B) một lần", "explanation": "Đúng. Phép khử tốn công nhất chỉ làm một lần, phần thế số cho mỗi cột thì rẻ. Nếu các b tới lần lượt từng ngày thì cất bản LU lại mà dùng.", "correct": true },
      { "text": "Gọi solve(A, b) 1000 lần, mỗi lần một b cho chính xác", "explanation": "Đúng kết quả, nhưng mỗi lần lại khử Gauss từ đầu." },
      { "text": "Dùng gradient descent cho từng b, xuất phát từ 0", "explanation": "Hợp với ma trận khổng lồ và thưa, còn ở đây thừa thãi." }
    ]
  },
  {
    "id": "khong-gian-con",
    "prompt": "Tập điểm nào dưới đây là một không gian con của mặt phẳng?",
    "options": [
      { "text": "Mọi điểm $(x, y)$ có $x + y = 1$", "explanation": "Đường thẳng này không qua gốc. Nhân đôi điểm $(1, 0)$ được $(2, 0)$, đã ra ngoài." },
      { "text": "Mọi điểm $(x, y)$ có $x \\ge 0$ và $y \\ge 0$", "explanation": "Nhân $(1, 1)$ với $-1$ là rời khỏi góc phần tư này." },
      { "text": "Mọi điểm $(x, y)$ có $y = 3x$", "explanation": "Đúng. Đường thẳng qua gốc: cộng hai điểm hay nhân một số thì vẫn ở trên đường.", "correct": true },
      { "text": "Mọi điểm $(x, y)$ có $xy = 0$", "explanation": "Đó là hai trục tọa độ. Cộng $(1, 0)$ với $(0, 1)$ được $(1, 1)$, không nằm trên trục nào." }
    ]
  }
]
```

**Bài tập nhỏ.** Viết hàm `count_solutions(A, b)` trả về `"một"`, `"vô số"` hoặc `"không"`, dùng `np.linalg.matrix_rank`.

````solution
```python title="Đếm số nghiệm bằng hạng"
import numpy as np


def count_solutions(A: np.ndarray, b: np.ndarray) -> str:
    r = np.linalg.matrix_rank(A)
    r_gop = np.linalg.matrix_rank(np.column_stack([A, b]))
    if r < r_gop:
        return "không"
    return "một" if r == A.shape[1] else "vô số"


print(count_solutions(np.array([[2, 1], [1, 3]]), np.array([70, 85])))
print(count_solutions(np.array([[2, 1], [4, 2]]), np.array([70, 140])))
print(count_solutions(np.array([[2, 1], [4, 2]]), np.array([70, 150])))
```

```output
một
vô số
không
```

So với số **cột** chứ không phải số hàng, vì số cột là số ẩn cần xác định.
````

Làm thêm bài tính tay ở [bộ đề hệ phương trình, định thức và hạng](/problems/he-phuong-trinh), có cả LU, Cramer và không gian con. Muốn viết code thì có [phân rã một lần, giải nhiều lần](/practice/phan-ra-lu). Bài sau trả lời câu hỏi còn bỏ ngỏ: khi hệ vô nghiệm thì tìm [nghiệm gần đúng nhất](/lesson/truc-giao-va-hinh-chieu) thế nào?
