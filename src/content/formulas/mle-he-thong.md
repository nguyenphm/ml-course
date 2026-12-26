---
title: Ước lượng hệ thống và MLOps
description: Tải, độ trễ, bộ nhớ, chi phí, theo dõi drift. Tính nhẩm được trước khi mở máy tính tiền của nhà cung cấp cloud.
---

## Tải và độ trễ

### QPS

$$
\text{QPS}_{\text{avg}} = \frac{\text{requests per day}}{86400}, \qquad \text{QPS}_{\text{peak}} \approx 2\text{–}5 \times \text{QPS}_{\text{avg}}
$$

Một triệu yêu cầu mỗi ngày chỉ là khoảng 12 yêu cầu mỗi giây. Luôn thiết kế theo giờ cao điểm.

### Định luật Little

$$
L = \lambda W
$$

Số yêu cầu đang xử lý bằng tốc độ đến nhân thời gian mỗi yêu cầu ở lại. Đúng với mọi hệ thống ổn định.

### Hàng đợi M/M/1

$$
W = \frac{S}{1 - \rho}, \qquad \rho = \frac{\lambda}{\mu} = \lambda S
$$

$S$: thời gian xử lý, $\rho$: mức tải. Lên 90% thì thời gian gấp 10 lần lúc rảnh, nên giữ $\rho$ quanh 60–70%.

### Số máy cần có

$$
N = \left\lceil \frac{\text{QPS}_{\text{peak}}}{\text{QPS}_{\text{one}} \cdot \rho_{\text{target}}} \right\rceil
$$

Chia tải cao điểm cho năng lực mỗi máy ở mức tải mục tiêu, rồi cộng thêm máy dự phòng.

### Thông lượng khi gom batch

$$
\text{throughput} = \frac{B}{t_0 + B\,t_1}, \qquad \text{latency} \approx t_{\text{wait}} + t_0 + B\,t_1
$$

$t_0$ là phần cố định mỗi lượt chạy, $t_1$ là phần thêm cho mỗi mẫu. Batch lớn thì rẻ hơn nhưng ai cũng phải chờ lâu hơn.

### Độ trễ trung bình với cache

$$
\bar{t} = h\,t_{\text{hit}} + (1 - h)\,t_{\text{miss}}
$$

$h$ là tỉ lệ trúng cache. Cache kéo trung bình xuống, nhưng không cứu được p99 khi tỉ lệ trúng còn dưới 99%.

### Định luật Amdahl

$$
\text{speedup} = \frac{1}{(1 - p) + p/s}
$$

Chỉ phần $p$ của công việc được tăng tốc $s$ lần. Phần còn lại đặt ra trần: $p = 0{,}9$ thì không bao giờ quá 10 lần.

### Độ trễ của lời gọi song song

$$
P(\text{slow}) = 1 - (1 - q)^n
$$

Gọi $n$ dịch vụ rồi chờ tất cả. Mỗi dịch vụ chậm 1% số lần thì gọi 100 cái là chậm tới 63% số lần.

### QPS giờ cao điểm

$$
\text{QPS}_{\text{peak}} \approx \frac{N \cdot k}{86400} \cdot f
$$

$N$ người dùng mỗi ngày, mỗi người $k$ lượt gọi, $f$ là hệ số dồn giờ cao điểm, thường từ 2 tới 10. Tính máy theo con số này, không theo trung bình. [Bài học](/lesson/thiet-ke-he-thong-tinh-huong).

### Số bản sao mà Kubernetes muốn

$$
R' = \left\lceil R \cdot \frac{m}{m^{*}} \right\rceil
$$

$R$ là số bản sao đang có, $m$ là mức đo được (CPU chẳng hạn), $m^{*}$ là mức mong muốn. Lệch trong khoảng 10% thì giữ nguyên. [Luyện tập](/practice/so-ban-sao-hpa).

## Độ tin cậy

### Độ sẵn sàng nối tiếp và song song

$$
A_{\text{series}} = \prod_i A_i, \qquad A_{\text{parallel}} = 1 - \prod_i (1 - A_i)
$$

Nối tiếp thì yếu dần, dự phòng thì mạnh lên, với điều kiện các bản hỏng độc lập với nhau.

### Error budget

$$
\text{downtime} = (1 - \text{SLO}) \times T
$$

SLO 99,9% cho phép hỏng khoảng 43 phút mỗi 30 ngày. Hết ngân sách thì ngừng ra tính năng mới để sửa độ ổn định.

