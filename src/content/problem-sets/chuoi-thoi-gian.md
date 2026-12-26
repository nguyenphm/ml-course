---
title: Chuỗi thời gian
description: Tự tương quan, sai phân, AR(1), làm mượt mũ và cách chấm một dự báo, tính tay trên những dãy ngắn.
lesson: chuoi-thoi-gian
---

## Dãy lên xuống đều đặn {#tu-tuong-quan co-ban}

Cho dãy $1, 3, 1, 3, 1, 3$. Tính tự tương quan ở độ trễ 1 và độ trễ 2 theo công thức

$$
\rho_k = \frac{\sum_{t = k+1}^{n} (x_t - \bar{x})(x_{t-k} - \bar{x})}{\sum_{t=1}^{n} (x_t - \bar{x})^2}
$$

```answer
$\rho_1$ = -5/6
$\rho_2$ = 2/3
```

```hint
Trừ trung bình 2 thì dãy thành $-1, 1, -1, 1, -1, 1$.
```

````solution
Mẫu số là 6. Độ trễ 1: năm tích đều bằng $-1$, ra $-\frac{5}{6}$. Độ trễ 2: bốn tích đều bằng 1, ra $\frac{4}{6}$.

Âm ở độ trễ 1, dương ở độ trễ 2 là dấu hiệu của nhịp 2 bước. $\rho_2$ không bằng 1 dù dãy lặp lại hoàn hảo, vì tử số ít hơn mẫu số vài số hạng. Dãy càng dài thì chỗ hụt này càng nhỏ.
````

## Sai phân hai lần {#sai-phan co-ban}

Cho dãy $3, 5, 9, 15$. Lấy sai phân một lần, rồi hai lần. Nếu sai phân bậc hai cứ giữ nguyên thì số tiếp theo là bao nhiêu?

```answer
Sai phân bậc một = (2; 4; 6)
Sai phân bậc hai = (2; 2)
Số tiếp theo = 23
```

````solution
Bậc một: $2, 4, 6$. Bậc hai: $2, 2$. Bậc hai tiếp theo là 2, bậc một tiếp theo là $6 + 2 = 8$, số tiếp theo là $15 + 8 = 23$.

Xu hướng thẳng thì sai phân một lần là phẳng, xu hướng cong kiểu parabol thì cần hai lần. Hiếm khi cần tới ba.
````

## Quên dần quá khứ {#ar1 van-dung}

Mỗi ngày, độ lệch so với mức thường theo $x_t = 0{,}8\, x_{t-1} + \varepsilon_t$, với $\varepsilon_t$ có phương sai 9. Về lâu dài phương sai của $x_t$ là bao nhiêu? Tự tương quan ở độ trễ 3 là bao nhiêu?

```answer
Phương sai = 25
$\rho_3$ = 0.512
```

```hint
Khi đã ổn định thì $\operatorname{Var}(x_t) = \operatorname{Var}(x_{t-1})$. Lấy phương sai hai vế.
```

````solution
$v = 0{,}64 v + 9 \Rightarrow v = \frac{9}{0{,}36} = 25$. Tự tương quan: $0{,}8^3 = 0{,}512$.

Hệ số càng gần 1 thì chuỗi càng lang thang xa. Với hệ số đúng bằng 1 thì mẫu số bằng 0: phương sai tăng mãi, đó là bước đi ngẫu nhiên.
````

## Dự báo xa thì về đâu? {#du-bao-xa van-dung}

Doanh số tuân theo $x_t = 2 + 0{,}8\, x_{t-1} + \varepsilon_t$. Hôm nay bán được 20. Dự báo cho ngày mai, ngày kia, và cho một ngày rất xa.

```answer
Ngày mai = 18
Ngày kia = 16.4
Rất xa = 10
```

```hint
Dự báo cho ngày kia dùng chính dự báo của ngày mai. Rất xa thì dự báo không đổi nữa: $m = 2 + 0{,}8 m$.
```

