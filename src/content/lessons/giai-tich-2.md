## Trực giác

Ba câu hỏi đời thường, nhìn qua chẳng liên quan gì nhau:

1. **Uống thuốc.** Mỗi sáng bạn uống một viên 100 mg. Cứ sau một ngày, cơ thể thải đi 30% lượng thuốc đang có. Uống mãi thì thuốc có tích lại tới vô tận không?
2. **Hẹn cà phê.** Hai người hẹn nhau trong khoảng từ 5 giờ tới 6 giờ. Mỗi người tới vào một lúc ngẫu nhiên, chờ đúng 15 phút rồi về. Khả năng gặp được nhau là bao nhiêu?
3. **Ly cà phê nguội dần.** Cà phê mới pha 90 độ, phòng 25 độ, sau 10 phút còn 65 độ. Phải đợi bao lâu để còn 50 độ, vừa uống?

Cả ba đều là chuyện **cộng dồn vô số phần rất nhỏ**. Câu đầu cộng vô số liều thuốc còn sót lại, đó là **chuỗi** (series). Câu hai cộng vô số ô vuông li ti trên một mặt phẳng, đó là **tích phân kép** (double integral). Câu ba thì biết tốc độ nguội ở từng lúc và muốn dựng lại cả đường nhiệt độ, đó là **phương trình vi phân** (differential equation).

Trường kỹ thuật dạy ba phần này trong môn giải tích 2 và 3. Bạn học hết lộ trình chính của khóa mà không cần tới bài này. Nhưng đọc sâu thêm thì sẽ gặp cả ba: chuỗi nằm sau momentum và hệ số chiết khấu của học tăng cường, tích phân kép nằm sau mật độ của nhiều biến, còn phương trình vi phân nằm sau diffusion và sau chính gradient descent.

```video
{
  "title": "Bản chất PHƯƠNG TRÌNH VI PHÂN và ứng dụng trong truyền máu (tách biến) | Vật Lý Chill",
  "source": "Vật Lý Chill",
  "youtubeId": "iNPI-Hq63IU",
  "searchQuery": "Vật Lý Chill Bản chất PHƯƠNG TRÌNH VI PHÂN và ứng dụng trong truyền máu tách biến Vật Lý Chill",
  "length": "8:44",
  "lang": "vi",
  "note": "Phương trình vi phân qua chuyện truyền máu. Xem trước để thấy vì sao có người phải nghĩ ra nó."
}
```

## Nền tảng toán học

### Chuỗi: cộng mãi mà vẫn hữu hạn

Cộng vô số con số nghĩa là gì, khi chẳng ai cộng xong được? Cách làm giống hệt giới hạn. Cộng $n$ số đầu, được **tổng riêng** $S_n$, rồi xem $S_n$ tiến về đâu khi $n$ lớn dần:

$$
\sum_{k=1}^{\infty} a_k = \lim_{n \to \infty} S_n,
\qquad
S_n = a_1 + a_2 + \dots + a_n
$$

Nếu $S_n$ tiến về một số hữu hạn thì chuỗi **hội tụ** (converge). Còn lại thì **phân kỳ** (diverge).

Trở lại viên thuốc. Ngay sau khi uống, trong người có viên hôm nay còn nguyên 100 mg, viên hôm qua còn 70, viên hôm kia còn 49... Số sau bằng số trước nhân $r = 0{,}7$. Tổng kiểu này gọi là **chuỗi hình học** (geometric series), hồi phổ thông gọi là cấp số nhân. Có một mẹo tính rất gọn: nhân cả tổng với $r$ rồi trừ đi, mọi số ở giữa triệt tiêu.

$$
\begin{aligned}
S_n &= 1 + r + r^2 + \dots + r^{n-1} \\
S_n - r S_n &= 1 - r^n \\
S_n &= \frac{1 - r^n}{1 - r} \;\to\; \frac{1}{1 - r} \qquad \text{khi } \lvert r \rvert < 1
\end{aligned}
\tag{1}
$$

Vậy lượng thuốc tiến tới $100/(1 - 0{,}7) \approx 333$ mg rồi đứng ở đó. Uống mãi cũng không vượt qua. Tới ngày thứ 10 đã được 324 mg.

Bạn đã dùng tổng này nhiều lần:

- Trong [học tăng cường](/lesson/hoc-tang-cuong), phần thưởng ở bước sau bị nhân thêm $\gamma = 0{,}99$. Vì vậy tổng thưởng không bao giờ quá $1/(1 - 0{,}99) = 100$ lần phần thưởng lớn nhất, dù trò chơi kéo dài mãi.
- Trong [momentum](/lesson/toi-uu-voi-gradient-descent?muc=momentum-vien-bi-lan-co-da), hệ số đà $0{,}9$ làm bước đi dài ra tối đa $1/(1 - 0{,}9) = 10$ lần.

### Số hạng nhỏ dần chưa chắc đã hội tụ

Số hạng tiến về 0 thì tổng có hội tụ không? Chưa chắc. Phản ví dụ nổi tiếng nhất là **chuỗi điều hòa** (harmonic series):

$$
1 + \frac{1}{2} + \underbrace{\frac{1}{3} + \frac{1}{4}}_{> 1/2} + \underbrace{\frac{1}{5} + \frac{1}{6} + \frac{1}{7} + \frac{1}{8}}_{> 1/2} + \dots
$$

Gom thành từng nhóm, nhóm sau dài gấp đôi nhóm trước, thì nhóm nào cũng lớn hơn một nửa. Cộng vô số cái một nửa thì ra vô cùng. Chuỗi này phân kỳ, dù chậm tới mức cộng một triệu số hạng mới được khoảng 14,4.

Ba phép thử hay dùng nhất:

