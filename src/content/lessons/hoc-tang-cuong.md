## Trực giác

Bạn mới chuyển tới một khu lạ. Trưa nào cũng phải chọn chỗ ăn. Có một quán ăn rồi, cũng được. Hôm nay ăn lại quán đó cho chắc, hay thử quán bên cạnh, có thể ngon hơn mà cũng có thể dở tệ?

Chỉ ăn quán quen thì không bao giờ biết mình bỏ lỡ gì. Ngày nào cũng thử quán lạ thì toàn ăn dở. Và không ai đưa cho bạn đáp án: ăn xong bạn chỉ biết quán **mình đã chọn** ngon tới đâu, không biết các quán kia hôm nay thế nào.

Đó là điểm khác hẳn mọi bài trước. Ở học có giám sát, mỗi mẫu kèm một đáp án. Ở **học tăng cường** (reinforcement learning), chỉ có **điểm thưởng** cho việc đã làm. Khó hơn nữa, việc làm hôm nay còn đổi tình huống của ngày mai: người giao hàng rẽ nhầm một ngã tư thì mười phút sau mới biết mình muộn.

Bài này đi từ dễ tới khó: chọn quán ăn (không có ngày mai), rồi tìm đường trên bản đồ (có ngày mai), rồi thay cuốn sổ ghi điểm bằng một mạng nơ-ron.

```video
{
  "title": "Học Tăng Cường (Reinforcement Learning) là gì? Giải thích siêu dễ hiểu!",
  "source": "Gà AI",
  "youtubeId": "tFSvLbJCrq8",
  "searchQuery": "Gà AI Học Tăng Cường Reinforcement Learning là gì Giải thích siêu dễ hiểu",
  "length": "3:37",
  "lang": "vi",
  "note": "Học tăng cường là gì, kể trong chưa đầy bốn phút."
}
```

## Nền tảng toán học

### Máy đánh bạc nhiều tay: chọn mà không biết trước

Có $K$ lựa chọn, mỗi lựa chọn cho phần thưởng trung bình $\mu_a$ mà bạn không biết. Bài toán này tên là **bandit**. Ghi lại điểm trung bình của từng lựa chọn, mỗi lần thử thì nhích một chút:

$$
Q(a) \leftarrow Q(a) + \frac{1}{N(a)} \bigl( r - Q(a) \bigr)
\tag{1}
$$

- $Q(a)$: điểm trung bình hiện tại của lựa chọn $a$. $N(a)$: số lần đã chọn nó, tính cả lần này. $r$: phần thưởng vừa nhận.

Dáng của (1) sẽ theo ta suốt bài: *ước lượng mới = ước lượng cũ + một bước nhỏ × (thực tế − ước lượng cũ)*.

Thước đo của một chiến lược là **độ tiếc** (regret), tức phần thưởng đánh mất so với người biết trước tay nào tốt nhất:

$$
R_T = T \mu^{*} - \sum_{t=1}^{T} \mu_{a_t}
\tag{2}
$$

- $\mu^{*}$: phần thưởng trung bình của lựa chọn tốt nhất. $a_t$: lựa chọn ở lượt $t$. $T$: tổng số lượt.

Ba chiến lược hay gặp:

- **ε-greedy**: phần lớn thời gian chọn tay đang dẫn đầu, còn một tỉ lệ nhỏ $\varepsilon$ thì chọn bừa.
- **UCB**: chọn tay có *cận trên* cao nhất. Tay ít thử thì cận trên còn rộng, nên nó được thử thêm:

$$
a_t = \operatorname*{arg\,max}_{a} \left( Q(a) + c \sqrt{ \frac{\log t}{N(a)} } \right)
\tag{3}
$$

- **Thompson sampling**: giữ [niềm tin Beta](/lesson/suy-luan-bayes) về từng tay, mỗi lượt bốc một con số từ mỗi niềm tin rồi chọn số lớn nhất. Tay chưa chắc thì thỉnh thoảng bốc được số cao, nên được thử.

Trong (3), $c$ là hệ số tò mò, $\log t$ tăng rất chậm nên tay nào bị bỏ quên lâu quá cũng sẽ được ghé lại.

### Mỗi khách một gu: bandit có ngữ cảnh

Ba cách ở trên tìm *một* tấm ảnh tốt nhất cho mọi người. Nhưng ảnh sinh viên thích có thể là ảnh người đi làm lướt qua. Thay vì nhớ một con số trung bình cho mỗi tay, ta học cho mỗi tay một mô hình hồi quy đoán điểm thưởng từ **đặc trưng của khách**, rồi vẫn cộng thêm phần tò mò. Bản dùng hồi quy tuyến tính tên là **LinUCB**:

$$
a_t = \operatorname*{arg\,max}_{a} \left( \mathbf{x}^\top \mathbf{w}_a + c \sqrt{ \mathbf{x}^\top \mathbf{A}_a^{-1} \mathbf{x} } \right), \qquad \mathbf{A}_a = \mathbf{I} + \sum \mathbf{x} \mathbf{x}^\top
$$

