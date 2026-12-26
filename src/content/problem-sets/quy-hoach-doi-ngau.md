---
title: Quy hoạch tuyến tính và đối ngẫu
description: Vẽ vùng khả thi, lập bài đối ngẫu, đọc giá bóng, rồi tới đối ngẫu Lagrange, dưới đạo hàm và SVM. Nửa đầu giống đề vận trù học, nửa sau là phần ML dùng tới.
lesson: quy-hoach-tuyen-tinh-va-doi-ngau
---

## Xưởng mộc nhỏ {#xuong-moc co-ban}

Xưởng có 12 giờ mộc và 6 giờ sơn mỗi ngày. Một cái bàn cần 3 giờ mộc, 1 giờ sơn, lời 5 (trăm nghìn đồng). Một cái ghế cần 1 giờ mộc, 1 giờ sơn, lời 3. Mỗi ngày nên đóng mấy bàn, mấy ghế? Lời bao nhiêu?

```answer
(bàn; ghế) = (3; 3)
Tiền lời = 24
```

```hint
Vùng khả thi có bốn góc. Góc khó thấy nhất là chỗ hai đường $3x + y = 12$ và $x + y = 6$ cắt nhau.
```

````solution
Bài toán: lời $5x + 3y$ lớn nhất với $3x + y \le 12$, $x + y \le 6$, $x, y \ge 0$.

Bốn góc: $(0; 0)$ lời 0, $(4; 0)$ lời 20, $(0; 6)$ lời 18, và giao điểm $(3; 3)$ lời $15 + 9 = 24$. Vậy đóng 3 bàn, 3 ghế, lời 2,4 triệu.
````

## Lập bài đối ngẫu {#lap-doi-ngau co-ban}

Viết bài đối ngẫu của xưởng mộc ở trên rồi giải nó. Giá trị tốt nhất của bài đối ngẫu là bao nhiêu?

```answer
$(y_1; y_2)$ = (1; 2)
Giá trị = 24
```

```hint
Mỗi ràng buộc của bài gốc thành một biến: $y_1$ cho giờ mộc, $y_2$ cho giờ sơn. Mỗi món thành một ràng buộc.
```

````solution
$$
\begin{aligned}
\text{min} \quad & 12y_1 + 6y_2 \\
\text{s.t.} \quad & 3y_1 + y_2 \ge 5 \\
& y_1 + y_2 \ge 3 \\
& y_1, y_2 \ge 0
\end{aligned}
$$

Hai ràng buộc cùng chạm ở $y_1 = 1$, $y_2 = 2$, giá trị $12 + 12 = 24$. Bằng đúng tiền lời của bài gốc, nên cả hai lời giải đều là tốt nhất.
````

## Đề nghị này cho biết gì? {#mot-cai-tran co-ban}

Vẫn xưởng mộc ấy. Một người đưa ra $\mathbf{y} = (2; 1)$. Nó có khả thi cho bài đối ngẫu không, và cho cái trần bao nhiêu?

```answer
Khả thi = chọn: *Có | Không
Trần = 30
```

````solution
$3 \cdot 2 + 1 = 7 \ge 5$ và $2 + 1 = 3 \ge 3$, nên khả thi. Trần là $12 \cdot 2 + 6 \cdot 1 = 30$.

Trần này đúng nhưng hơi cao. Nó bảo đảm không ai lời quá 30, nhưng chưa đủ để khẳng định 24 là tốt nhất. Muốn vậy phải tìm được trần đúng bằng 24.
````

## Có nên thuê thêm thợ mộc? {#thue-them-tho van-dung}

Một thợ mộc nhận làm thêm với giá 80 nghìn một giờ. Có nên thuê không? Nếu có thì nhiều nhất bao nhiêu giờ là còn có lợi? Biết rằng giờ sơn vẫn là 6.

```answer
Có nên thuê = chọn: *Có | Không
Số giờ nhiều nhất = 6
```

```hint
Giá bóng của giờ mộc chỉ đúng chừng nào lời giải vẫn nằm ở chỗ cả hai ràng buộc cùng chạm trần. Cho giờ mộc bằng $b$ rồi giải $x$, $y$ theo $b$.
```

````solution
Giá bóng của giờ mộc là 1, tức 100 nghìn một giờ, lớn hơn 80 nghìn. Vậy nên thuê, mỗi giờ lời thêm 20 nghìn.

