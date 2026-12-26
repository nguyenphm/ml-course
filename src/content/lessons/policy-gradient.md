## Trực giác

Bạn dạy một người mới pha cà phê. Có hai cách.

Cách thứ nhất là lập một cuốn sổ: ở tình huống này, thao tác này đáng mấy điểm. Người học cứ tra sổ rồi làm việc có điểm cao nhất. Đó là [Q-learning ở bài trước](/lesson/hoc-tang-cuong).

Cách thứ hai không cần sổ. Cứ để họ pha, rồi nếm ly thành phẩm. Ly ngon thì bảo "lần sau làm giống ly này hơn một chút". Ly dở thì bảo "bớt làm kiểu đó đi". Bạn dạy thẳng **cách làm**, không cần biết từng thao tác đáng mấy điểm. Họ thuật toán này tên là **policy gradient**.

Cách thứ hai có hai điểm lợi. Một là hành động không cần nằm trong danh sách có sẵn: rót bao nhiêu mililít hay xoay vô lăng mấy độ đều được. Hai là độ ngẫu nhiên của người học tự giảm dần khi họ chắc tay, bạn không phải quy định "10% thì làm bừa".

Đây cũng là họ thuật toán dạy các trợ lý AI trả lời vừa ý người dùng và biết [suy luận từng bước](/lesson/can-chinh-va-suy-luan).

```video
{
  "title": "Policy gradient và PPO bằng tiếng Việt",
  "source": "YouTube",
  "searchQuery": "policy gradient PPO học tăng cường tiếng Việt",
  "lang": "vi",
  "note": "Mình chưa tìm được video tiếng Việt nào đủ kỹ để giới thiệu đích danh. Nút này mở kết quả tìm kiếm."
}
```

## Nền tảng toán học

### Chính sách là một cái máy phát xác suất

**Chính sách** (policy) $\pi_{\boldsymbol{\theta}}(a \mid s)$ là một mạng nhận trạng thái $s$ và trả về xác suất của từng hành động $a$. Mục tiêu là tìm $\boldsymbol{\theta}$ để tổng thưởng trung bình lớn nhất:

$$
J(\boldsymbol{\theta}) = \mathbb{E}_{\pi_{\boldsymbol{\theta}}} \left[ r_1 + \gamma\, r_2 + \gamma^2\, r_3 + \dots \right]
\tag{1}
$$

- $r_t$: thưởng ở bước $t$. $\gamma$: hệ số chiết khấu như bài trước. Kỳ vọng lấy trên mọi ván có thể xảy ra khi chơi theo $\pi_{\boldsymbol{\theta}}$.

Muốn leo dốc thì cần đạo hàm. Khổ nỗi phần thưởng không đi qua mạng: lưỡi của khách không có đạo hàm. Vậy lấy đạo hàm kiểu gì?

### Mẹo đạo hàm của logarit

Xét một bước cho dễ. Tổng thưởng trung bình là $\sum_a \pi(a)\, r(a)$. Đạo hàm của một số dương bất kỳ có thể viết lại là $\nabla \pi = \pi\, \nabla \log \pi$, vì $\nabla \log \pi = \nabla \pi / \pi$. Thay vào:

$$
\nabla_{\boldsymbol{\theta}} \sum_{a} \pi(a)\, r(a)
= \sum_{a} \pi(a)\, r(a)\, \nabla_{\boldsymbol{\theta}} \log \pi(a)
= \mathbb{E}_{a \sim \pi} \bigl[ r(a)\, \nabla_{\boldsymbol{\theta}} \log \pi(a) \bigr]
\tag{2}
$$

Vế phải là một trung bình, nên chỉ cần **làm thử, nhân, rồi lấy trung bình**, đúng kiểu [Monte Carlo](/lesson/monte-carlo-va-chuoi-markov). Không cần biết đạo hàm của $r$. Với ván nhiều bước, mỗi hành động được nhân với tổng thưởng **từ lúc đó về sau**, vì việc đang làm không đổi được điểm đã nhận:

$$
\nabla_{\boldsymbol{\theta}} J = \mathbb{E} \left[ \sum_{t} G_t\, \nabla_{\boldsymbol{\theta}} \log \pi_{\boldsymbol{\theta}}(a_t \mid s_t) \right]
\tag{3}
$$

- $G_t$: tổng thưởng về sau kể từ bước $t$, một con số. $\nabla_{\boldsymbol{\theta}} \log \pi$: cùng shape với $\boldsymbol{\theta}$.

Thuật toán làm đúng theo (3) tên là **REINFORCE**. Nhìn kỹ thì nó giống hệt huấn luyện bộ phân loại bằng [cross-entropy](/lesson/hoi-quy-logistic-va-cross-entropy), trong đó "nhãn" là việc máy vừa làm, còn trọng số của mẫu là điểm mà việc đó đem lại.

### So với mức thường lệ

Giả sử quán bạn ly nào cũng được trên 100 điểm. Theo (3), làm kiểu gì cũng được đẩy lên, kiểu nào lỡ làm nhiều hơn thì được đẩy nhiều hơn. Máy học theo hên xui. Cách chữa: trừ đi một **mốc** (baseline) rồi mới nhân.

$$
\nabla_{\boldsymbol{\theta}} J = \mathbb{E} \left[ \sum_{t} \bigl( G_t - b(s_t) \bigr) \nabla_{\boldsymbol{\theta}} \log \pi_{\boldsymbol{\theta}}(a_t \mid s_t) \right]
\tag{4}
$$

- $b(s_t)$: mốc, tùy ý, miễn là không phụ thuộc vào hành động $a_t$.