- $\mathbf{x}$: $(d)$, đặc trưng của khách đang đứng trước mặt. $\mathbf{w}_a$: $(d)$, trọng số hồi quy ridge của tay $a$.
- $\mathbf{A}_a$: $(d \times d)$, cộng trên những khách đã được cho xem tay $a$. Kiểu khách nào tay $a$ chưa gặp nhiều thì căn bậc hai còn lớn, nên được thử thêm.

Gợi ý bài báo, chọn quảng cáo, chọn giờ gửi thông báo phần lớn là bài toán này.

### Khi việc hôm nay ảnh hưởng ngày mai

Giờ thêm **trạng thái**. Ở mỗi bước, máy thấy trạng thái $s$, chọn hành động $a$, nhận thưởng $r$ rồi rơi vào trạng thái mới $s'$. Bộ bốn này cùng luật chuyển trạng thái gọi là **MDP** (Markov decision process). "Markov" vì chỉ cần nhìn trạng thái hiện tại là đủ, giống [chuỗi Markov](/lesson/monte-carlo-va-chuoi-markov).

Thứ cần làm lớn không phải thưởng của một bước mà là **tổng thưởng về sau**, thưởng càng xa càng bị trừ bớt:

$$
G_t = r_{t+1} + \gamma\, r_{t+2} + \gamma^2\, r_{t+3} + \dots = r_{t+1} + \gamma\, G_{t+1}
\tag{4}
$$

- $\gamma$: hệ số chiết khấu, từ 0 tới 1. Với $\gamma = 0{,}9$ thì tầm nhìn cỡ $1 / (1 - \gamma) = 10$ bước, với $0{,}99$ là cỡ 100 bước.

### Phương trình Bellman

Gọi $Q^{*}(s, a)$ là tổng thưởng về sau nếu ở $s$ làm $a$, rồi từ đó làm *tốt nhất có thể*. Vế phải của (4) cho ngay một phương trình:

