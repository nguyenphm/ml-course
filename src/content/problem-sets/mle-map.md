---
title: Ước lượng MLE và MAP
description: Tìm tham số khớp dữ liệu nhất, rồi thêm niềm tin ban đầu. Nơi các hàm loss và regularization sinh ra.
lesson: uoc-luong-mle-va-map
---

## Đồng xu lệch {#dong-xu co-ban}

Tung 10 lần được 7 ngửa. Ước lượng MLE của xác suất ngửa $p$ là bao nhiêu? Tính log-likelihood (tự nhiên, bỏ hệ số tổ hợp) tại $p = 0{,}5$ và tại giá trị MLE.

```answer
$\hat{p}$ = 0.7
Tại $p = 0{,}5$ = -6.931
Tại $\hat{p}$ = -6.109
```

```hint
$\ell(p) = 7\log p + 3\log(1 - p)$. Cho đạo hàm bằng 0.
```

````solution
$\ell'(p) = \frac{7}{p} - \frac{3}{1 - p} = 0$ cho $7(1 - p) = 3p$, $p = 0{,}7$.

$\ell(0{,}5) = 10\log 0{,}5 \approx -6{,}931$, $\ell(0{,}7) \approx -2{,}497 - 3{,}612 = -6{,}109$. MLE cao hơn, đúng như định nghĩa, nhưng chênh lệch nhỏ: 10 lần tung chưa đủ để kết luận đồng xu lệch.
````

## Số đơn mỗi giờ {#poisson-mle co-ban}

Năm giờ liên tiếp có $2, 3, 5, 0, 4$ đơn hàng. Giả sử theo Poisson, tìm MLE của $\lambda$.

```answer
$\hat{\lambda}$ = 2.8
```

````solution
$\ell(\lambda) = \sum_i (x_i\log\lambda - \lambda) + \text{const}$. Đạo hàm: $\frac{\sum x_i}{\lambda} - n = 0$, nên $\hat{\lambda} = \bar{x} = \frac{14}{5} = 2{,}8$.
````

## Tuổi thọ bóng đèn {#mu-mle van-dung}

Ba bóng đèn sống $1$, $3$ và $4$ năm. Giả sử phân phối mũ với mật độ $\lambda e^{-\lambda t}$. Tìm MLE của $\lambda$.

```answer
$\hat{\lambda}$ = 3/8
```

````solution
$\ell(\lambda) = n\log\lambda - \lambda\sum t_i = 3\log\lambda - 8\lambda$. Đạo hàm $\frac{3}{\lambda} - 8 = 0$ nên $\hat{\lambda} = \frac{3}{8}$, tức tuổi thọ trung bình $\frac{8}{3}$ năm, đúng bằng trung bình của mẫu.
````

## Trung bình và hai loại phương sai {#chuan-mle van-dung}

Dữ liệu $2, 4, 9$ từ một phân phối chuẩn. Tính MLE của trung bình và phương sai, rồi phương sai mẫu không chệch (chia cho $n - 1$).

```answer
$\hat{\mu}$ = 5
$\hat{\sigma}^2$ theo MLE = 26/3
Phương sai không chệch = 13
```

````solution
$\hat{\mu} = 5$. Tổng bình phương lệch: $9 + 1 + 16 = 26$. MLE chia 3, bản không chệch chia 2.

MLE hơi nhỏ hơn thật vì $\hat{\mu}$ được chọn ngay từ dữ liệu, nên dữ liệu luôn trông gần trung bình hơn thực tế. NumPy mặc định chia $n$ (`ddof=0`), pandas mặc định chia $n - 1$.
````

## Ba lần đều ngửa {#ba-lan-ngua van-dung}

Tung 3 lần, cả 3 lần ngửa. MLE của $p$ là bao nhiêu? Với niềm tin ban đầu $\text{Beta}(2, 2)$, MAP là bao nhiêu? Kỳ vọng của phân phối hậu nghiệm là bao nhiêu?

```answer
MLE = 1
MAP = 4/5
Kỳ vọng hậu nghiệm = 5/7
```

```hint
Hậu nghiệm là $\text{Beta}(2 + 3,\ 2 + 0)$. Đỉnh của $\text{Beta}(a, b)$ là $\frac{a - 1}{a + b - 2}$, trung bình là $\frac{a}{a + b}$.
```

````solution
MLE nói đồng xu không bao giờ sấp, một kết luận quá vội từ 3 lần tung. Hậu nghiệm $\text{Beta}(5, 2)$ có đỉnh $\frac{4}{5}$ và trung bình $\frac{5}{7}$.

Niềm tin ban đầu hoạt động như vài lần tung tưởng tượng được cộng thêm. Dữ liệu càng nhiều thì nó càng ít ảnh hưởng.
````