Với $b$ giờ mộc, giải $3x + y = b$ và $x + y = 6$ được $x = \frac{b - 6}{2}$, $y = 6 - x$. Muốn $y \ge 0$ thì $x \le 6$, tức $b \le 18$. Từ 12 lên 18 là 6 giờ. Quá mức đó thì xưởng chỉ đóng toàn bàn và hết giờ sơn, thêm thợ mộc cũng ngồi chơi.
````

## Gỗ còn thừa {#go-con-thua van-dung}

Xưởng phát hiện quên tính gỗ: mỗi bàn cần 2 tấm, mỗi ghế cần 1 tấm, và mỗi ngày có 10 tấm. Phương án 3 bàn, 3 ghế còn làm được không? Giá bóng của gỗ là bao nhiêu?

```answer
Còn làm được = chọn: *Có | Không
Giá bóng của gỗ = 0
```

````solution
$2 \cdot 3 + 3 = 9 \le 10$, còn dư 1 tấm. Thêm ràng buộc mà lời giải cũ vẫn thỏa thì nó vẫn là tốt nhất.

Theo độ lệch bù, ràng buộc chưa chạm trần thì giá bóng bằng 0. Có ai cho thêm gỗ miễn phí cũng không làm xưởng lời hơn.
````

## Đối ngẫu Lagrange bằng tay {#doi-ngau-lagrange van-dung}

Tìm $x^2 + y^2$ nhỏ nhất với điều kiện $x + y \ge 2$. Hãy tính hàm đối ngẫu $q(\lambda)$, rồi tìm $\lambda$ tốt nhất và đáp số.

```answer
$q(1)$ = 1.5
$\lambda^*$ = 2
Đáp số = 2
```

```hint
$L = x^2 + y^2 + \lambda(2 - x - y)$. Với $\lambda$ cho trước, $x$ và $y$ nào làm $L$ nhỏ nhất?
```

````solution
Đạo hàm theo $x$ và $y$ bằng 0 tại $x = y = \lambda/2$. Thay vào:

$$
q(\lambda) = \frac{\lambda^2}{2} + \lambda(2 - \lambda) = 2\lambda - \frac{\lambda^2}{2}
$$

$q(1) = 1{,}5$ là một cái sàn hợp lệ. Sàn cao nhất tại $\lambda = 2$, bằng 2. Khi đó $x = y = 1$, và $1 + 1 = 2$, khớp.
````

## Ngưỡng mềm {#nguong-mem co-ban}

Lasso đưa mỗi hệ số $a$ về giá trị làm nhỏ nhất $\frac{1}{2}(w - a)^2 + \lambda\lvert w \rvert$. Với $\lambda = 0{,}5$, các hệ số $a = (1{,}2;\, -0{,}3;\, -2;\, 0{,}5)$ thành bao nhiêu?

```answer
$\mathbf{w}$ = (0.7; 0; -1.5; 0)
```

````solution
Công thức: $w = \operatorname{sign}(a)\,\max(\lvert a \rvert - \lambda, 0)$. Số nào có trị tuyệt đối không quá 0,5 thì về đúng 0, số còn lại bị kéo về phía 0 thêm 0,5:

- $1{,}2 \to 0{,}7$
- $-0{,}3 \to 0$
- $-2 \to -1{,}5$
- $0{,}5 \to 0$
````

## Đặt trạm xe buýt ở đâu? {#dat-tram-xe van-dung}

Ba ngôi nhà nằm trên một con đường thẳng ở các vị trí 1, 4 và 6 km. Đặt trạm xe ở vị trí $x$ nào để tổng quãng đường đi bộ $f(x) = \lvert x - 1 \rvert + \lvert x - 4 \rvert + \lvert x - 6 \rvert$ nhỏ nhất? Tổng đó bằng bao nhiêu?

```answer
$x$ = 4
Tổng quãng đường = 5
```

```hint
Hàm này không có đạo hàm tại 1, 4 và 6. Tại điểm tốt nhất, số 0 phải nằm trong khoảng các dưới đạo hàm.
```

````solution
Mỗi trị tuyệt đối góp độ dốc $-1$ nếu $x$ ở bên trái nhà đó, $+1$ nếu ở bên phải, và cả khoảng từ $-1$ tới $1$ nếu ở đúng nhà.