Trừ như vậy có làm sai đạo hàm không? Không, vì phần bị trừ có trung bình bằng 0: $\sum_a \pi(a)\, \nabla \log \pi(a) = \nabla \sum_a \pi(a) = \nabla 1 = 0$. Trung bình giữ nguyên, chỉ có độ rung là giảm.

Mốc hay nhất thường là $V(s)$, tổng thưởng về sau mà chính sách hiện tại thường đạt được từ $s$. Khi đó phần trong ngoặc là **lợi thế** (advantage): việc vừa làm tốt hơn mức thường lệ bao nhiêu.

### Hai mạng: người diễn và người chấm

Không ai cho sẵn $V(s)$, nên ta dạy thêm một mạng $V_{\boldsymbol{\phi}}$ đoán nó. Mạng chính sách là **actor** (người diễn), mạng này là **critic** (người chấm). Có người chấm thì không cần chờ hết ván mới biết hay dở. Sau mỗi bước đã có một tín hiệu:

$$
\delta_t = r_{t+1} + \gamma\, V_{\boldsymbol{\phi}}(s_{t+1}) - V_{\boldsymbol{\phi}}(s_t),
\qquad
\hat{A}_t = \delta_t + \gamma \lambda\, \hat{A}_{t+1}
\tag{5}
$$

- $\delta_t$: bất ngờ của riêng bước này. $\hat{A}_t$: lợi thế ước lượng, tính ngược từ cuối ván. $\lambda$: từ 0 tới 1.

Với $\lambda = 0$ ta tin người chấm hoàn toàn: ít rung, nhưng người chấm sai thì ta sai theo. Với $\lambda = 1$ ta chờ hết ván: không sai lệch, nhưng rung mạnh. Cách pha trộn này tên là **GAE**, và người ta hay để $\lambda = 0{,}95$.

### PPO: mỗi lần chỉ được đổi một chút

Chơi một nghìn bước rồi chỉ học đúng một lần thì phí. Nhưng học vài lần trên dữ liệu cũ thì nguy: chính sách đã đổi, dữ liệu kia không còn tả đúng nó nữa. **PPO** cho dùng lại dữ liệu, kèm một sợi dây giữ:

$$
\rho_t = \frac{ \pi_{\boldsymbol{\theta}}(a_t \mid s_t) }{ \pi_{\mathrm{old}}(a_t \mid s_t) },
\qquad
\mathcal{J} = \mathbb{E} \left[ \min \Bigl( \rho_t \hat{A}_t,\; \mathrm{clip}(\rho_t,\, 1 - \varepsilon,\, 1 + \varepsilon)\, \hat{A}_t \Bigr) \right]
\tag{6}
$$

- $\rho_t$: hành động này bây giờ có khả năng gấp mấy lần lúc thu dữ liệu. $\pi_{\mathrm{old}}$: chính sách lúc thu dữ liệu, giữ nguyên. $\varepsilon$: thường 0,2. Ta làm $\mathcal{J}$ lớn lên.

Đọc bằng lời: việc tốt thì được tăng xác suất, nhưng tăng quá 20% thì không được cộng điểm thêm nữa, nên đạo hàm bằng 0 và máy thôi đẩy. Việc dở cũng vậy theo chiều giảm. Loss đầy đủ còn cộng loss của người chấm, và trừ đi một chút [entropy](/lesson/ly-thuyet-thong-tin) để chính sách đừng chắc chắn quá sớm.

### Nối với mô hình ngôn ngữ

Khi dạy LLM, trạng thái là đề bài và phần đã viết, hành động là token tiếp theo, thưởng đến từ một mô hình chấm điểm hoặc từ việc đáp số đúng hay sai. GRPO ở [bài căn chỉnh](/lesson/can-chinh-va-suy-luan) chính là công thức (4) với mốc là điểm trung bình của các câu cùng đề, khỏi cần nuôi thêm một mạng chấm khổng lồ.

### Những nhánh khác của học tăng cường

| Nhánh | Ý chính | Hay gặp ở |
|---|---|---|
| A2C, A3C | người diễn và người chấm, nhiều ván chơi song song cho gradient đỡ rung | tiền thân của PPO |
| SAC, TD3 | hành động là **số thực** như góc lái, lực kéo; học lại được từ dữ liệu cũ | robot |
| Có mô hình (model-based) | biết hoặc tự học cách môi trường vận hành, rồi nghĩ trước vài nước | AlphaZero biết sẵn luật cờ, MuZero tự học luật |
| Học từ nhật ký (offline RL) | không được thử, chỉ có dữ liệu đã ghi | y tế, nơi thử sai là nguy hiểm |
| Bắt chước (imitation learning) | học có giám sát từ người giỏi làm mẫu | lái xe, robot gắp đồ |

Trước khi chọn nhánh nào, hãy hỏi *có cách nào đơn giản hơn không*. Quyết định hôm nay không ảnh hưởng tới ngày mai thì [bandit](/lesson/hoc-tang-cuong) là đủ. Có người làm mẫu thì thử bắt chước trước.

### Nghĩ trước vài nước: cây tìm kiếm Monte Carlo

Khi biết luật chơi, bạn không cần đi ngay. Bạn thử trong đầu: nếu mình đi đây, họ đi kia, thì sao? Cờ vây có trung bình khoảng 250 nước đi hợp lệ mỗi lượt, nên không thể thử hết. **MCTS** (Monte Carlo tree search) dồn thời gian nghĩ cho những nhánh hứa hẹn, bằng cách lặp lại bốn việc:

