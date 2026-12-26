---
title: Chuỗi Markov và Monte Carlo
description: Phân phối dừng, thời gian chờ, sai số khi mô phỏng, lấy mẫu quan trọng. Dạng bài của môn Quá trình ngẫu nhiên.
lesson: monte-carlo-va-chuoi-markov
---

## Nắng mưa {#hai-trang-thai co-ban}

Hôm nay nắng thì mai nắng với xác suất 0,9. Hôm nay mưa thì mai nắng với xác suất 0,5. Hôm nay nắng, xác suất **ngày kia** nắng là bao nhiêu? Về lâu dài, bao nhiêu phần số ngày là nắng?

```answer
Ngày kia nắng = 0.86
Lâu dài = 5/6
```

```hint
Ngày kia: tách theo ngày mai nắng hay mưa. Lâu dài: tỉ lệ nắng $\pi$ phải thỏa $\pi = 0{,}9\pi + 0{,}5(1 - \pi)$.
```

````solution
Ngày kia: $0{,}9 \cdot 0{,}9 + 0{,}1 \cdot 0{,}5 = 0{,}86$.

Lâu dài: $\pi = 0{,}5 + 0{,}4\pi \Rightarrow \pi = \frac{0{,}5}{0{,}6} = \frac{5}{6} \approx 0{,}833$. Con số này không phụ thuộc hôm nay trời thế nào.
````

## Bao lâu thì mưa lại? {#thoi-gian-tro-lai van-dung}

Vẫn thời tiết ở câu trên. Hôm nay mưa. Trung bình bao nhiêu ngày nữa thì **lại có** một ngày mưa? (Mai mưa luôn thì tính là 1 ngày.)

```answer
Số ngày = 6
```

```hint
Về lâu dài cứ 6 ngày có 1 ngày mưa. Vậy khoảng cách trung bình giữa hai ngày mưa liên tiếp là bao nhiêu?
```

````solution
Thời gian trở lại trung bình bằng một chia cho tỉ lệ lâu dài: $\frac{1}{1/6} = 6$ ngày.

Kiểm tra trực tiếp: mai mưa với xác suất 0,5, mất 1 ngày. Mai nắng với xác suất 0,5, rồi mỗi ngày có xác suất 0,1 chuyển sang mưa, chờ thêm trung bình 10 ngày. Tổng: $0{,}5 \cdot 1 + 0{,}5 \cdot (1 + 10) = 6$.
````

## Chờ hai mặt ngửa liên tiếp {#hai-ngua-lien-tiep nang-cao}

Tung đồng xu công bằng cho tới khi gặp **ngửa, ngửa** liền nhau. Trung bình phải tung bao nhiêu lần? Còn nếu chờ **ngửa, sấp** liền nhau thì sao?

```answer
Ngửa ngửa = 6
Ngửa sấp = 4
```

```hint
Gọi $E_0$ là số lần trung bình khi chưa có gì, $E_1$ là khi vừa có một mặt ngửa. Viết hai phương trình.
```

````solution
**Ngửa ngửa.** $E_0 = 1 + \frac{1}{2} E_1 + \frac{1}{2} E_0$ và $E_1 = 1 + \frac{1}{2} \cdot 0 + \frac{1}{2} E_0$. Giải ra $E_1 = 4$, $E_0 = 6$.

**Ngửa sấp.** $E_0 = 1 + \frac{1}{2} E_1 + \frac{1}{2} E_0$ và $E_1 = 1 + \frac{1}{2} \cdot 0 + \frac{1}{2} E_1$. Giải ra $E_1 = 2$, $E_0 = 4$.

Khác nhau ở chỗ trượt: đang có một mặt ngửa mà ra sấp thì trường hợp đầu phải làm lại từ con số 0, còn trường hợp sau ra ngửa thì vẫn giữ được mặt ngửa đó.
````

## Con bạc và nhà cái {#pha-san nang-cao}

Bạn có 3 đồng, mỗi ván thắng hoặc thua 1 đồng với xác suất như nhau, chơi tới khi có 10 đồng hoặc hết tiền. Xác suất đạt 10 đồng là bao nhiêu? Trung bình chơi bao nhiêu ván?

```answer
Xác suất = 0.3
Số ván = 21
```

```hint
Trò chơi công bằng thì số tiền trung bình lúc dừng bằng số tiền lúc đầu. Với số ván: $E_i = 1 + \frac{1}{2}(E_{i-1} + E_{i+1})$ có nghiệm dạng $i(10 - i)$.
```

````solution
Gọi $p$ là xác suất đạt 10. Số tiền trung bình lúc dừng là $10p + 0(1 - p) = 3$, nên $p = 0{,}3$.

