## Trực giác

Lò bánh của bạn mỗi ngày có 10 giờ lò nướng và 7 giờ công thợ. Bạn làm được hai món:

| | Giờ lò | Giờ công | Tiền lời |
|---|---|---|---|
| Một mẻ bánh mì | 2 | 1 | 400 nghìn |
| Một mẻ bánh ngọt | 1 | 1 | 300 nghìn |

Mỗi ngày nên làm mấy mẻ mỗi loại? Thử vài cách:

- Chỉ làm bánh mì: được 5 mẻ là hết lò, lời 2 triệu, còn thừa 2 giờ công.
- Chỉ làm bánh ngọt: được 7 mẻ là hết công, lời 2,1 triệu, còn thừa 3 giờ lò.
- Trộn 3 mẻ bánh mì với 4 mẻ bánh ngọt: hết sạch cả lò lẫn công, lời 2,4 triệu.

Cách thứ ba khá hơn hẳn. Nhưng còn cách nào hơn nữa không? Làm sao **chắc chắn** là không, khi chưa thử hết mọi cách?

Đúng lúc đó ông hàng xóm sang chào: cho thuê thêm lò, 150 nghìn một giờ. Có nên thuê không?

Hai câu hỏi "làm sao biết đã tốt nhất" và "một giờ lò đáng giá bao nhiêu" nghe rất khác nhau, vậy mà trả lời được câu này là trả lời được câu kia. Mối liên hệ đó tên là **đối ngẫu** (duality). Nó nằm sau SVM, sau vô số phần mềm xếp lịch và chia ngân sách, và sau mọi câu "ràng buộc này đang làm mình mất bao nhiêu tiền".

```video
{
  "title": "The Art of Linear Programming",
  "source": "Tom S",
  "youtubeId": "E72DWgKP_1Y",
  "searchQuery": "Tom S The Art of Linear Programming",
  "length": "18:56",
  "lang": "en",
  "note": "Quy hoạch tuyến tính, đơn hình và đối ngẫu trong 19 phút hình động. Xem trước hay xem sau bài này đều hợp."
}
```

## Nền tảng toán học

### Bài toán quy hoạch tuyến tính

Gọi $x_1$ là số mẻ bánh mì, $x_2$ là số mẻ bánh ngọt, tiền tính bằng trăm nghìn. Bài toán là:

$$
\begin{aligned}
\text{max} \quad & 4x_1 + 3x_2 \\
\text{s.t.} \quad & 2x_1 + x_2 \le 10 \\
& x_1 + x_2 \le 7 \\
& x_1, x_2 \ge 0
\end{aligned}
$$

Dòng thứ hai là giờ lò, dòng thứ ba là giờ công. Thứ cần tối ưu và mọi ràng buộc đều là hàm bậc nhất, nên bài toán loại này gọi là **quy hoạch tuyến tính** (linear programming, viết tắt LP). Viết gọn cho trường hợp tổng quát:

$$
\text{max}\;\; \mathbf{c}^\top\mathbf{x}
\qquad \text{s.t.} \qquad
\mathbf{A}\mathbf{x} \le \mathbf{b}, \;\; \mathbf{x} \ge \mathbf{0}
\tag{1}
$$

- $\mathbf{x}$: $(d)$, các quyết định, ở đây là số mẻ mỗi loại, $d = 2$.
- $\mathbf{c}$: $(d)$, tiền lời của mỗi đơn vị.
- $\mathbf{b}$: $(m)$, lượng tài nguyên đang có, ở đây là 10 giờ lò và 7 giờ công, $m = 2$.
- $\mathbf{A}$: $(m \times d)$, hàng $i$ cột $j$ là lượng tài nguyên $i$ mà một đơn vị món $j$ ăn hết.
- Dấu $\le$ giữa hai vector nghĩa là đúng với từng phần tử.

### Lời giải luôn nằm ở một góc

Với hai biến thì vẽ ra được. Mỗi ràng buộc cắt bỏ một nửa mặt phẳng, phần còn lại là một đa giác, gọi là **vùng khả thi** (feasible region). Đa giác của lò bánh có bốn góc.

Bây giờ kẻ đường nối mọi phương án có cùng tiền lời, ví dụ $4x_1 + 3x_2 = 12$. Đó là một đường thẳng. Muốn lời nhiều hơn thì đẩy nó song song ra xa. Đẩy mãi, chỗ cuối cùng nó còn chạm vào đa giác là một **góc**. Vì thế, bài toán có lời giải thì chỉ cần xét các góc:

| Góc $(x_1, x_2)$ | Tiền lời |
|---|---|
| $(0, 0)$ | 0 |
| $(5, 0)$ | 20 |
| $(3, 4)$ | **24** |
| $(0, 7)$ | 21 |

Vậy 3 mẻ bánh mì và 4 mẻ bánh ngọt là tốt nhất, lời 2,4 triệu.