1. **Chọn:** từ thế cờ hiện tại, đi dần xuống theo nhánh có điểm cao nhất ở công thức bên dưới.
2. **Mở:** tới một thế cờ còn nước chưa thử thì thêm một nhánh mới.
3. **Chơi thử:** từ đó chơi bừa tới hết ván, xem ai thắng.
4. **Ghi lại:** mang kết quả đi ngược lên, cập nhật số lần ghé và điểm của mọi thế cờ vừa đi qua.

Điểm để chọn nhánh chính là [UCB](/lesson/hoc-tang-cuong) mà bạn đã gặp ở bài toán máy đánh bạc:

$$
\mathrm{UCT}(a) = \frac{W_a}{N_a} + c \sqrt{\frac{\log N}{N_a}}
$$

- $N$: số lần ghé thế cờ hiện tại. $N_a$: số lần đã thử nước $a$. $W_a$: tổng điểm thu được khi thử nước đó.
- $c$: mức tò mò, thường quanh 1,4. Mọi đại lượng đều là một con số.

Nghĩ xong thì đi nước được *ghé nhiều nhất*. AlphaGo thay bước chơi bừa bằng hai mạng nơ-ron: mạng chính sách gợi ý nước nào đáng thử, mạng giá trị nhìn thế cờ rồi đoán khả năng thắng. Nhờ vậy tháng 3 năm 2016 nó thắng Lee Sedol 4–1. AlphaZero đi thêm một bước: tự chơi với chính mình, lấy *số lần ghé* làm đáp án để dạy mạng chính sách, lấy *kết quả ván cờ* để dạy mạng giá trị. Nghĩ lâu dạy cho phản xạ, phản xạ tốt lại giúp nghĩ sâu hơn.

## Trực quan hóa và video

![Bốn hình. Trên trái: chín lần học không có mốc, xác suất chọn kiểu tốt nhất nhảy lên 100% hoặc rơi xuống 0% gần như ngẫu nhiên. Trên phải: chín lần học có mốc, đều tăng êm từ 33% lên hơn 90%. Dưới trái: hàm mục tiêu của PPO theo tỉ số xác suất mới chia cũ, với việc tốt thì đi ngang sau 1,2, với việc dở thì đi ngang dưới 0,8. Dưới phải: điểm CartPole của ba hạt giống, có clip thì cả ba kết thúc ở 500, bỏ clip thì kết thúc ở 404, 261 và 172.](images/policy-gradient.svg)

**Tự thử:** một ván ba bước, thưởng đều bằng 1, rồi ngã. Người chấm đoán $V = 2, 1, 2$ ở ba trạng thái. Lấy $\gamma = 1$. Tính $\hat{A}_0, \hat{A}_1, \hat{A}_2$ với $\lambda = 0$, $\lambda = 0{,}5$ và $\lambda = 1$.

````solution
Trước hết tính các bất ngờ. Sau bước cuối không còn gì nên $V = 0$:

- $\delta_2 = 1 + 0 - 2 = -1$
- $\delta_1 = 1 + 2 - 1 = 2$
- $\delta_0 = 1 + 1 - 2 = 0$

Rồi đi ngược:

- $\lambda = 0$: chính là $0,\ 2,\ -1$.
- $\lambda = 0{,}5$: $\hat{A}_2 = -1$, $\hat{A}_1 = 2 - 0{,}5 = 1{,}5$, $\hat{A}_0 = 0 + 0{,}75 = 0{,}75$.
- $\lambda = 1$: $\hat{A}_2 = -1$, $\hat{A}_1 = 1$, $\hat{A}_0 = 1$.

Kiểm tra lại dòng cuối: tổng thưởng thật từ đầu ván là 3, người chấm đoán 2, lợi thế đúng bằng $3 - 2 = 1$. Với $\lambda = 1$, GAE là "điểm thật trừ điểm đoán".
````

```video
{
  "title": "An introduction to Policy Gradient methods - Deep Reinforcement Learning",
  "source": "Arxiv Insights",
  "youtubeId": "5P7I-xPq8u8",
  "searchQuery": "Arxiv Insights An introduction to Policy Gradient methods - Deep Reinforcement Learning",
  "length": "19:50",
  "lang": "en",
  "note": "Từ policy gradient tới PPO, giải thích bằng lời, ít công thức."
}
```

```video
{
  "title": "Policy Gradient Methods | Reinforcement Learning Part 6",
  "source": "Mutual Information",
  "youtubeId": "e20EY4tFC_Q",
  "searchQuery": "Mutual Information Policy Gradient Methods Reinforcement Learning Part 6",
  "length": "29:05",
  "lang": "en",
  "note": "Mẹo đạo hàm của log, mốc và REINFORCE, có hình vẽ từng bước."
}
```

```video
{
  "title": "Proximal Policy Optimization (PPO) for LLMs Explained Intuitively",
  "source": "Julia Turc",
  "youtubeId": "8jtAzxUwDj0",
  "searchQuery": "Julia Turc Proximal Policy Optimization PPO for LLMs Explained Intuitively",
  "length": "22:03",
  "lang": "en",
  "note": "PPO khi dùng để dạy mô hình ngôn ngữ."
}
```

```video
{
  "title": "Monte Carlo Tree Search",
  "source": "John Levine",
  "youtubeId": "UXW2yZndl7U",
  "searchQuery": "John Levine Monte Carlo Tree Search",
  "length": "15:50",
  "lang": "en",
  "note": "Bốn bước của MCTS được làm bằng tay trên một cây nhỏ, có tính UCT từng lần."
}
```

```video
{
  "title": "AlphaGo: Nước cờ khiến thế giới phải nhìn lại AI",
  "source": "Giữa Người Và Máy",
  "youtubeId": "wPL8nb4TAsM",
  "searchQuery": "Giữa Người Và Máy AlphaGo Nước cờ khiến thế giới phải nhìn lại AI",
  "length": "13:52",
  "lang": "vi",
  "note": "Câu chuyện AlphaGo và nước cờ làm cả thế giới phải nhìn lại AI."
}
```

