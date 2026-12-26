---
title: Thống kê suy luận
description: Sai số chuẩn, khoảng tin cậy, kiểm định và A/B test. Đủ để không bị một con số đẹp đánh lừa.
lesson: thong-ke-suy-luan
---

## Một người giàu bước vào quán {#trung-binh-trung-vi co-ban}

Thu nhập (triệu) của 5 người: $3, 5, 5, 8, 100$. Tính trung bình và trung vị. Con số nào mô tả người bình thường tốt hơn?

```answer
Trung bình = 24.2
Trung vị = 5
Mô tả tốt hơn = chọn: Trung bình | *Trung vị
```

````solution
Trung bình $\frac{121}{5} = 24{,}2$, cao hơn thu nhập của 4 trong 5 người. Trung vị là số đứng giữa: 5. Một giá trị quá lớn kéo trung bình đi xa nhưng không làm trung vị nhúc nhích.
````

## Phương sai mẫu {#phuong-sai-mau co-ban}

Tính trung bình và phương sai mẫu (chia cho $n - 1$) của $4, 8, 6, 2$.

```answer
Trung bình = 5
Phương sai mẫu = 20/3
```

````solution
Độ lệch: $-1, 3, 1, -3$. Tổng bình phương $1 + 9 + 1 + 9 = 20$, chia 3.
````

## Muốn chính xác gấp đôi {#sai-so-chuan co-ban}

Mẫu 400 người có độ lệch chuẩn 20. Sai số chuẩn của trung bình là bao nhiêu? Cần bao nhiêu người để sai số chuẩn còn một nửa?

```answer
Sai số chuẩn = 1
Số người = 1600
```

````solution
$\frac{20}{\sqrt{400}} = 1$. Còn một nửa thì $\sqrt{n}$ phải gấp đôi, $n$ gấp bốn. Đây là lý do những bước cải thiện độ chính xác cuối cùng luôn đắt nhất.
````

## Tỉ lệ bấm nút {#khoang-tin-cay-ti-le co-ban}

Trong 1.000 người có 120 người bấm. Tính khoảng tin cậy 95% cho tỉ lệ bấm (xấp xỉ chuẩn, dùng $1{,}96$).

```answer
Khoảng tin cậy = (0.0999; 0.1401)
```

```hint
$\text{SE} = \sqrt{\dfrac{\hat{p}(1 - \hat{p})}{n}}$.
```

````solution
$\hat{p} = 0{,}12$, $\text{SE} = \sqrt{\frac{0{,}12 \cdot 0{,}88}{1000}} \approx 0{,}01028$. Khoảng: $0{,}12 \pm 1{,}96 \cdot 0{,}01028 = 0{,}12 \pm 0{,}0201$.
````

## Chỉ có 5 lần huấn luyện {#mau-nho-phan-phoi-t van-dung}

Huấn luyện cùng một mô hình 5 lần, độ chính xác (%) lần lượt là $81, 84, 79, 83, 83$. Tính trung bình, độ lệch chuẩn mẫu (chia cho $n - 1$), rồi khoảng tin cậy 95% dùng phân phối t. Với 4 bậc tự do, con số thay cho 1,96 là $2{,}776$.

```answer
Trung bình = 82
Độ lệch chuẩn mẫu = 2
Khoảng tin cậy = (79.52; 84.48)
```

```hint
$\bar{x} \pm 2{,}776 \cdot \dfrac{s}{\sqrt{n}}$.
```

````solution
Độ lệch: $-1, 2, -3, 1, 1$. Tổng bình phương $1 + 4 + 9 + 1 + 1 = 16$, chia 4 được 4, nên $s = 2$.

$\text{SE} = \frac{2}{\sqrt{5}} \approx 0{,}894$. Khoảng: $82 \pm 2{,}776 \cdot 0{,}894 = 82 \pm 2{,}48$.

Dùng nhầm $1{,}96$ thì ra $82 \pm 1{,}75$, hẹp hơn gần một phần ba và chỉ trúng khoảng 88% số lần.
````

## Nút xanh hay nút đỏ? {#kiem-dinh-ab van-dung}

Nút cũ: 200 lượt bấm trên 4.000 người. Nút mới: 250 trên 4.000. Tính thống kê $z$ với tỉ lệ gộp. Ở mức 5%, kết luận gì?

```answer
$z$ = 2.426
Kết luận = chọn: *Nút mới khác nút cũ | Chưa đủ bằng chứng
```