### Chờ tăng dần khi thử lại

$$
t_k = \text{random}\left(0,\ \min(t_{\mathrm{max}},\ t_0\,2^k)\right)
$$

Thử lại lần sau chờ lâu gấp đôi lần trước, cộng ngẫu nhiên để hàng nghìn máy khách không cùng dồn vào một lúc.

### Token bucket

$$
\text{tokens} \leftarrow \min(\text{capacity},\ \text{tokens} + r\,\Delta t)
$$

Giới hạn tốc độ: mỗi yêu cầu lấy một token, hết thì từ chối. Cho phép dồn dập ngắn nhưng chặn quá tải kéo dài.

### Chờ gấp đôi, có xê dịch

$$
t_k = u \cdot \min\left( t_{\mathrm{max}},\; t_0 \, 2^{k} \right), \qquad u \sim \mathcal{U}(0, 1)
$$

Thời gian chờ trước lần gọi lại thứ $k$. Số ngẫu nhiên $u$ làm cả nghìn máy khách không gọi lại cùng một giây. [Luyện tập](/practice/thu-lai-khi-loi).

## Bộ nhớ và chi phí

### Bộ nhớ trọng số

$$
M = N_{\text{params}} \times \text{bytes per param}
$$

7 tỉ tham số: 28 GB ở `float32`, 14 GB ở 16 bit, 3,5 GB ở 4 bit.

### Bộ nhớ khi huấn luyện

$$
M_{\text{train}} \approx N\,(4_{\text{weights}} + 4_{\text{grads}} + 8_{\text{Adam}}) = 16N \text{ bytes}
$$

Với `float32`, chưa tính activation. LoRA rẻ vì gradient và trạng thái Adam chỉ có cho phần nhỏ được học.

### Kho embedding

$$
M = n_{\text{docs}} \times d \times \text{bytes}
$$

Một triệu vector 768 chiều `float32` là khoảng 3 GB, chưa kể chỉ mục tìm kiếm.

### Giá mỗi triệu token

$$
\text{cost} = \frac{\text{price per hour}}{3600 \times \text{tokens per second} \times \text{utilization}} \times 10^6
$$

Mức sử dụng thực tế thường quyết định nhiều hơn giá thuê máy.

### Bloom filter

$$
P(\text{false positive}) \approx \left(1 - e^{-kn/m}\right)^k, \qquad k^* = \frac{m}{n}\log 2
$$

$m$ bit, $n$ phần tử, $k$ hàm băm. Khoảng 10 bit mỗi phần tử cho 1% báo nhầm, dùng để lọc trùng dữ liệu.

### Thời gian nạp dữ liệu

$$
t_{\text{step}} = \max\!\left(t_{\text{gpu}},\ \frac{t_{\text{load}}}{W}\right)
$$

$t_{\text{load}}$ là thời gian một tiến trình chuẩn bị một lô, $W$ là số tiến trình. GPU phải ngồi chờ khi $W < t_{\text{load}} / t_{\text{gpu}}$. [Bài học](/lesson/pytorch-va-training-loop).

### Ring all-reduce

$$
T = 2(N - 1)\left(L + \frac{G}{N B}\right) \approx 2 N L + \frac{2G}{B}
$$

Cộng gradient nặng $G$ byte trên $N$ GPU nối vòng tròn, đường truyền $B$ byte mỗi giây, trễ $L$ mỗi chặng. Phần chính, $2G/B$, gần như không phụ thuộc số GPU.

### HyperLogLog

$$
\hat{n} = \alpha_m\, m^2 \left(\sum_{j=1}^{m} 2^{-M_j}\right)^{-1}, \qquad \text{se} \approx \frac{1{,}04}{\sqrt{m}}
$$

Đếm số phần tử khác nhau bằng $m$ ô nhỏ. $M_j$ là vị trí bit 1 đầu tiên xa nhất đã gặp ở ô $j$. Vài chục KB là đếm được hàng tỉ người, sai chừng 1%. [Luyện tập](/practice/dem-khach-khac-nhau).

## Theo dõi và thử nghiệm

### PSI

$$
\text{PSI} = \sum_{i}(a_i - e_i)\log\frac{a_i}{e_i}
$$

So tỉ lệ từng khoảng giữa hiện tại $a_i$ và lúc huấn luyện $e_i$. Quen dùng: dưới 0,1 là ổn, trên 0,25 là lệch nhiều. [Bài học](/lesson/giam-sat-va-drift).