## Code thực hành

### Cộng thêm 100 điểm cho mọi ly

Có ba kiểu pha, điểm trung bình lần lượt là 100, 101 và 102. Kiểu thứ ba tốt nhất. Code dưới đây đo đạo hàm (2) rồi thử học 500 lần, có mốc và không có mốc:

```python title="Cùng trung bình, khác độ rung"
import numpy as np

rng = np.random.default_rng(0)
DIEM = np.array([100.0, 101.0, 102.0])


def softmax(z: np.ndarray) -> np.ndarray:
    z = np.exp(z - z.max(axis=1, keepdims=True))
    return z / z.sum(axis=1, keepdims=True)


# 1. Đứng ở điểm xuất phát (mỗi kiểu 1/3), đo đạo hàm từ 100.000 lần pha
pi = np.ones(3) / 3
a = rng.integers(0, 3, 100_000)
r = DIEM[a] + rng.normal(size=len(a))
for ten, moc in (("không mốc", 0.0), ("có mốc", r.mean())):
    g = (np.eye(3)[a] - pi) * (r - moc)[:, None]  # r · đạo hàm của log pi
    print(f"{ten:9s} trung bình {g.mean(0).round(2) + 0.0}, "
          f"độ lệch chuẩn {g.std(0).round(1)}")
print("đạo hàm đúng        ", (pi * (DIEM - DIEM @ pi)).round(2))

# 2. Học thật: 500 lần chạy song song, mỗi lần 1.000 ly
LAN = 500
for co_moc in (False, True):
    theta = np.zeros((LAN, 3))
    moc = DIEM.mean() * np.ones(LAN) * co_moc
    for _ in range(1000):
        p = softmax(theta)
        a = (rng.random((LAN, 1)) > p.cumsum(1)).sum(1).clip(0, 2)
        r = DIEM[a] + rng.normal(size=LAN)
        theta += 0.01 * (np.eye(3)[a] - p) * (r - moc)[:, None]
        moc += 0.05 * (r - moc) * co_moc  # mốc là trung bình trượt
    dung = (theta.argmax(1) == 2).mean()
    print(f"{'có mốc' if co_moc else 'không mốc':9s}: "
          f"{dung:.0%} số lần chọn được kiểu tốt nhất")
```

```output
không mốc trung bình [-0.42  0.16  0.26], độ lệch chuẩn [47.3 47.7 47.8]
có mốc    trung bình [-0.33  0.    0.33], độ lệch chuẩn [0.5 0.5 0.5]
đạo hàm đúng         [-0.33  0.    0.33]
không mốc: 37% số lần chọn được kiểu tốt nhất
có mốc   : 100% số lần chọn được kiểu tốt nhất
```

Trung bình của hai cách gần như nhau và gần với đạo hàm đúng, như lý thuyết hứa. Nhưng độ rung chênh nhau khoảng 90 lần: tín hiệu cỡ 0,33 chìm trong nhiễu cỡ 47. Hậu quả hiện ngay ở phần học thật. Không có mốc, máy chọn đúng 37% số lần, chẳng khá hơn bốc thăm một trong ba. Có mốc thì đúng cả 500 lần chạy.

Kết quả đó đến từ một thay đổi duy nhất: trừ đi một con số.

### Tự viết xe đẩy và cây gậy

Bài trước dùng thư viện. Lần này mình viết luôn luật vật lý của xe đẩy (chính là `CartPole-v1` của Gymnasium), để cả môi trường lẫn thuật toán đều chạy được ngay trên trang. Chính sách đơn giản hết mức: bốn trọng số, như hồi quy logistic.

```python title="REINFORCE giữ thăng bằng cây gậy"
import numpy as np


def buoc(s: np.ndarray, a: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """n xe song song. s: (n, 4) gồm vị trí, vận tốc, góc, tốc độ góc."""
    x, v, goc, w = s.T
    c, si = np.cos(goc), np.sin(goc)
    tam = (np.where(a == 1, 10.0, -10.0) + 0.05 * w**2 * si) / 1.1
    gia_goc = (9.8 * si - c * tam) / (0.5 * (4 / 3 - 0.1 * c**2 / 1.1))
    gia_xe = tam - 0.05 * gia_goc * c / 1.1
    s = s + 0.02 * np.stack([v, gia_xe, w, gia_goc], axis=1)
    s = s.round(6)  # bỏ sai số cuối, để máy nào chạy cũng ra cùng số
    return s, (abs(s[:, 0]) > 2.4) | (abs(s[:, 2]) > 0.2095)  # ra mép, ngã


def choi(theta: np.ndarray, n: int, rng) -> tuple[np.ndarray, ...]:
    s, song = rng.uniform(-0.05, 0.05, (n, 4)), np.ones(n, bool)
    S, A, M = [], [], []
    for _ in range(500):
        p = 1 / (1 + np.exp(-s @ theta))  # xác suất đẩy sang phải
        a = (rng.random(n) < p).astype(int)
        S.append(s), A.append(a), M.append(song)
        s, nga = buoc(s, a)
        song = song & ~nga
        if not song.any():
            break
    return np.array(S), np.array(A), np.array(M)  # (bước, ván, ...)


rng, theta = np.random.default_rng(0), np.zeros(4)
for vong in range(41):
    S, A, M = choi(theta, 20, rng)
    if vong % 10 == 0:
        print(f"sau {vong * 20:3d} ván: đứng {M.sum(0).mean():.0f} bước")
    G, sau = np.zeros(M.shape), 0.0
    for t in reversed(range(len(M))):  # tổng thưởng về sau
        sau = (1.0 + 0.99 * sau) * M[t]
        G[t] = sau
    moc = (G * M).sum(1, keepdims=True) / M.sum(1, keepdims=True).clip(1)
    p = 1 / (1 + np.exp(-S @ theta))
    log_pi = (A - p)[..., None] * S  # đạo hàm của log pi theo theta
    g = ((G - moc) * M)[..., None] * log_pi  # (bước, ván, 4)
    theta += 2.0 * g.sum((0, 1)) / M.sum()
    theta = theta.round(6)
print("trọng số (vị trí, vận tốc, góc, tốc độ góc):", theta.round(1))
```

