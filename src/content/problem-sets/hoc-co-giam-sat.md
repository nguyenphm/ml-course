---
title: Machine learning cổ điển, tính bằng tay
description: Hồi quy, độ đo, cây quyết định, k-means, k-NN. Làm bằng giấy bút một lần để biết thư viện đang tính gì.
lesson: overfitting-va-danh-gia-mo-hinh
---

## Hồi quy một trọng số {#mot-trong-so co-ban}

Dữ liệu $x = (1, 2, 3)$, $y = (2, 3, 7)$, mô hình $\hat{y} = wx$ (không có bias). Tìm $w$ làm $\sum (y_i - wx_i)^2$ nhỏ nhất. Thêm phạt ridge $\lambda w^2$ với $\lambda = 2$ thì $w$ là bao nhiêu?

```answer
Không phạt = 29/14
Ridge $\lambda = 2$ = 29/16
```

```hint
Đạo hàm theo $w$ rồi cho bằng 0. Phạt ridge chỉ cộng thêm $\lambda$ vào mẫu số.
```

````solution
$w = \dfrac{\sum x_i y_i}{\sum x_i^2} = \dfrac{2 + 6 + 21}{1 + 4 + 9} = \dfrac{29}{14} \approx 2{,}07$. Ridge: $\dfrac{29}{14 + 2} \approx 1{,}81$. Trọng số bị kéo về phía 0.
````

## Ba độ đo của hồi quy {#mse-mae-r2 co-ban}

Thực tế $y = (3, 5, 10)$, dự đoán $\hat{y} = (2, 5, 14)$. Tính MSE, MAE và $R^2$.

```answer
MSE = 17/3
MAE = 5/3
$R^2$ = 0.346
```

```hint
$R^2 = 1 - \dfrac{\sum (y_i - \hat{y}_i)^2}{\sum (y_i - \bar{y})^2}$.
```

````solution
Sai số: $1, 0, -4$. $\text{MSE} = \frac{1 + 0 + 16}{3}$, $\text{MAE} = \frac{1 + 0 + 4}{3}$. $\bar{y} = 6$ nên mẫu số của $R^2$ là $9 + 1 + 16 = 26$ và $R^2 = 1 - \frac{17}{26} \approx 0{,}346$.

Một lỗi lớn (4) chiếm 94% của MSE nhưng chỉ 80% của MAE.
````

## Đọc confusion matrix {#confusion-matrix co-ban}

Trong 1.000 email: mô hình bắt đúng 80 spam, báo nhầm 20 email thường, bỏ sót 40 spam, để yên đúng 860 email thường. Tính precision, recall, F1 và accuracy.

```answer
Precision = 0.8
Recall = 0.667
F1 = 0.727
Accuracy = 0.94
```

````solution
Precision: $\frac{80}{80 + 20} = 0{,}8$. Recall: $\frac{80}{80 + 40} \approx 0{,}667$. $F_1 = \frac{2 \cdot 80}{2 \cdot 80 + 20 + 40} \approx 0{,}727$. Accuracy: $\frac{940}{1000}$.

Mô hình luôn trả lời "không phải spam" cũng đạt accuracy 88%, nên con số 94% không ấn tượng như vẻ ngoài.
````

## AUC bằng cách đếm cặp {#auc-bang-dem-cap van-dung}

Điểm của ba mẫu dương: $0{,}9;\ 0{,}6;\ 0{,}4$. Điểm của ba mẫu âm: $0{,}7;\ 0{,}3;\ 0{,}2$. Tính AUC.

```answer
AUC = 7/9
```

```hint
AUC là tỉ lệ cặp (dương, âm) mà mẫu dương có điểm cao hơn.
```

````solution
Có $3 \cdot 3 = 9$ cặp. $0{,}9$ thắng cả 3. $0{,}6$ thắng 2 ($0{,}3$ và $0{,}2$). $0{,}4$ thắng 2. Tổng $7/9 \approx 0{,}778$.
````

## Chọn ngưỡng theo tiền {#nguong-theo-chi-phi van-dung}

Bỏ sót một giao dịch gian lận mất 1.000 nghìn đồng, chặn nhầm một giao dịch tốt mất 50 nghìn đồng. Nên chặn khi xác suất gian lận lớn hơn bao nhiêu?

```answer
Ngưỡng = 1/21
```

```hint
So chi phí kỳ vọng của hai quyết định: chặn và cho qua.
```

````solution
Cho qua tốn trung bình $1000p$. Chặn tốn trung bình $50(1 - p)$. Chặn khi $1000p > 50(1 - p)$, tức $p > \frac{50}{1050} = \frac{1}{21} \approx 0{,}048$.

Ngưỡng 0,5 mặc định chỉ hợp lý khi hai loại sai lầm tốn như nhau.
````

## Đọc trọng số logistic {#odds-logistic van-dung}

Mô hình logistic có trọng số $0{,}7$ cho đặc trưng "số lần đăng nhập sai". Thêm một lần sai thì odds $\frac{p}{1 - p}$ nhân lên bao nhiêu lần? Nếu trước đó $p = 0{,}2$ thì $p$ mới là bao nhiêu?

```answer
Odds nhân = 2.014
$p$ mới = 0.335
```

````solution
Logit tăng $0{,}7$ nên odds nhân $e^{0{,}7} \approx 2{,}014$. Odds cũ $\frac{0{,}2}{0{,}8} = 0{,}25$, odds mới $\approx 0{,}503$, $p = \frac{0{,}503}{1{,}503} \approx 0{,}335$.
````

