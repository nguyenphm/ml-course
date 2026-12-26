---
title: Nhân quả và thí nghiệm
description: Hai kết quả tiềm năng, sai khác kép, CUPED, trọng số nghịch đảo và cỡ mẫu, tính tay trên bảng vài người.
lesson: ab-test-va-nhan-qua
---

## Thuốc tốt hay người khỏe? {#ket-qua-tiem-nang co-ban}

Bốn người, nếu **không** học thêm thì điểm lần lượt là 10, 20, 30, 40. Nếu học thêm thì ai cũng tăng đúng 5 điểm. Chỉ hai người cuối đăng ký học. So trung bình của nhóm học với nhóm không học thì ra bao nhiêu? Tác dụng thật là bao nhiêu? Phần chênh do chọn người là bao nhiêu?

```answer
So trung bình hai nhóm = 25
Tác dụng thật = 5
Chênh do chọn người = 20
```

````solution
Nhóm học: $\frac{35 + 45}{2} = 40$. Nhóm không học: $\frac{10 + 20}{2} = 15$. Chênh 25, trong khi tác dụng thật là 5.

20 điểm còn lại là vì người đăng ký học vốn đã giỏi hơn. Chia nhóm bằng đồng xu thì phần này trung bình bằng 0, đó là lý do thí nghiệm ngẫu nhiên đáng tin.
````

## Sai khác kép {#did co-ban}

Thành phố Huế đổi giao diện, doanh số từ 100 lên 130. Thành phố Vinh không đổi, doanh số từ 80 lên 95 trong cùng thời gian. Ước lượng tác dụng của giao diện mới. Điều gì phải đúng thì con số này mới tin được?

```answer
Tác dụng = 15
Điều kiện = chọn: Hai thành phố có doanh số bằng nhau lúc đầu | *Nếu không đổi giao diện thì Huế cũng tăng như Vinh | Hai thành phố có cùng số dân
```

````solution
Huế tăng 30, Vinh tăng 15 dù chẳng làm gì. Phần 15 đó là mùa vụ chung, trừ đi còn 15.

Giả định cần có là **xu hướng song song**. Không kiểm chứng trực tiếp được, nhưng có thể vẽ vài tháng *trước* khi đổi: hai đường đi song song thì yên tâm hơn.
````

## Bớt nhiễu mà không cần thêm người {#cuped van-dung}

CUPED trừ bớt phần đoán được từ số liệu **trước** thí nghiệm. Nếu doanh thu trước và trong thí nghiệm có tương quan $\rho = 0{,}8$ thì phương sai còn lại bao nhiêu phần trăm? Thí nghiệm vốn cần 10.000 người, nay cần bao nhiêu?

```answer
Còn lại = 36%
Số người = 3600
```

````solution
Còn $1 - \rho^2 = 0{,}36$. Cỡ mẫu tỉ lệ với phương sai: $10\,000 \cdot 0{,}36 = 3\,600$.

Dùng số liệu trước thí nghiệm thì an toàn, vì nó không thể bị thí nghiệm ảnh hưởng. Dùng một số đo *trong* thí nghiệm (chẳng hạn số trang đã xem) thì có thể trừ mất luôn tác dụng thật.
````

## Bao nhiêu người thì đủ? {#co-mau-ti-le van-dung}

Tỉ lệ mua hiện là 4%. Bạn muốn phát hiện mức tăng 0,5 điểm phần trăm, với power 80% và mức ý nghĩa 5%. Dùng quy tắc nhẩm $n = \dfrac{16\, p(1 - p)}{\delta^2}$ cho **mỗi nhóm**. Trang có 5.000 khách mỗi ngày chia đều hai nhóm thì chạy bao nhiêu ngày?

```answer
$n$ = 24576
Số ngày = 10
```

```hint
$\delta = 0{,}005$. Tổng số người là $2n$.
```

````solution
$\frac{16 \cdot 0{,}04 \cdot 0{,}96}{0{,}005^2} = \frac{0{,}6144}{0{,}000025} = 24\,576$.

Tổng $49\,152$ người, mỗi ngày 5.000 người thì mất 9,8 ngày, làm tròn lên 10. Thực tế nên chạy tròn 14 ngày để có đủ hai lần mỗi thứ trong tuần.
````

## Mười lượt xem không phải mười người {#cum van-dung}

Chia nhóm theo người, nhưng lại tính theo lượt xem. Mỗi người có 10 lượt, tương quan giữa các lượt của cùng một người là $\rho = 0{,}2$. Phương sai thật lớn gấp $1 + (m - 1)\rho$ lần phương sai tính nhầm. Tính hệ số này, và sai số chuẩn bị tính thiếu mấy lần.