Thử $E_i = i(10 - i)$: $1 + \frac{1}{2}\bigl[(i-1)(11-i) + (i+1)(9-i)\bigr] = 1 + i(10 - i) - 1 = i(10 - i)$, đúng. Vậy $E_3 = 3 \cdot 7 = 21$.
````

## Ném phi tiêu tính số pi {#sai-so-mo-phong co-ban}

Ném 10.000 điểm ngẫu nhiên vào hình vuông cạnh 1, đếm phần rơi vào một phần tư hình tròn, rồi nhân 4. Sai số chuẩn của kết quả là bao nhiêu? Muốn sai số nhỏ đi 10 lần thì phải ném bao nhiêu điểm?

```answer
Sai số chuẩn = 0.0164 ~ 0.0003
Số điểm = 1000000
```

```hint
Tỉ lệ rơi trúng là $p = \pi / 4$. Sai số chuẩn của một tỉ lệ là $\sqrt{p(1 - p)/n}$, đừng quên nhân 4.
```

````solution
$4 \sqrt{\dfrac{0{,}785 \cdot 0{,}215}{10\,000}} \approx 0{,}0164$. Tức là mười nghìn điểm mới chỉ chắc được một chữ số sau dấu phẩy.

Sai số giảm theo $\sqrt{n}$, nên muốn nhỏ đi 10 lần thì cần gấp 100 lần: một triệu điểm.
````

## Tìm thứ hiếm bằng cách nhìn chỗ hiếm {#lay-mau-quan-trong van-dung}

Một sự cố có xác suất 0,01, mỗi lần xảy ra thiệt hại 100 triệu. Bạn muốn ước lượng thiệt hại trung bình mỗi lần chạy (đáp án đúng là 1 triệu) bằng mô phỏng.

- Cách A: mô phỏng đúng như thật. Phương sai của một lần thử là bao nhiêu?
- Cách B: cố tình cho sự cố xảy ra với xác suất 0,5, rồi nhân mỗi kết quả với trọng số $\dfrac{0{,}01}{0{,}5} = 0{,}02$ khi có sự cố. Phương sai của một lần thử là bao nhiêu?

```answer
Cách A = 99
Cách B = 1
```

```hint
Phương sai bằng trung bình của bình phương trừ bình phương của trung bình. Cả hai cách đều có trung bình bằng 1.
```

````solution
A: $0{,}01 \cdot 100^2 - 1^2 = 99$.

B: khi có sự cố thì kết quả là $100 \cdot 0{,}02 = 2$, còn lại là 0. Phương sai: $0{,}5 \cdot 2^2 - 1^2 = 1$.

Cùng đáp án trung bình, nhưng cách B cần ít hơn 99 lần số lượt chạy để đạt cùng độ chính xác.
````

## Cỡ mẫu hiệu dụng {#ess co-ban}

Sau khi lấy mẫu quan trọng, bạn có 4 mẫu. Cỡ mẫu hiệu dụng là $\dfrac{(\sum w)^2}{\sum w^2}$. Tính cho hai bộ trọng số $(1, 1, 1, 1)$ và $(3, 1, 0, 0)$.

```answer
Bộ thứ nhất = 4
Bộ thứ hai = 1.6
```

````solution
$\frac{16}{4} = 4$ và $\frac{16}{10} = 1{,}6$.

Trọng số dồn vào một mẫu thì dù có bốn mẫu, kết quả cũng chỉ chắc như có một mẫu rưỡi. Nên in con số này ra mỗi khi dùng trọng số.
````

## Một bước Metropolis {#metropolis van-dung}

Muốn lấy mẫu từ ba trạng thái với tỉ lệ $1 : 2 : 4$. Mỗi bước, đề nghị sang một trong hai trạng thái kia với xác suất như nhau. Xác suất **chấp nhận** khi đang ở 3 mà được đề nghị sang 2? Khi đang ở 1 được đề nghị sang 2? Về lâu dài, bao nhiêu phần thời gian ở trạng thái 3?

```answer
Từ 3 sang 2 = 0.5
Từ 1 sang 2 = 1
Phần thời gian ở 3 = 4/7
```

````solution
Chấp nhận với xác suất $\min(1, w' / w)$, trong đó $w$ là tỉ lệ của trạng thái đang đứng, $w'$ là của trạng thái được đề nghị: từ 3 sang 2 là $\frac{2}{4}$, từ 1 sang 2 là $\min(1, 2) = 1$.

Về lâu dài đúng tỉ lệ muốn có: $\frac{4}{1 + 2 + 4} = \frac{4}{7}$. Ta chỉ dùng *tỉ số* của các tỉ lệ, không cần biết tổng của chúng. Đó là lý do cách này dùng được khi mẫu số không tính nổi.
````