````solution
$2 + 0{,}8 \cdot 20 = 18$. $2 + 0{,}8 \cdot 18 = 16{,}4$. Rất xa: $m = \frac{2}{0{,}2} = 10$.

Mọi mô hình kiểu này dự báo xa đều trôi về trung bình lâu dài. Thấy đường dự báo phẳng lì ở cuối thì đó không phải lỗi, mà là mô hình nói "xa quá, mình không biết gì hơn mức trung bình".
````

## Bước đi ngẫu nhiên {#buoc-ngau-nhien van-dung}

Mỗi ngày giá thay đổi một lượng ngẫu nhiên độc lập, trung bình 0, độ lệch chuẩn 2. Sau 100 ngày, độ lệch chuẩn của mức thay đổi tổng cộng là bao nhiêu? Dự báo tốt nhất cho giá sau 100 ngày là gì?

```answer
Độ lệch chuẩn = 20
Dự báo tốt nhất = chọn: Trung bình của mọi giá trong quá khứ | *Giá hôm nay | Kéo dài đường thẳng qua 10 ngày gần nhất
```

````solution
Phương sai cộng dồn: $100 \cdot 4 = 400$, độ lệch chuẩn 20.

Mọi thay đổi tương lai đều có trung bình 0, nên dự báo tốt nhất là giá hôm nay. Vẽ ra thì bước đi ngẫu nhiên trông như có xu hướng rất rõ, và nhiều người đã mất tiền vì tin vào nó.
````

## Làm mượt mũ {#lam-muot co-ban}

Mức hiện tại là 100, $\alpha = 0{,}3$. Hai ngày tiếp theo bán được 110 rồi 90. Mức mới sau từng ngày là bao nhiêu?

```answer
Sau ngày thứ nhất = 103
Sau ngày thứ hai = 99.1
```

````solution
$0{,}3 \cdot 110 + 0{,}7 \cdot 100 = 103$. $0{,}3 \cdot 90 + 0{,}7 \cdot 103 = 99{,}1$.

$\alpha$ lớn thì bám sát dữ liệu mới, dễ giật theo nhiễu. $\alpha$ nhỏ thì êm nhưng nhận ra thay đổi chậm.
````

## Có hơn cách đoán lười không? {#mase van-dung}

Dữ liệu học là $10, 12, 11, 13$. Hai ngày kế tiếp bán được $13$ và $13$, mô hình đoán $14$ và $12$. Tính MASE với cách đoán lười là "mai bằng hôm nay".

```answer
MAE của cách đoán lười trên tập học = 5/3
MASE = 0.6
```

```hint
Cách đoán lười trên tập học sai $\lvert 12 - 10 \rvert$, $\lvert 11 - 12 \rvert$, $\lvert 13 - 11 \rvert$.
```

````solution
Đoán lười: $\frac{2 + 1 + 2}{3} = \frac{5}{3}$. Mô hình: $\frac{1 + 1}{2} = 1$. MASE $= \frac{1}{5/3} = 0{,}6$.

Nhỏ hơn 1 nghĩa là khá hơn đoán lười. Để ý một điều: ngay trên hai ngày này, đoán lười ("mai cũng 13") lại đúng tuyệt đối. Hai ngày thì chưa nói lên gì, phải thử lùi lại nhiều đoạn.
````

## Thử lùi được mấy lần? {#backtest co-ban}

Có 24 tháng dữ liệu. Lần đầu học 12 tháng, đoán 3 tháng kế tiếp. Mỗi lần sau học thêm 3 tháng rồi lại đoán 3 tháng. Thử được mấy lần? Lần cuối học trên bao nhiêu tháng?

```answer
Số lần = 4
Lần cuối học trên = 21
```

````solution
Học 12, 15, 18, 21 tháng, đoán tới tháng 15, 18, 21, 24. Bốn lần.

Không lần nào được học trên dữ liệu của tương lai. Chia k phần ngẫu nhiên như dữ liệu thường thì mô hình được xem tháng 20 để đoán tháng 10, và điểm số đẹp một cách vô nghĩa.
````
