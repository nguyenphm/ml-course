---
title: Phân cụm và gợi ý
description: Một vòng EM, luật của DBSCAN, nửa vòng ALS và NDCG, tính tay trên dữ liệu vài điểm.
lesson: phan-cum-gmm-dbscan
---

## Điểm này thuộc cụm nào? {#buoc-e co-ban}

Hai cụm trên một trục: $\mathcal{N}(0, 1)$ và $\mathcal{N}(4, 1)$, tỉ trọng bằng nhau. Cụm thứ nhất nhận bao nhiêu phần trách nhiệm về điểm $x = 2$? Về điểm $x = 1$?

```answer
$x = 2$ = 0.5
$x = 1$ = 0.982 ~ 0.002
```

```hint
Trách nhiệm là $\dfrac{e^{-x^2/2}}{e^{-x^2/2} + e^{-(x-4)^2/2}}$. Chia cả tử lẫn mẫu cho tử.
```

````solution
Tại $x = 2$ hai mật độ bằng nhau, ra 0,5.

Tại $x = 1$: $\dfrac{1}{1 + e^{-(9 - 1)/2}} = \dfrac{1}{1 + e^{-4}} \approx 0{,}982$.

k-means sẽ ghi cả hai điểm là "thuộc hẳn cụm 1" (hoặc 2). EM thì giữ lại sự phân vân của điểm nằm giữa.
````

## Rồi dời tâm {#buoc-m van-dung}

Bốn điểm $0, 1, 4, 5$. Sau bước E, trách nhiệm của cụm thứ nhất là $1; 1; 0{,}5; 0$. Tính tổng trách nhiệm $n_1$, trung bình mới $\mu_1$ và tỉ trọng mới $\pi_1$ của cụm này.

```answer
$n_1$ = 2.5
$\mu_1$ = 1.2
$\pi_1$ = 0.625
```

````solution
$n_1 = 1 + 1 + 0{,}5 = 2{,}5$. $\mu_1 = \dfrac{0 + 1 + 0{,}5 \cdot 4}{2{,}5} = \dfrac{3}{2{,}5} = 1{,}2$. $\pi_1 = \frac{2{,}5}{4} = 0{,}625$.

Điểm 4 chỉ thuộc cụm này một nửa, nên kéo tâm bằng một nửa sức.
````

## Ai là điểm lõi? {#dbscan co-ban}

Sáu điểm trên một đường thẳng: $1, 2, 3, 7, 8, 20$. DBSCAN với bán kính 1,5 và cần ít nhất 3 điểm (tính cả chính nó). Có mấy điểm lõi, mấy cụm, mấy điểm nhiễu?

```answer
Điểm lõi = 1
Cụm = 1
Điểm nhiễu = 3
```

```hint
Đếm hàng xóm của từng điểm trong khoảng cách 1,5. Điểm không phải lõi nhưng nằm cạnh một điểm lõi thì vẫn vào cụm, gọi là điểm biên.
```

````solution
Điểm 2 có hàng xóm $1, 2, 3$: đủ 3, là điểm lõi. Điểm 1 và 3 chỉ có 2 hàng xóm, nhưng nằm cạnh lõi nên là điểm biên. Cụm duy nhất là $\{1, 2, 3\}$.

Điểm 7 và 8 chỉ có nhau, không đủ 3 nên thành nhiễu, cùng với điểm 20. Hạ yêu cầu xuống 2 điểm thì 7 và 8 thành một cụm.
````

## Đứng đúng chỗ chưa? {#silhouette co-ban}

Một điểm cách các điểm cùng cụm trung bình 2 đơn vị, cách các điểm của cụm gần nhất trung bình 5 đơn vị. Hệ số silhouette là bao nhiêu? Nếu hai con số đổi chỗ cho nhau thì sao?

```answer
Ban đầu = 0.6
Đổi chỗ = -0.6
```

````solution
$s = \dfrac{b - a}{\max(a, b)} = \dfrac{5 - 2}{5} = 0{,}6$. Đổi chỗ: $\dfrac{2 - 5}{5} = -0{,}6$.