Thử mọi góc là cách đúng nhưng không dùng được cho bài lớn. Với 50 biến và 50 ràng buộc thì có 100 đường biên, mỗi góc là chỗ 50 biên cắt nhau, nên phải thử tới $\binom{100}{50} \approx 10^{29}$ cách chọn. **Phương pháp đơn hình** (simplex method) khôn hơn: đứng ở một góc, nhìn các cạnh đi ra từ đó, đi theo cạnh nào làm tiền lời tăng để tới góc kế bên. Không còn cạnh nào tăng thì dừng. Trong thực tế nó chỉ ghé qua một phần rất nhỏ các góc. Phần mềm ngày nay còn có **phương pháp điểm trong** (interior-point method), đi xuyên qua giữa vùng khả thi thay vì men theo cạnh.

```video
{
  "title": "[QUY HOẠCH TUYẾN TÍNH] GIẢI BÀI TOÁN MAX BẰNG PHƯƠNG PHÁP HÌNH HÌNH - TIẾN SĨ TRẦN HOAN",
  "source": "Học Toán Cùng Thầy Kenka - Tiến Sĩ Trần Hoan",
  "youtubeId": "ayvMIylQDCU",
  "searchQuery": "Học Toán Cùng Thầy Kenka - Tiến Sĩ Trần Hoan QUY HOẠCH TUYẾN TÍNH GIẢI BÀI TOÁN MAX BẰNG PHƯƠNG PHÁP HÌNH HÌNH - TIẾN SĨ TRẦN HOAN",
  "length": "17:51",
  "lang": "vi",
  "note": "Vẽ vùng khả thi và tìm góc tốt nhất bằng tay, đúng kiểu đề thi vận trù học."
}
```

### Cái trần: làm sao biết không thể hơn 2,4 triệu?

Lấy ràng buộc giờ lò, cộng với hai lần ràng buộc giờ công:

$$
\begin{aligned}
(2x_1 + x_2) + 2\,(x_1 + x_2) &\le 10 + 2 \cdot 7 \\
4x_1 + 3x_2 &\le 24
\end{aligned}
$$

Vế trái biến thành đúng công thức tiền lời. Vậy **mọi** phương án, kể cả những cái chưa ai nghĩ ra, đều lời không quá 24. Mà ta đã có một phương án lời đúng 24, nên nó là tốt nhất. Chứng minh xong, không cần thử gì thêm.

Hai con số 1 và 2 ở đâu ra? Giả sử nhân ràng buộc giờ lò với $y_1 \ge 0$ và giờ công với $y_2 \ge 0$ rồi cộng lại:

$$
(2y_1 + y_2)\,x_1 + (y_1 + y_2)\,x_2 \;\le\; 10y_1 + 7y_2
$$

Nếu hai hệ số bên trái lớn hơn hoặc bằng tiền lời của từng món thì vế phải là một cái trần cho tiền lời. Trần càng thấp càng tốt, nên ta đi tìm cái trần thấp nhất:

$$
\begin{aligned}
\text{min} \quad & 10y_1 + 7y_2 \\
\text{s.t.} \quad & 2y_1 + y_2 \ge 4 \\
& y_1 + y_2 \ge 3 \\
& y_1, y_2 \ge 0
\end{aligned}
$$

Đây lại là một bài quy hoạch tuyến tính. Nó gọi là **bài toán đối ngẫu** (dual problem), còn bài ban đầu là **bài toán gốc** (primal problem). Mỗi ràng buộc của bài gốc sinh ra một biến của bài đối ngẫu, và ngược lại. Viết tổng quát:

$$
\text{min}\;\; \mathbf{b}^\top\mathbf{y}
\qquad \text{s.t.} \qquad
\mathbf{A}^\top\mathbf{y} \ge \mathbf{c}, \;\; \mathbf{y} \ge \mathbf{0}
\tag{2}
$$

- $\mathbf{y}$: $(m)$, mỗi tài nguyên một con số.

Có hai định lý về cặp bài toán này:

- **Đối ngẫu yếu** (weak duality): mọi phương án khả thi của hai bên đều thỏa $\mathbf{c}^\top\mathbf{x} \le \mathbf{b}^\top\mathbf{y}$. Chứng minh trong một dòng: $\mathbf{c}^\top\mathbf{x} \le (\mathbf{A}^\top\mathbf{y})^\top\mathbf{x} = \mathbf{y}^\top\mathbf{A}\mathbf{x} \le \mathbf{y}^\top\mathbf{b}$.
- **Đối ngẫu mạnh** (strong duality): nếu bài gốc có lời giải tốt nhất thì trần thấp nhất **đúng bằng** lời cao nhất, không hở một đồng nào.

Vì vậy $\mathbf{y}$ là một tờ **giấy chứng nhận**. Ai không tin phương án của bạn thì chỉ cần nhân và cộng vài con số là thấy không thể hơn.

```video
{
  "title": "[QUY HOẠCH TUYẾN TÍNH 2023] - LẬP BÀI TOÁN ĐỐI NGẪU - MAX THÀNH MIN - THẦY KENKA",
  "source": "Học Toán Cùng Thầy Kenka - Tiến Sĩ Trần Hoan",
  "youtubeId": "A67AueR2vC4",
  "searchQuery": "Học Toán Cùng Thầy Kenka - Tiến Sĩ Trần Hoan QUY HOẠCH TUYẾN TÍNH 2023 - LẬP BÀI TOÁN ĐỐI NGẪU - MAX THÀNH MIN - THẦY KENKA",
  "length": "7:18",
  "lang": "vi",
  "note": "Cách lập bài toán đối ngẫu từ bài toán gốc: đổi chiều dấu, đổi vai hàng và cột."
}
```