### Thống kê Kolmogorov–Smirnov

$$
D = \max_x \left\lvert F_1(x) - F_2(x) \right\rvert
$$

Khoảng cách lớn nhất giữa hai hàm phân phối tích lũy. Dữ liệu nhiều thì chênh lệch bé tí cũng "có ý nghĩa", nên nhìn cả độ lớn của $D$.

### Thời gian chạy A/B test

$$
\text{days} = \left\lceil \frac{2\,n_{\text{per arm}}}{\text{eligible users per day}} \right\rceil
$$

Khi chia đều hai nhóm. Nên làm tròn lên thành số tuần chẵn để có đủ ngày thường lẫn cuối tuần.

### Trung bình trượt để làm mượt

$$
m_t = \beta\,m_{t-1} + (1 - \beta)\,x_t
$$

Nhớ khoảng $\frac{1}{1-\beta}$ giá trị gần nhất. Dùng để vẽ loss cho dễ nhìn và đặt ngưỡng cảnh báo.

### Ghép phương sai từ hai máy

$$
S = S_a + S_b + \frac{n_a n_b}{n_a + n_b} (\bar{x}_a - \bar{x}_b)^2, \qquad s^2 = \frac{S}{n_a + n_b - 1}
$$

$S$ là tổng bình phương độ lệch. Mỗi máy chỉ cần gửi ba con số $n$, $\bar{x}$, $S$, không phải gửi dữ liệu. [Luyện tập](/practice/ghep-phuong-sai).

### Nhãn về trễ

$$
\hat{p} = \frac{\sum_i y_i}{\sum_i F(t_i)}
$$

$F(t)$ là tỉ lệ nhãn dương thường đã về sau $t$ giờ, $t_i$ là tuổi của mẫu $i$. Đếm thẳng nhãn dương của hôm nay thì luôn thấp hơn sự thật.

### Tốc độ đốt ngân sách lỗi

$$
\text{burn} = \frac{\text{err}}{1 - \text{SLO}}
$$

Bằng 1 là tiêu vừa đúng hạn. Bằng 14,4 trong một giờ là đã tiêu 2% ngân sách của cả tháng, phải gọi người dậy.

## Nhân quả

### CUPED

$$
Y' = Y - \theta (X - \bar{X}), \qquad \theta = \frac{\operatorname{Cov}(X, Y)}{\operatorname{Var}(X)}, \qquad \operatorname{Var}(Y') = (1 - \rho^2) \operatorname{Var}(Y)
$$

$X$ là hành vi của chính người đó **trước** thử nghiệm. Tương quan $\rho = 0{,}7$ thì cần ít hơn khoảng một nửa số mẫu. [Luyện tập](/practice/cuped).

### Hiệu của hai hiệu

$$
\hat{\tau} = (\bar{Y}_{1}^{\text{post}} - \bar{Y}_{1}^{\text{pre}}) - (\bar{Y}_{0}^{\text{post}} - \bar{Y}_{0}^{\text{pre}})
$$

Nhóm 1 được tác động, nhóm 0 thì không. Chỉ đúng khi hai nhóm vốn đi song song nếu không có tác động. [Luyện tập](/practice/hieu-cua-hai-hieu).

### Trọng số nghịch đảo

$$
\hat{\tau} = \frac{1}{n} \sum_i \left(\frac{T_i Y_i}{e(\mathbf{x}_i)} - \frac{(1 - T_i) Y_i}{1 - e(\mathbf{x}_i)}\right)
$$

$e(\mathbf{x})$ là xác suất được tác động. Người hiếm khi được chọn mà lại được chọn thì đại diện cho nhiều người giống mình. [Luyện tập](/practice/trong-so-nghich-dao).

### Ước lượng chắc chắn kép

$$
\hat{\tau} = \frac{1}{n} \sum_i \left(\hat{\mu}_1 - \hat{\mu}_0 + \frac{T_i (Y_i - \hat{\mu}_1)}{e} - \frac{(1 - T_i)(Y_i - \hat{\mu}_0)}{1 - e}\right)
$$

$\hat{\mu}_1$, $\hat{\mu}_0$ và $e$ đều tính tại $\mathbf{x}_i$. Chỉ cần mô hình kết quả *hoặc* mô hình xác suất đúng là ước lượng đúng.

### Chấm chính sách mới bằng nhật ký cũ