```answer
Hệ số phương sai = 2.8
Sai số chuẩn = 1.673 ~ 0.005
```

````solution
$1 + 9 \cdot 0{,}2 = 2{,}8$, căn bậc hai khoảng 1,67.

Một kết quả với $z = 2{,}5$ trông rất chắc, sửa lại chỉ còn $z = 1{,}5$, chẳng kết luận được gì. Chia theo người thì tính theo người.
````

## Bù cho người ít có cơ hội {#ipw nang-cao}

Bốn khách, mỗi người có xác suất được gửi mã giảm giá là $e$. Số tiền đã mua là $Y$:

| Khách | Được gửi | $e$ | $Y$ |
|---|---|---|---|
| An | có | 0,8 | 10 |
| Bình | có | 0,5 | 6 |
| Chi | không | 0,5 | 4 |
| Dung | không | 0,2 | 2 |

Ước lượng tác dụng trung bình bằng trọng số nghịch đảo: $\dfrac{1}{n}\sum \dfrac{T Y}{e} - \dfrac{1}{n}\sum \dfrac{(1 - T) Y}{1 - e}$.

```answer
Tác dụng = 3.5
So thẳng hai trung bình = 5
```

````solution
Nhóm được gửi: $\frac{1}{4}\left(\frac{10}{0{,}8} + \frac{6}{0{,}5}\right) = \frac{24{,}5}{4} = 6{,}125$. Nhóm không được gửi: $\frac{1}{4}\left(\frac{4}{0{,}5} + \frac{2}{0{,}8}\right) = \frac{10{,}5}{4} = 2{,}625$. Hiệu 3,5.

So thẳng: $\frac{10 + 6}{2} - \frac{4 + 2}{2} = 5$. Con số này lẫn cả việc mã giảm giá được gửi nhiều hơn cho khách vốn mua nhiều.

Có ai $e$ gần 0 hay gần 1 thì trọng số nổ tung, một người quyết định cả kết quả.
````

## Đảo ngược khi gộp {#simpson van-dung}

Hai bệnh viện mổ cùng một loại bệnh. Ca nhẹ: A cứu được 95 trên 100, B cứu được 460 trên 500. Ca nặng: A cứu được 300 trên 500, B cứu được 50 trên 100. Ở từng loại ca, bên nào khá hơn? Gộp lại thì tỉ lệ của mỗi bên là bao nhiêu?

```answer
Ca nhẹ = chọn: *Bệnh viện A | Bệnh viện B
Ca nặng = chọn: *Bệnh viện A | Bệnh viện B
A, gộp lại = 65.8% ~ 0.1
B, gộp lại = 85% ~ 0.1
```

````solution
Ca nhẹ: 95% và 92%. Ca nặng: 60% và 50%. A khá hơn ở cả hai.

Gộp lại: A cứu $\frac{395}{600} \approx 65{,}8\%$, B cứu $\frac{510}{600} = 85\%$. B trông hơn hẳn chỉ vì phần lớn ca của B là ca nhẹ.

Đây là **nghịch lý Simpson**. Độ nặng của ca bệnh ảnh hưởng tới cả việc chọn bệnh viện lẫn kết quả, nên phải so trong từng loại.
````

## Chấm chính sách mới bằng nhật ký cũ {#off-policy nang-cao}

Hệ thống cũ chọn ngẫu nhiên một trong ba biểu ngữ với xác suất $(0{,}5; 0{,}25; 0{,}25)$. Nhật ký có ba lượt: chiếu biểu ngữ 1 được bấm, chiếu 2 được bấm, chiếu 3 không ai bấm. Chính sách mới sẽ chiếu với xác suất $(1; 0; 0{,}5)$ trong ba tình huống tương ứng (đó là xác suất nó chọn đúng cái đã chiếu). Ước lượng tỉ lệ bấm của chính sách mới bằng $\dfrac{1}{n}\sum \dfrac{\pi_{1}}{\pi_{0}}\, r$.

```answer
Ước lượng = 2/3
```

````solution
$\frac{1}{3}\left(\frac{1}{0{,}5} \cdot 1 + \frac{0}{0{,}25} \cdot 1 + \frac{0{,}5}{0{,}25} \cdot 0\right) = \frac{2}{3}$.

Muốn làm được phép tính này, nhật ký phải ghi lại *xác suất* lúc chọn, chứ không chỉ ghi đã chọn gì. Hệ thống cũ luôn chọn một thứ cố định thì nhật ký không nói gì được về các lựa chọn khác.
````