### Giá bóng: một giờ lò đáng bao nhiêu tiền?

Lời giải của bài đối ngẫu là $\mathbf{y} = (1, 2)$. Con số này có nghĩa rất đời: mỗi giờ lò thêm vào làm lời tăng 1, tức **100 nghìn**, còn mỗi giờ công thêm vào làm lời tăng 2, tức **200 nghìn**. Người ta gọi chúng là **giá bóng** (shadow price).

Kiểm tra bằng tay với 8 giờ công thay vì 7: góc mới là $(2, 6)$, lời $4 \cdot 2 + 3 \cdot 6 = 26$. Đúng là tăng 2.

Giờ thì trả lời được ông hàng xóm. Thuê lò giá 150 nghìn một giờ là lỗ, vì mỗi giờ lò chỉ đem về 100 nghìn. Nhưng nếu có thợ chịu làm thêm với giá 150 nghìn một giờ thì nên mời ngay. Không có giá bóng thì rất dễ đoán ngược lại, vì bánh mì, món lời nhiều hơn, ngốn lò gấp đôi.

Có hai điều cần nhớ:

- Giá bóng chỉ đúng **trong một khoảng**. Từ 5 tới 10 giờ công thì mỗi giờ đáng 200 nghìn. Có 12 giờ công thì tốt nhất là làm 10 mẻ bánh ngọt, hết lò mà vẫn thừa 2 giờ công, và lúc đó giờ công thứ 13 đáng giá 0 đồng.
- Tài nguyên nào **còn thừa** thì giá bóng bằng 0. Đây là **độ lệch bù** (complementary slackness), và nó chính là dòng $\lambda\,g(\mathbf{x}) = 0$ của [điều kiện KKT](/lesson/ham-loi-va-lagrange?muc=rang-buoc-bat-dang-thuc-va-dieu-kien-kkt).

### Đối ngẫu cho mọi bài toán có ràng buộc

Ý tưởng "nhân ràng buộc với một cái giá" dùng được cả khi hàm không phải bậc nhất. Bài toán bây giờ là tìm $f(\mathbf{x})$ nhỏ nhất với điều kiện $g_i(\mathbf{x}) \le 0$, $i = 1, \dots, m$. Lấy lại hàm Lagrange:

$$
L(\mathbf{x}, \boldsymbol{\lambda}) = f(\mathbf{x}) + \sum_{i=1}^{m} \lambda_i\,g_i(\mathbf{x}),
\qquad \boldsymbol{\lambda} \ge \mathbf{0}
$$

Hãy tưởng tượng dỡ hết hàng rào, nhưng ai vượt rào $i$ thì phải trả tiền phạt $\lambda_i$ cho mỗi đơn vị vượt. Với mức phạt cho trước, để $\mathbf{x}$ tự do chọn chỗ rẻ nhất. Chi phí rẻ nhất đó là **hàm đối ngẫu**:

$$
q(\boldsymbol{\lambda}) = \operatorname*{min}_{\mathbf{x}}\, L(\mathbf{x}, \boldsymbol{\lambda})
\qquad\Rightarrow\qquad
q(\boldsymbol{\lambda}) \le p^*
\tag{3}
$$

- $\boldsymbol{\lambda}$: $(m)$, mỗi hàng rào một mức phạt. $p^*$: đáp số của bài toán gốc.

Vì sao $q$ luôn thấp hơn? Vì người chơi được tự do hơn, và nếu họ ở trong rào thì tiền phạt là số âm hoặc 0. Vậy mỗi $\boldsymbol{\lambda}$ cho một cái **sàn** của đáp số. Bài toán đối ngẫu là đi tìm cái sàn cao nhất: làm $q(\boldsymbol{\lambda})$ lớn nhất với $\boldsymbol{\lambda} \ge \mathbf{0}$.

**Ví dụ.** Tìm $x^2$ nhỏ nhất với điều kiện $x \ge 1$, viết lại là $1 - x \le 0$. Đáp số rõ ràng là $p^* = 1$. Đi bằng đường đối ngẫu:

1. $L(x, \lambda) = x^2 + \lambda(1 - x)$, đạo hàm theo $x$ bằng 0 tại $x = \lambda/2$.
2. Thay vào: $q(\lambda) = \lambda - \lambda^2/4$.
3. $q$ lớn nhất tại $\lambda = 2$, và $q(2) = 2 - 1 = 1$. Sàn cao nhất chạm đúng đáp số.

Mức phạt $\lambda = 2$ cũng là một giá bóng. Siết ràng buộc từ $x \ge 1$ thành $x \ge 1{,}1$ thì đáp số lên $1{,}21$, tăng xấp xỉ $2 \cdot 0{,}1$.