| Phép thử | Phát biểu | Ví dụ |
|---|---|---|
| So với $1/n^p$ | $\sum 1/n^p$ hội tụ khi $p > 1$, phân kỳ khi $p \le 1$ | $\sum 1/n^2 = \pi^2/6$, còn $\sum 1/\sqrt{n}$ thì phân kỳ |
| Tỉ số (ratio test) | Gọi $L = \lim \lvert a_{n+1}/a_n \rvert$. $L < 1$ thì hội tụ, $L > 1$ thì phân kỳ, $L = 1$ thì chưa biết | $\sum 2^n/n!$ có $L = 0$ nên hội tụ |
| Đan dấu (Leibniz) | Dấu xen kẽ và trị tuyệt đối giảm dần về 0 thì hội tụ | $1 - \frac{1}{2} + \frac{1}{3} - \dots = \log 2$ |

Ranh giới này quyết định cách giảm learning rate. Các chứng minh kinh điển rằng SGD tới được đáy đòi dãy learning rate $\eta_t$ thỏa hai điều kiện, gọi là điều kiện **Robbins–Monro**:

$$
\sum_{t=1}^{\infty} \eta_t = \infty,
\qquad
\sum_{t=1}^{\infty} \eta_t^2 < \infty
$$

Điều kiện đầu nói tổng quãng đường đi được phải vô hạn, nếu không thì xuất phát quá xa là dừng giữa đường. Điều kiện sau nói nhiễu của mini-batch phải tắt dần. Lấy $\eta_t = 1/t$ thì vừa khéo: chuỗi điều hòa phân kỳ, còn $\sum 1/t^2$ hội tụ. Lấy $\eta_t = 0{,}9^t$ thì hỏng điều kiện đầu, vì cả đời chỉ đi được một đoạn hữu hạn.

```video
{
  "title": "Giải tích 1. Chương 4. Bài 1. Chuỗi số",
  "source": "Giang Le",
  "youtubeId": "iubLkFr13qQ",
  "searchQuery": "Giang Le Giải tích 1 Chương 4 Bài 1 Chuỗi số",
  "length": "20:31",
  "lang": "vi",
  "note": "Chuỗi số theo giáo trình đại học: định nghĩa, hội tụ, phân kỳ, có bài tập mẫu."
}
```

### Bán kính hội tụ: Taylor dùng được tới đâu?

[Khai triển Taylor](/lesson/gioi-han-dao-ham-tich-phan?muc=khai-trien-taylor-doi-ham-kho-thanh-da-thuc) quanh 0 là một chuỗi có biến $x$ bên trong, dạng $\sum c_n x^n$, gọi là **chuỗi lũy thừa** (power series). Nó hội tụ khi $\lvert x \rvert < R$ và phân kỳ khi $\lvert x \rvert > R$. Số $R$ gọi là **bán kính hội tụ** (radius of convergence), tính bằng phép thử tỉ số:

$$
R = \lim_{n \to \infty} \left\lvert \frac{c_n}{c_{n+1}} \right\rvert
$$

- Với $e^x$, $c_n = 1/n!$ nên tỉ số là $n + 1$, chạy ra vô cùng. $x$ nào cũng dùng được.
- Với $\log(1 + x)$, $\lvert c_n \rvert = 1/n$ nên $R = 1$. Thử ở $x = 1{,}5$: cộng 5 số hạng được 1,75, cộng 10 được $-2{,}40$, cộng 20 được $-96{,}8$. Giá trị đúng là 0,92. Càng cộng càng sai.

### Tích phân suy rộng: diện tích của vùng dài vô tận

Cận trên là vô cùng thì cũng dùng giới hạn: tính tới $b$, rồi cho $b$ chạy ra xa. Đó là **tích phân suy rộng** (improper integral):

$$
\int_1^{\infty} \frac{1}{x^p}\,dx
= \lim_{b \to \infty} \int_1^{b} \frac{1}{x^p}\,dx
= \begin{cases} \dfrac{1}{p - 1} & p > 1 \\[0.9em] \infty & p \le 1 \end{cases}
$$

Lại đúng ranh giới $p = 1$ như chuỗi. Không phải ngẫu nhiên: với một hàm dương giảm dần thì tổng và tích phân luôn cùng hữu hạn hoặc cùng vô hạn.

Ranh giới này có thật trong dữ liệu. Thu nhập, lượt xem video, kích thước file thường có đuôi dạng $p(x) = \alpha / x^{\alpha + 1}$ với $x \ge 1$, gọi là **phân phối Pareto**. Kỳ vọng của nó là

$$
\mathbb{E}[X] = \int_1^{\infty} x \cdot \frac{\alpha}{x^{\alpha + 1}}\,dx = \alpha \int_1^{\infty} \frac{1}{x^{\alpha}}\,dx
$$

Khi $\alpha \le 1$, tích phân này vô hạn, tức là **trung bình không tồn tại**. Thu thập thêm dữ liệu thì trung bình mẫu không ổn định dần, mà cứ nhảy vọt mỗi khi gặp một giá trị khổng lồ.

```video
{
  "title": "Giải tích 1. Chương 3. Bài 1. Tính tích phân suy rộng",
  "source": "Giang Le",
  "youtubeId": "W4i5QRQYxpk",
  "searchQuery": "Giang Le Giải tích 1 Chương 3 Bài 1 Tính tích phân suy rộng",
  "length": "26:55",
  "lang": "vi",
  "note": "Tính tích phân suy rộng, từng bước đưa về giới hạn."
}
```

### Tích phân kép: thể tích dưới một mặt cong

Hàm một biến thì cắt thành lát. Hàm hai biến $f(x, y)$ là một mặt cong nằm trên mặt sàn. Ta chia sàn thành ô vuông nhỏ, dựng trên mỗi ô một cây cột cao $f(x, y)$, rồi cộng thể tích mọi cây cột:

$$
\iint_D f(x, y)\,dx\,dy = \lim \sum_i \sum_j f(x_i, y_j)\,\Delta x\,\Delta y
$$

- $D$: một vùng trên mặt sàn. Kết quả là một con số. Giới hạn lấy khi các ô nhỏ dần về 0.

Tính tay thì làm từng biến, từ trong ra ngoài. Giữ yên $y$, tích phân theo $x$. Được một hàm chỉ còn $y$ thì tích phân tiếp theo $y$. **Định lý Fubini** bảo đảm làm theo thứ tự nào cũng ra như nhau, miễn là hàm không âm hoặc tích phân của $\lvert f \rvert$ hữu hạn.

**Ví dụ.** $f(x, y) = x y^2$ trên hình chữ nhật $0 \le x \le 2$, $0 \le y \le 1$:

$$
\int_0^1 \left( \int_0^2 x y^2\,dx \right) dy = \int_0^1 2 y^2\,dy = \frac{2}{3}
$$

**Vùng không phải hình chữ nhật** thì cận của tích phân bên trong phụ thuộc biến bên ngoài. Ví dụ tam giác $0 \le y \le x \le 1$: với mỗi $x$, biến $y$ chạy từ 0 tới $x$. Đổi thứ tự thì phải vẽ hình ra rồi viết lại cận: với mỗi $y$, biến $x$ chạy từ $y$ tới 1.

$$
\int_0^1 \int_0^{x} f(x, y)\,dy\,dx = \int_0^1 \int_{y}^{1} f(x, y)\,dx\,dy
$$

Trong xác suất, hai biến liên tục có chung một **mật độ đồng thời** (joint density) $p(x, y)$. Xác suất để cặp $(X, Y)$ rơi vào vùng $D$ là tích phân kép của $p$ trên $D$. Bài hẹn cà phê là ví dụ dễ nhất. Gọi $x$ và $y$ là lúc hai người tới, tính bằng phần của một giờ. Mỗi người tới đều trên $[0, 1]$ nên mật độ đồng thời bằng 1 trên hình vuông đơn vị, và xác suất chính là diện tích. Họ gặp nhau khi $\lvert x - y \rvert \le \frac{1}{4}$. Phần không gặp là hai tam giác vuông cạnh $\frac{3}{4}$ ở hai góc:

$$
P = 1 - 2 \cdot \frac{1}{2} \left(\frac{3}{4}\right)^2 = \frac{7}{16} = 0{,}4375
$$

Chờ 15 phút trong một giờ mà gặp được nhau tới gần 44%, cao hơn cảm giác ban đầu khá nhiều.

Muốn có mật độ của riêng $x$ thì cộng dồn theo $y$: $p(x) = \int p(x, y)\,dy$. Đó là **mật độ biên**, giống như cộng một hàng của bảng xác suất ở [bài Bayes](/lesson/xac-suat-va-bayes).

```video
{
  "title": "Giải tích 2 - Chương 2 - Bài 1: Tích phân kép P1",
  "source": "Giang Le",
  "youtubeId": "5-DCfZW3HZo",
  "searchQuery": "Giang Le Giải tích 2 - Chương 2 - Bài 1 Tích phân kép P1",
  "length": "15:20",
  "lang": "vi",
  "note": "Tích phân kép từ định nghĩa tới cách tính trên hình chữ nhật, phần đầu của loạt bài."
}
```

```video
{
  "title": "What are double integrals? What are they for? | #SoME1 #3b1b",
  "source": "ClearMath",
  "youtubeId": "DTVk8oa2f8s",
  "searchQuery": "ClearMath What are double integrals What are they for SoME1 3b1b",
  "length": "15:34",
  "lang": "en",
  "note": "Tích phân kép dùng để làm gì, kể bằng hình động."
}
```

### Đổi biến hai chiều, và số π trong hình chuông

Đổi biến một chiều thì nhân thêm $\left\lvert \frac{dx}{du} \right\rvert$, vì trục số bị kéo dài. Trong hai chiều, một ô vuông nhỏ bị kéo thành hình bình hành, và diện tích của nó được nhân với [định thức](/lesson/bien-doi-tuyen-tinh-va-eigenvector?muc=dinh-thuc-hinh-to-ra-may-lan) của ma trận [Jacobian](/lesson/dao-ham-gradient-chain-rule?muc=jacobian-khi-dau-ra-cung-la-vector):

$$
dx\,dy = \lvert \det \mathbf{J} \rvert\,du\,dv
$$

- $\mathbf{J}$: $(2 \times 2)$, gồm các đạo hàm riêng của $(x, y)$ theo $(u, v)$.

Hay dùng nhất là **tọa độ cực**, chỉ vị trí bằng khoảng cách $r$ và góc $\theta$: $x = r\cos\theta$, $y = r\sin\theta$. Khi đó

$$
\det \mathbf{J} = \begin{vmatrix} \cos\theta & -r\sin\theta \\ \sin\theta & r\cos\theta \end{vmatrix} = r\cos^2\theta + r\sin^2\theta = r
$$

nên $dx\,dy$ trở thành $r\,dr\,d\theta$. Thừa số $r$ rất dễ hiểu: cắt bánh pizza theo cùng một góc thì phần gần viền to hơn phần gần tâm.

Nhờ nó, ta tính được diện tích dưới hình chuông $I = \int_{-\infty}^{\infty} e^{-x^2/2}\,dx$, một tích phân mà nguyên hàm không viết được bằng các hàm quen thuộc. Mẹo là tính $I^2$, tức một tích phân kép:

