---
title: Học tăng cường
description: Từ chọn ảnh bìa bằng bandit tới PPO, thứ đứng sau việc dạy LLM theo sở thích của người dùng.
---

## Chọn mà không cần nghĩ tới sau này

### Cập nhật trung bình từng bước

$$
Q(a) \leftarrow Q(a) + \frac{1}{N(a)} \bigl(r - Q(a)\bigr)
$$

$Q(a)$ là điểm trung bình của lựa chọn $a$ sau $N(a)$ lần thử, $r$ là phần thưởng vừa nhận. Không cần nhớ các lần trước. [Bài học](/lesson/hoc-tang-cuong).

### Lượng đánh mất

$$
R_T = T \mu^{*} - \sum_{t=1}^{T} \mu_{a_t}
$$

So với người biết trước lựa chọn tốt nhất, sau $T$ lần ta mất bao nhiêu. Chiến lược tốt thì $R_T$ tăng ngày càng chậm, cỡ $\log T$.

### UCB

$$
a_t = \operatorname*{arg\,max}_{a} \left(Q(a) + c \sqrt{\frac{\log t}{N(a)}}\right)
$$

Cộng thêm điểm cho lựa chọn ít được thử. Càng thử nhiều thì phần cộng thêm càng nhỏ. [Luyện tập](/practice/chon-tay-ucb).

### Thompson sampling

$$
\theta_a \sim \operatorname{Beta}(1 + s_a,\ 1 + f_a), \qquad a_t = \operatorname*{arg\,max}_a \theta_a
$$

Mỗi lần, rút một con số từ niềm tin về từng lựa chọn rồi chọn số lớn nhất. $s_a$ và $f_a$ là số lần thành công và thất bại đã thấy.

## Giá trị của trạng thái

### Tổng thưởng có chiết khấu

$$
G_t = r_{t+1} + \gamma\, r_{t+2} + \gamma^2 r_{t+3} + \dots = r_{t+1} + \gamma\, G_{t+1}
$$

$\gamma < 1$ nghĩa là thưởng sớm đáng giá hơn thưởng muộn. Tầm nhìn xa khoảng $1/(1 - \gamma)$ bước.

### Phương trình Bellman tối ưu

$$
Q^{*}(s, a) = \mathbb{E}\left[r + \gamma \max_{a'} Q^{*}(s', a')\right], \qquad V^{*}(s) = \max_a Q^{*}(s, a)
$$

Giá trị của một nước đi bằng thưởng nhận ngay cộng giá trị tốt nhất của chỗ sẽ tới. Lặp công thức này cho tới khi số không đổi nữa là value iteration. [Luyện tập](/practice/vong-lap-gia-tri).

### Q-learning và SARSA

$$
\begin{aligned}
\text{Q-learning:} \quad & Q(s, a) \leftarrow Q(s, a) + \alpha \bigl[r + \gamma \max_{a'} Q(s', a') - Q(s, a)\bigr] \\[0.4em]
\text{SARSA:} \quad & Q(s, a) \leftarrow Q(s, a) + \alpha \bigl[r + \gamma\, Q(s', a'_{\pi}) - Q(s, a)\bigr]
\end{aligned}
$$

Q-learning tính theo nước đi *tốt nhất* ở bước sau. SARSA tính theo nước đi *thật sự sẽ đi*, nên tránh xa chỗ nguy hiểm hơn khi còn hay đi thử. [Luyện tập](/practice/q-learning-tu-nhat-ky).

### Loss của DQN

$$
\mathcal{L} = \Bigl(r + \gamma\, (1 - d) \max_{a'} Q_{\bar{\boldsymbol{\theta}}}(s', a') - Q_{\boldsymbol{\theta}}(s, a)\Bigr)^2
$$

$d = 1$ khi ván chơi đã kết thúc. $\bar{\boldsymbol{\theta}}$ là bản trọng số cũ, lâu lâu mới chép lại một lần cho đích khỏi chạy lung tung.

## Học thẳng cách chọn

### Policy gradient

$$
\nabla_{\boldsymbol{\theta}} J = \mathbb{E}\left[\sum_t \bigl(G_t - b(s_t)\bigr) \nabla_{\boldsymbol{\theta}} \log \pi_{\boldsymbol{\theta}}(a_t \mid s_t)\right]
$$

Nước đi nào cho kết quả tốt hơn mốc $b$ thì tăng xác suất, kém hơn thì giảm. Trừ mốc không làm lệch hướng, chỉ bớt rung. [Bài học](/lesson/policy-gradient), [luyện tập](/practice/buoc-policy-gradient).

### GAE

$$
\delta_t = r_{t+1} + \gamma V(s_{t+1}) - V(s_t), \qquad \hat{A}_t = \delta_t + \gamma \lambda\, \hat{A}_{t+1}
$$

Nước đi này tốt hơn mức thường ở đây bao nhiêu. $\lambda = 0$ chỉ nhìn một bước, $\lambda = 1$ nhìn tới cuối ván. [Luyện tập](/practice/tinh-gae).

### PPO

$$
\rho_t = \frac{\pi_{\boldsymbol{\theta}}(a_t \mid s_t)}{\pi_{\mathrm{old}}(a_t \mid s_t)}, \qquad \mathcal{J} = \mathbb{E}\Bigl[\min\bigl(\rho_t \hat{A}_t,\ \operatorname{clip}(\rho_t, 1 - \varepsilon, 1 + \varepsilon)\, \hat{A}_t\bigr)\Bigr]
$$

Đi quá xa cách chọn cũ, thường là quá 20%, thì thôi không được thưởng thêm. Nhờ vậy dùng lại được một mẻ dữ liệu cho nhiều bước học. [Luyện tập](/practice/loss-ppo).

### UCT: MCTS chọn nhánh

$$
\mathrm{UCT}(a) = \frac{W_a}{N_a} + c \sqrt{\frac{\log N}{N_a}}
$$

$N$ và $N_a$ là số lần ghé thế cờ và số lần thử nước $a$, $W_a$ là tổng điểm của nước đó. Nghĩ xong thì đi nước được thử nhiều nhất. [Luyện tập](/practice/chon-nhanh-uct).
