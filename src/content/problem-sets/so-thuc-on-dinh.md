---
title: Số thực và ổn định số
description: Tính tay những chỗ máy tính tính sai, rồi sửa công thức cho nó tính đúng. Dạng bài của môn Phương pháp số.
lesson: so-thuc-va-on-dinh-so
---

## Khi cộng 1 mà không đổi {#cong-mot co-ban}

Số 32-bit giữ được 24 bit cho phần có nghĩa. Vậy từ số $2^k$ trở đi, hai số cạnh nhau cách nhau 2, và cộng thêm 1 thì không đổi gì nữa. Tính $k$, rồi viết $2^k$ ra.

```answer
$k$ = 24
$2^k$ = 16777216
```

````solution
24 bit viết được mọi số nguyên tới $2^{24} = 16\,777\,216$. Số kế tiếp cần 25 bit, nên máy chỉ còn viết được số chẵn.

Bài học thực tế: đếm số bước huấn luyện bằng biến 32-bit dạng thực thì tới gần 17 triệu là bộ đếm đứng yên.
````

## Tràn số nguyên {#tran-so-nguyen co-ban}

Ảnh lưu bằng `uint8`, mỗi điểm từ 0 tới 255. Cộng hai điểm ảnh 200 và 100 ngay trong kiểu đó thì ra bao nhiêu? Lấy điểm 20 trừ điểm 30 thì ra bao nhiêu?

```answer
200 + 100 = 44
20 - 30 = 246
```

```hint
Kiểu 8 bit chỉ có 256 giá trị, vượt quá thì quay vòng lại từ 0.
```

````solution
$300 - 256 = 44$ và $-10 + 256 = 246$. Hai điểm sáng cộng lại ra một điểm tối, hai điểm tối trừ nhau ra một điểm gần trắng. Phải đổi sang kiểu lớn hơn *trước* khi tính.
````

## Trừ hai số gần bằng nhau {#mat-chu-so van-dung}

Một máy tính bỏ túi làm tròn **mọi** kết quả về 8 chữ số có nghĩa. Tính $\sqrt{10001} - \sqrt{10000}$ theo hai cách:

- Cách 1: tính từng căn rồi trừ.
- Cách 2: dùng $\sqrt{x + 1} - \sqrt{x} = \dfrac{1}{\sqrt{x + 1} + \sqrt{x}}$.

Biết $\sqrt{10001} = 100{,}004999875\ldots$ Máy hiện ra bao nhiêu ở mỗi cách?

```answer
Cách 1 = 0.005 ~ 0.000000001
Cách 2 = 0.004999875 ~ 0.000000001
```

```hint
8 chữ số có nghĩa của $100{,}004999875$ là 3 chữ số trước dấu phẩy và 5 chữ số sau.
```

````solution
Máy lưu $\sqrt{10001}$ thành $100{,}00500$. Cách 1: $100{,}00500 - 100 = 0{,}00500$, chỉ còn 3 chữ số có nghĩa trong 8.

Cách 2: $1 / 200{,}00500 = 0{,}0049998750$, đúng đủ 8 chữ số.

Hai công thức bằng nhau trên giấy, nhưng cách 1 trừ hai số gần giống nhau nên những chữ số đúng bị triệt tiêu, chỉ còn lại phần làm tròn.
````

## Nghiệm nhỏ bị tính sai {#nghiem-nho van-dung}

Phương trình $x^2 - 10^8 x + 1 = 0$ có hai nghiệm chênh nhau rất xa. Công thức nghiệm cho $x_1 = \dfrac{10^8 + \sqrt{10^{16} - 4}}{2} \approx 10^8$, không có gì đáng lo. Dùng tích hai nghiệm, tính $x_2$.

Máy tính 64-bit tính thẳng $\dfrac{10^8 - \sqrt{10^{16} - 4}}{2}$ thì ra $7{,}45 \cdot 10^{-9}$. Sai bao nhiêu phần trăm?

```answer
$x_2 \cdot 10^8$ = 1
Sai (phần trăm) = 25.5
```

```hint
Vi-et: tích hai nghiệm bằng hệ số tự do, ở đây là 1.
```

````solution
$x_1 x_2 = 1$ nên $x_2 = 1 / x_1 \approx 10^{-8}$.

Sai số: $\dfrac{10^{-8} - 0{,}745 \cdot 10^{-8}}{10^{-8}} = 25{,}5\%$. Một phép tính với 16 chữ số chính xác mà ra kết quả sai một phần tư, chỉ vì trừ hai số gần bằng nhau.

Cách làm đúng trong thư viện: tính nghiệm có trị tuyệt đối *lớn* bằng công thức, rồi lấy nghiệm kia bằng phép chia.
````

