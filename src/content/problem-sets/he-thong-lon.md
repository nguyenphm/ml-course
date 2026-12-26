---
title: Hệ thống lớn và có trách nhiệm
description: Định luật Amdahl, all-reduce, HyperLogLog, tự co giãn, lượng tử hóa, riêng tư vi phân và công bằng.
lesson: huan-luyen-phan-tan
---

## Thêm máy tới đâu thì vô ích? {#amdahl co-ban}

Một chương trình có 5% công việc không chia ra được. Chạy trên 10 máy thì nhanh gấp mấy lần? Chạy trên vô hạn máy thì nhanh nhất gấp mấy lần?

```answer
10 máy = 6.90 ~ 0.01
Vô hạn máy = 20
```

```hint
$S(n) = \dfrac{1}{s + (1 - s)/n}$ với $s = 0{,}05$.
```

````solution
$\dfrac{1}{0{,}05 + 0{,}095} = \dfrac{1}{0{,}145} \approx 6{,}90$. Cho $n$ ra vô hạn thì còn $\frac{1}{0{,}05} = 20$.

Mười máy mà chỉ nhanh gần bảy lần, trăm máy thì chưa tới mười bảy lần. Cắt được phần không chia xuống còn 1% có ích hơn nhiều so với mua thêm máy.
````

## Trao đổi gradient theo vòng {#all-reduce van-dung}

Mỗi bước, các GPU phải cộng 2 GB gradient với nhau. Đường truyền giữa hai GPU cạnh nhau là 10 GB/s. All-reduce theo vòng tốn $\dfrac{2(n - 1)}{n} \cdot \dfrac{D}{B}$ giây. Tính với 8 GPU và 64 GPU. Còn nếu mọi GPU gửi hết về một máy chủ rồi nhận lại qua một đường 10 GB/s thì với 8 GPU mất bao lâu?

```answer
Vòng, 8 GPU = 0.35
Vòng, 64 GPU = 0.394 ~ 0.002
Một máy chủ, 8 GPU = 3.2
```

````solution
$\frac{2 \cdot 7}{8} \cdot 0{,}2 = 0{,}35$ và $\frac{2 \cdot 63}{64} \cdot 0{,}2 \approx 0{,}394$.

Một máy chủ: nhận 8 lần 2 GB rồi gửi lại 8 lần 2 GB, tổng 32 GB, hết 3,2 giây.

Vòng thì gần như không chậm đi khi thêm GPU, luôn dưới $2D/B = 0{,}4$ giây.
````

## GPU nhỏ, batch lớn {#gop-gradient co-ban}

Muốn batch hiệu dụng 1.024. Có 4 GPU, mỗi GPU chứa được 32 mẫu một lần. Phải gộp gradient mấy bước rồi mới cập nhật? Với 1,28 triệu ảnh, mỗi epoch có bao nhiêu lần cập nhật?

```answer
Số bước gộp = 8
Số lần cập nhật = 1250
```

````solution
$\frac{1024}{4 \cdot 32} = 8$ và $\frac{1\,280\,000}{1024} = 1250$.

Nhớ chia loss cho 8 trước khi `backward()`, nếu không thì gradient to gấp 8 lần dự định.
````

## Huấn luyện tốn bao nhiêu bộ nhớ? {#bo-nho-huan-luyen van-dung}

Mô hình 7 tỉ tham số, huấn luyện bằng Adam với số 32-bit. Mỗi tham số cần: giá trị, gradient, hai trung bình trượt của Adam, mỗi thứ 4 byte. Tổng bao nhiêu GB (1 GB là $10^9$ byte)? Nếu chỉ *chạy* mô hình bằng số 4-bit thì cần bao nhiêu?

```answer
Huấn luyện = 112
Chạy 4-bit = 3.5
```

````solution
$7 \cdot 16 = 112$ GB, chưa tính các giá trị trung gian. Chạy 4-bit: $7 \cdot 0{,}5 = 3{,}5$ GB.

Chênh nhau 32 lần. Đó là lý do người ta tinh chỉnh bằng LoRA: phần được cập nhật rất nhỏ, nên ba phần còn lại cũng nhỏ theo.
````

## Nhớ ít, tính lại nhiều {#checkpointing nang-cao}

Mạng có 64 lớp. Gradient checkpointing chia thành $k$ đoạn bằng nhau: lượt đi chỉ giữ đầu mỗi đoạn, lượt về thì tính lại từng đoạn một. Lúc cao nhất phải nhớ khoảng $k + \dfrac{64}{k}$ lớp. Chọn $k$ để con số này nhỏ nhất.

```answer
$k$ = 8
Số lớp phải nhớ = 16
```

````solution
Đạo hàm: $1 - \frac{64}{k^2} = 0 \Rightarrow k = 8$. Nhớ $8 + 8 = 16$ lớp thay vì 64.

Giá phải trả là tính lượt đi hai lần. Lượt về nặng khoảng gấp đôi lượt đi, nên cả bước chậm đi chừng một phần ba.
````

## Đếm một tỉ người bằng 12 KB {#hyperloglog van-dung}

