---
title: Mô hình sinh
description: KL của VAE, thêm nhiễu và khử nhiễu, GAN ở điểm cân bằng, guidance và FID, tính tay với một chiều cho dễ nhìn.
lesson: diffusion
---

## Tiền phạt của VAE {#kl-chuan co-ban}

Encoder trả về $\mathcal{N}(1, 4)$ cho một chiều của mã, còn ta muốn nó gần $\mathcal{N}(0, 1)$. Tính

$$
\mathrm{KL} = \frac{1}{2}\left(\mu^2 + \sigma^2 - 1 - \log \sigma^2\right)
$$

Encoder trả về đúng $\mathcal{N}(0, 1)$ cho **mọi** ảnh thì KL bằng bao nhiêu, và có tốt không?

```answer
KL = 1.307 ~ 0.002
KL khi luôn ra chuẩn tắc = 0
Như vậy có tốt không = chọn: Tốt, vì tiền phạt bằng 0 | *Không, mã không còn mang thông tin gì về ảnh
```

````solution
$\frac{1}{2}(1 + 4 - 1 - \log 4) = \frac{1}{2}(4 - 1{,}386) \approx 1{,}307$.

Luôn ra $\mathcal{N}(0, 1)$ thì KL bằng 0, nhưng mọi ảnh có cùng một mã nên decoder chẳng biết đang phải vẽ ảnh nào. Hiện tượng này gọi là **posterior collapse**. Cách chữa thường gặp là cho hệ số của KL tăng dần từ 0.
````

## Thêm nhiễu hai bước thành một bước {#them-nhieu co-ban}

Lịch nhiễu có $\beta_1 = 0{,}1$ và $\beta_2 = 0{,}2$. Tính $\bar\alpha_2 = (1 - \beta_1)(1 - \beta_2)$. Với $x_0 = 2$ và nhiễu $\varepsilon = -0{,}5$, tính

$$
x_2 = \sqrt{\bar\alpha_2}\, x_0 + \sqrt{1 - \bar\alpha_2}\, \varepsilon
$$

```answer
$\bar\alpha_2$ = 0.72
$x_2$ = 1.4325 ~ 0.002
```

````solution
$\bar\alpha_2 = 0{,}9 \cdot 0{,}8 = 0{,}72$.

$x_2 = 0{,}8485 \cdot 2 + 0{,}5292 \cdot (-0{,}5) = 1{,}6971 - 0{,}2646 = 1{,}4325$.

Nhờ công thức này, lúc huấn luyện mình nhảy thẳng tới bước nhiễu bất kỳ, không phải thêm nhiễu từng chút một.
````

## Đoán được nhiễu là đoán được ảnh {#doan-anh van-dung}

Tiếp câu trên. Mạng nhìn $x_2 = 1{,}4325$ và đoán đúng nhiễu là $-0{,}5$. Tính ngược ra $x_0$. Sau đó dùng DDIM để lùi về mức có $\bar\alpha = 0{,}9$, giữ nguyên nhiễu đã đoán.

```answer
$x_0$ = 2 ~ 0.005
Sau một bước DDIM = 1.739 ~ 0.005
```

```hint
$x_0 = \dfrac{x_2 - \sqrt{1 - \bar\alpha_2}\,\varepsilon}{\sqrt{\bar\alpha_2}}$, rồi thêm nhiễu trở lại ở mức mới bằng cùng công thức với $\bar\alpha = 0{,}9$.
```

````solution
$x_0 = \dfrac{1{,}4325 + 0{,}2646}{0{,}8485} = 2$.

Mức mới: $\sqrt{0{,}9} \cdot 2 + \sqrt{0{,}1} \cdot (-0{,}5) = 1{,}8974 - 0{,}1581 = 1{,}7393$.

Mỗi bước DDIM là "đoán ảnh sạch, rồi làm bẩn lại ít hơn một chút". Không có số ngẫu nhiên nào được thêm vào, nên cùng nhiễu ban đầu thì luôn ra cùng một ảnh.
````

## Còn bao nhiêu tín hiệu? {#snr van-dung}

Tỉ lệ tín hiệu trên nhiễu ở một mức là $\dfrac{\bar\alpha}{1 - \bar\alpha}$. Tính ở $\bar\alpha = 0{,}72$, và tìm $\bar\alpha$ mà tín hiệu với nhiễu mạnh ngang nhau.

```answer
Tại $0{,}72$ = 2.571 ~ 0.005
Ngang nhau tại = 0.5
```

````solution
$\frac{0{,}72}{0{,}28} \approx 2{,}57$. Ngang nhau khi $\bar\alpha = 1 - \bar\alpha$, tức 0,5.

Ở mức nhiễu cao, mạng chỉ còn đoán được bố cục lớn. Ở mức nhiễu thấp, nó chăm chút chi tiết. Lịch nhiễu quyết định mạng dành bao nhiêu bước cho mỗi việc.
````

## Người chấm giỏi nhất {#gan-toi-uu van-dung}