Khi nào sàn chạm được đáp số? Với bài toán lồi thì chỉ cần có ít nhất một điểm nằm lọt hẳn bên trong mọi hàng rào, gọi là **điều kiện Slater**. Bài không lồi thì có thể còn một khe hở. Dù vậy $q$ luôn là hàm lõm, nên bài đối ngẫu luôn là một bài lồi, kể cả khi bài gốc thì không. Nhiều thuật toán dùng nó để biết lời giải tạm của mình còn cách lời giải tốt nhất bao xa.

```video
{
  "title": "Convexity and The Principle of Duality",
  "source": "Visually Explained",
  "youtubeId": "d0CF3d5aEGc",
  "searchQuery": "Visually Explained Convexity and The Principle of Duality",
  "length": "10:04",
  "lang": "en",
  "note": "Đối ngẫu cho hàm lồi, nhìn bằng các mặt phẳng đỡ bên dưới. Phần đẹp nhất của chủ đề này."
}
```

### SVM nhìn từ phía đối ngẫu

[Bài SVM](/lesson/knn-naive-bayes-svm?muc=svm-tim-lan-ranh-rong-nhat) đi tìm vạch có lề rộng nhất, và nói rằng $\mathbf{w} = \sum_i \alpha_i y_i \mathbf{x}_i$. Các $\alpha_i$ ấy chính là biến đối ngẫu, mỗi điểm dữ liệu một ràng buộc nên một cái giá. Thay $\mathbf{w}$ trở lại hàm Lagrange thì được bài đối ngẫu của SVM:

$$
\begin{aligned}
\text{max} \quad & \sum_{i=1}^{n} \alpha_i - \frac{1}{2} \sum_{i=1}^{n} \sum_{j=1}^{n} \alpha_i \alpha_j\, y_i y_j\, \mathbf{x}_i^\top\mathbf{x}_j \\[1.4em]
\text{s.t.} \quad & \alpha_i \ge 0, \qquad \sum_{i=1}^{n} \alpha_i y_i = 0
\end{aligned}
\tag{4}
$$

- $\boldsymbol{\alpha}$: $(n)$, mỗi điểm một số. $\mathbf{x}_i$: $(d)$. $y_i$ bằng $-1$ hoặc $+1$.

Nhìn kỹ công thức này, ta thấy hai món quà:

- Dữ liệu chỉ xuất hiện trong tích vô hướng $\mathbf{x}_i^\top\mathbf{x}_j$. Thay nó bằng một kernel $K(\mathbf{x}_i, \mathbf{x}_j)$ là xong. Đó là lý do **kernel trick** tồn tại, và nhìn bài toán gốc thì không ai thấy được.
- Theo độ lệch bù, điểm nào nằm xa lề thì $\alpha_i = 0$. Chỉ các support vector có giá khác 0.

### Dưới đạo hàm: khi hàm có góc nhọn

Hinge loss, $\lvert w \rvert$ và ReLU đều có chỗ gãy, ở đó đạo hàm không tồn tại. Với hàm lồi, ta thay đạo hàm bằng một khái niệm rộng hơn. Số $g$ là một **dưới đạo hàm** (subgradient) của $f$ tại $x$ nếu đường thẳng qua điểm đó với độ dốc $g$ không bao giờ vượt lên trên đồ thị:

$$
f(z) \ge f(x) + g\,(z - x)
$$

Bất đẳng thức này phải đúng với mọi $z$.

Ở chỗ trơn thì chỉ có một $g$, đúng bằng đạo hàm. Ở góc nhọn thì có cả một khoảng. Hàm $\lvert x \rvert$ tại 0 nhận mọi $g$ từ $-1$ tới $1$. Nhờ vậy, điều kiện "đạo hàm bằng 0" được thay bằng: **0 nằm trong khoảng các dưới đạo hàm**.

Điều này trả lời một câu hỏi hay: vì sao phạt L1 làm trọng số bằng **đúng** 0, còn phạt L2 thì không? Xét một trọng số, dữ liệu muốn nó bằng $a$, và ta tìm $w$ làm nhỏ nhất $\frac{1}{2}(w - a)^2 + \lambda\lvert w \rvert$. Tại $w = 0$, các dưới đạo hàm là khoảng từ $-a - \lambda$ tới $-a + \lambda$. Khoảng này chứa 0 đúng khi $\lvert a \rvert \le \lambda$. Tức là mọi trọng số yếu hơn ngưỡng $\lambda$ đều bị ép về đúng 0:

$$
w^* = \operatorname{sign}(a)\,\max(\lvert a \rvert - \lambda,\, 0)
$$

Với phạt L2, đạo hàm tại $w = 0$ là $-a$, khác 0 hễ khi nào $a$ khác 0. Vì thế trọng số chỉ nhỏ đi chứ không biến mất.

## Trực quan hóa và video

![Ba hình. Trái: vùng khả thi của lò bánh là tứ giác có góc (3, 4), các đường cùng tiền lời đẩy song song ra xa và chạm góc đó ở mức 24. Giữa: hàm đối ngẫu là một cái vòm nằm dưới đáp số 1 và chạm nó tại lambda bằng 2. Phải: đồ thị trị tuyệt đối của x với vài đường thẳng qua góc nhọn nằm dưới đồ thị.](/images/quy-hoach-tuyen-tinh-va-doi-ngau.svg)