## Chia nút theo Gini {#gini-chia-nut van-dung}

Một nút có 10 mẫu, 4 dương và 6 âm. Cách chia cho nút trái 4 mẫu (3 dương, 1 âm) và nút phải 6 mẫu (1 dương, 5 âm). Tính Gini trước khi chia, Gini trung bình sau khi chia và mức giảm.

```answer
Trước = 0.48
Sau = 0.3167
Mức giảm = 0.1633
```

```hint
$\text{Gini} = 1 - \sum_k p_k^2$.
```

````solution
Trước: $1 - 0{,}16 - 0{,}36 = 0{,}48$. Trái: $1 - \frac{9 + 1}{16} = 0{,}375$. Phải: $1 - \frac{1 + 25}{36} \approx 0{,}2778$. Trung bình: $0{,}4 \cdot 0{,}375 + 0{,}6 \cdot 0{,}2778 \approx 0{,}3167$. Giảm $0{,}1633$.
````

## Một bước gradient boosting {#mot-buoc-boosting van-dung}

$y = (10, 20, 30)$. Mô hình ban đầu đoán trung bình cho mọi mẫu. Cây thứ nhất khớp hoàn hảo phần dư, learning rate $0{,}1$. Dự đoán sau bước này là gì? Phần dư mới của mẫu đầu là bao nhiêu?

```answer
Dự đoán = (19; 20; 21)
Phần dư của mẫu đầu = -9
```

````solution
Trung bình 20, phần dư $(-10, 0, 10)$. Cộng $0{,}1$ lần: $(19, 20, 21)$. Phần dư mới của mẫu đầu: $10 - 19 = -9$. Mỗi bước phần dư còn 90%, nên cần nhiều cây, đổi lại mô hình ít bị khớp quá.
````

## Một vòng k-means {#mot-vong-kmeans co-ban}

Các điểm trên trục số: $1, 2, 6, 8, 10$. Hai tâm ban đầu ở $1$ và $6$. Sau một vòng (gán rồi cập nhật), hai tâm ở đâu? Tổng bình phương khoảng cách tới tâm mới là bao nhiêu?

```answer
Hai tâm = {1.5; 8}
Tổng bình phương = 8.5
```

````solution
Gán: $1, 2$ gần tâm 1; $6, 8, 10$ gần tâm 6. Trung bình mỗi nhóm: $1{,}5$ và $8$. Tổng bình phương: $0{,}25 + 0{,}25 + 4 + 0 + 4 = 8{,}5$. Gán lại không đổi gì, thuật toán dừng.
````

## Mã hóa theo trung bình, có làm mềm {#target-encoding van-dung}

Quận X có 4 căn nhà, tỉ lệ bán được 50%. Toàn thành phố tỉ lệ là 10%. Làm mềm với $m = 16$: $\dfrac{n \cdot \bar{y}_X + m \cdot \bar{y}}{n + m}$. Giá trị mã hóa là bao nhiêu? Nếu quận có 400 căn với cùng tỉ lệ 50% thì sao?

```answer
4 căn = 0.18
400 căn = 0.485
```

````solution
$\frac{4 \cdot 0{,}5 + 16 \cdot 0{,}1}{20} = \frac{3{,}6}{20} = 0{,}18$. Với 400 căn: $\frac{200 + 1{,}6}{416} \approx 0{,}485$. Ít dữ liệu thì tin số chung, nhiều dữ liệu thì tin số riêng.
````

## Độ rộng của lề {#le-svm van-dung}

SVM tuyến tính học được $\mathbf{w} = (3, 4)$, $b = -5$. Lề rộng bao nhiêu? Điểm $(2, 1)$ cách đường biên bao nhiêu?

```answer
Độ rộng lề = 0.4
Khoảng cách = 1
```

```hint
Lề rộng $\frac{2}{\lVert \mathbf{w} \rVert}$. Khoảng cách từ điểm tới đường: $\frac{\lvert \mathbf{w}^\top\mathbf{x} + b \rvert}{\lVert \mathbf{w} \rVert}$.
```

````solution
$\lVert \mathbf{w} \rVert = 5$ nên lề rộng $\frac{2}{5}$. $\mathbf{w}^\top\mathbf{x} + b = 6 + 4 - 5 = 5$, khoảng cách $\frac{5}{5} = 1$.
````

## Bias bình phương và phương sai {#bias-variance nang-cao}

Tại một điểm, giá trị thật là 10. Huấn luyện mô hình trên 5 bộ dữ liệu khác nhau được dự đoán $8, 9, 7, 8, 8$. Tính bias bình phương và phương sai (chia cho 5). Sai số bình phương trung bình có bằng tổng của chúng không?

```answer
Bias bình phương = 4
Phương sai = 0.4
Bằng tổng = chọn: *Có | Không
```

````solution
Trung bình 8, bias là $8 - 10 = -2$, bình phương 4. Phương sai: $\frac{0 + 1 + 1 + 0 + 0}{5} = 0{,}4$. Sai số bình phương trung bình: $\frac{4 + 1 + 9 + 4 + 4}{5} = 4{,}4 = 4 + 0{,}4$.

Mô hình này bias cao, phương sai thấp: nó sai đều đặn. Thêm dữ liệu không giúp được bao nhiêu, phải dùng mô hình linh hoạt hơn.
````