```output
sau   0 ván: đứng 24 bước
sau 200 ván: đứng 198 bước
sau 400 ván: đứng 378 bước
sau 600 ván: đứng 409 bước
sau 800 ván: đứng 354 bước
trọng số (vị trí, vận tốc, góc, tốc độ góc): [-0.4  1.   3.7  6.6]
```

Từ chỗ đứng được 24 bước (chưa tới nửa giây), sau 800 ván xe giữ được gậy hơn 350 bước. Đường lên không thẳng: từ mốc 600 tới mốc 800 ván nó còn tụt xuống. Đó là tính nết chung của policy gradient, vì mỗi vòng chỉ học từ 20 ván rồi vứt đi.

Trọng số học được cũng đọc ra nghĩa: hai số lớn nhất là góc và tốc độ góc. Gậy nghiêng phải và đang đổ nhanh sang phải thì đẩy xe sang phải để đỡ. Không ai dạy máy điều đó, nó tự rút ra từ một phần thưởng duy nhất là "chưa ngã".

Mình cũng thử bỏ mốc ở bài này, chạy 60 hạt giống mỗi kiểu rồi lấy trung bình năm vòng cuối. Có mốc thì xe đứng được 378 bước, bỏ mốc thì 354. Kết quả cũng đều tay hơn: độ lệch chuẩn giữa các lần chạy là 32 bước so với 46 bước. Khác biệt không lớn, vì 20 ván mỗi vòng đã trung bình bớt nhiễu rồi. Nếu chỉ chạy 8 hạt giống thì chưa kết luận được gì: mình thử vài lần, lúc thì mốc thắng, lúc thì mốc thua.

### PPO, và chuyện gì xảy ra khi bỏ một dòng

Cùng trò chơi, giờ dùng mạng nơ-ron, có người chấm, GAE và sợi dây (6). Chạy hai kiểu: có `clip`, và không có.

```python no-run title="PPO trên CartPole-v1, có và không có clip"
import gymnasium as gym
import numpy as np
import torch
from torch import nn
from torch.distributions import Categorical

N, T, GAMMA, LAM = 8, 128, 0.99, 0.95  # 8 xe, mỗi vòng 128 bước


def mang(ra: int) -> nn.Module:
    return nn.Sequential(nn.Linear(4, 64), nn.Tanh(), nn.Linear(64, 64),
                         nn.Tanh(), nn.Linear(64, ra))


def thi(pi: nn.Module, so_van: int = 10) -> float:
    env, tong = gym.make("CartPole-v1"), 0.0
    for i in range(so_van):
        (s, _), xong = env.reset(seed=1000 + i), False
        while not xong:
            s, r, nga, het_gio, _ = env.step(
                int(pi(torch.tensor(s)).argmax()))
            xong, tong = nga or het_gio, tong + r
    return tong / so_van


def gae(R, V, D):  # công thức (5), D = 1 nếu ván dừng ở bước đó
    A, sau = torch.zeros(T, N), torch.zeros(N)
    for t in reversed(range(T)):
        bat_ngo = R[t] + GAMMA * (1 - D[t]) * V[t + 1] - V[t]
        sau = bat_ngo + GAMMA * LAM * (1 - D[t]) * sau
        A[t] = sau
    return A


def hoc(hat: int, eps: float, so_vong: int = 60) -> list[int]:
    torch.manual_seed(hat)
    pi, v, diem = mang(2), mang(1), []
    tham_so = [*pi.parameters(), *v.parameters()]
    toi_uu = torch.optim.Adam(tham_so, 1e-3)
    envs = [gym.make("CartPole-v1") for _ in range(N)]
    s = np.array([e.reset(seed=100 * hat + i)[0]
                  for i, e in enumerate(envs)])
    for vong in range(1, so_vong + 1):
        S, A = torch.zeros(T, N, 4), torch.zeros(T, N, dtype=torch.long)
        R, D, LOG, V = *torch.zeros(3, T, N), torch.zeros(T + 1, N)
        with torch.no_grad():
            for t in range(T):  # chơi và ghi lại
                S[t] = torch.tensor(s)
                xs = Categorical(logits=pi(S[t]))
                A[t] = xs.sample()
                LOG[t], V[t] = xs.log_prob(A[t]), v(S[t])[:, 0]
                for i, env in enumerate(envs):
                    s2, r, nga, het_gio, _ = env.step(int(A[t, i]))
                    if het_gio and not nga:  # hết giờ: tương lai vẫn còn
                        r += GAMMA * v(torch.tensor(s2)).item()
                    R[t, i], D[t, i] = r, nga or het_gio
                    s[i] = env.reset()[0] if nga or het_gio else s2
            V[T] = v(torch.tensor(s))[:, 0]
            LOI = gae(R, V, D)
            DICH = LOI + V[:T]
        kho = [x.flatten(0, 1) for x in (S, A, LOG, LOI, DICH)]
        for _ in range(6):  # học 6 lượt trên cùng dữ liệu
            for j in torch.randperm(N * T).split(256):
                s_, a_, log_cu, loi, dich = (x[j] for x in kho)
                loi = (loi - loi.mean()) / (loi.std() + 1e-8)
                xs = Categorical(logits=pi(s_))
                ti_le = (xs.log_prob(a_) - log_cu).exp()
                cat = ti_le.clamp(1 - eps, 1 + eps)  # sợi dây, (6)
                duoc = torch.min(ti_le * loi, cat * loi).mean()
                cham = (v(s_)[:, 0] - dich).pow(2).mean()
                loss = -duoc + 0.25 * cham - 0.01 * xs.entropy().mean()
                toi_uu.zero_grad()
                loss.backward()
                nn.utils.clip_grad_norm_(tham_so, 0.5)
                toi_uu.step()
        if vong % 10 == 0:
            diem.append(round(thi(pi)))
    return diem


print("điểm thi sau mỗi 10 vòng (10.240 bước), tối đa 500")
for ten, eps in (("có clip", 0.2), ("bỏ clip", float("inf"))):
    for hat in range(3):
        print(f"{ten}, hạt giống {hat}:", hoc(hat, eps))
```

