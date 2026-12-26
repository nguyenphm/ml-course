---
title: Chọn và tính kiểm định
description: Tính tay ANOVA, khi bình phương, McNemar, Mann–Whitney trên dữ liệu nhỏ, và nhận ra lúc nào dùng cái nào.
lesson: chon-kiem-dinh-thong-ke
---

## Ba cách dạy {#anova van-dung}

Ba nhóm học sinh học theo ba cách, điểm kiểm tra là $(4, 5, 6)$, $(6, 7, 8)$ và $(9, 10, 11)$. Tính trung bình từng nhóm, rồi tính $F$ của ANOVA.

```answer
Trung bình = (5; 7; 10)
$F$ = 19
```

```hint
Tử số: tổng $n_j (\bar{x}_j - \bar{x})^2$ chia cho $k - 1$. Mẫu số: tổng bình phương độ lệch bên trong từng nhóm chia cho $n - k$.
```

````solution
Trung bình chung $\frac{22}{3} \approx 7{,}333$.

Giữa các nhóm: $3\bigl[(5 - 7{,}333)^2 + (7 - 7{,}333)^2 + (10 - 7{,}333)^2\bigr] = 38$, chia cho $3 - 1 = 2$ được 19.

Trong nhóm: mỗi nhóm có $1 + 0 + 1 = 2$, tổng 6, chia cho $9 - 3 = 6$ được 1.

$F = \frac{19}{1} = 19$. Các nhóm cách nhau xa hơn hẳn mức dao động bên trong, p khoảng 0,0025.
````

## Hai loại xe, hai loại khách {#khi-binh-phuong co-ban}

100 khách, một nửa là sinh viên. Trong 50 sinh viên có 30 người mua xe đạp gấp. Trong 50 người đi làm có 20 người mua xe đạp gấp. Nếu hai chuyện không liên quan thì mỗi ô của bảng $2 \times 2$ trông đợi bao nhiêu người? Tính $\chi^2$ và Cramér's V.

```answer
Mỗi ô = 25
$\chi^2$ = 4
$V$ = 0.2
```

```hint
$\chi^2 = \sum \dfrac{(O - E)^2}{E}$ trên cả bốn ô. $V = \sqrt{\chi^2 / n}$ với bảng $2 \times 2$.
```

````solution
Cả 100 người có 50 người mua xe gấp, nên trông đợi $50 \cdot 0{,}5 = 25$ ở mỗi ô. Bốn ô đều lệch 5: $\chi^2 = 4 \cdot \frac{25}{25} = 4$.

$V = \sqrt{\frac{4}{100}} = 0{,}2$. Có liên quan (p khoảng 0,046), nhưng yếu.
````

## Đồng xu chia nhóm có bị lệch? {#srm van-dung}

Thí nghiệm A/B chia 50:50. Cuối tuần bạn đếm được 10.200 người ở nhóm A và 9.800 người ở nhóm B. Tính $\chi^2$ với một bậc tự do. Ngưỡng cho p dưới 0,01 là 6,63. Có đọc kết quả thí nghiệm được không?

```answer
$\chi^2$ = 8
Kết luận = chọn: Đọc được, lệch có 2% thôi | *Không, phải tìm xem vì sao chia lệch trước đã
```

````solution
Trông đợi 10.000 mỗi bên: $\frac{200^2}{10\,000} + \frac{200^2}{10\,000} = 8 > 6{,}63$.

Tỉ lệ 51 : 49 nghe vô hại, nhưng với 20.000 người thì đồng xu công bằng hiếm khi lệch tới vậy. Có gì đó đang làm rơi người ở nhóm B: trang tải chậm, lỗi ghi nhật ký, chuyển hướng hỏng. Những người bị rơi không giống những người ở lại, nên mọi con số so sánh đều đáng ngờ.
````

## Hai mô hình, cùng một đề thi {#mcnemar van-dung}

Hai mô hình chấm trên cùng 1.000 ảnh. 900 ảnh cả hai đều đúng, 80 ảnh cả hai đều sai, 15 ảnh chỉ mô hình B đúng, 5 ảnh chỉ mô hình A đúng. Accuracy của từng mô hình? Tính $\chi^2$ của McNemar, không hiệu chỉnh.

```answer
A = 90.5%
B = 91.5%
$\chi^2$ = 5
```

```hint
Chỉ những ảnh mà hai mô hình cho kết quả *khác nhau* mới nói lên điều gì.
```

````solution
A đúng $905 / 1000$, B đúng $915 / 1000$.

$\chi^2 = \dfrac{(15 - 5)^2}{15 + 5} = 5$, lớn hơn 3,84 nên p dưới 0,05.