## Từ chưa từng gặp {#lam-tron-laplace van-dung}

Trong 1.000 từ spam đã đọc, một từ không xuất hiện lần nào. Từ điển có 5.000 từ. MLE cho xác suất của từ này là bao nhiêu? Làm trơn Laplace (cộng 1 vào mọi số đếm) cho bao nhiêu?

```answer
MLE = 0
Laplace = 1/6000
```

````solution
MLE là $\frac{0}{1000} = 0$. Chỉ một từ lạ là cả tích xác suất của naive Bayes về 0, bất kể các từ khác đáng ngờ cỡ nào.

Laplace: $\frac{0 + 1}{1000 + 5000} = \frac{1}{6000}$. Đây cũng là một ước lượng MAP với prior Dirichlet.
````

## Hệ số ridge từ đâu ra? {#ridge-tu-map van-dung}

Nhiễu có phương sai $\sigma^2 = 1$, trọng số có prior $\mathcal{N}(0, \tau^2)$ với $\tau^2 = 0{,}1$. MAP tương đương với nhỏ nhất hóa $\sum_i (y_i - \mathbf{w}^\top\mathbf{x}_i)^2 + \lambda\lVert \mathbf{w} \rVert^2$. Tìm $\lambda$.

```answer
$\lambda$ = 10
```

```hint
Viết âm log của (likelihood nhân prior), rồi nhân cả biểu thức với $2\sigma^2$.
```

````solution
$$
-\log P(\mathbf{w} \mid \mathcal{D}) = \frac{1}{2\sigma^2}\sum_i (y_i - \mathbf{w}^\top\mathbf{x}_i)^2 + \frac{1}{2\tau^2}\lVert \mathbf{w} \rVert^2 + \text{const}
$$

Nhân $2\sigma^2$: hệ số trước $\lVert \mathbf{w} \rVert^2$ là $\frac{\sigma^2}{\tau^2} = 10$. Tin rằng trọng số nhỏ ($\tau$ bé) hay dữ liệu nhiễu nhiều ($\sigma$ lớn) thì phạt mạnh hơn.
````

## Đếm số xe từ biển số {#xe-tang nang-cao}

Xe của một đội được đánh số $1, 2, \dots, N$. Bạn thấy ngẫu nhiên ba xe số $12$, $35$, $47$. MLE của $N$ là bao nhiêu? Ước lượng không chệch $m\left(1 + \frac{1}{k}\right) - 1$ ($m$ là số lớn nhất, $k$ là số xe đã thấy) cho bao nhiêu?

```answer
MLE = 47
Không chệch = 61.67
```

````solution
Likelihood là $1 / \binom{N}{3}$ khi $N \ge 47$, và bằng 0 khi $N < 47$. Hàm này giảm theo $N$ nên lớn nhất ngay tại $N = 47$.

Ước lượng kia: $47 \cdot \frac{4}{3} - 1 \approx 61{,}7$. MLE gần như luôn thấp hơn thật, vì hiếm khi bạn may mắn gặp đúng chiếc cuối cùng. MLE khớp dữ liệu nhất, chứ không hứa là ước lượng tốt nhất khi mẫu nhỏ.
````

## Vì sao hồi quy dùng MSE? {#mse-tu-nhieu-chuan nang-cao}

Giả sử $y_i = f(\mathbf{x}_i) + \varepsilon_i$ với $\varepsilon_i \sim \mathcal{N}(0, \sigma^2)$ độc lập. Chứng minh MLE của $f$ chính là làm nhỏ nhất MSE. Nếu nhiễu có phân phối Laplace, mật độ tỉ lệ với $e^{-\lvert \varepsilon \rvert / b}$, thì loss tương ứng là gì?

````solution
$$
\ell = \sum_{i=1}^{n} \log\left(\frac{1}{\sqrt{2\pi}\sigma}e^{-\frac{(y_i - f(\mathbf{x}_i))^2}{2\sigma^2}}\right) = -\frac{n}{2}\log(2\pi\sigma^2) - \frac{1}{2\sigma^2}\sum_{i=1}^{n}(y_i - f(\mathbf{x}_i))^2
$$

Số hạng đầu không phụ thuộc $f$. Làm $\ell$ lớn nhất là làm $\sum (y_i - f(\mathbf{x}_i))^2$ nhỏ nhất.

Với nhiễu Laplace, log mật độ là $-\frac{\lvert \varepsilon \rvert}{b}$ cộng hằng số, nên loss là MAE, tổng trị tuyệt đối. Đuôi của Laplace dày hơn, tức là nó chấp nhận có điểm lệch xa, vì vậy MAE ít bị outlier kéo đi.
````