```output
điểm thi sau mỗi 10 vòng (10.240 bước), tối đa 500
có clip, hạt giống 0: [261, 483, 464, 313, 500, 500]
có clip, hạt giống 1: [467, 459, 500, 500, 228, 500]
có clip, hạt giống 2: [437, 155, 314, 204, 500, 500]
bỏ clip, hạt giống 0: [473, 134, 500, 500, 500, 404]
bỏ clip, hạt giống 1: [155, 127, 313, 500, 115, 172]
bỏ clip, hạt giống 2: [454, 105, 425, 170, 245, 261]
```

Có `clip`, cả ba hạt giống kết thúc ở điểm tối đa. Bỏ `clip`, không hạt giống nào giữ được: có lúc lên 500 rồi lại rơi. So với DQN ở bài trước, PPO cũng nhảy ở nửa đầu, nhưng về cuối thì êm hơn hẳn.

Sợi dây còn quan trọng hơn khi bạn vắt dữ liệu kỹ hơn. Mình đổi 6 lượt học thành 20 lượt trên cùng dữ liệu rồi chạy hai hạt giống. Có `clip`, cả hai lên 500 từ vòng 20 và đứng yên ở đó. Bỏ `clip`, một hạt giống rơi xuống **9 bước** ở vòng 20 và không bao giờ gượng dậy. Khi chính sách đã hỏng thì dữ liệu nó tự thu về cũng hỏng, nên không có gì để học mà sửa. Học có giám sát không có cái vòng luẩn quẩn này, vì dữ liệu ở đó không do mô hình tạo ra.

### MCTS cho cờ ba ô

Bàn cờ $3 \times 3$ đủ nhỏ để xem máy nghĩ gì. X sắp đi, còn O đang dọa thắng ở ô 6:

```python title="Bốn bước của MCTS, không dùng mạng nơ-ron nào"
import math

import numpy as np

HANG = [(0, 1, 2), (3, 4, 5), (6, 7, 8), (0, 3, 6),
        (1, 4, 7), (2, 5, 8), (0, 4, 8), (2, 4, 6)]


def ket_qua(ban: tuple) -> int | None:
    """1 hoặc -1: bên đó thắng. 0: hòa. None: chưa xong."""
    for a, b, c in HANG:
        if ban[a] and ban[a] == ban[b] == ban[c]:
            return ban[a]
    return None if 0 in ban else 0


def trong(ban: tuple) -> list[int]:
    return [o for o in range(9) if ban[o] == 0]


def di(ban: tuple, o: int, ben: int) -> tuple:
    return ban[:o] + (ben,) + ban[o + 1:]


class Nut:
    def __init__(self, ban: tuple, ben: int) -> None:
        self.ban, self.ben = ban, ben      # ben: bên sắp đi
        self.con: dict[int, "Nut"] = {}
        self.n, self.w = 0, 0.0            # w: điểm của bên VỪA đi

    def uct(self, n_cha: int) -> float:
        return self.w / self.n + 1.4 * math.sqrt(math.log(n_cha) / self.n)


def nghi(ban: tuple, ben: int, so_lan: int, rng) -> Nut:
    goc = Nut(ban, ben)
    for _ in range(so_lan):
        nut, duong = goc, [goc]
        # 1. Chọn: mọi nước ở đây đều thử rồi thì đi theo UCT
        while nut.con and len(nut.con) == len(trong(nut.ban)):
            cha = nut
            nut = max(cha.con.values(), key=lambda c: c.uct(cha.n))
            duong.append(nut)
        # 2. Mở một nhánh mới, trừ khi ván đã xong
        if ket_qua(nut.ban) is None:
            chua = [o for o in trong(nut.ban) if o not in nut.con]
            o = int(rng.choice(chua))
            nut.con[o] = Nut(di(nut.ban, o, nut.ben), -nut.ben)
            nut = nut.con[o]
            duong.append(nut)
        # 3. Chơi bừa tới hết ván
        thu, luot = nut.ban, nut.ben
        while (kq := ket_qua(thu)) is None:
            thu = di(thu, int(rng.choice(trong(thu))), luot)
            luot = -luot
        # 4. Ghi kết quả ngược lên trên
        for x in duong:
            x.n += 1
            x.w -= kq * x.ben              # bên vừa đi là -x.ben
    return goc


rng = np.random.default_rng(0)
ban = (1, 0, -1,
       0, -1, 0,
       0, 0, 0)
for so_lan in (30, 300, 3000):
    goc = nghi(ban, 1, so_lan, rng)
    ghe = {o: c.n for o, c in sorted(goc.con.items())}
    print(f"nghĩ {so_lan:4d} lần, số lần ghé từng ô: {ghe}")


def van(nghi_x: int, nghi_o: int) -> int:
    ban, luot = (0,) * 9, 1
    while (kq := ket_qua(ban)) is None:
        so_lan = nghi_x if luot == 1 else nghi_o
        if so_lan:
            con = nghi(ban, luot, so_lan, rng).con
            o = max(con, key=lambda k: con[k].n)
        else:
            o = int(rng.choice(trong(ban)))
        ban, luot = di(ban, o, luot), -luot
    return kq


for ten, x, o in (("cả hai đi bừa", 0, 0), ("O nghĩ 200 lần", 0, 200),
                  ("cả hai nghĩ 200 lần", 200, 200)):
    kq = [van(x, o) for _ in range(20)]
    print(f"{ten:20s} X thắng {kq.count(1):2d}, hòa {kq.count(0):2d}, "
          f"O thắng {kq.count(-1):2d}")
```