Hình trái: thử tưởng tượng xoay các đường cùng tiền lời. Khi bánh mì lời nhiều hơn hẳn, đường dốc hơn và góc cuối cùng chạm được nhảy sang $(5, 0)$. Lời giải của LP không trượt từ từ mà **nhảy** từ góc này sang góc khác. Hình giữa: mỗi điểm trên vòm là một cái sàn hợp lệ, và cái sàn cao nhất chạm đúng đáp số. Hình phải: mọi đường thẳng nằm trong hình quạt đều là dưới đạo hàm hợp lệ tại 0.

**Tự thử:** trả lời trước khi mở đáp án.

1. Bánh ngọt đang được giá, mỗi mẻ lời 500 nghìn thay vì 300. Góc nào thắng?
2. Ở hình giữa, với $\lambda = 1$ thì cái sàn cao bao nhiêu? Nó có mâu thuẫn với đáp số không?
3. Hàm $\lvert x - 2 \rvert$ có những dưới đạo hàm nào tại $x = 2$? Còn tại $x = 5$?

````solution title="Đáp án phần Tự thử"
1. Góc $(3, 4)$ lời $4 \cdot 3 + 5 \cdot 4 = 32$, còn $(0, 7)$ lời 35, nên chuyển hẳn sang bánh ngọt. Đường cùng tiền lời đã thoải tới mức chạm góc trên cùng sau chót.
2. $q(1) = 1 - \frac{1}{4} = 0{,}75$. Không mâu thuẫn: nó chỉ nói đáp số ít nhất là 0,75, đúng nhưng chưa sát.
3. Tại 2 là mọi số từ $-1$ tới $1$. Tại 5 đồ thị trơn nên chỉ có một số, là 1.
````

```video
{
  "title": "Quy hoạch tuyến tính - Chương 2. Bài toán đối ngẫu P1",
  "source": "Giang Le",
  "youtubeId": "osKYONvJzms",
  "searchQuery": "Giang Le Quy hoạch tuyến tính - Chương 2 Bài toán đối ngẫu P1",
  "length": "44:02",
  "lang": "vi",
  "note": "Bài toán đối ngẫu theo giáo trình vận trù học, giảng kỹ và nhiều ví dụ. Xem khi cần học để thi."
}
```

## Code thực hành

### Thử mọi góc, rồi hỏi thư viện

```python title="Lò bánh: công thức (1) và giá bóng"
from itertools import combinations

import numpy as np
from scipy.optimize import linprog

c = np.array([4.0, 3.0])                        # lời mỗi mẻ, trăm nghìn
A = np.array([[2.0, 1.0], [1.0, 1.0]])          # giờ lò, giờ công mỗi mẻ
b = np.array([10.0, 7.0])                       # số giờ có mỗi ngày

# Mỗi góc là chỗ hai đường biên cắt nhau, kể cả biên x1 = 0 và x2 = 0
G = np.vstack([A, -np.eye(2)])                  # (4, 2)
h = np.append(b, [0.0, 0.0])                    # (4,)
for i, j in combinations(range(4), 2):
    M = G[[i, j]]
    if abs(np.linalg.det(M)) < 1e-9:
        continue                                # hai biên song song
    x = np.linalg.solve(M, h[[i, j]])
    if np.all(G @ x <= h + 1e-9):               # bỏ góc nằm ngoài vùng
        x = x.round(9) + 0.0                    # đổi -0 thành 0
        print(f"góc ({x[0]:.0f}, {x[1]:.0f}): lời {c @ x:.0f}")

kq = linprog(-c, A_ub=A, b_ub=b)                # linprog chỉ tìm nhỏ nhất
print("linprog: ", kq.x, "lời", -kq.fun)
print("giá bóng:", -kq.ineqlin.marginals)

doi_ngau = linprog(b, A_ub=-A.T, b_ub=-c)       # công thức (2)
print("đối ngẫu:", doi_ngau.x, "trần", doi_ngau.fun)
```

```output
góc (3, 4): lời 24
góc (5, 0): lời 20
góc (0, 7): lời 21
góc (0, 0): lời 0
linprog:  [3. 4.] lời 24.0
giá bóng: [1. 2.]
đối ngẫu: [1. 2.] trần 24.0
```

Hai chỗ đổi dấu đáng để ý. `linprog` chỉ biết tìm nhỏ nhất, nên muốn lớn nhất thì đưa vào $-\mathbf{c}$ rồi đổi dấu đáp số. Ràng buộc "lớn hơn hoặc bằng" cũng phải nhân $-1$ hai vế để thành "nhỏ hơn hoặc bằng".

### Thêm giờ công thì được gì?