$$
\begin{aligned}
I^2 &= \iint e^{-(x^2 + y^2)/2}\,dx\,dy
= \int_0^{2\pi} \int_0^{\infty} e^{-r^2/2}\,r\,dr\,d\theta \\[1.2em]
&= 2\pi \Big[ -e^{-r^2/2} \Big]_0^{\infty} = 2\pi
\end{aligned}
$$

Vậy $I = \sqrt{2\pi}$. [Mật độ chuẩn](/lesson/phan-phoi-xac-suat) phải chia cho đúng số đó để tổng diện tích bằng 1. Số $\pi$ chui vào vì hình chuông hai chiều tròn đều quanh tâm.

Công thức đổi biến này cũng là trái tim của **normalizing flow**: biến nhiễu chuẩn thành dữ liệu bằng một chuỗi phép biến đổi đảo ngược được, và theo dõi mật độ bằng định thức của Jacobian ở từng bước.

```video
{
  "title": "Why does pi show up here? | The Gaussian Integral, explained",
  "source": "vcubingx",
  "youtubeId": "9CgOthUUdw4",
  "searchQuery": "vcubingx Why does pi show up here The Gaussian Integral explained",
  "length": "5:45",
  "lang": "en",
  "note": "Mẹo bình phương rồi đổi sang tọa độ cực, bằng hình động ba chiều."
}
```

### Phương trình vi phân: biết tốc độ, tìm quỹ đạo

Cà phê nóng hơn phòng càng nhiều thì nguội càng nhanh. Viết điều đó thành công thức:

$$
\frac{dT}{dt} = -k\,(T - T_p)
$$

- $T$: nhiệt độ của ly lúc $t$. $T_p = 25$ là nhiệt độ phòng. $k > 0$ là độ mau nguội của ly.

Thứ cần tìm ở đây không phải một con số mà là **cả một hàm** $T(t)$. Phương trình có chứa đạo hàm của hàm cần tìm thì gọi là phương trình vi phân.

Cách giải đơn giản nhất là **tách biến** (separation of variables): gom mọi thứ có $T$ sang một bên, mọi thứ có $t$ sang bên kia, rồi lấy tích phân hai vế.

$$
\begin{aligned}
\frac{dT}{T - T_p} &= -k\,dt \\[0.9em]
\log(T - T_p) &= -kt + C \\
T(t) &= T_p + (T_0 - T_p)\,e^{-kt}
\end{aligned}
\tag{2}
$$

Hằng số $C$ tìm từ nhiệt độ lúc đầu $T_0 = 90$. Đọc kết quả: phần chênh lệch 65 độ so với phòng teo dần theo hàm mũ. Sau 10 phút còn chênh 40 độ, nên $e^{-10k} = 40/65$, suy ra $k \approx 0{,}0486$. Muốn còn 50 độ thì chênh lệch phải là 25, nên $t = \log(65/25)/k \approx 19{,}7$ phút.

Ba phương trình đáng nhớ:

| Câu chuyện | Phương trình | Nghiệm |
|---|---|---|
| Lãi kép, vi khuẩn nhân đôi | $y' = r y$ | $y_0\,e^{rt}$ |
| Nguội dần, thuốc tan dần | $y' = -k(y - a)$ | $a + (y_0 - a)\,e^{-kt}$ |
| Tin đồn lan trong trường | $y' = r y (1 - y)$ | $\sigma(rt + c)$ |

Dòng cuối đáng để dừng lại. $y$ là phần trường đã biết tin. Tin lan nhanh nhất khi một nửa trường đã biết, vì lúc đó có nhiều người kể lẫn nhiều người chưa nghe. Nghiệm của nó chính là hàm **sigmoid**. Bạn đã chứng minh điều này rồi mà có thể không để ý: $\sigma' = \sigma(1 - \sigma)$.

```video
{
  "title": "Differential equations, a tourist's guide | DE1",
  "source": "3Blue1Brown",
  "youtubeId": "p_di4Zn4wz4",
  "searchQuery": "3Blue1Brown Differential equations a tourist s guide DE1",
  "length": "27:16",
  "lang": "en",
  "note": "Chuyến tham quan phương trình vi phân qua con lắc đồng hồ. Xem khi muốn thấy bức tranh rộng."
}
```

### Phương pháp Euler: không giải được thì bước từng bước

Phần lớn phương trình vi phân không có công thức nghiệm. Nhưng biết mình đang ở đâu và biết tốc độ thì cứ đi một bước ngắn $h$ theo tốc độ đó, tính lại tốc độ ở chỗ mới, rồi đi tiếp. Với $y' = f(t, y)$:

$$
y_{n+1} = y_n + h\,f(t_n, y_n)
\tag{3}
$$

Đó là **phương pháp Euler**. Bước ngắn đi một nửa thì sai số cũng giảm khoảng một nửa. Muốn nhanh hơn thì ngó trước vài chỗ trong mỗi bước rồi lấy trung bình độ dốc. **Runge–Kutta bậc bốn** (RK4) ngó bốn chỗ, và khi bước ngắn đi một nửa thì sai số giảm khoảng 16 lần.

Giờ nhìn lại công thức (3) xem có quen không. Gradient descent là $\boldsymbol{\theta} \leftarrow \boldsymbol{\theta} - \eta\,\nabla\mathcal{L}(\boldsymbol{\theta})$. Đó đúng là phương pháp Euler cho phương trình

$$
\frac{d\boldsymbol{\theta}}{dt} = -\nabla\mathcal{L}(\boldsymbol{\theta})
$$

- $\boldsymbol{\theta}$ và $\nabla\mathcal{L}(\boldsymbol{\theta})$: $(d)$.