Nếu coi như hai mô hình thi trên hai đề khác nhau rồi so 90,5% với 91,5% thì chẳng thấy khác gì. Ghép cặp bỏ đi 980 ảnh giống nhau, chỉ còn 20 ảnh đáng nói.
````

## Đếm cặp thắng {#mann-whitney co-ban}

Thời gian giao hàng (phút) của hai hãng: A là $3, 5, 8$, B là $1, 4, 6$. Đếm số cặp mà A **lâu hơn** B. Đó là $U$. Chia cho tổng số cặp thì ra xác suất một chuyến bất kỳ của A lâu hơn một chuyến bất kỳ của B.

```answer
$U$ = 6
Xác suất = 2/3
```

````solution
3 hơn 1 (một cặp). 5 hơn 1 và 4 (hai cặp). 8 hơn cả ba (ba cặp). $U = 6$, chia cho 9 là $\frac{2}{3}$.

Nếu một chuyến của A bị kẹt xe mất 800 phút thay vì 8 thì $U$ vẫn là 6. Kiểm định dựa trên thứ hạng không quan tâm con số to tới đâu, chỉ quan tâm ai đứng trước ai.
````

## Có những thí nghiệm không thể thắng {#p-nho-nhat van-dung}

Bạn có 3 máy chạy bản cũ và 3 máy chạy bản mới, và cả 3 máy mới đều nhanh hơn cả 3 máy cũ. Dùng kiểm định hoán vị hai phía. Có bao nhiêu cách chia 6 máy thành hai nhóm 3? Giá trị p nhỏ nhất có thể là bao nhiêu?

```answer
Số cách chia = 20
p nhỏ nhất = 0.1
```

```hint
Hai phía: cả cách chia "mọi máy nhanh ở nhóm này" lẫn cách chia ngược lại đều cho chênh lệch lớn nhất.
```

````solution
$\binom{6}{3} = 20$ cách. Hai cách cho chênh lệch cực đại (một theo mỗi chiều), nên p nhỏ nhất là $\frac{2}{20} = 0{,}1$.

Kết quả đẹp nhất có thể mà vẫn không dưới 0,05. Thí nghiệm này chưa chạy đã biết là không kết luận được. Với 4 máy mỗi bên thì p nhỏ nhất là $\frac{2}{70} \approx 0{,}029$.
````

## Chọn đúng dụng cụ {#chon-dung van-dung}

Bạn cho 30 khách dùng thử trang mới, mỗi khách **làm cùng một việc hai lần**: một lần trên trang cũ, một lần trên trang mới. Thời gian làm việc lệch mạnh, có vài người mất rất lâu. Dùng gì?

Tình huống thứ hai: so doanh thu của **bốn** thành phố, muốn biết có thành phố nào khác không, rồi khác ở cặp nào.

```answer
Tình huống 1 = chọn: Kiểm định t cho hai nhóm độc lập | *Kiểm định hoán vị trên hiệu của từng người | Khi bình phương
Tình huống 2 = chọn: Sáu lần kiểm định t rồi lấy cặp có p nhỏ nhất | *ANOVA, rồi so từng cặp bằng Tukey | McNemar
```

````solution
**Tình huống 1.** Mỗi người có hai con số nên phải xét *hiệu của từng người*, nếu không sự khác nhau giữa người nhanh và người chậm sẽ che hết tác dụng. Dữ liệu lệch thì xáo dấu của các hiệu, không cần giả định phân phối chuẩn.

**Tình huống 2.** Sáu lần thử ở mức 5% thì khả năng báo nhầm ít nhất một lần lên tới khoảng 20%. ANOVA hỏi một câu duy nhất trước, Tukey so từng cặp mà vẫn giữ tổng mức báo nhầm ở 5%.
````

## Bao nhiêu người thì thấy được? {#co-mau van-dung}

Muốn phát hiện chênh lệch cỡ $d = 0{,}5$ (nửa độ lệch chuẩn) giữa hai nhóm độc lập, với mức ý nghĩa 5% hai phía và power 80%. Công thức xấp xỉ là $n = \dfrac{2\,(1{,}96 + 0{,}84)^2}{d^2}$ người **mỗi nhóm**. Tính $n$. Nếu chênh lệch thật chỉ bằng một nửa thì sao?

```answer
$d = 0{,}5$ = 63
$d = 0{,}25$ = 251
```

````solution
$\frac{2 \cdot 7{,}84}{0{,}25} = 62{,}7$, làm tròn lên 63. Với $d = 0{,}25$: $\frac{2 \cdot 7{,}84}{0{,}0625} = 250{,}9$, làm tròn lên 251.

Muốn thấy thứ nhỏ bằng một nửa thì phải hỏi gấp bốn lần số người.
````