```python title="Giá bóng thay đổi theo lượng tài nguyên"
import numpy as np
from scipy.optimize import linprog

c, A = [-4, -3], [[2, 1], [1, 1]]
print("giờ công   bánh mì   bánh ngọt   lời   giá một giờ công")
for cong in (4, 6, 7, 8, 9, 11, 12):
    kq = linprog(c, A_ub=A, b_ub=[10, cong])
    gia = -kq.ineqlin.marginals[1]
    print(f"{cong:8d}   {kq.x[0]:7.0f}   {kq.x[1]:9.0f}   {-kq.fun:3.0f}"
          f"   {gia + 0.0:16.0f}")
```

```output
giờ công   bánh mì   bánh ngọt   lời   giá một giờ công
       4         4           0    16                  4
       6         4           2    22                  2
       7         3           4    24                  2
       8         2           6    26                  2
       9         1           8    28                  2
      11         0          10    30                  0
      12         0          10    30                  0
```

Đọc cột cuối từ trên xuống: ít người thì một giờ công quý (400 nghìn), rồi 200 nghìn, rồi khi thừa người thì chẳng đáng đồng nào. Đó là quy luật chung: thêm mãi một thứ mà không thêm thứ khác thì giá trị của nó giảm dần.

### SVM giải từ phía đối ngẫu

```python title="Công thức (4), đối chiếu scikit-learn"
import numpy as np
from scipy.optimize import minimize
from sklearn.svm import SVC

X = np.array([[1, 1], [2, 0.5], [2, 2], [4, 4], [5, 3], [4.5, 5]])
y = np.array([-1.0, -1, -1, 1, 1, 1])
Q = np.outer(y, y) * (X @ X.T)                  # chỉ cần tích vô hướng


def am(a: np.ndarray) -> float:                 # đổi dấu để tìm nhỏ nhất
    return 0.5 * a @ Q @ a - a.sum()


kq = minimize(am, np.zeros(6), jac=lambda a: Q @ a - 1, method="SLSQP",
              bounds=[(0, None)] * 6,           # alpha không âm
              constraints={"type": "eq", "fun": lambda a: a @ y},
              options={"ftol": 1e-12})
alpha = kq.x
print("alpha:", alpha.round(3))
w = (alpha * y) @ X                             # (2,)
k = alpha.argmax()                              # một support vector
b = y[k] - w @ X[k]
print("w =", w.round(3), " b =", round(b, 3))

sk = SVC(kernel="linear", C=1e6).fit(X, y)
print("scikit-learn: w =", sk.coef_[0].round(3),
      " b =", sk.intercept_[0].round(3), " support vector:", sk.support_)
```

```output
alpha: [0.   0.   0.25 0.25 0.   0.  ]
w = [0.5 0.5]  b = -3.0
scikit-learn: w = [0.5 0.5]  b = -3.0  support vector: [2 3]
```

Sáu điểm nhưng chỉ hai $\alpha$ khác 0, ứng với hai điểm đứng gần lằn ranh nhất. Bốn điểm kia có xóa đi thì kết quả vẫn y nguyên.

### L1 ép về đúng 0, L2 thì không

```python title="Dưới đạo hàm giải thích sự khác nhau"
import numpy as np

lam = 1.0
luoi = np.linspace(-5, 5, 100_001)              # w cách nhau 0,0001
print("dữ liệu muốn   L1 dò lưới   L1 công thức   L2 dò lưới")
for a in (3.0, 1.4, 0.9, -0.3, -2.0):
    khop = 0.5 * (luoi - a) ** 2
    l1 = luoi[(khop + lam * np.abs(luoi)).argmin()]
    l2 = luoi[(khop + lam * luoi**2).argmin()]
    ct = np.sign(a) * max(abs(a) - lam, 0)
    print(f"{a:12.1f}   {l1 + 0.0:10.2f}   {ct + 0.0:12.2f}   {l2:10.2f}")
```

```output
dữ liệu muốn   L1 dò lưới   L1 công thức   L2 dò lưới
         3.0         2.00           2.00         1.00
         1.4         0.40           0.40         0.47
         0.9         0.00           0.00         0.30
        -0.3         0.00           0.00        -0.10
        -2.0        -1.00          -1.00        -0.67
```

Hai dòng 0,9 và −0,3 yếu hơn ngưỡng $\lambda = 1$ nên L1 cho đúng 0. L2 chỉ chia mọi thứ cho 3.

## Bẫy thường gặp trong production

**1. Làm tròn lời giải cho ra số nguyên.** Không ai mua được 1,67 cái máy chủ. Ví dụ: ngân sách 40 triệu mỗi tháng, tủ máy còn 7 chỗ. Máy to giá 8 triệu, phục vụ 9 nghìn yêu cầu mỗi giây. Máy nhỏ giá 5 triệu, phục vụ 6 nghìn.