tức một giọt nước chảy xuôi theo dốc, và **learning rate chính là độ dài bước $h$**. Nhờ vậy hiểu luôn vì sao learning rate lớn thì nổ. Với $y' = -\lambda y$, nghiệm thật teo dần về 0, còn mỗi bước Euler nhân $y$ với $1 - h\lambda$. Khi $h > 2/\lambda$, số nhân đó nhỏ hơn $-1$, và $y$ nhảy qua nhảy lại ngày càng xa. Đó đúng là [ngưỡng learning rate](/lesson/toi-uu-voi-gradient-descent?muc=learning-rate-lon-nhat-la-bao-nhieu) bạn đã biết.

Hai chỗ khác trong deep learning cũng là công thức (3):

- Khối [residual](/lesson/mang-tich-chap-cnn?muc=residual-connection-duong-cao-toc-cho-gradient) tính $\mathbf{x}_{l+1} = \mathbf{x}_l + f_l(\mathbf{x}_l)$, đúng một bước Euler với $h = 1$. Coi thứ tự lớp là thời gian thì mạng sâu là một phương trình vi phân, và đó là ý tưởng của **neural ODE**.
- [Diffusion](/lesson/diffusion) vẽ ảnh bằng cách đi theo một phương trình vi phân từ nhiễu về ảnh. Giảm từ 1.000 bước xuống 20 bước là nhờ chọn cách bước khéo hơn.

```video
{
  "title": "Why does Euler's Method Work?",
  "source": "Apastron",
  "youtubeId": "6GfkRtf-A4M",
  "searchQuery": "Apastron Why does Euler s Method Work",
  "length": "8:25",
  "lang": "en",
  "note": "Vì sao bước từng đoạn thẳng ngắn lại ra gần đúng đường cong thật."
}
```

## Trực quan hóa và video

![Ba hình. Trái: tổng riêng của chuỗi hình học và chuỗi 1 trên n bình phương đứng lại, còn chuỗi điều hòa cứ lên mãi. Giữa: hình vuông đơn vị, dải chéo là các cặp giờ tới mà hai người gặp nhau, chiếm 43,75 phần trăm. Phải: nhiệt độ ly cà phê, đường thật và các bước Euler dài 10 phút, 5 phút nằm thấp hơn đường thật.](/images/giai-tich-2.svg)

Ba hình ứng với ba câu hỏi ở đầu bài. Ở hình trái, trục ngang tăng theo từng 10 lần. Đường màu cam vẫn đi lên đều đặn: cứ cộng thêm gấp 10 lần số hạng thì tổng lại tăng khoảng 2,3, mãi mãi như vậy. Ở hình phải, hãy để ý vì sao các bước Euler nằm **dưới** đường thật. Mỗi bước dùng tốc độ nguội ở đầu bước, lúc cà phê còn nóng nhất, nên lần nào cũng nguội quá tay.

**Tự thử:** tính tay trước khi mở đáp án.

1. Vẫn liều 100 mg mỗi sáng, nhưng cơ thể thải 50% mỗi ngày thay vì 30%. Lượng thuốc tiến tới bao nhiêu?
2. Hai người hẹn cà phê chịu chờ nhau 30 phút thay vì 15. Khả năng gặp được là bao nhiêu?
3. Dùng đúng **một** bước Euler dài 20 phút cho ly cà phê 90 độ, với $k = 0{,}0486$. Kết quả là bao nhiêu? So với nhiệt độ thật là 49,6 độ thì sao?

````solution title="Đáp án phần Tự thử"
1. $100 / (1 - 0{,}5) = 200$ mg.
2. Phần không gặp là hai tam giác vuông cạnh $\frac{1}{2}$, tổng diện tích $\frac{1}{4}$. Vậy khả năng gặp là 75%.
3. $90 - 20 \cdot 0{,}0486 \cdot 65 \approx 26{,}8$ độ, thấp hơn thật gần 23 độ. Bước dài 20 phút mà coi tốc độ nguội không đổi thì sai xa.
````

```video
{
  "title": "Vì Sao Mọi Thứ Trong Vũ Trụ Đều Được Viết Bằng Phương Trình Vi Phân?",
  "source": "Chill cùng Toán",
  "youtubeId": "FIXwLegTvUM",
  "searchQuery": "Chill cùng Toán Vì Sao Mọi Thứ Trong Vũ Trụ Đều Được Viết Bằng Phương Trình Vi Phân",
  "length": "13:08",
  "lang": "vi",
  "note": "Phương trình vi phân có mặt ở đâu quanh ta, từ dịch bệnh tới con lắc."
}
```

## Code thực hành

### Cộng dồn bốn chuỗi

```python title="Chuỗi nào đứng lại, chuỗi nào đi mãi?"
import numpy as np

n = np.arange(1, 1_000_001, dtype=float)        # 1, 2, ..., một triệu
chuoi = {
    "0,7^(n-1)": 0.7 ** (n - 1),
    "1/n^2": 1 / n**2,
    "đan dấu 1/n": np.where(n % 2 == 1, 1, -1) / n,
    "1/n": 1 / n,
}
moc = (10, 1000, 1_000_000)
print("số hạng đầu  " + "".join(f"{m:>12}" for m in moc))
for ten, a in chuoi.items():
    S = np.cumsum(a)                            # mọi tổng riêng
    print(f"{ten:12s} " + "".join(f"{S[m - 1]:12.5f}" for m in moc))
print("đáp số đúng:", round(1 / 0.3, 5), round(np.pi**2 / 6, 5),
      round(np.log(2), 5), "vô cùng")
```

```output
số hạng đầu            10        1000     1000000
0,7^(n-1)         3.23917     3.33333     3.33333
1/n^2             1.54977     1.64393     1.64493
đan dấu 1/n       0.64563     0.69265     0.69315
1/n               2.92897     7.48547    14.39273
đáp số đúng: 3.33333 1.64493 0.69315 vô cùng
```

