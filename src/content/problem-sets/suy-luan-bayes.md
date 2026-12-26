---
title: Suy luận Bayes bằng tay
description: Cập nhật niềm tin với các cặp phân phối đẹp, đọc khoảng tin cậy, rồi dùng nó để ra quyết định.
lesson: suy-luan-bayes
---

## Tung đồng xu mười lần {#beta-nhi-thuc co-ban}

Niềm tin ban đầu về xác suất ngửa là $\operatorname{Beta}(2, 2)$. Tung 10 lần được 7 mặt ngửa. Niềm tin mới là $\operatorname{Beta}(a, b)$ với $a$, $b$ bằng bao nhiêu? Trung bình của nó là bao nhiêu, và điểm có mật độ cao nhất (MAP) là bao nhiêu?

```answer
$(a; b)$ = (9; 5)
Trung bình = 9/14
MAP = 2/3
```

```hint
Cộng số lần ngửa vào $a$, số lần sấp vào $b$. Trung bình là $\dfrac{a}{a + b}$, đỉnh là $\dfrac{a - 1}{a + b - 2}$.
```

````solution
$a = 2 + 7 = 9$, $b = 2 + 3 = 5$. Trung bình $\frac{9}{14} \approx 0{,}643$. Đỉnh $\frac{8}{12} \approx 0{,}667$.

Cả hai đều nằm giữa 0,5 (niềm tin ban đầu) và 0,7 (tỉ lệ đếm được). Dữ liệu càng nhiều thì hai con số này càng tiến về tỉ lệ đếm được.
````

## Số cuộc gọi mỗi ngày {#gamma-poisson co-ban}

Số cuộc gọi hỗ trợ mỗi ngày tuân theo Poisson với trung bình $\lambda$. Theo kinh nghiệm, bạn tin $\lambda \sim \operatorname{Gamma}(6, 2)$, trung bình là 3. Ba ngày vừa rồi có 5, 2 và 4 cuộc. Niềm tin mới là $\operatorname{Gamma}(\alpha, \beta)$ nào, trung bình và phương sai bao nhiêu?

```answer
$(\alpha; \beta)$ = (17; 5)
Trung bình = 3.4
Phương sai = 0.68
```

````solution
$\alpha = 6 + (5 + 2 + 4) = 17$, $\beta = 2 + 3 = 5$. Trung bình $\frac{17}{5} = 3{,}4$. Phương sai $\frac{\alpha}{\beta^2} = \frac{17}{25} = 0{,}68$.

Cách đọc dễ nhớ: trước đó coi như đã theo dõi 2 ngày và đếm được 6 cuộc.
````

## Hai nguồn thông tin về một con số {#chuan-chuan van-dung}

Trước khi đo, bạn tin chiều dài trung bình của một lô khung xe theo $\mathcal{N}(100, 16)$. Đo 4 chiếc, trung bình 110, biết phương sai của mỗi lần đo là 64. Niềm tin mới có trung bình và phương sai bao nhiêu?

```answer
Trung bình = 105
Phương sai = 8
```

```hint
Cộng **độ chính xác** (một chia phương sai) chứ đừng cộng phương sai. Độ chính xác của dữ liệu là $n / \sigma^2$.
```

````solution
Độ chính xác của niềm tin cũ: $\frac{1}{16}$. Của dữ liệu: $\frac{4}{64} = \frac{1}{16}$. Hai bên chắc như nhau, nên trung bình mới nằm chính giữa: 105.

Độ chính xác mới là $\frac{1}{16} + \frac{1}{16} = \frac{1}{8}$, phương sai mới là 8. Lúc nào phương sai mới cũng nhỏ hơn cả hai bên: có thêm thông tin thì chỉ có chắc hơn.
````

## Hai mươi lần chưa hỏng lần nào {#chua-hong van-dung}

Chưa biết gì về tỉ lệ thành công $p$ nên bạn bắt đầu với $\operatorname{Beta}(1, 1)$. Chạy thử 20 lần, cả 20 đều thành công.

Xác suất lần kế tiếp thành công là bao nhiêu? Xác suất **cả hai** lần kế tiếp đều thành công?

```answer
Một lần = 21/22
Cả hai lần = 21/23
```

```hint
Sau lần thứ nhất thành công, niềm tin lại được cập nhật thêm một lần nữa rồi mới xét lần thứ hai.
```

````solution
Sau 20 lần: $\operatorname{Beta}(21, 1)$, trung bình $\frac{21}{22} \approx 95{,}5\%$. Đây là **quy tắc kế tiếp** của Laplace: $\frac{k + 1}{n + 2}$.

Hai lần: $\frac{21}{22} \cdot \frac{22}{23} = \frac{21}{23} \approx 91{,}3\%$. Con số này *không* bằng $\left(\frac{21}{22}\right)^2 \approx 91{,}1\%$. Hai lần thử không độc lập khi chưa biết $p$: lần đầu thành công thì mình càng tin $p$ lớn.
````

## Tệ nhất thì tỉ lệ hỏng là bao nhiêu? {#can-tren van-dung}

Tiếp câu trên. Gọi $q = 1 - p$ là tỉ lệ hỏng. Tìm $q_0$ sao cho ta tin 95% rằng $q < q_0$. So với quy tắc nhẩm $3/n$ thì sao?

```answer
$q_0$ = 0.133 ~ 0.002
Quy tắc nhẩm = 0.15
```

