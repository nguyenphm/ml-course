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