Ba chuỗi đầu đứng lại ở đúng đáp số. Chuỗi cuối cứ mỗi lần tăng số hạng lên gấp 1.000 thì cộng thêm khoảng 6,9, tức $\log 1000$, và không bao giờ dừng.

### Hẹn cà phê, ba cách tính

```python title="Diện tích, chia ô, và mô phỏng"
import numpy as np

cho = 0.25                                      # chờ 15 phút
print("công thức diện tích:", 1 - (1 - cho) ** 2)

m = 1000                                        # chia ô: 1000 x 1000
giua = (np.arange(m) + 0.5) / m                 # điểm giữa của mỗi ô
x, y = np.meshgrid(giua, giua)
gap = np.abs(x - y) <= cho
print("cộng các ô vuông:   ", round(gap.sum() / m**2, 4))

rng = np.random.default_rng(0)
a, b = rng.random((2, 1_000_000))               # một triệu cuộc hẹn
print("mô phỏng cuộc hẹn:  ", round(np.mean(np.abs(a - b) <= cho), 4))

# Diện tích dưới hình chuông, tính bằng tích phân kép
r = np.linspace(0, 10, 100_001)
I2 = 2 * np.pi * np.trapezoid(np.exp(-(r**2) / 2) * r, r)
print("hình chuông:", round(np.sqrt(I2), 6))
print("căn của 2 pi:", round(np.sqrt(2 * np.pi), 6))
```

```output
công thức diện tích: 0.4375
cộng các ô vuông:    0.4381
mô phỏng cuộc hẹn:   0.4366
hình chuông: 2.506628
căn của 2 pi: 2.506628
```

Cách chia ô lệch một chút, vì những ô nằm vắt ngang đường biên bị tính trọn. Chia mịn hơn thì phần lệch nhỏ dần.

### Ly cà phê: Euler và Runge–Kutta

```python title="Công thức (2) và (3), so sai số"
import math

PHONG, DAU = 25.0, 90.0
k = math.log(65 / 40) / 10                      # từ số đo ở phút thứ 10


def toc_do(T: float) -> float:
    return -k * (T - PHONG)


def dung(t: float) -> float:
    return PHONG + (DAU - PHONG) * math.exp(-k * t)


def euler(h: float, het: float) -> float:
    T = DAU
    for _ in range(round(het / h)):
        T += h * toc_do(T)
    return T


def rk4(h: float, het: float) -> float:
    T = DAU
    for _ in range(round(het / h)):
        a = toc_do(T)                           # độ dốc ở đầu bước
        b = toc_do(T + h / 2 * a)               # ở giữa bước, lần một
        c = toc_do(T + h / 2 * b)               # ở giữa bước, lần hai
        d = toc_do(T + h * c)                   # ở cuối bước
        T += h / 6 * (a + 2 * b + 2 * c + d)
    return T


print(f"còn 50 độ sau {math.log(65 / 25) / k:.1f} phút")
print(f"sau 20 phút, đúng ra là {dung(20):.3f} độ")
print("bước (phút)   sai số Euler   sai số RK4")
for h in (4, 2, 1, 0.5):
    print(f"{h:11.1f}   {euler(h, 20) - dung(20):12.4f}"
          f"   {rk4(h, 20) - dung(20):10.1e}")
```

```output
còn 50 độ sau 19.7 phút
sau 20 phút, đúng ra là 49.615 độ
bước (phút)   sai số Euler   sai số RK4
        4.0        -2.5332      3.3e-04
        2.0        -1.2107      1.9e-05
        1.0        -0.5925      1.2e-06
        0.5        -0.2931      7.1e-08
```

Bước ngắn đi một nửa thì cột giữa cũng giảm khoảng một nửa, còn cột phải giảm khoảng 16 lần. RK4 tính độ dốc bốn lần mỗi bước, nên một bước đắt gấp bốn. Nhưng RK4 với bước 4 phút vẫn đúng hơn hẳn Euler với bước nửa phút.

### Giải bằng thư viện

Đi làm thì gọi `solve_ivp` của SciPy. Nó tự chọn độ dài bước sao cho sai số nằm dưới ngưỡng bạn đặt:

```python title="Tin đồn trong một trường 1000 học sinh"
import numpy as np
from scipy.integrate import solve_ivp


def lan(t: float, y: np.ndarray) -> np.ndarray:
    return 0.8 * y * (1 - y)                    # y: phần trường đã biết


ngay = np.arange(0, 21, 4)
kq = solve_ivp(lan, (0, 20), [1 / 1000], t_eval=ngay, rtol=1e-8)
c = np.log(0.001 / 0.999)                       # để lúc đầu đúng 1 người
sig = 1 / (1 + np.exp(-(0.8 * ngay + c)))
print("ngày          ", ngay)
print("số người biết ", (1000 * kq.y[0]).round().astype(int))
print("theo sigmoid  ", (1000 * sig).round().astype(int))
print("nửa trường biết sau", round(-c / 0.8, 1), "ngày")
```

```output
ngày           [ 0  4  8 12 16 20]
số người biết  [   1   24  376  937  997 1000]
theo sigmoid   [   1   24  376  937  997 1000]
nửa trường biết sau 8.6 ngày
```

## Bẫy thường gặp trong production

**1. Tổng "hội tụ" vì máy hết chữ số.** Chuỗi điều hòa phân kỳ, nhưng cộng bằng `float32` thì tới một lúc nó đứng im:

```python title="float32 làm chuỗi phân kỳ trông như hội tụ"
import numpy as np

n = np.arange(1, 4_000_001, dtype=np.float32)
S = np.cumsum(1 / n)                            # cộng dồn bằng float32
dung_im = int(np.argmax(S == S[-1])) + 1
print("float32 đứng ở", S[-1], "từ số hạng thứ", dung_im)
print("float64 ra    ", round(np.sum(1 / n.astype(np.float64)), 6))
```