```output
nghĩ   30 lần, số lần ghé từng ô: {1: 3, 3: 2, 5: 4, 6: 15, 7: 3, 8: 3}
nghĩ  300 lần, số lần ghé từng ô: {1: 15, 3: 20, 5: 16, 6: 222, 7: 15, 8: 12}
nghĩ 3000 lần, số lần ghé từng ô: {1: 19, 3: 33, 5: 28, 6: 2868, 7: 31, 8: 21}
cả hai đi bừa        X thắng 12, hòa  3, O thắng  5
O nghĩ 200 lần       X thắng  0, hòa  3, O thắng 17
cả hai nghĩ 200 lần  X thắng  4, hòa 16, O thắng  0
```

Càng nghĩ lâu, số lần ghé càng dồn vào ô 6, nước chặn duy nhất, dù không ai dạy máy khái niệm "chặn". Đi bừa thì ván nào cũng có thể thua, còn khi cả hai cùng nghĩ thì 16 trong 20 ván hòa. Tăng số lần nghĩ lên, tỉ lệ hòa còn cao hơn nữa: chơi khéo thì trò này không ai thắng ai, đúng như mọi đứa trẻ rồi cũng nhận ra.

## Bẫy thường gặp trong production

**1. Thưởng cỡ hàng nghìn, loss văng tung tóe.** Độ lớn của lợi thế nhân thẳng vào đạo hàm. Hầu hết mã PPO chuẩn hóa lợi thế trong từng lô về trung bình 0, độ lệch chuẩn 1, như dòng `loi = …` ở trên. Quên dòng đó thì phải dò lại tốc độ học mỗi khi đổi thang điểm.

**2. Chắc chắn quá sớm.** Sau vài trăm bước, chính sách dồn 99,9% xác suất vào một hành động và không bao giờ thử cái khác nữa. Hãy vẽ entropy theo thời gian. Nó phải giảm từ từ, không rơi thẳng đứng. Nếu rơi, tăng hệ số entropy hoặc giảm tốc độ học.

**3. Học quá nhiều lượt trên dữ liệu cũ.** `clip` chỉ làm đạo hàm bằng 0 với những mẫu đã đi quá, nó không kéo mẫu nào quay lại. Hãy đo thêm khoảng cách KL giữa chính sách mới và cũ sau mỗi lượt, vượt ngưỡng (thường 0,01 tới 0,03) thì dừng, đi thu dữ liệu mới.