$$
Q^{*}(s, a) = \mathbb{E} \left[ r + \gamma \max_{a'} Q^{*}(s', a') \right]
\tag{5}
$$

- $s'$: trạng thái tới sau khi làm $a$ ở $s$. $a'$: các hành động có thể làm ở $s'$. Kỳ vọng lấy trên sự may rủi của môi trường.

Nói bằng lời: *giá trị ở đây bằng thưởng ngay lập tức cộng giá trị của chỗ tốt nhất đi tới được*. Bạn dò đường trên bản đồ cũng nghĩ vậy: từ ngã tư này về nhà mất bao lâu thì bằng một phút tới ngã tư kế bên cộng thời gian từ đó về nhà.

Biết luật chuyển trạng thái thì cứ áp (5) lặp đi lặp lại cho tới khi các con số đứng yên. Cách đó gọi là **value iteration**, một dạng [quy hoạch động](/lesson/tu-duy-thuat-toan).

### Q-learning: không biết luật thì đi thử

Thường thì không ai cho bạn luật. **Q-learning** cứ đi, thấy gì ghi nấy, và nhích con số trong sổ về phía vế phải của (5):

$$
Q(s, a) \leftarrow Q(s, a) + \alpha \Bigl[ \underbrace{ r + \gamma \max_{a'} Q(s', a') }_{\mathrm{target}} - Q(s, a) \Bigr]
\tag{6}
$$

- $\alpha$: tốc độ học. Phần trong ngoặc vuông tên là **TD error**: chênh lệch giữa điều vừa thấy và điều đang tin.
- Nếu $s'$ là điểm kết thúc thì bỏ hẳn phần $\gamma \max Q$, vì sau đó không còn gì nữa.

**SARSA** giống hệt, chỉ thay $\max_{a'} Q(s', a')$ bằng $Q(s', a')$ với $a'$ là hành động **sẽ làm thật**, kể cả khi nó là một cú chọn bừa. Khác biệt nhỏ này có hậu quả lớn, và bạn sẽ thấy nó trong code:

| | Q-learning | SARSA |
|---|---|---|
| Câu hỏi nó trả lời | Nếu từ đây làm toàn việc tốt nhất thì sao? | Nếu từ đây cứ làm như mình đang làm thì sao? |
| Học được từ kinh nghiệm của người khác | Được (off-policy) | Không (on-policy) |
| Lúc còn hay chọn bừa | Đi sát mép vực vì đường đó ngắn nhất | Né mép vực vì biết mình hay trượt chân |

### Sổ dày quá thì dùng mạng: DQN

Màn hình trò chơi có nhiều trạng thái hơn số hạt cát trên đời, không sổ nào chứa nổi. **DQN** thay cuốn sổ bằng mạng $Q_{\boldsymbol{\theta}}(s, a)$ và biến (6) thành một bài hồi quy:

$$
\mathcal{L} = \Bigl( r + \gamma\, (1 - d) \max_{a'} Q_{\bar{\boldsymbol{\theta}}}(s', a') - Q_{\boldsymbol{\theta}}(s, a) \Bigr)^2
\tag{7}
$$

- $\boldsymbol{\theta}$: trọng số đang học. $\bar{\boldsymbol{\theta}}$: bản sao cũ của trọng số. $d$: bằng 1 nếu $s'$ là điểm kết thúc, ngược lại bằng 0.

Làm thẳng thì nó đổ, vì hai lẽ, và DQN chữa từng cái:

- Các bước liền nhau giống hệt nhau, mạng học lệch theo đoạn đường vừa đi. Thuốc: cất mọi bước vào **replay buffer** rồi bốc ngẫu nhiên ra học.
- Đáp án trong (7) cũng do chính mạng tính ra, nên mỗi lần học thì đích lại chạy. Thuốc: tính đích bằng **target network**, bản sao $\bar{\boldsymbol{\theta}}$ chỉ cập nhật thật chậm.

## Trực quan hóa và video

![Hai hình. Trái: số lượt bấm đánh mất theo số khách, cách A/B test rồi chốt tăng thẳng tới 80 ở khách thứ 2.500 rồi đi ngang, cách thử 100 rồi chốt tăng đều tới gần 80, còn ε-greedy, Thompson và UCB cong dần xuống, dừng ở khoảng 57, 43 và 27. Phải: bản đồ có hồ ở hàng dưới cùng, Q-learning đi 9 bước sát mép hồ, SARSA đi 11 bước và cách hồ một hàng.](images/hoc-tang-cuong.svg)

Đường của người chơi tốt thì **cong**: học tới đâu, bớt sai tới đó. Đường thẳng nghĩa là lỗi lầm lặp lại đều đặn, không rút ra được gì.

**Tự thử:** một ván có bốn bước với thưởng lần lượt là −1, −1, −1, 10. Tính $G_0$ khi $\gamma = 1$, khi $\gamma = 0{,}9$ và khi $\gamma = 0{,}5$. Với $\gamma = 0{,}5$, máy có còn muốn đi tới chỗ có 10 điểm không?

````solution
- $\gamma = 1$: $-1 - 1 - 1 + 10 = 7$.
- $\gamma = 0{,}9$: $-1 - 0{,}9 - 0{,}81 + 0{,}729 \cdot 10 = 4{,}58$.
- $\gamma = 0{,}5$: $-1 - 0{,}5 - 0{,}25 + 0{,}125 \cdot 10 = -0{,}5$.

Với $\gamma = 0{,}5$, 10 điểm ở xa bốn bước chỉ còn đáng 1,25 điểm, không bù nổi công đi. Nếu được phép đứng yên và nhận 0 điểm thì máy sẽ chọn đứng yên. Chiết khấu quá mạnh làm máy thiển cận.
````

```video
{
  "title": "Multi-Armed Bandit : Data Science Concepts",
  "source": "ritvikmath",
  "youtubeId": "e3L4VocZnnQ",
  "searchQuery": "ritvikmath Multi-Armed Bandit Data Science Concepts",
  "length": "11:44",
  "lang": "en",
  "note": "Bandit và độ tiếc, giảng bằng chuyện chọn nhà hàng."
}
```

```video
{
  "title": "Bản Chất Thực Sự Của AI Tự Học | Reinforcement Learning",
  "source": "Học Giải Thuật Cùng HPN",
  "youtubeId": "cUx5MU42QS8",
  "searchQuery": "Học Giải Thuật Cùng HPN Bản Chất Thực Sự Của AI Tự Học Reinforcement Learning",
  "length": "39:23",
  "lang": "vi",
  "note": "Bản chất của học tăng cường, có Bellman và Q-learning."
}
```

```video
{
  "title": "Q-Learning từ A-Z: Cách áp dụng vào Gridworld 5x5 (Python)  | Reinforcement Learning cho người mới",
  "source": "Gà AI",
  "youtubeId": "voeDYZuDjlU",
  "searchQuery": "Gà AI Q-Learning từ A-Z Cách áp dụng vào Gridworld 5x5 Python Reinforcement Learning cho người mới",
  "length": "11:29",
  "lang": "vi",
  "note": "Q-learning trên bản đồ 5 × 5, viết bằng Python."
}
```

```video
{
  "title": "Deep Q-Networks Explained!",
  "source": "CodeEmporium",
  "youtubeId": "x83WmvbRa2I",
  "searchQuery": "CodeEmporium Deep Q-Networks Explained",
  "length": "10:51",
  "lang": "en",
  "note": "DQN: replay buffer và target network để làm gì."
}
```

## Code thực hành

### Năm tấm ảnh bìa, 5.000 khách

Shop có năm tấm ảnh bìa cho một quảng cáo. Mỗi khách ghé, máy chọn một tấm, khách bấm hoặc không. Tỉ lệ bấm thật là con số mà máy không biết:

```python title="Sáu cách chọn, đo bằng số lượt bấm đánh mất"
import numpy as np

rng = np.random.default_rng(0)
P = np.array([0.04, 0.05, 0.05, 0.06, 0.09])  # tỉ lệ bấm thật
T, LAN = 5000, 200  # 5.000 khách, chạy song song 200 lần rồi lấy trung bình
CO = (LAN, len(P))


def tb(n: np.ndarray, s: np.ndarray) -> np.ndarray:
    return s / np.maximum(n, 1)  # số lượt bấm chia số lượt hiện


def ab_test(n, s, t):  # 2.500 khách đầu chia đều, sau đó chốt một tấm
    return np.full(LAN, t % 5) if t < T // 2 else tb(n, s).argmax(1)


def tham_lam(n, s, t):  # thử mỗi tấm 20 lần rồi luôn chọn tấm dẫn đầu
    return np.full(LAN, t % 5) if t < 100 else tb(n, s).argmax(1)


def eps_greedy(n, s, t):
    bua = rng.random(LAN) < 0.1
    return np.where(bua, rng.integers(0, 5, LAN),
                    (tb(n, s) + 1e-9 * rng.random(CO)).argmax(1))


def ucb(c: float):
    def chon(n, s, t):  # công thức (3), tấm chưa thử được ưu tiên
        them = c * np.sqrt(np.log(t + 1) / np.maximum(n, 1))
        return np.where(n == 0, np.inf, tb(n, s) + them).argmax(1)
    return chon


def thompson(n, s, t):  # niềm tin Beta(1 + số bấm, 1 + số không bấm)
    return rng.beta(1 + s, 1 + n - s).argmax(1)


for ten, chon in {"A/B rồi chốt": ab_test, "tham lam": tham_lam,
                  "eps-greedy 10%": eps_greedy,
                  "UCB, c = 1,41": ucb(2**0.5), "UCB, c = 0,2": ucb(0.2),
                  "Thompson": thompson}.items():
    n, s, tiec, i = np.zeros(CO), np.zeros(CO), 0.0, np.arange(LAN)
    for t in range(T):
        a = chon(n, s, t)
        n[i, a] += 1
        s[i, a] += rng.random(LAN) < P[a]
        tiec += (P.max() - P[a]).mean()  # công thức (2)
    print(f"{ten:15s} mất {tiec:5.1f} lượt bấm, "
          f"tấm tốt nhất được hiện {n[:, 4].mean() / T:.0%}")
```

```output
A/B rồi chốt    mất  80.7 lượt bấm, tấm tốt nhất được hiện 60%
tham lam        mất  75.9 lượt bấm, tấm tốt nhất được hiện 57%
eps-greedy 10%  mất  52.6 lượt bấm, tấm tốt nhất được hiện 71%
UCB, c = 1,41   mất 133.9 lượt bấm, tấm tốt nhất được hiện 32%
UCB, c = 0,2    mất  29.6 lượt bấm, tấm tốt nhất được hiện 84%
Thompson        mất  43.6 lượt bấm, tấm tốt nhất được hiện 77%
```

Bảng này có ba điều đáng nhớ:

- **A/B test rồi chốt** gần như lần nào cũng chốt đúng, nhưng học phí đắt: 2.000 trong 2.500 khách đầu phải xem tấm không tốt nhất. **Tham lam** thì rẻ hơn ở khúc đầu, đổi lại cứ 10 lần chạy thì 4 lần nó chốt nhầm và không bao giờ sửa.
- **UCB** với hệ số chép từ sách ($c = \sqrt{2} \approx 1{,}41$) tệ nhất bảng. Hệ số đó dành cho phần thưởng trải đều từ 0 tới 1. Ở đây tỉ lệ bấm chỉ quanh 5%, nên phần cộng thêm lớn hơn hẳn điểm thật, máy cứ thử lung tung mãi. Hạ $c$ xuống 0,2 thì nó thành tốt nhất, nhưng muốn hạ cho đúng bạn phải biết trước tỉ lệ bấm cỡ nào.
- **Thompson** không có nút nào để vặn mà vẫn đứng nhì. Khi phần thưởng là có hoặc không, đây là lựa chọn mặc định hợp lý.

### Hai kiểu khách, một tấm ảnh chung

Sinh viên thích ảnh thứ nhất, người đi làm thích ảnh thứ hai. Tính gộp thì ba ảnh hấp dẫn gần như nhau, nên UCB thường không có gì để học:

```python title="UCB không nhìn khách, LinUCB có nhìn"
import numpy as np

rng = np.random.default_rng(0)
KHACH, ANH = 6000, 3
# Khả năng bấm. Hàng 0: sinh viên, hàng 1: người đi làm
P = np.array([[0.12, 0.04, 0.07],
              [0.03, 0.11, 0.07]])
nhom = (rng.random(KHACH) < 0.5).astype(int)
x = np.c_[1 - nhom, nhom].astype(float)          # (6000, 2)
may_rui = rng.random((KHACH, ANH))               # chung cho mọi cách chọn


def bam(t: int, a: int) -> bool:
    return bool(may_rui[t, a] < P[nhom[t], a])


def ucb(c: float = 0.5) -> int:
    n, tong = np.ones(ANH), np.zeros(ANH)
    for t in range(KHACH):
        diem = tong / n + c * np.sqrt(np.log(t + 2) / n)
        a = int(np.argmax(diem.round(9)))
        n[a] += 1
        tong[a] += bam(t, a)
    return int(tong.sum())


def lin_ucb(c: float = 0.5) -> int:
    A = np.stack([np.eye(2)] * ANH)              # (3, 2, 2)
    b = np.zeros((ANH, 2))                       # (3, 2)
    duoc = 0
    for t in range(KHACH):
        nghich = np.linalg.inv(A)
        w = np.einsum("aij,aj->ai", nghich, b)   # một hồi quy cho mỗi ảnh
        rong = np.sqrt(np.einsum("i,aij,j->a", x[t], nghich, x[t]))
        a = int(np.argmax((w @ x[t] + c * rong).round(9)))
        r = bam(t, a)
        A[a] += np.outer(x[t], x[t])
        b[a] += r * x[t]
        duoc += r
    return duoc


bua = rng.integers(0, ANH, KHACH)
tot_nhat = P.argmax(axis=1)                      # ảnh hợp nhất của mỗi nhóm
print("chọn bừa:          ", sum(bam(t, bua[t]) for t in range(KHACH)))
print("UCB:               ", ucb())
print("LinUCB:            ", lin_ucb())
print("biết trước tất cả: ",
      sum(bam(t, tot_nhat[nhom[t]]) for t in range(KHACH)))
```

```output
chọn bừa:           460
UCB:                451
LinUCB:             706
biết trước tất cả:  718
```

UCB không hơn chọn bừa, vì nó tìm một thứ không tồn tại: tấm ảnh tốt nhất *cho mọi người*. LinUCB gần chạm mức của người biết trước. Đặc trưng ở đây chỉ là "thuộc nhóm nào", còn trong thực tế là tuổi, giờ, thiết bị, lịch sử xem.

### Giao bánh ven hồ

Bản đồ 4 × 8: xe xuất phát ở `S`, phải tới `D`, ở giữa là hồ `~`. Mỗi bước tốn 1 điểm, lao xuống hồ thì mất 50 điểm và hết ván. Máy không được xem bản đồ, chỉ biết mình đang ở ô nào.

```python title="Q-learning và SARSA trên cùng một bản đồ"
import numpy as np

BAN_DO = ["........",
          "........",
          "........",
          "S~~~~~~D"]
CAO, RONG, S = 4, 8, 3 * 8
DI, MUI = [(-1, 0), (0, 1), (1, 0), (0, -1)], "↑→↓←"


def buoc(s: int, a: int) -> tuple[int, float, bool]:
    y = min(max(s // RONG + DI[a][0], 0), CAO - 1)
    x = min(max(s % RONG + DI[a][1], 0), RONG - 1)
    o = BAN_DO[y][x]
    return y * RONG + x, -50.0 if o == "~" else -1.0, o in "~D"


def hoc(sarsa: bool, hat: int, so_van: int = 800):
    rng, Q = np.random.default_rng(hat), np.zeros((CAO * RONG, 4))
    tong = []

    def chon(s: int) -> int:  # 10% thì đi bừa
        return int(rng.integers(4) if rng.random() < 0.1 else Q[s].argmax())

    for _ in range(so_van):
        s, a, diem, xong = S, chon(S), 0.0, False
        while not xong and diem > -300:
            s2, r, xong = buoc(s, a)
            a2 = chon(s2)
            sau = Q[s2, a2] if sarsa else Q[s2].max()
            dich = r if xong else r + sau  # gamma = 1
            Q[s, a] += 0.1 * (dich - Q[s, a])  # công thức (6)
            s, a, diem = s2, a2, diem + r
        tong.append(diem)
    return Q, np.array(tong[-200:])


def ve(Q: np.ndarray) -> str:
    o, s = [list(h) for h in BAN_DO], S
    for _ in range(30):  # hết đi bừa, chỉ theo mũi tên tốt nhất
        a = int(Q[s].argmax())
        o[s // RONG][s % RONG] = MUI[a]
        s, _, xong = buoc(s, a)
        if xong:
            break
    return "\n".join("".join(h) for h in o)


for ten, sarsa in (("Q-learning", False), ("SARSA", True)):
    kq = [hoc(sarsa, hat) for hat in range(20)]
    diem = np.concatenate([d for _, d in kq])
    print(f"{ten}: lúc vẫn còn 10% đi bừa, trung bình {diem.mean():.1f} "
          f"điểm, rơi xuống hồ {(diem < -49).mean():.0%} số ván")
    print(ve(kq[0][0]))
```

```output
Q-learning: lúc vẫn còn 10% đi bừa, trung bình -17.3 điểm, rơi xuống hồ 16% số ván
........
........
→→→→→→→↓
↑~~~~~~D
SARSA: lúc vẫn còn 10% đi bừa, trung bình -14.2 điểm, rơi xuống hồ 4% số ván
........
→→→→→→→↓
↑......↓
↑~~~~~~D
```

Cùng luật chơi, cùng mức đi bừa, vậy mà ra hai con đường khác nhau. Q-learning tìm được đường ngắn nhất, 9 bước, sát mép hồ. Nó luôn hỏi "từ đây đi toàn bước tốt nhất thì sao", nên không thấy mép hồ có gì đáng sợ. Trong lúc còn 10% đi bừa, cứ sáu ván thì nó rơi xuống hồ một ván. SARSA tính cả những lần trượt chân của chính mình nên lùi ra xa một hàng: tốn thêm 2 bước, chỉ rơi 4% số ván.

Không bên nào đúng hơn bên nào. Nếu lúc dùng thật bạn tắt hẳn đi bừa, đường của Q-learning tốt hơn. Nếu ngoài đời bánh xe vẫn có lúc trượt, hãy cho chuyện trượt vào ngay trong môi trường tập, hoặc dùng cách của SARSA.

Cũng nên để ý: máy chưa bao giờ được xem bản đồ. Nó biết có hồ vì đã rơi xuống hàng chục lần trong 800 ván. Trong mô phỏng thì không sao. Ngoài đời, mỗi lần rơi là một chiếc xe.

### DQN giữ thăng bằng cây gậy

[Gymnasium](https://gymnasium.farama.org/) là thư viện môi trường thử nghiệm quen thuộc nhất. Trò `CartPole-v1`: một cây gậy dựng trên xe đẩy, máy chỉ được đẩy trái hoặc phải, giữ được mỗi bước thì cộng 1 điểm, tối đa 500.

```python no-run title="DQN với replay buffer và target network"
import copy

import gymnasium as gym
import numpy as np
import torch
import torch.nn.functional as F
from torch import nn

KHO = 20_000


def thi(q: nn.Module, so_van: int = 10) -> float:
    env, tong = gym.make("CartPole-v1"), 0.0
    for i in range(so_van):  # lúc thi thì không đi bừa
        (s, _), xong = env.reset(seed=1000 + i), False
        while not xong:
            s, r, nga, het_gio, _ = env.step(
                int(q(torch.tensor(s)).argmax()))
            xong, tong = nga or het_gio, tong + r
    return tong / so_van


def hoc(hat: int, so_buoc: int = 30_000) -> list[float]:
    torch.manual_seed(hat)
    rng, env = np.random.default_rng(hat), gym.make("CartPole-v1")
    q = nn.Sequential(nn.Linear(4, 128), nn.ReLU(), nn.Linear(128, 128),
                      nn.ReLU(), nn.Linear(128, 2))
    q_cham = copy.deepcopy(q)  # target network
    toi_uu = torch.optim.AdamW(q.parameters(), 3e-4, amsgrad=True)
    S, S2 = torch.zeros(KHO, 4), torch.zeros(KHO, 4)
    A, R, D = torch.zeros(KHO, dtype=torch.long), *torch.zeros(2, KHO)
    (s, _), diem = env.reset(seed=hat), []
    for b in range(1, so_buoc + 1):
        eps = 0.02 + 0.9 * np.exp(-b / 2500)  # đi bừa ít dần
        a = (int(rng.integers(2)) if rng.random() < eps
             else int(q(torch.tensor(s)).argmax()))
        s2, r, nga, het_gio, _ = env.step(a)
        i = b % KHO  # ghi đè lên kinh nghiệm cũ nhất
        S[i], A[i], R[i], S2[i] = torch.tensor(s), a, r, torch.tensor(s2)
        D[i] = float(nga)  # hết giờ KHÔNG phải là kết thúc thật
        s = env.reset()[0] if nga or het_gio else s2
        if b <= 200:
            continue
        j = torch.randint(1, min(b, KHO), (128,))  # bốc 128 bước bất kỳ
        with torch.no_grad():  # công thức (7)
            dich = R[j] + 0.99 * (1 - D[j]) * q_cham(S2[j]).max(1).values
        doan = q(S[j]).gather(1, A[j][:, None])[:, 0]
        loss = F.smooth_l1_loss(doan, dich)
        toi_uu.zero_grad()
        loss.backward()
        toi_uu.step()
        with torch.no_grad():  # bản sao đuổi theo thật chậm
            for p, p_cham in zip(q.parameters(), q_cham.parameters()):
                p_cham.lerp_(p, 0.005)
        if b % 5000 == 0:
            diem.append(thi(q))
    return diem


print("điểm thi sau mỗi 5.000 bước, tối đa 500")
for hat in range(3):
    print(f"hạt giống {hat}:", [round(d) for d in hoc(hat)])
```

```output
điểm thi sau mỗi 5.000 bước, tối đa 500
hạt giống 0: [261, 197, 206, 500, 272, 500]
hạt giống 1: [254, 500, 191, 500, 128, 132]
hạt giống 2: [261, 251, 151, 141, 198, 237]
```

Đây là kết quả thật của ba lần chạy đầu tiên, mình không chọn lần đẹp để khoe. Máy có học: đẩy bừa thì gậy chỉ đứng được hơn 20 bước, còn ở đây lúc nào cũng trên 120. Nhưng điểm lên xuống như tàu lượn. Hạt giống 1 đạt tối đa ở bước 20.000, rồi 5.000 bước sau tụt còn 128. Hạt giống 2 chưa lần nào chạm 500.

Có hai lý do. Đích trong (7) do chính mạng tính ra nên cứ chạy theo mạng. Và phép `max` hay chọn trúng hành động đang bị chấm **quá cao**, nên sai số dồn về một phía. Cách sửa thứ hai có tên là Double DQN: một mạng chọn hành động, mạng kia chấm. Mình thử rồi, trên trò này không thấy khá hơn.

Vì vậy người làm thật luôn thi định kỳ và **giữ lại bản có điểm thi cao nhất**, không lấy bản cuối cùng. Bài sau có một thuật toán chơi đúng trò này êm hơn hẳn.

## Bẫy thường gặp trong production

**1. Thưởng sai thì máy học đúng thứ bạn thưởng.** Thưởng cho robot hút bụi theo lượng bụi hút được, nó sẽ đổ bụi ra rồi hút lại. Thưởng cho hệ gợi ý theo số phút xem, nó sẽ đẩy nội dung gây nghiện. Tên của bệnh này là **reward hacking**. Hãy xem tận mắt máy làm gì để được điểm cao, đừng chỉ nhìn điểm.

**2. Quên cắt đuôi ở bước cuối.** Trong (6) và (7), nếu $s'$ là điểm kết thúc mà vẫn cộng $\gamma \max Q(s', \cdot)$, máy sẽ tưởng sau khi chết còn điểm. Lỗi ngược lại cũng hay gặp: hết giờ mà ghi là kết thúc thật, máy tưởng giữ thăng bằng tới giây cuối là một thất bại. Gymnasium tách hai trường hợp này thành `terminated` và `truncated` chính vì vậy.

**3. Khoe kết quả của một hạt giống.** Cùng code, cùng dữ liệu, chỉ đổi số ngẫu nhiên ban đầu là điểm có thể khác hẳn. Báo cáo ít nhất năm hạt giống, kèm khoảng dao động, và giữ lại bản có điểm thi tốt nhất trong lúc học.

**4. Cho máy học thử trên khách thật.** Mỗi lần "đi bừa" là một khách nhận gợi ý dở. Hãy giới hạn phần lưu lượng được thử, chặn trước các lựa chọn nguy hiểm, và ghi lại **xác suất** đã dùng để chọn. Thiếu xác suất đó thì sau này không thể tính ngược xem một chính sách khác sẽ ra sao.

**5. Dùng học tăng cường khi không cần.** Nếu lựa chọn hôm nay không ảnh hưởng ngày mai thì bandit là đủ. Nếu có sẵn đáp án đúng cho từng mẫu thì hãy dùng học có giám sát. Phần lớn hệ thống quảng cáo và gợi ý ngoài đời dừng ở mức bandit có thêm thông tin về khách (contextual bandit).

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "tham-lam",
    "prompt": "Một bandit \"tham lam\" thử mỗi lựa chọn 20 lần rồi từ đó luôn chọn tay dẫn đầu. Trong thí nghiệm của bài, 4 trong 10 lần chạy nó kẹt mãi ở một tay không tốt nhất. Vì sao?",
    "options": [
      { "text": "Cách cập nhật điểm trung bình cộng dồn sai số theo thời gian", "explanation": "Trung bình được tính đúng. Vấn đề là nó không còn được cập nhật cho những tay không được chọn nữa." },
      { "text": "Tay tốt nhất xui lúc đầu thì không còn cơ hội sửa tiếng oan", "explanation": "Đúng. 20 lần thử là quá ít để phân biệt tỉ lệ 6% với 9%, mà không thử thêm thì sai lầm ban đầu tồn tại mãi.", "correct": true },
      { "text": "Phần thưởng chỉ là 0 hoặc 1 nên không so được với nhau", "explanation": "Thưởng 0 hoặc 1 vẫn học được, chỉ cần tiếp tục thử một chút." },
      { "text": "Số lượt quá nhiều làm điểm của các tay bằng nhau dần", "explanation": "Càng nhiều lượt càng có cơ hội sửa, nếu chiến lược còn chịu thử." }
    ]
  },
  {
    "id": "mep-vuc",
    "prompt": "Cùng đi bừa 10%, Q-learning rơi xuống hồ nhiều hơn SARSA, dù đường nó vẽ ra ngắn hơn. Giải thích nào đúng?",
    "options": [
      { "text": "Q-learning học chậm hơn, nên sau 800 ván vẫn còn nhiều lỗi", "explanation": "Cả hai đều đã học xong. Đường của Q-learning là đường ngắn nhất." },
      { "text": "SARSA được cộng thêm điểm thưởng mỗi khi đi xa mép hồ", "explanation": "Hai thuật toán nhận đúng một luật thưởng." },
      { "text": "SARSA tự giảm tỉ lệ đi bừa mỗi khi đứng cạnh mép hồ", "explanation": "Cả hai đi bừa 10% như nhau." },
      { "text": "Q-learning coi như sau đó toàn đi đúng, SARSA tính cả lúc trượt", "explanation": "Đúng. Nếu lúc chạy thật vẫn còn đi bừa thì cách nghĩ của SARSA hợp hơn. Nếu tắt hẳn đi bừa thì đường của Q-learning tốt hơn.", "correct": true }
    ]
  },
  {
    "id": "cat-duoi",
    "prompt": "Robot học đứng thăng bằng, mỗi ván tối đa 500 bước. Code ghi mọi ván hết giờ là \"kết thúc\". Hậu quả là gì?",
    "options": [
      { "text": "Máy bị dạy rằng đứng vững tới bước 500 thì về sau bằng 0 điểm", "explanation": "Đúng. Các trạng thái đẹp ở cuối ván bị hạ giá oan, và việc hạ giá đó lan ngược về các trạng thái trước.", "correct": true },
      { "text": "Không sao cả, vì ván nào rồi cũng phải dừng ở một lúc nào đó", "explanation": "Dừng vì hết giờ khác với dừng vì ngã. Ở trường hợp đầu, tương lai vẫn còn điểm." },
      { "text": "Máy sẽ cố ngã sớm để khỏi phải đứng đủ 500 bước", "explanation": "Ngã sớm vẫn bị ít điểm hơn, nên máy không cố ngã, nó chỉ đánh giá sai giá trị." },
      { "text": "Replay buffer đầy nhanh hơn vì có thêm nhiều ván ngắn", "explanation": "Buffer ghi đè lên bước cũ nhất, không liên quan tới cách ghi kết thúc." }
    ]
  },
  {
    "id": "chon-cong-cu",
    "prompt": "Shop muốn chọn mẫu tiêu đề thư khuyến mãi, 8 mẫu, gửi mỗi ngày 2.000 thư, mỗi thư độc lập. Nên dùng gì?",
    "options": [
      { "text": "DQN với trạng thái là lịch sử mở thư", "explanation": "Thư này không làm đổi tình huống của thư sau, nên không cần tới trạng thái và tổng thưởng về sau." },
      { "text": "A/B test chia đều 8 mẫu trong ba tháng", "explanation": "Vẫn ra đáp án, nhưng suốt ba tháng có tới bảy phần tám số thư dùng mẫu không tốt nhất." },
      { "text": "Bandit, ví dụ Thompson sampling", "explanation": "Đúng. Mỗi thư là một lần chọn độc lập, và lưu lượng tự dồn dần về mẫu tốt trong lúc vẫn còn thử.", "correct": true },
      { "text": "Phân loại có giám sát với nhãn là mẫu đúng", "explanation": "Không ai biết \"mẫu đúng\" của từng người, bạn chỉ biết họ có mở mẫu đã gửi hay không." }
    ]
  },
  {
    "id": "tit-bao-hai-nhom",
    "prompt": "Trang báo có hai nhóm độc giả thích hai kiểu tít khác hẳn nhau. UCB chạy cả tháng mà số lượt bấm không hơn chọn bừa. Nên làm gì?",
    "options": [
      { "text": "Tăng hệ số tò mò $c$ thật lớn để thuật toán thử mọi kiểu tít nhiều hơn nữa.", "explanation": "Thử nhiều hơn chỉ làm nó giống chọn bừa hơn. Vấn đề là nó không biết đang phục vụ ai." },
      { "text": "Đưa đặc trưng của độc giả vào, để thuật toán học kiểu tít nào hợp với nhóm nào.", "explanation": "Đó là bandit có ngữ cảnh. Tính gộp thì hai kiểu tít ngang nhau nên không có gì để học, tách theo người đọc thì chênh lệch hiện ra.", "correct": true },
      { "text": "Đặt $c = 0$ để thuật toán bám chắc lấy kiểu tít đang dẫn đầu ngay từ sớm.", "explanation": "Nó sẽ bám vào một kiểu tít mà một nửa độc giả không thích, và không bao giờ thử lại." },
      { "text": "Cứ chạy thêm vài tháng, đủ lượt thì UCB luôn tìm ra kiểu tít tốt nhất.", "explanation": "UCB tìm kiểu tít tốt nhất *tính chung*. Ở đây không có kiểu nào tốt chung cả, nên chạy lâu hơn cũng vậy." }
    ]
  }
]
```

### Bài tập

Một ván chơi cho dãy thưởng $r_1, \dots, r_n$. Viết `tong_ve_sau(thuong, gamma)` trả về $G_0, G_1, \dots, G_{n-1}$ theo công thức (4) chỉ bằng **một** lần duyệt. Rồi thêm trường hợp ván bị cắt vì hết giờ: lúc đó phải cộng thêm giá trị ước lượng của trạng thái cuối.

````solution
```python
def tong_ve_sau(thuong: list[float], gamma: float,
                gia_tri_cuoi: float = 0.0) -> list[float]:
    ra, sau = [], gia_tri_cuoi  # ngã thật: 0, hết giờ: V của chỗ cuối
    for r in reversed(thuong):  # đi ngược từ cuối ván
        sau = r + gamma * sau
        ra.append(sau)
    return ra[::-1]


print([round(g, 3) for g in tong_ve_sau([-1, -1, -1, 10], 0.9)])
print([round(g, 3) for g in tong_ve_sau([1, 1, 1], 0.99)])
print([round(g, 3) for g in tong_ve_sau([1, 1, 1], 0.99, 100)])
```

```output
[4.58, 6.2, 8.0, 10.0]
[2.97, 1.99, 1.0]
[100.0, 100.0, 100.0]
```

Đi xuôi thì mỗi $G_t$ phải cộng lại cả đoạn sau, tốn $n^2$ phép tính. Đi ngược thì mỗi bước dùng lại kết quả của bước sau nó. Hai dòng cuối cho thấy vì sao phải phân biệt ngã và hết giờ: cùng ba bước đứng vững, một bên đáng 3 điểm, một bên đáng 100 điểm.
````

Luyện thêm có chấm tự động: [chọn tay bằng UCB](/practice/chon-tay-ucb), [value iteration](/practice/vong-lap-gia-tri) và [Q-learning từ nhật ký](/practice/q-learning-tu-nhat-ky). Tiếp theo là [policy gradient](/lesson/policy-gradient): bỏ luôn cuốn sổ điểm, dạy thẳng cách hành động.