```hint
$z = \dfrac{\hat{p}_2 - \hat{p}_1}{\sqrt{\hat{p}(1 - \hat{p})\left(\frac{1}{n_1} + \frac{1}{n_2}\right)}}$ với $\hat{p}$ là tỉ lệ khi gộp hai nhóm.
```

````solution
$\hat{p}_1 = 0{,}05$, $\hat{p}_2 = 0{,}0625$, tỉ lệ gộp $\frac{450}{8000} = 0{,}05625$. Mẫu số: $\sqrt{0{,}05625 \cdot 0{,}94375 \cdot \frac{2}{4000}} \approx 0{,}00515$. $z \approx \frac{0{,}0125}{0{,}00515} \approx 2{,}43 > 1{,}96$.

p-value khoảng 0,015. Bác bỏ giả thuyết hai nút như nhau.
````

## Hai cách sai {#hai-loai-sai-lam co-ban}

Hệ thống phát hiện mô hình bị hỏng. Giả thuyết không: "mô hình vẫn bình thường". Gọi tên từng tình huống:

- Báo động nhưng mô hình vẫn bình thường.
- Mô hình đã hỏng mà không báo động.

```answer
Báo động nhầm = chọn: *Sai lầm loại I | Sai lầm loại II
Bỏ sót = chọn: Sai lầm loại I | *Sai lầm loại II
```

````solution
Loại I: bác bỏ giả thuyết không khi nó đúng, xác suất bằng mức $\alpha$ bạn chọn. Loại II: không bác bỏ khi nó sai, xác suất $\beta$, và $1 - \beta$ gọi là power. Hạ $\alpha$ mà giữ nguyên cỡ mẫu thì $\beta$ tăng.
````

## p = 0,03 nghĩa là gì? {#hieu-p-value co-ban}

Một thử nghiệm cho p-value $0{,}03$. Câu nào đúng?

```answer
Câu đúng = chọn: Có 97% khả năng nút mới tốt hơn | *Nếu hai nút như nhau thì chỉ 3% số thử nghiệm cho chênh lệch lớn cỡ này trở lên | Nút mới tốt hơn 3% | Có 3% khả năng kết quả bị tính sai
```

````solution
p-value là xác suất của **dữ liệu** khi giả thuyết không đúng, không phải xác suất của giả thuyết. Nó cũng không nói chênh lệch lớn hay nhỏ. Muốn biết độ lớn thì nhìn khoảng tin cậy.
````

## Cần bao nhiêu người? {#co-mau van-dung}

Tỉ lệ hiện tại khoảng 10%, bạn muốn phát hiện mức tăng 2 điểm phần trăm với power 80% và mức ý nghĩa 5%. Dùng công thức nhanh $n \approx \dfrac{16\,\bar{p}(1 - \bar{p})}{\delta^2}$ cho mỗi nhóm, $\bar{p} = 0{,}11$. Nếu muốn phát hiện mức tăng 1 điểm (giữ $\bar{p} = 0{,}11$) thì sao?

```answer
$\delta = 0{,}02$ = 3916
$\delta = 0{,}01$ = 15664
```

````solution
$\frac{16 \cdot 0{,}11 \cdot 0{,}89}{0{,}0004} = 3916$. Chênh lệch nhỏ đi một nửa thì cần gấp 4 người. Số 16 đến từ $2 \cdot (1{,}96 + 0{,}84)^2 \approx 15{,}7$.
````

## Thử 20 lần thì phải có một lần trúng {#nhieu-phep-thu van-dung}

Chạy 20 kiểm định ở mức 5%, không có hiệu ứng nào thật. Xác suất có ít nhất một kết quả "có ý nghĩa" là bao nhiêu? Bonferroni đặt mức cho mỗi kiểm định là bao nhiêu để giữ mức chung 5%?

```answer
Ít nhất một = 0.6415
Mức mỗi kiểm định = 0.0025
```

````solution
$1 - 0{,}95^{20} \approx 0{,}64$. Bonferroni: $\frac{0{,}05}{20} = 0{,}0025$. Khi so 20 mô hình trên cùng một tập test, bạn cũng đang làm đúng việc này.
````

## Biết ít thì chặn được tới đâu? {#markov-chebyshev van-dung}

Một API có thời gian trả lời trung bình 200 ms, độ lệch chuẩn 50 ms. Bạn không biết gì thêm về phân phối. Theo Markov, phần yêu cầu chậm từ 1.000 ms trở lên nhiều nhất là bao nhiêu? Theo Chebyshev, phần yêu cầu lệch khỏi trung bình từ 200 ms trở lên nhiều nhất là bao nhiêu?

```answer
Theo Markov = 0.2
Theo Chebyshev = 0.0625
```