**4. Thưởng phụ dắt máy đi lạc.** Đích ở xa quá nên bạn cho thêm điểm mỗi khi robot lại gần đích. Nó phát hiện ra cứ lại gần rồi lùi ra, lại gần rồi lùi ra thì được điểm mãi. Cách thêm thưởng phụ an toàn là $\gamma\, \Phi(s') - \Phi(s)$ với $\Phi$ là một hàm điểm của trạng thái: đi một vòng về chỗ cũ thì phần thưởng phụ tự triệt tiêu, nên cách chơi tốt nhất không đổi.

**5. So hai thuật toán bằng một lần chạy.** Khối code trên cho thấy cùng một cài đặt mà các hạt giống khác nhau tới mức nào. Chưa chạy đủ hạt giống thì đừng kết luận cái nào hơn.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "moc-am",
    "prompt": "Một hành động được 95 điểm, còn mức thường lệ ở trạng thái đó là 100. Sau khi cập nhật theo (4), xác suất của hành động này thay đổi ra sao?",
    "options": [
      { "text": "Tăng nhẹ, vì 95 vẫn là một số dương", "explanation": "Đó là chuyện xảy ra khi không có mốc. Có mốc thì hệ số nhân là $95 - 100 = -5$." },
      { "text": "Giảm, vì nó kém mức thường lệ 5 điểm", "explanation": "Đúng. Lợi thế âm nên xác suất bị đẩy xuống, dù điểm tuyệt đối trông rất cao.", "correct": true },
      { "text": "Không đổi, vì chưa có hành động khác để so", "explanation": "Mốc chính là đại diện cho mức thường lệ của các hành động, nên đã có cái để so." },
      { "text": "Tăng mạnh, vì 95 gần bằng 100", "explanation": "Gần bằng nhưng vẫn thấp hơn. Dấu của lợi thế quyết định chiều đẩy." }
    ]
  },
  {
    "id": "mach-lac",
    "prompt": "Vì sao có thể lấy đạo hàm của tổng thưởng dù phần thưởng do người dùng bấm like, không phải một công thức?",
    "options": [
      { "text": "Vì mạng chấm điểm học được đạo hàm của người dùng", "explanation": "REINFORCE thuần không có mạng chấm nào mà vẫn chạy." },
      { "text": "Vì số lượt like là số nguyên nên đạo hàm bằng 0", "explanation": "Nếu đạo hàm bằng 0 thì chẳng học được gì." },
      { "text": "Vì thư viện tự tính đạo hàm của mọi thứ trong chương trình", "explanation": "Thư viện chỉ đi ngược được qua các phép tính trong mạng, không đi qua người dùng." },
      { "text": "Vì đạo hàm chỉ đi qua xác suất của việc đã làm, còn điểm là trọng số", "explanation": "Đúng. Đó là mẹo $\\nabla \\pi = \\pi\\, \\nabla \\log \\pi$: chỉ cần biết đạo hàm của chính sách do mình viết.", "correct": true }
    ]
  },
  {
    "id": "clip-lam-gi",
    "prompt": "Một hành động tốt ($\\hat{A} > 0$) hiện có $\\rho = 1{,}35$ với $\\varepsilon = 0{,}2$. Mẫu này đóng góp gì vào đạo hàm?",
    "options": [
      { "text": "Bằng 0, nên không đẩy thêm", "explanation": "Đúng. $\\min(1{,}35 \\hat{A},\\ 1{,}2 \\hat{A}) = 1{,}2 \\hat{A}$ là hằng số theo $\\boldsymbol{\\theta}$, nên đạo hàm bằng 0.", "correct": true },
      { "text": "Âm, để kéo $\\rho$ về lại 1,2", "explanation": "Phần bị cắt là hằng số. Nó thôi đẩy chứ không kéo về." },
      { "text": "Dương, nhưng nhỏ đi 1,35 lần", "explanation": "Không có phép chia nào ở đây. Ra ngoài khoảng thì đóng góp mất hẳn." },
      { "text": "Dương như bình thường, vì hành động này tốt", "explanation": "Nó tốt thật, nhưng dữ liệu đã cũ. PPO cố ý không cho đi xa hơn dựa trên dữ liệu cũ." }
    ]
  },
  {
    "id": "chon-thuat-toan",
    "prompt": "Bạn điều khiển van nước nóng, góc mở là số thực từ 0 tới 90 độ. Chọn hướng nào là hợp lý nhất để bắt đầu?",
    "options": [
      { "text": "DQN, mỗi giá trị góc từ 0 tới 90 độ là một hành động", "explanation": "Số thực thì có vô số giá trị. Chia thô ra thì mất độ mịn, chia mịn thì có hàng nghìn hành động rời." },
      { "text": "Bảng Q với mỗi ô là một cặp nhiệt độ và góc", "explanation": "Cả hai đều là số thực nên bảng phình rất nhanh." },
      { "text": "Policy gradient, mạng trả về trung bình và độ rộng của góc", "explanation": "Đúng. Bốc góc từ phân phối chuẩn, tính $\\log \\pi$ của nó rồi học như thường. Bài tập bên dưới làm đúng việc này.", "correct": true },
      { "text": "Phân loại có giám sát với nhãn là góc đúng", "explanation": "Không ai cho sẵn góc đúng ở từng thời điểm, bạn chỉ biết nước ra nóng hay nguội." }
    ]
  }
]
```

### Bài tập

Rót sữa bao nhiêu mililít thì ngon nhất? Khách chấm $-(x - 37)^2 / 100$ điểm cho $x$ mililít, nhưng bạn không biết công thức này. Chính sách là phân phối chuẩn với trung bình $\mu$ và độ lệch chuẩn $\sigma$, bắt đầu từ $\mu = 60$, $\sigma = 10$. Hãy dùng (4) để học cả $\mu$ lẫn $\sigma$. Gợi ý: $\nabla_{\mu} \log \pi = (x - \mu) / \sigma^2$ và $\nabla_{\log \sigma} \log \pi = (x - \mu)^2 / \sigma^2 - 1$.

````solution
```python
import numpy as np

rng = np.random.default_rng(0)
mu, log_sigma = 60.0, np.log(10.0)
for vong in range(301):
    sigma = np.exp(log_sigma)
    x = rng.normal(mu, sigma, 50)  # rót thử 50 ly
    diem = -((x - 37) ** 2) / 100
    loi = diem - diem.mean()  # mốc là điểm trung bình của lô
    if vong % 100 == 0:
        print(f"vòng {vong:3d}: rót {mu:.1f} ± {sigma:.1f} ml, "
              f"điểm trung bình {diem.mean():.2f}")
    mu += 1.0 * (loi * (x - mu) / sigma**2).mean()
    log_sigma += 0.05 * (loi * ((x - mu) ** 2 / sigma**2 - 1)).mean()
```

```output
vòng   0: rót 60.0 ± 10.0 ml, điểm trung bình -6.73
vòng 100: rót 40.2 ± 1.9 ml, điểm trung bình -0.15
vòng 200: rót 37.5 ± 1.5 ml, điểm trung bình -0.02
vòng 300: rót 37.1 ± 1.2 ml, điểm trung bình -0.02
```

Máy tìm ra 37 ml chỉ nhờ điểm chấm. Độ lệch chuẩn cũng tự thu nhỏ: lúc đầu rót thử rất rộng, càng về sau càng chắc tay. Không ai phải viết quy tắc "khi nào thì bớt thử".
````

Luyện thêm có chấm tự động: [một bước policy gradient](/practice/buoc-policy-gradient), [tính GAE](/practice/tinh-gae) và [loss của PPO](/practice/loss-ppo). Tiếp theo là [mạng cho đồ thị](/lesson/mang-do-thi), khi dữ liệu là các mối quan hệ.