$$
\hat{V} = \frac{1}{n} \sum_i \frac{\pi(a_i \mid \mathbf{x}_i)}{\pi_0(a_i \mid \mathbf{x}_i)}\, r_i
$$

$\pi_0$ là cách chọn cũ đã sinh ra nhật ký, phải có ghi xác suất. $\pi$ là cách chọn muốn thử. [Luyện tập](/practice/cham-chinh-sach-tu-nhat-ky).

### Nhìn kết quả lúc nào cũng được

$$
\Lambda_n = \sqrt{\frac{V_n}{V_n + s^2}}\, \exp\!\left(\frac{d_n^2\, s^2}{2 V_n (V_n + s^2)}\right), \qquad \Lambda_n \ge \frac{1}{\alpha} \Rightarrow \text{stop}
$$

mSPRT: $d_n$ là chênh lệch khi mỗi nhóm có $n$ người, $V_n$ là phương sai của $d_n$, $s$ là cỡ chênh lệch trông đợi, chọn trước khi chạy. Dừng lúc nào thì tỉ lệ báo nhầm vẫn không quá $\alpha$.

### Uplift và T-learner

$$
\tau(\mathbf{x}) = \mathbb{E}\left[Y(1) - Y(0) \mid \mathbf{x}\right] \approx m_1(\mathbf{x}) - m_0(\mathbf{x})
$$

Gửi mã thì khách kiểu $\mathbf{x}$ mua thêm bao nhiêu. $m_1$ và $m_0$ là hai mô hình học riêng trên nhóm được gửi và nhóm không, lấy từ một thí nghiệm có chia ngẫu nhiên. [Luyện tập](/practice/gui-ma-cho-ai).

## An toàn và công bằng

### Ba kiểu công bằng theo nhóm

$$
P(\hat{Y} = 1 \mid G), \qquad P(\hat{Y} = 1 \mid Y = 1, G), \qquad P(Y = 1 \mid \hat{Y} = 1, G)
$$

Lần lượt là tỉ lệ được chọn, recall và precision của từng nhóm $G$. Muốn bằng nhau ở cả ba thì gần như luôn bất khả. [Luyện tập](/practice/cong-bang-theo-nhom).

### Vì sao không công bằng được mọi mặt

$$
\text{FPR} = \frac{\pi}{1 - \pi} \cdot \frac{1 - \text{PPV}}{\text{PPV}} \cdot \text{TPR}
$$

Hai nhóm có tỉ lệ nền $\pi$ khác nhau, cùng precision (PPV) và cùng recall (TPR) thì FPR buộc phải khác nhau.

### Cơ chế Laplace

$$
\tilde{f}(D) = f(D) + \operatorname{Lap}\!\left(\frac{\Delta f}{\varepsilon}\right)
$$

$\Delta f$ là mức mà một người có thể làm đổi kết quả nhiều nhất. $\varepsilon$ càng nhỏ thì càng riêng tư và càng nhiễu. Hỏi nhiều lần thì cộng các $\varepsilon$ lại.

### FGSM

$$
\mathbf{x}' = \mathbf{x} + \epsilon\, \operatorname{sign}\bigl(\nabla_{\mathbf{x}} \mathcal{L}(\mathbf{x}, y)\bigr)
$$

Đẩy mỗi điểm ảnh đi một chút xíu theo hướng làm loss tăng. Mắt không thấy khác, mô hình thì đoán sai. [Luyện tập](/practice/fgsm-tuyen-tinh).

## Thu gọn mô hình

### Hạng thấp

$$
\mathbf{W}_{m \times n} \approx \mathbf{U}_{m \times r} \mathbf{V}_{r \times n}, \qquad \frac{r(m + n)}{mn}
$$

Thay một ma trận bằng tích của hai ma trận mỏng. Phân số bên phải là phần tham số còn lại.

### Sửa sai số khi làm tròn trọng số

$$
\mathbf{w}_{\text{rest}} \leftarrow \mathbf{w}_{\text{rest}} - \frac{e_j}{[\mathbf{H}^{-1}]_{jj}}\, [\mathbf{H}^{-1}]_{j, \text{rest}}, \qquad e_j = w_j - \operatorname{round}(w_j)
$$

GPTQ: làm tròn trọng số thứ $j$ xong thì chỉnh những trọng số chưa làm tròn để bù lại. $\mathbf{H} = \mathbf{X}^\top \mathbf{X}$ với $\mathbf{X}$ là đầu vào của lớp. [Bài học](/lesson/nen-mo-hinh).