```hint
Markov: $P(X \ge a) \le \mathbb{E}[X]/a$ với $X$ không âm. Chebyshev: $P(\lvert X - \mu \rvert \ge k\sigma) \le 1/k^2$.
```

````solution
Markov: $200/1000 = 0{,}2$. Chebyshev: 200 ms là 4 độ lệch chuẩn, nên phần đó nhiều nhất $1/16 = 6{,}25\%$.

Biết thêm độ lệch chuẩn thì chặn chặt hơn nhiều: từ 1.000 ms trở lên là lệch 800 ms, tức 16 độ lệch chuẩn, nên nhiều nhất $1/256 \approx 0{,}4\%$ thay vì 20%.
````

## Tập test phải lớn cỡ nào? {#hoeffding-tap-test van-dung}

Bạn muốn accuracy đo trên tập test lệch không quá 5 điểm phần trăm so với accuracy thật, với độ tin cậy 99%. Theo Hoeffding cần ít nhất bao nhiêu mẫu?

```answer
Số mẫu = 1060
```

```hint
$P(\lvert \hat{p} - p \rvert \ge t) \le 2e^{-2nt^2}$. Cho vế phải bằng 0,01 rồi giải ra $n$.
```

````solution
$$
n \ge \frac{\log(2/0{,}01)}{2 \cdot 0{,}05^2} = \frac{5{,}298}{0{,}005} \approx 1059{,}7
$$

Làm tròn lên: 1.060 mẫu. Con số này không phụ thuộc vào mô hình hay loại dữ liệu, chỉ cần mẫu được lấy độc lập và mô hình chưa từng nhìn thấy tập test.
````

## Hệ số tương quan {#he-so-tuong-quan van-dung}

Tính hệ số tương quan của ba cặp $(1, 2)$, $(2, 4)$, $(3, 5)$.

```answer
$r$ = 0.982
```

```hint
$r = \dfrac{\sum (x_i - \bar{x})(y_i - \bar{y})}{\sqrt{\sum (x_i - \bar{x})^2 \sum (y_i - \bar{y})^2}}$.
```

````solution
$\bar{x} = 2$, $\bar{y} = \frac{11}{3}$. Tử số: $\frac{5}{3} + 0 + \frac{4}{3} = 3$. Mẫu số: $\sqrt{2 \cdot \frac{42}{9}} \approx 3{,}055$. $r \approx 0{,}982$.
````

## Mô hình nào tốt hơn? {#nghich-ly-simpson van-dung}

Mô hình A đúng 90/100 ca dễ và 300/900 ca khó. Mô hình B đúng 800/900 ca dễ và 30/100 ca khó. Tính tỉ lệ đúng chung của mỗi mô hình. Mô hình nào tốt hơn nếu hai mô hình gặp cùng một loại ca?

```answer
A chung = 39%
B chung = 83%
Tốt hơn trên cùng loại ca = chọn: *Mô hình A | Mô hình B
```

````solution
A: $\frac{390}{1000}$, B: $\frac{830}{1000}$. Nhưng A thắng ở ca dễ (90% so với 88,9%) và thắng cả ở ca khó (33,3% so với 30%). B trông tốt hơn chỉ vì được giao toàn ca dễ.

Đây là nghịch lý Simpson. Trước khi so hai con số tổng, hãy hỏi hai bên có gặp cùng một loại dữ liệu không.
````

## Vì sao chia cho căn n? {#phuong-sai-trung-binh nang-cao}

$X_1, \dots, X_n$ độc lập, cùng phương sai $\sigma^2$. Chứng minh $\operatorname{Var}(\bar{X}) = \dfrac{\sigma^2}{n}$. Nếu mỗi cặp có tương quan $\rho > 0$ thì điều gì xảy ra khi $n \to \infty$?

````solution
$$
\operatorname{Var}(\bar{X}) = \frac{1}{n^2}\operatorname{Var}\left(\sum_i X_i\right) = \frac{1}{n^2} \cdot n\sigma^2 = \frac{\sigma^2}{n}
$$

Khi có tương quan, thêm $n(n - 1)$ số hạng hiệp phương sai $\rho\sigma^2$:

$$
\operatorname{Var}(\bar{X}) = \frac{\sigma^2}{n} + \frac{n - 1}{n}\rho\sigma^2 \to \rho\sigma^2
$$

Lấy thêm bao nhiêu mẫu cũng không xuống dưới $\rho\sigma^2$. Vì vậy random forest phải cố làm các cây khác nhau: 1.000 cây giống nhau chẳng hơn một cây.
````