```output
float32 đứng ở 15.403683 từ số hạng thứ 2097151
float64 ra     15.779021
```

Khi tổng đã lớn, số hạng mới nhỏ hơn nửa vạch chia của `float32` nên cộng vào như không. Tổng loss hay tổng gradient của hàng triệu mẫu cộng dồn bằng `float32` cũng mất dần các đóng góp nhỏ như vậy. Cách tránh nằm ở bài [số thực trong máy](/lesson/so-thuc-va-on-dinh-so).

**2. Báo cáo trung bình của thứ không có trung bình.** So hai loại dữ liệu đuôi dài, mỗi loại thu thập năm lần:

```python title="Trung bình mẫu khi đuôi quá dài"
import numpy as np

rng = np.random.default_rng(1)
for alpha in (3.0, 0.9):                        # Pareto, x >= 1
    x = rng.pareto(alpha, (5, 100_000)) + 1     # năm lần, mỗi lần 100.000
    print(f"alpha = {alpha}")
    print("  trung bình:", x.mean(axis=1).round(2))
    print("  trung vị:  ", np.median(x, axis=1).round(2))
```

```output
alpha = 3.0
  trung bình: [1.5  1.5  1.49 1.5  1.51]
  trung vị:   [1.26 1.26 1.26 1.26 1.26]
alpha = 0.9
  trung bình: [18.25 39.6  42.29 29.61 39.29]
  trung vị:   [2.15 2.16 2.16 2.17 2.16]
```

Với $\alpha = 3$, năm lần đều ra khoảng 1,5. Với $\alpha = 0{,}9$, năm trung bình cách nhau rất xa dù mỗi lần có tới 100.000 số. Trung vị thì ổn định ở cả hai. Gặp dữ liệu kiểu này, hãy báo cáo phân vị.

**3. Chia ô trong nhiều chiều.** Chia mỗi trục thành 100 phần thì hai chiều cần 10 nghìn ô, còn 10 chiều cần $100^{10} = 10^{20}$ ô. Tích phân nhiều chiều trong ML hầu như luôn phải tính bằng [Monte Carlo](/lesson/monte-carlo-va-chuoi-markov), vì sai số của nó không phụ thuộc số chiều.

**4. Bước cố định cho hệ vừa nhanh vừa chậm.** Có hệ mà một phần đổi trong mili giây, phần khác đổi trong hàng giờ. Bước dài thì phần nhanh nổ tung, bước ngắn thì chờ tới mai. Hệ như vậy gọi là **cứng** (stiff). `solve_ivp` có phương pháp dành riêng cho chúng, chọn bằng `method="Radau"` hoặc `"BDF"`.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "chuoi-nao-hoi-tu",
    "prompt": "Chuỗi nào dưới đây hội tụ?",
    "options": [
      { "text": "$\\sum \\frac{1}{\\sqrt{n}}$", "explanation": "Đây là $1/n^p$ với $p = 0{,}5$, còn lớn hơn cả chuỗi điều hòa." },
      { "text": "$\\sum \\frac{1}{n + 100}$", "explanation": "Đây là chuỗi điều hòa bỏ đi 100 số hạng đầu. Bớt đi hữu hạn số thì phần còn lại vẫn vô cùng." },
      { "text": "$\\sum \\frac{1}{n^{1{,}01}}$", "explanation": "Đúng. $p = 1{,}01$ lớn hơn 1 dù chỉ một chút, nên chuỗi hội tụ, chỉ là rất chậm.", "correct": true },
      { "text": "$\\sum \\frac{n}{n + 1}$", "explanation": "Số hạng tiến về 1 chứ không về 0, nên tổng tăng mãi." }
    ]
  },
  {
    "id": "tong-thuong",
    "prompt": "Mỗi bước robot được thưởng nhiều nhất 2 điểm, hệ số chiết khấu là 0,95. Tổng thưởng đã chiết khấu lớn nhất là bao nhiêu nếu trò chơi không bao giờ kết thúc?",
    "options": [
      { "text": "Vô cùng, vì trò chơi kéo dài mãi", "explanation": "Mỗi bước sau bị nhân thêm 0,95 nên phần đóng góp teo dần, tổng vẫn hữu hạn." },
      { "text": "20 điểm, bằng 1 chia cho 0,05", "explanation": "Đó là khi mỗi bước thưởng 1 điểm. Ở đây mỗi bước tới 2 điểm." },
      { "text": "40 điểm, bằng 2 chia cho 0,05", "explanation": "Đúng. Công thức (1) cho $2 \\cdot \\frac{1}{1 - 0{,}95} = 40$.", "correct": true },
      { "text": "38 điểm, bằng 2 nhân 0,95 chia cho 0,05", "explanation": "Bạn đã chiết khấu cả phần thưởng ở bước đầu tiên." }
    ]
  },
  {
    "id": "doi-thu-tu",
    "prompt": "Đổi thứ tự tích phân của $\\int_0^1 \\int_0^{x} f(x, y)\\,dy\\,dx$ thì được gì?",
    "options": [
      { "text": "$\\int_0^1 \\int_0^{y} f(x, y)\\,dx\\,dy$", "explanation": "Đó là nửa tam giác bên kia đường chéo, nơi $x$ nhỏ hơn $y$." },
      { "text": "$\\int_0^1 \\int_{y}^{1} f(x, y)\\,dx\\,dy$", "explanation": "Đúng. Vùng là tam giác $0 \\le y \\le x \\le 1$, nên với mỗi $y$ thì $x$ đi từ $y$ tới 1.", "correct": true },
      { "text": "$\\int_0^{x} \\int_0^1 f(x, y)\\,dx\\,dy$", "explanation": "Cận ngoài cùng không được chứa biến, vì kết quả phải là một con số." },
      { "text": "$\\int_0^1 \\int_0^{1} f(x, y)\\,dx\\,dy$", "explanation": "Đó là cả hình vuông, lớn gấp đôi vùng ban đầu." }
    ]
  },
  {
    "id": "euler-no",
    "prompt": "Mô phỏng $y' = -50y$ bằng Euler với $h = 0{,}05$, kết quả đổi dấu liên tục và ngày càng lớn. Vì sao?",
    "options": [
      { "text": "Phương trình này không có nghiệm hữu hạn", "explanation": "Nghiệm thật là $y_0 e^{-50t}$, teo về 0 rất nhanh." },
      { "text": "Sai số làm tròn của máy cứ tích lại dần", "explanation": "Sai số làm tròn bé cỡ $10^{-16}$, không thể làm kết quả lớn gấp rưỡi sau mỗi bước." },
      { "text": "Mỗi bước nhân $y$ với $1 - 0{,}05 \\cdot 50 = -1{,}5$", "explanation": "Đúng. Ngưỡng an toàn là $h < 2/50 = 0{,}04$. Đây cũng là chuyện learning rate quá lớn.", "correct": true },
      { "text": "Euler chỉ dùng được cho những hàm đang tăng", "explanation": "Euler dùng được cho cả hai, miễn là bước đủ ngắn." }
    ]
  },
  {
    "id": "trung-binh-nhay",
    "prompt": "Kích thước file tải về có đuôi Pareto với $\\alpha = 0{,}9$. Trung bình mỗi ngày nhảy lung tung. Nên làm gì?",
    "options": [
      { "text": "Lấy mẫu nhiều hơn cho trung bình ổn định lại", "explanation": "Với $\\alpha \\le 1$ thì trung bình không tồn tại, thêm dữ liệu cũng không giúp được." },
      { "text": "Báo cáo trung vị và phân vị 99 thay cho trung bình", "explanation": "Đúng. Phân vị luôn tồn tại và ổn định, kể cả khi đuôi rất dài.", "correct": true },
      { "text": "Bỏ các file quá lớn, vì chắc chắn đó là dữ liệu lỗi", "explanation": "File lớn là phần thật của dữ liệu, và thường là phần tốn băng thông nhất." },
      { "text": "Chia trung bình cho độ lệch chuẩn để bớt dao động", "explanation": "Độ lệch chuẩn ở đây cũng vô hạn, nên chia cho nó càng rối." }
    ]
  }
]
```

**Bài tập nhỏ.** Một trường có 1.000 học sinh, ngày đầu có 1 em bị cúm. Mỗi ngày, một em đang bệnh lây cho trung bình $0{,}5$ em nếu mọi người xung quanh đều chưa bệnh, và $20\%$ số em đang bệnh khỏi hẳn. Gọi $S$, $I$, $R$ là số em chưa bệnh, đang bệnh và đã khỏi:

$$
S' = -0{,}5\,\frac{S I}{1000},
\qquad
I' = 0{,}5\,\frac{S I}{1000} - 0{,}2\,I,
\qquad
R' = 0{,}2\,I
$$

Dùng Euler với bước $0{,}1$ ngày để tìm ngày có nhiều em bệnh nhất, và tổng số em từng mắc bệnh sau 100 ngày.

````solution
```python title="Mô hình SIR bằng phương pháp Euler"
import numpy as np