## Cộng trong thế giới logarit {#log-sum-exp co-ban}

$e^{1000}$ tràn số, $e^{-1000}$ thì bị làm tròn thành 0. Dùng mẹo rút số lớn nhất ra ngoài, tính:

- $A = \log(e^{1000} + e^{1000})$
- $B = \log(e^{-1000} + e^{-1001})$

```answer
$A$ = 1000.693 ~ 0.001
$B$ = -999.687 ~ 0.001
```

```hint
$\log(e^a + e^b) = m + \log(e^{a - m} + e^{b - m})$ với $m = \max(a, b)$.
```

````solution
$A = 1000 + \log(1 + 1) = 1000 + 0{,}693$.

$B = -1000 + \log(1 + e^{-1}) = -1000 + 0{,}313 = -999{,}687$.

Đây là việc `log_softmax` làm bên trong. Nếu viết `np.log(np.exp(a) + np.exp(b))` thì $A$ ra vô cùng còn $B$ ra âm vô cùng.
````

## Hai số cạnh nhau cách bao xa? {#khoang-cach-so van-dung}

Trong đoạn từ $2^k$ tới $2^{k+1}$, hai số 64-bit cạnh nhau cách nhau $2^{k - 52}$. Quanh $10^{18}$ thì chúng cách nhau bao nhiêu? Biết $2^{59} < 10^{18} < 2^{60}$.

Ba số $10^9 + 1$, $10^9 + 2$, $10^9 + 3$ có phương sai (chia cho $n$) là $\dfrac{2}{3}$. Nếu tính bằng công thức tắt $\overline{x^2} - \bar{x}^2$ thì có đáng tin không?

```answer
Khoảng cách = 128
Công thức tắt = chọn: Tin được, vì 64-bit rất chính xác | *Không, vì phép trừ xảy ra ở mức mà máy không phân biệt nổi 100 đơn vị
```

````solution
$2^{59 - 52} = 2^7 = 128$.

$\overline{x^2}$ và $\bar{x}^2$ đều cỡ $10^{18}$, mỗi số có thể lệch vài chục đơn vị, trong khi đáp án là $0{,}67$. Chạy thật bằng NumPy thì công thức tắt cho ra 0. Hãy trừ trung bình trước rồi mới bình phương.
````

## Bước đo đạo hàm nên nhỏ cỡ nào? {#buoc-tot-nhat nang-cao}

Tính đạo hàm bằng sai phân trung tâm có hai nguồn sai. Bước $h$ càng lớn thì sai do công thức càng lớn, cỡ $\dfrac{M h^2}{6}$. Bước $h$ càng nhỏ thì sai do làm tròn càng lớn, cỡ $\dfrac{\varepsilon}{h}$. Với $M = 1$ và $\varepsilon = 10^{-16}$, tìm $h$ làm tổng hai sai số nhỏ nhất.

```answer
$h \cdot 10^6$ = 6.69 ~ 0.02
```

```hint
Đạo hàm của $\dfrac{M h^2}{6} + \dfrac{\varepsilon}{h}$ theo $h$ bằng 0.
```

````solution
$\dfrac{M h}{3} - \dfrac{\varepsilon}{h^2} = 0 \Rightarrow h = \sqrt[3]{\dfrac{3\varepsilon}{M}} = \sqrt[3]{3 \cdot 10^{-16}} \approx 6{,}69 \cdot 10^{-6}$.

Tổng sai số khi đó chỉ khoảng $2 \cdot 10^{-11}$. Còn nếu tham lam chọn $h = 10^{-10}$ thì sai số vọt lên $10^{-6}$, tệ hơn 40.000 lần. Vì vậy các hàm kiểm tra gradient hay dùng $h$ cỡ $10^{-5}$ hoặc $10^{-6}$, không nhỏ hơn.
````

## Đếm số chính xác của float16 {#float16 van-dung}

Số `float16` có 11 bit cho phần có nghĩa, giá trị lớn nhất là 65.504. Loss đang là 0,8 và bạn dùng loss scaling nhân với $2^k$ để gradient khỏi bị làm tròn thành 0. $k$ nguyên lớn nhất là bao nhiêu mà loss sau khi nhân vẫn chưa tràn?

```answer
$k$ = 16
```

````solution
Cần $0{,}8 \cdot 2^k \le 65\,504$, tức $2^k \le 81\,880$. $2^{16} = 65\,536$ còn được, $2^{17} = 131\,072$ thì quá.

Loss dao động từng bước, nên PyTorch tự chỉnh con số này: thấy gradient tràn thì chia đôi, chạy êm một thời gian thì nhân đôi. 65.536 cũng chính là mức khởi đầu mặc định của `GradScaler`.
````