```python title="LP rồi làm tròn, hay giải thẳng số nguyên?"
import numpy as np
from scipy.optimize import LinearConstraint, linprog, milp

suc = np.array([9.0, 6.0])                      # nghìn yêu cầu mỗi giây
A = np.array([[8.0, 5.0], [1.0, 1.0]])          # triệu đồng, số chỗ
b = np.array([40.0, 7.0])


def xem(ten: str, x: np.ndarray) -> None:
    dung = "được" if np.all(A @ x <= b + 1e-9) else "vượt ngân sách"
    print(f"{ten:20s} {x.round(2) + 0.0}  {suc @ x:4.1f} nghìn  {dung}")


x = linprog(-suc, A_ub=A, b_ub=b).x
xem("LP, máy lẻ", x)
xem("làm tròn xuống", np.floor(x))
xem("làm tròn gần nhất", np.round(x))
nguyen = milp(-suc, constraints=LinearConstraint(A, ub=b),
              integrality=[1, 1])               # 1: bắt buộc số nguyên
xem("số nguyên tốt nhất", nguyen.x)
```

```output
LP, máy lẻ           [1.67 5.33]  47.0 nghìn  được
làm tròn xuống       [1. 5.]  39.0 nghìn  được
làm tròn gần nhất    [2. 5.]  48.0 nghìn  vượt ngân sách
số nguyên tốt nhất   [5. 0.]  45.0 nghìn  được
```

Làm tròn xuống thì mất tới 6 nghìn yêu cầu mỗi giây so với cách tốt nhất, còn làm tròn gần nhất thì vượt ngân sách. Lời giải đúng nằm ở một chỗ hoàn toàn khác: mua toàn máy to. Bài toán bắt buộc số nguyên gọi là **quy hoạch nguyên** (integer programming), khó hơn LP rất nhiều, nhưng `milp` xử lý tốt các bài cỡ vừa.

**2. Quên rằng `linprog` mặc định biến không âm.** Hệ số hồi quy hay mức điều chỉnh giá có thể âm. Muốn vậy phải ghi rõ `bounds=(None, None)`, nếu không thư viện lẳng lặng trả về một lời giải khác.

**3. Dùng `kq.x` mà không nhìn `kq.status`.** Ràng buộc mâu thuẫn nhau thì không có phương án nào, và `kq.x` là `None`. Hãy kiểm tra `kq.success` trước, rồi báo cho người dùng biết ràng buộc nào đang làm khó.

**4. Tin giá bóng quá xa.** Giá 200 nghìn cho một giờ công chỉ đúng trong khoảng 5 tới 10 giờ. Mời thêm 20 thợ vì "mỗi giờ lời 200 nghìn" là lỗ to. Muốn biết xa hơn thì phải giải lại, như bảng giờ công ở trên.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "goc-nao",
    "prompt": "Lò bánh ở đầu bài tăng tiền lời của một mẻ bánh mì từ 400 lên 700 nghìn. Phương án tốt nhất là gì?",
    "options": [
      { "text": "3 mẻ bánh mì và 4 mẻ bánh ngọt, như cũ", "explanation": "Phương án này lời $7 \\cdot 3 + 3 \\cdot 4 = 33$, tức 3,3 triệu. Có góc khác hơn." },
      { "text": "5 mẻ bánh mì, không làm bánh ngọt", "explanation": "Đúng. Lời $7 \\cdot 5 = 35$, tức 3,5 triệu, dù bỏ phí 2 giờ công.", "correct": true },
      { "text": "7 mẻ bánh ngọt, không làm bánh mì", "explanation": "Vẫn chỉ lời 2,1 triệu như trước, giờ còn thua xa hơn." },
      { "text": "4 mẻ bánh mì và 2 mẻ bánh ngọt", "explanation": "Lời $28 + 6 = 34$. Đây là điểm nằm giữa một cạnh, không phải góc tốt nhất." }
    ]
  },
  {
    "id": "gia-bong",
    "prompt": "Giải LP xếp lịch giao hàng, giá bóng của \"số xe tải\" bằng 0 còn của \"số tài xế\" là 900 nghìn mỗi ngày. Hiểu thế nào?",
    "options": [
      { "text": "Xe tải vô dụng, bán bớt hết đi", "explanation": "Giá bóng chỉ nói về việc thêm bớt một chút. Bán hết xe thì không giao được gì." },
      { "text": "Lời giải sai, vì mọi tài nguyên đều phải có giá", "explanation": "Tài nguyên còn thừa thì có giá bóng bằng 0, chuyện rất bình thường." },
      { "text": "Xe đang thừa, tài xế mới là chỗ thắt", "explanation": "Đúng. Thêm một xe không giúp gì, còn thêm một tài xế làm lời tăng khoảng 900 nghìn mỗi ngày.", "correct": true },
      { "text": "Lương tài xế đang là 900 nghìn mỗi ngày", "explanation": "Giá bóng là giá trị tạo thêm, không phải số tiền đang trả. So hai con số đó mới biết có nên thuê thêm." }
    ]
  },
  {
    "id": "giay-chung-nhan",
    "prompt": "Bạn có một phương án lời 50 triệu. Đồng nghiệp đưa ra một bộ $\\mathbf{y}$ khả thi của bài đối ngẫu, có giá trị 53 triệu. Kết luận nào chắc chắn đúng?",
    "options": [
      { "text": "Phương án tốt nhất lời đúng 53 triệu", "explanation": "53 chỉ là một cái trần. Trần thấp nhất có thể còn thấp hơn." },
      { "text": "Không phương án nào lời quá 53 triệu", "explanation": "Đúng. Theo đối ngẫu yếu, mọi $\\mathbf{y}$ khả thi đều là một cái trần. Vậy bạn chỉ còn cách tốt nhất nhiều nhất 3 triệu.", "correct": true },
      { "text": "Phương án của bạn đã là tốt nhất", "explanation": "Chỉ chắc chắn khi trần bằng đúng 50." },
      { "text": "Một trong hai người đã tính sai", "explanation": "Hai con số khác nhau là bình thường khi chưa bên nào tới lời giải tốt nhất." }
    ]
  },
  {
    "id": "l1-bang-0",
    "prompt": "Vì sao hồi quy lasso cho nhiều trọng số bằng đúng 0?",
    "options": [
      { "text": "Vì máy làm tròn các số rất nhỏ về 0", "explanation": "Các số đó bằng đúng 0 ngay trong lời giải toán học, không liên quan tới làm tròn." },
      { "text": "Vì gradient descent chạy chưa đủ lâu", "explanation": "Chạy lâu hơn thì chúng vẫn bằng 0." },
      { "text": "Vì $\\lvert w \\rvert$ có góc nhọn ở ngay số 0", "explanation": "Đúng. Tại 0 có cả một khoảng dưới đạo hàm rộng $2\\lambda$, đủ để cân bằng với lực kéo của dữ liệu khi lực đó yếu hơn $\\lambda$.", "correct": true },
      { "text": "Vì L1 phạt trọng số lớn nặng tay hơn L2", "explanation": "Ngược lại, L2 phạt trọng số lớn nặng hơn nhiều vì bình phương." }
    ]
  }
]
```

**Bài tập nhỏ.** Bếp ăn cần một suất rẻ nhất có ít nhất 30 g đạm và 600 kcal. Tính theo mỗi 100 g: gạo có 7 g đạm, 350 kcal, giá 2 nghìn; đậu phụ có 8 g đạm, 80 kcal, giá 3 nghìn; thịt gà có 27 g đạm, 200 kcal, giá 12 nghìn. Hãy tìm khẩu phần rẻ nhất. Kết quả có ăn được không? Thêm giới hạn nhiều nhất 200 g gạo và 300 g đậu phụ rồi giải lại, và cho biết đòi thêm 1 g đạm thì tốn thêm bao nhiêu tiền.

````solution
```python title="Khẩu phần rẻ nhất và giá của một gam đạm"
import numpy as np
from scipy.optimize import linprog