def sir(lay: float, khoi: float, ngay: float, h: float) -> np.ndarray:
    """Trả về bảng (số bước + 1, 3) gồm S, I, R."""
    s = np.array([999.0, 1.0, 0.0])
    ket_qua = [s]
    for _ in range(round(ngay / h)):
        moi_benh = lay * s[0] * s[1] / 1000
        moi_khoi = khoi * s[1]
        s = s + h * np.array([-moi_benh, moi_benh - moi_khoi, moi_khoi])
        ket_qua.append(s)
    return np.array(ket_qua)


h = 0.1
kq = sir(0.5, 0.2, 100, h)
dinh = kq[:, 1].argmax()
print(f"đông nhất vào ngày {dinh * h:.0f}: {kq[dinh, 1]:.0f} em cùng bệnh")
print(f"sau 100 ngày, {1000 - kq[-1, 0]:.0f} em từng mắc bệnh")
print("tổng S + I + R:", round(kq[-1].sum(), 6))

it_lay = sir(0.3, 0.2, 100, h)                  # đeo khẩu trang
print(f"lây 0,3 thay vì 0,5: đỉnh còn {it_lay[:, 1].max():.0f} em")
```

```output
đông nhất vào ngày 25: 235 em cùng bệnh
sau 100 ngày, 894 em từng mắc bệnh
tổng S + I + R: 1000.0
lây 0,3 thay vì 0,5: đỉnh còn 64 em
```

Tổng $S + I + R$ luôn bằng 1.000 vì ba vế phải cộng lại bằng 0. In ra con số đó là phép kiểm tra rẻ nhất cho code mô phỏng. Dịch tự tắt dù vẫn còn em chưa bệnh: khi $S$ xuống dưới 400 thì mỗi em bệnh lây cho chưa tới một em trước khi khỏi.
````

Bài tính tay: [bộ đề giải tích 2](/problems/giai-tich-2). Luyện code: [tích phân kép](/practice/tich-phan-kep), [phương pháp Euler](/practice/phuong-phap-euler) và [Runge–Kutta](/practice/runge-kutta-bac-bon). Bài sau quay lại chuyện tối ưu có ràng buộc và trả lời một câu rất kinh doanh: [một giờ lò nướng đáng giá bao nhiêu tiền](/lesson/quy-hoach-tuyen-tinh-va-doi-ngau)?