Âm nghĩa là điểm này gần cụm khác hơn cụm của mình, nhiều khả năng xếp nhầm.
````

## Đoán gu của một người {#als nang-cao}

Hai bộ phim có vector $\mathbf{q}_1 = (1, 0)$ và $\mathbf{q}_2 = (1, 1)$. Một người chấm chúng 4 và 5 điểm. Tìm vector gu $\mathbf{p}$ của người đó bằng nửa vòng ALS: $\mathbf{p} = (\mathbf{Q}^\top \mathbf{Q} + \lambda \mathbf{I})^{-1} \mathbf{Q}^\top \mathbf{r}$, với $\lambda = 0$ rồi với $\lambda = 1$.

```answer
$\lambda = 0$ = (4; 1)
$\lambda = 1$ = (2.6; 1.2)
```

```hint
$\mathbf{Q} = \begin{bmatrix} 1 & 0 \\ 1 & 1 \end{bmatrix}$, nên $\mathbf{Q}^\top \mathbf{Q} = \begin{bmatrix} 2 & 1 \\ 1 & 1 \end{bmatrix}$ và $\mathbf{Q}^\top \mathbf{r} = (9, 5)$.
```

````solution
$\lambda = 0$: giải $2p_1 + p_2 = 9$, $p_1 + p_2 = 5$ được $(4, 1)$. Khớp hoàn hảo hai điểm đã chấm.

$\lambda = 1$: giải $3p_1 + p_2 = 9$, $p_1 + 2p_2 = 5$ được $p_1 = \frac{13}{5} = 2{,}6$ và $p_2 = \frac{6}{5} = 1{,}2$.

Mới có hai lượt chấm mà đã khớp hoàn hảo thì là học vẹt. Phần phạt kéo gu về gần 0, tức là gần với mọi người, cho tới khi có thêm lượt chấm.
````

## Thứ tự hay tới đâu? {#ndcg van-dung}

Hệ thống xếp ba món, độ hợp lần lượt là $3, 0, 2$. Dùng $\text{DCG} = \sum_i \dfrac{\text{rel}_i}{\log_2(i + 1)}$ với $i$ đếm từ 1. Tính DCG, DCG của thứ tự tốt nhất, và NDCG.

```answer
DCG = 4
DCG tốt nhất = 4.262 ~ 0.005
NDCG = 0.939 ~ 0.002
```

````solution
$\frac{3}{\log_2 2} + 0 + \frac{2}{\log_2 4} = 3 + 1 = 4$.

Thứ tự tốt nhất $3, 2, 0$: $3 + \frac{2}{\log_2 3} = 3 + 1{,}262 = 4{,}262$. NDCG $= \frac{4}{4{,}262} \approx 0{,}939$.

Món hợp thứ nhì bị đẩy xuống một bậc chỉ mất 6%. Đẩy món hợp *nhất* từ hạng 1 xuống hạng 3 thì mất nhiều hơn hẳn.
````

## Giống nhau theo hai kiểu {#cosine-hay-khoang-cach van-dung}

Hai khách đã mua: An 1 xe và 2 phụ kiện, Bình 10 xe và 20 phụ kiện, Chi 2 xe và 1 phụ kiện. Tính cosine giữa An và Bình, giữa An và Chi. Theo khoảng cách Euclid thì ai gần An hơn?

```answer
An và Bình = 1
An và Chi = 0.8
Gần An hơn theo Euclid = chọn: Bình | *Chi
```

````solution
$(1, 2)$ và $(10, 20)$ cùng hướng: cosine bằng 1. $(1, 2) \cdot (2, 1) = 4$, chia cho $\sqrt{5} \cdot \sqrt{5} = 5$ được 0,8.

Khoảng cách tới Chi là $\sqrt{2}$, tới Bình là $\sqrt{81 + 324} \approx 20$. Cosine hỏi "có cùng gu không", Euclid hỏi "có mua nhiều như nhau không". Chọn thước đo là chọn câu hỏi.
````
