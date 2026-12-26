---
title: Học tăng cường
description: Tổng thưởng có chiết khấu, phương trình Bellman, một bước Q-learning và SARSA, UCB, GAE và PPO.
lesson: hoc-tang-cuong
---

## Mười điểm ngày mai đáng giá bao nhiêu? {#chiet-khau co-ban}

Bốn bước liên tiếp nhận thưởng $1, 0, 2, 10$, hệ số chiết khấu $\gamma = 0{,}9$. Tính tổng thưởng có chiết khấu nhìn từ bước đầu. Còn nếu nhận 1 điểm mỗi bước **mãi mãi** với $\gamma = 0{,}95$?

```answer
Bốn bước = 9.91
Mãi mãi = 20
```

```hint
Tổng cấp số nhân vô hạn $1 + \gamma + \gamma^2 + \ldots = \dfrac{1}{1 - \gamma}$.
```

````solution
$1 + 0{,}9 \cdot 0 + 0{,}81 \cdot 2 + 0{,}729 \cdot 10 = 1 + 1{,}62 + 7{,}29 = 9{,}91$.

Mãi mãi: $\frac{1}{0{,}05} = 20$. Cách đọc nhanh: $\frac{1}{1 - \gamma}$ là tầm nhìn xa của agent, ở đây khoảng 20 bước.
````

## Ở lại hay đi? {#bellman van-dung}

Có hai chỗ. Ở A: đứng yên được 1 điểm, hoặc sang B được 0 điểm. Ở B: chỉ có thể đứng yên, được 2 điểm mỗi bước. Với $\gamma = 0{,}9$, tính giá trị của B, giá trị của A nếu **đứng yên mãi**, và giá trị của A nếu **sang B ngay**.

```answer
$V(B)$ = 20
Đứng yên mãi = 10
Sang B ngay = 18
```

```hint
$V(B) = 2 + \gamma V(B)$.
```

````solution
$V(B) = \frac{2}{1 - 0{,}9} = 20$. Đứng yên ở A: $\frac{1}{0{,}1} = 10$. Sang B: $0 + 0{,}9 \cdot 20 = 18$.

Bỏ 1 điểm trước mắt để lấy 2 điểm mỗi bước về sau là đáng.
````

## Khi nào thì hết đáng? {#nguong-gamma nang-cao}

Vẫn bài trên. Với $\gamma$ bằng bao nhiêu thì đứng yên và sang B ngang nhau? Với $\gamma = 0{,}3$ thì nên làm gì?

```answer
$\gamma$ ngang nhau = 0.5
Với $0{,}3$ = chọn: *Đứng yên ở A | Sang B
```

```hint
Giải $\dfrac{1}{1 - \gamma} = \gamma \cdot \dfrac{2}{1 - \gamma}$.
```

````solution
$1 = 2\gamma \Rightarrow \gamma = 0{,}5$.

Với $\gamma = 0{,}3$: đứng yên được $\frac{1}{0{,}7} \approx 1{,}43$, sang B được $0{,}3 \cdot \frac{2}{0{,}7} \approx 0{,}86$. Nên đứng yên.

Cùng một trò chơi, đổi $\gamma$ là đổi luôn cách chơi tốt nhất. $\gamma$ không chỉ là một con số để dò, nó nói bạn quan tâm tương lai tới đâu.
````

## Một bước học {#q-learning co-ban}

Đang có $Q(s, a) = 2$. Làm $a$, nhận 1 điểm, tới $s'$ với các giá trị $Q(s', \cdot) = (5; 3)$. Tốc độ học $\alpha = 0{,}1$, $\gamma = 0{,}9$. Tính $Q(s, a)$ mới theo Q-learning. Theo SARSA thì sao, nếu hành động kế tiếp thật sự được chọn là cái có giá trị 3?

```answer
Q-learning = 2.35
SARSA = 2.17
```

````solution
Q-learning: $2 + 0{,}1\,(1 + 0{,}9 \cdot 5 - 2) = 2 + 0{,}35 = 2{,}35$.

SARSA: $2 + 0{,}1\,(1 + 0{,}9 \cdot 3 - 2) = 2 + 0{,}17 = 2{,}17$.

Q-learning học về cách chơi *tốt nhất*, SARSA học về cách chơi *đang dùng*, kể cả những lần thử bừa. Đi cạnh vách đá mà thỉnh thoảng còn bước bừa thì SARSA chọn đường xa vách hơn.
````

## Quảng cáo nào được chiếu tiếp? {#ucb van-dung}