```hint
Với $\operatorname{Beta}(1, 21)$ cho $q$, ta có $P(q > t) = (1 - t)^{21}$.
```

````solution
$(1 - q_0)^{21} = 0{,}05 \Rightarrow q_0 = 1 - 0{,}05^{1/21} \approx 0{,}133$. Quy tắc nhẩm cho $3 / 20 = 0{,}15$, hơi thận trọng hơn một chút.

Hai mươi lần không lỗi nghe rất yên tâm, nhưng tỉ lệ hỏng 1 trên 8 vẫn chưa bị loại trừ.
````

## Quán mới hay quán cũ? {#co-ve-trung-binh van-dung}

Trên toàn sàn, tỉ lệ khách quay lại của các quán tuân theo $\operatorname{Beta}(20, 80)$. Quán A mới mở: 5 khách, cả 5 quay lại. Quán B: 100 khách, 40 quay lại. Ước lượng tỉ lệ của mỗi quán (trung bình của niềm tin sau khi cập nhật). Nên giới thiệu quán nào?

```answer
Quán A = 25/105
Quán B = 0.3
Nên chọn = chọn: Quán A | *Quán B
```

````solution
A: $\operatorname{Beta}(25, 80)$, trung bình $\frac{25}{105} \approx 23{,}8\%$. B: $\operatorname{Beta}(60, 140)$, trung bình $\frac{60}{200} = 30\%$.

Tỉ lệ 100% của A dựa trên 5 người, nên bị kéo mạnh về mức chung 20%. Có thêm khách thì A sẽ tự chứng minh được.
````

## Nhập bao nhiêu ổ bánh? {#dat-hang van-dung}

Mỗi ổ bánh vốn 10 nghìn, bán 25 nghìn, cuối ngày còn ế thì bán lại cho trại heo được 2 nghìn. Số khách mỗi ngày phân bố đều từ 60 tới 100 người, mỗi người mua một ổ. Nên nhập ở mức phân vị nào, và là bao nhiêu ổ?

```answer
Phân vị = 15/23
Số ổ = 86
```

```hint
Thiếu một ổ thì mất phần lãi, dư một ổ thì mất phần lỗ. Mức phân vị tối ưu là $\dfrac{c_1}{c_1 + c_2}$, với $c_1$ là tiền mất khi thiếu một ổ, $c_2$ là tiền mất khi dư một ổ.
```

````solution
Thiếu một ổ mất $25 - 10 = 15$. Dư một ổ mất $10 - 2 = 8$. Phân vị: $\frac{15}{15 + 8} = \frac{15}{23} \approx 0{,}652$.

Số ổ: $60 + 0{,}652 \cdot 40 \approx 86$. Trung bình có 80 khách mà vẫn nên nhập 86, vì thiếu hàng đau hơn dư hàng.
````

## Đồng xu này có bị làm giả không? {#bayes-factor nang-cao}

Có hai giả thuyết. $H_0$: đồng xu công bằng, $p = 0{,}5$. $H_1$: chưa biết gì về $p$, mọi giá trị từ 0 tới 1 đều có thể như nhau. Tung 10 lần, được 8 mặt ngửa.

Tính xác suất của dữ liệu dưới mỗi giả thuyết, rồi lấy tỉ số $H_1$ trên $H_0$ (gọi là **Bayes factor**).

```answer
Dưới $H_0$ = 45/1024
Dưới $H_1$ = 1/11
Bayes factor = 2.07 ~ 0.02
```

```hint
Dưới $H_1$, phải lấy trung bình trên mọi $p$: $\displaystyle\int_0^1 \binom{10}{8} p^8 (1 - p)^2 \, dp$. Kết quả đẹp bất ngờ: mọi số lần ngửa từ 0 tới 10 đều có xác suất như nhau.
```

````solution
$H_0$: $\binom{10}{8} \cdot 0{,}5^{10} = \frac{45}{1024} \approx 0{,}044$.

$H_1$: $\binom{10}{8} \cdot \frac{8!\, 2!}{11!} = \frac{1}{11} \approx 0{,}091$.

Tỉ số $\approx 2{,}07$: dữ liệu nghiêng về "có vấn đề", nhưng rất nhẹ. Nếu được cả 10 mặt ngửa thì tỉ số là $\frac{1/11}{1/1024} \approx 93$, lúc đó mới đáng nghi.
````

## B hơn A với xác suất bao nhiêu? {#b-hon-a nang-cao}

Nút A chưa có dữ liệu: $p_A \sim \operatorname{Beta}(1, 1)$. Nút B vừa có một khách bấm: $p_B \sim \operatorname{Beta}(2, 1)$, mật độ là $2p$. Tính $P(p_B > p_A)$.

```answer
$P(p_B > p_A)$ = 2/3
```

```hint
Chốt $p_B = p$ trước. Khi đó $P(p_A < p) = p$. Rồi lấy trung bình theo $p$.
```

````solution
$\displaystyle\int_0^1 2p \cdot p \, dp = \frac{2}{3}$.

Chỉ một lượt bấm đã đẩy niềm tin từ 50% lên 67%. Nghe hợp lý, nhưng còn xa mức đủ để quyết định. Với dữ liệu thật thì tích phân này khó tính tay, người ta rút vài chục nghìn cặp số ngẫu nhiên rồi đếm.
````