Tại $x = 4$: nhà 1 góp $+1$, nhà 6 góp $-1$, nhà 4 góp cả khoảng từ $-1$ tới $1$. Tổng là khoảng từ $-1$ tới $1$, có chứa 0. Vậy $x = 4$ là tốt nhất, tổng $3 + 0 + 2 = 5$.

Điểm đó chính là **trung vị**, còn trung bình là 3,67. Dời căn nhà ở 6 km ra tận 60 km thì trung vị vẫn đứng yên, và đó là lý do sai số tuyệt đối ít bị giá trị lạ kéo đi hơn sai số bình phương.
````

## SVM với hai điểm {#svm-hai-diem nang-cao}

Có đúng hai điểm: $\mathbf{x}_1 = (0; 0)$ nhãn $-1$ và $\mathbf{x}_2 = (2; 0)$ nhãn $+1$. Giải bài đối ngẫu của SVM để tìm $\alpha_1$, $\alpha_2$, $\mathbf{w}$ và $b$.

```answer
$(\alpha_1; \alpha_2)$ = (0.5; 0.5)
$\mathbf{w}$ = (1; 0)
$b$ = -1
```

```hint
Ràng buộc $\sum \alpha_i y_i = 0$ cho $\alpha_1 = \alpha_2$. Gọi chung là $\alpha$ rồi viết hàm mục tiêu theo một biến.
```

````solution
$-\alpha_1 + \alpha_2 = 0$ nên cả hai bằng $\alpha$. Tích vô hướng duy nhất khác 0 là $\mathbf{x}_2^\top\mathbf{x}_2 = 4$, nên hàm mục tiêu là

$$
2\alpha - \frac{1}{2} \cdot 4\alpha^2 = 2\alpha - 2\alpha^2
$$

lớn nhất tại $\alpha = \frac{1}{2}$. Suy ra $\mathbf{w} = \frac{1}{2}(2; 0) - \frac{1}{2}(0; 0) = (1; 0)$. Điểm thứ nhất nằm trên lề nên $\mathbf{w}^\top\mathbf{x}_1 + b = -1$, cho $b = -1$.

Lằn ranh là $x = 1$, đúng chính giữa hai điểm. Bề rộng của lề là $2/\lVert \mathbf{w} \rVert = 2$, bằng khoảng cách hai điểm.
````

## Từ đối ngẫu mạnh ra độ lệch bù {#chung-minh-do-lech-bu nang-cao}

Cho $\mathbf{x}$ tốt nhất của bài gốc (max $\mathbf{c}^\top\mathbf{x}$, $\mathbf{A}\mathbf{x} \le \mathbf{b}$, $\mathbf{x} \ge \mathbf{0}$) và $\mathbf{y}$ tốt nhất của bài đối ngẫu, với $\mathbf{c}^\top\mathbf{x} = \mathbf{b}^\top\mathbf{y}$. Chứng minh rằng nếu tài nguyên $i$ còn thừa thì $y_i = 0$.

```hint
Viết lại chuỗi bất đẳng thức của đối ngẫu yếu. Hai đầu bằng nhau thì mọi dấu ở giữa phải là dấu bằng.
```

````solution
Đối ngẫu yếu cho

$$
\mathbf{c}^\top\mathbf{x} \le \mathbf{y}^\top\mathbf{A}\mathbf{x} \le \mathbf{y}^\top\mathbf{b}
$$

Hai đầu bằng nhau nên dấu sau cũng là dấu bằng: $\mathbf{y}^\top(\mathbf{b} - \mathbf{A}\mathbf{x}) = 0$. Đây là tổng của các tích $y_i \cdot (\mathbf{b} - \mathbf{A}\mathbf{x})_i$, mỗi tích đều không âm vì cả hai thừa số không âm. Tổng các số không âm bằng 0 thì từng số phải bằng 0.

Vậy với mỗi $i$, hoặc $y_i = 0$, hoặc phần thừa bằng 0. Tài nguyên còn thừa thì $y_i = 0$. Làm tương tự với dấu thứ nhất ta được: món nào không được làm mới có thể có "giá thành" tính theo $\mathbf{y}$ cao hơn tiền lời.
````