Đã chiếu 100 lượt. Mẫu A chiếu 80 lượt, tỉ lệ bấm 0,5. Mẫu B chiếu 20 lượt, tỉ lệ bấm 0,4. UCB chọn mẫu có $\bar{x}_i + \sqrt{\dfrac{\log t}{n_i}}$ lớn nhất với $t = 100$. Tính hai điểm số.

```answer
A = 0.740 ~ 0.002
B = 0.880 ~ 0.002
Chiếu tiếp = chọn: Mẫu A | *Mẫu B
```

````solution
$\log 100 \approx 4{,}605$. A: $0{,}5 + \sqrt{4{,}605 / 80} = 0{,}5 + 0{,}240$. B: $0{,}4 + \sqrt{4{,}605 / 20} = 0{,}4 + 0{,}480$.

B đang tệ hơn, nhưng mới chiếu có 20 lượt nên chưa chắc tệ thật. UCB cho nó thêm cơ hội, và phần cộng thêm teo dần khi số lượt tăng.
````

## Đẩy xác suất theo phần thưởng {#policy-gradient van-dung}

Hai cần gạt, điểm số $\boldsymbol{\theta} = (0, 0)$, xác suất chọn theo softmax. Bạn kéo cần thứ nhất và được 1 điểm. REINFORCE cập nhật $\boldsymbol{\theta} \leftarrow \boldsymbol{\theta} + \eta\, r\, \nabla \log \pi(a)$, với $\eta = 0{,}5$. Tính $\boldsymbol{\theta}$ mới và xác suất chọn cần thứ nhất.

```answer
$\boldsymbol{\theta}$ = (0.25; -0.25)
Xác suất = 0.622 ~ 0.002
```

```hint
Với softmax, $\nabla \log \pi(a)$ bằng vector one-hot của $a$ trừ đi vector xác suất.
```

````solution
$\nabla \log \pi = (1, 0) - (0{,}5; 0{,}5) = (0{,}5; -0{,}5)$. Nhân 0,5 được $(0{,}25; -0{,}25)$.

$\pi_1 = \dfrac{e^{0{,}25}}{e^{0{,}25} + e^{-0{,}25}} = \sigma(0{,}5) \approx 0{,}622$.

Nếu *cả hai* cần đều cho điểm dương thì kéo cần nào, cần đó cũng được đẩy lên, kể cả cần tệ hơn. Trừ đi mức trung bình (baseline) thì cần dưới trung bình mới bị kéo xuống.
````

## Chuyện này do công của bước nào? {#gae nang-cao}

Ba bước cuối của một ván có sai số TD là $\delta_1 = 1$, $\delta_2 = -0{,}5$, $\delta_3 = 2$. Với $\gamma = 0{,}9$ và $\lambda = 0{,}5$, tính lợi thế GAE của từng bước theo $A_t = \delta_t + \gamma \lambda A_{t+1}$.

```answer
$A_3$ = 2
$A_2$ = 0.4
$A_1$ = 1.18
```

````solution
Tính ngược từ cuối: $A_3 = 2$. $A_2 = -0{,}5 + 0{,}45 \cdot 2 = 0{,}4$. $A_1 = 1 + 0{,}45 \cdot 0{,}4 = 1{,}18$.

Bước 2 tự nó trông tệ ($-0{,}5$) nhưng dẫn tới bước 3 rất tốt, nên cuối cùng vẫn được khen. $\lambda = 0$ thì chỉ nhìn đúng một bước, $\lambda = 1$ thì cộng hết tới cuối ván.
````

## Phanh của PPO {#ppo-clip van-dung}

PPO dùng $\min\bigl(r A,\; \operatorname{clip}(r, 1 - \epsilon, 1 + \epsilon) A\bigr)$ với $r$ là tỉ số xác suất mới trên cũ và $\epsilon = 0{,}2$. Tính cho ba trường hợp $(r, A)$: $(1{,}5; 2)$, $(0{,}5; -1)$, $(1{,}5; -1)$.

```answer
$(1{,}5; 2)$ = 2.4
$(0{,}5; -1)$ = -0.8
$(1{,}5; -1)$ = -1.5
```

````solution
$(1{,}5; 2)$: $\min(3; 1{,}2 \cdot 2) = 2{,}4$. Đã tăng đủ rồi, không có thêm lợi ích gì khi tăng nữa.

$(0{,}5; -1)$: $\min(-0{,}5; 0{,}8 \cdot (-1)) = -0{,}8$. Đã giảm đủ rồi, gradient bằng 0.

$(1{,}5; -1)$: $\min(-1{,}5; -1{,}2) = -1{,}5$. Hành động tệ mà xác suất lại *tăng*: không phanh, để gradient kéo nó về.

Hàm $\min$ chọn con số bi quan hơn, nên phanh chỉ chặn khi đi quá đà theo hướng đang có lợi.
````