mon = ["gạo", "đậu phụ", "thịt gà"]
gia = np.array([2.0, 3.0, 12.0])                # nghìn đồng mỗi 100 g
co = np.array([[7.0, 8.0, 27.0],                # gam đạm
               [350.0, 80.0, 200.0]])           # kcal
can = np.array([30.0, 600.0])

khong_gioi_han = [(0, None)] * 3
co_gioi_han = [(0, 2), (0, 3), (0, None)]       # đơn vị: 100 g
for ten, bien in (("chưa giới hạn", khong_gioi_han),
                  ("có giới hạn", co_gioi_han)):
    kq = linprog(gia, A_ub=-co, b_ub=-can, bounds=bien)  # "ít nhất"
    print(f"{ten}: {kq.fun:.1f} nghìn một suất")
    print("  ", ", ".join(f"{m} {100 * x:.0f} g"
                           for m, x in zip(mon, kq.x)))
    print("   đạm và kcal:", (co @ kq.x).round(0))
    print(f"   thêm 1 g đạm: {-kq.ineqlin.marginals[0]:.3f} nghìn")
```

```output
chưa giới hạn: 8.6 nghìn một suất
   gạo 429 g, đậu phụ 0 g, thịt gà 0 g
   đạm và kcal: [  30. 1500.]
   thêm 1 g đạm: 0.286 nghìn
có giới hạn: 10.0 nghìn một suất
   gạo 200 g, đậu phụ 200 g, thịt gà 0 g
   đạm và kcal: [ 30. 860.]
   thêm 1 g đạm: 0.375 nghìn
```

Lần đầu, máy bảo ăn 429 g gạo và không ăn gì khác. Nó không tính sai. Bạn quên dặn rằng con người cần ăn nhiều món. Bộ giải tối ưu nào cũng khai thác triệt để điều bạn quên viết ra, và mô hình ML với hàm loss viết vội cũng vậy.

Lần hai, thêm 1 g đạm tốn 375 đồng. Kiểm tra bằng tay: gạo đã chạm trần nên gam đạm tiếp theo phải lấy từ đậu phụ, 3 nghìn cho 8 g, tức $3/8 = 0{,}375$ nghìn mỗi gam.
````

Bài tính tay: [bộ đề quy hoạch tuyến tính và đối ngẫu](/problems/quy-hoach-doi-ngau). Luyện code: [thử mọi góc của một bài LP](/practice/quy-hoach-tuyen-tinh). Hết Module 1 rồi. Nếu bạn đi theo lộ trình chính thì bài kế tiếp là [hồi quy tuyến tính](/lesson/hoi-quy-tuyen-tinh).