Tại một điểm $x$, mật độ của dữ liệu thật là 0,3, của ảnh giả là 0,1. Discriminator tốt nhất trả lời bao nhiêu? Khi generator đã giống hệt dữ liệu thật thì discriminator trả lời bao nhiêu ở mọi nơi, và giá trị $\mathbb{E}[\log D(x)] + \mathbb{E}[\log(1 - D(G(z)))]$ bằng bao nhiêu?

```answer
Tại $x$ = 0.75
Khi giống hệt = 0.5
Giá trị = -1.386 ~ 0.002
```

```hint
Tìm $D$ làm lớn nhất $p \log D + q \log(1 - D)$ với $p = 0{,}3$ và $q = 0{,}1$.
```

````solution
Đạo hàm: $\frac{p}{D} = \frac{q}{1 - D} \Rightarrow D = \frac{p}{p + q} = \frac{0{,}3}{0{,}4} = 0{,}75$.

Giống hệt thì $p = q$, $D = 0{,}5$, giá trị là $2 \log 0{,}5 = -\log 4 \approx -1{,}386$.

Khi huấn luyện, loss của discriminator về quanh $\log 4 \approx 1{,}386$ là dấu hiệu cân bằng. Về 0 thì mới đáng lo: discriminator quá giỏi, generator không học được gì.
````

## Nghe lời bao nhiêu thì vừa? {#guidance co-ban}

Một điểm ảnh: mạng đoán nhiễu là 0,2 khi không có lời nhắc và 0,5 khi có lời nhắc. Classifier-free guidance với hệ số $w$ dùng $\varepsilon = \varepsilon_{0} + w\,(\varepsilon_{c} - \varepsilon_{0})$. Tính với $w = 1$ và $w = 3$.

```answer
$w = 1$ = 0.5
$w = 3$ = 1.1
```

````solution
$w = 1$ là dùng đúng dự đoán có lời nhắc: $0{,}5$. $w = 3$: $0{,}2 + 3 \cdot 0{,}3 = 1{,}1$.

Số 1,1 nằm *ngoài* hai dự đoán: mình phóng đại phần khác nhau do lời nhắc gây ra. $w$ lớn thì ảnh bám lời nhắc hơn, nhưng màu gắt và các ảnh na ná nhau.
````

## Chấm điểm một đống ảnh {#fid van-dung}

FID coi đặc trưng của ảnh thật và ảnh giả như hai phân phối chuẩn. Trong một chiều, nó bằng $(\mu_1 - \mu_2)^2 + (\sigma_1 - \sigma_2)^2$. Tính cho $\mathcal{N}(0, 1)$ và $\mathcal{N}(3, 4)$ (phương sai 4).

```answer
FID = 10
```

````solution
$3^2 + (2 - 1)^2 = 10$. Nhớ lấy độ lệch chuẩn 2 chứ không lấy phương sai 4.

Hai bộ ảnh có thể khác nhau hoàn toàn mà trung bình và độ lệch vẫn bằng nhau, FID khi đó bằng 0. Vì vậy vẫn phải nhìn ảnh bằng mắt.
````

## Đi đường thẳng {#flow-matching van-dung}

Flow matching nối nhiễu $x_0 = -1$ với ảnh $x_1 = 3$ bằng đường thẳng $x_t = (1 - t)x_0 + t x_1$. Tại $t = 0{,}25$, tính vị trí và vận tốc mà mạng phải học. Đang ở đó, đi một bước Euler dài 0,75 thì tới đâu?

```answer
Vị trí = 0
Vận tốc = 4
Sau bước Euler = 3
```

````solution
$x_{0{,}25} = -0{,}75 + 0{,}75 = 0$. Vận tốc là $x_1 - x_0 = 4$, không đổi dọc đường. Bước Euler: $0 + 0{,}75 \cdot 4 = 3$, tới đúng đích.

Đường thẳng thì một bước là tới. Thực tế nhiều đường cắt nhau nên mạng học *trung bình* của các vận tốc, đường đi cong lại và cần vài bước tới vài chục bước.
````

## Hai mươi bước hay một nghìn bước? {#thoi-gian-sinh co-ban}

Sinh một ảnh $512 \times 512$ điểm. Mỗi lần mạng chạy trên ảnh gốc mất 400 ms. Nếu làm trên mã $64 \times 64$ của autoencoder thì mất 25 ms, cộng 50 ms giải mã một lần ở cuối. So thời gian: DDPM 1.000 bước trên ảnh gốc, và DDIM 20 bước trên mã có guidance (mỗi bước chạy mạng hai lần). Tính bằng giây.

```answer
DDPM trên ảnh gốc = 400
DDIM trên mã = 1.05
```

````solution
$1000 \cdot 0{,}4 = 400$ giây, gần 7 phút. Còn $20 \cdot 2 \cdot 0{,}025 + 0{,}05 = 1{,}05$ giây.

Nhanh lên gần 400 lần nhờ hai ý: ít bước hơn 50 lần, mỗi bước nhẹ hơn 16 lần, trừ phần guidance bắt chạy gấp đôi.
````