HyperLogLog có sai số tương đối khoảng $\dfrac{1{,}04}{\sqrt{m}}$ với $m$ ngăn. Với $m = 16\,384$ thì sai số là bao nhiêu phần trăm? Mỗi ngăn 6 bit thì tốn bao nhiêu byte?

```answer
Sai số = 0.8125%
Bộ nhớ (byte) = 12288
```

````solution
$\sqrt{16\,384} = 128$, $\frac{1{,}04}{128} = 0{,}8125\%$. Bộ nhớ: $\frac{16\,384 \cdot 6}{8} = 12\,288$ byte.

Nhớ hết một tỉ mã người dùng 8 byte thì cần 8 GB. Hai ngày có hai bộ ngăn, lấy số lớn hơn ở từng ngăn là ra số người của cả hai ngày cộng lại, không đếm trùng.
````

## Tự thêm máy khi đông khách {#hpa co-ban}

Kubernetes lấy số bản đang chạy, nhân với mức CPU đang dùng, chia cho mức mục tiêu, rồi làm tròn lên. Đang có 4 bản, CPU 90%, mục tiêu 60%. Cần mấy bản? Lúc vắng, 6 bản mà CPU chỉ 25% thì còn mấy bản?

```answer
Lúc đông = 6
Lúc vắng = 3
```

````solution
$4 \cdot \frac{90}{60} = 6$. Lúc vắng: $6 \cdot \frac{25}{60} = 2{,}5$, làm tròn lên 3.

Bản mới mất vài chục giây để nạp mô hình, nên mục tiêu 60% là để dành chỗ cho lúc chờ đó.
````

## Làm tròn xuống 8 bit {#luong-tu-hoa van-dung}

Trọng số nằm trong $[-1, 1]$, chia thành 255 bước đều nhau. Mỗi bước dài bao nhiêu? Sai số lớn nhất khi làm tròn là bao nhiêu? Nếu trong ma trận có một trọng số bằng 20 và ta phải phủ $[-20, 20]$ thì bước dài gấp mấy lần?

```answer
Bước = 0.00784 ~ 0.00001
Sai số lớn nhất = 0.00392 ~ 0.00001
Gấp = 20
```

````solution
$\frac{2}{255} \approx 0{,}00784$, sai nhiều nhất nửa bước.

Một giá trị lạc loài làm mọi trọng số khác thô đi 20 lần. Vì vậy người ta chia thang riêng cho từng kênh, hoặc cắt bớt phần đuôi.
````

## Thêm nhiễu để giữ kín {#rieng-tu van-dung}

Bạn muốn công bố số bệnh nhân mắc một bệnh, bảo đảm riêng tư vi phân với $\varepsilon = 0{,}5$. Cơ chế Laplace thêm nhiễu có thang $b = \dfrac{\Delta}{\varepsilon}$, với $\Delta$ là mức thay đổi lớn nhất khi thêm hay bớt một người. Tính $b$ và độ lệch chuẩn $b\sqrt{2}$. Còn nếu công bố **tuổi trung bình** của đúng 1.000 người, tuổi từ 0 tới 100, thì $b$ là bao nhiêu?

```answer
Đếm: $b$ = 2
Đếm: độ lệch chuẩn = 2.828 ~ 0.005
Trung bình: $b$ = 0.2
```

```hint
Đổi một người thì tuổi trung bình thay đổi nhiều nhất $\dfrac{100}{1000}$.
```

````solution
Đếm: $\Delta = 1$, $b = \frac{1}{0{,}5} = 2$, độ lệch $2\sqrt{2} \approx 2{,}83$ người.

Trung bình: $\Delta = 0{,}1$, $b = 0{,}2$ tuổi. Con số vẫn dùng tốt, mà không ai suy ra được tuổi của một người cụ thể.

Hỏi 10 lần, mỗi lần $\varepsilon = 0{,}5$ thì tổng đã là 5. Vì vậy hệ thống thật phải giữ một "ngân sách" và ngừng trả lời khi tiêu hết.
````

## Không thể công bằng theo mọi nghĩa {#cong-bang nang-cao}

Hai nhóm có tỉ lệ vỡ nợ thật là 50% và 20%. Mô hình có cùng precision 0,8 và cùng recall 0,6 ở cả hai nhóm. Tính tỉ lệ báo nhầm (FPR) của mỗi nhóm.

```answer
Nhóm 50% = 0.15
Nhóm 20% = 0.0375
```

```hint
Xét 1.000 người mỗi nhóm. Tính số người bị báo đúng, rồi suy ra số bị báo nhầm từ precision.
```

````solution
Nhóm 50%: 500 người vỡ nợ, bắt đúng 300, báo tổng $\frac{300}{0{,}8} = 375$, báo nhầm 75 trên 500 người tốt: 0,15.

Nhóm 20%: 200 người vỡ nợ, bắt đúng 120, báo tổng 150, báo nhầm 30 trên 800 người tốt: 0,0375.

Precision và recall bằng nhau thì người tốt ở nhóm đầu bị báo nhầm nhiều gấp bốn. Khi tỉ lệ gốc khác nhau thì không thể cân bằng cả ba con số cùng lúc, trừ khi mô hình đúng tuyệt đối. Phải chọn, và nói rõ đã chọn gì.
````
