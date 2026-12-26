## Trực giác

Sau nhà có một cái ao méo mó. Làm sao biết ao rộng bao nhiêu mà không cần đo? Căng dây thành một hình vuông 10 mét trùm lên ao, nhắm mắt ném 1.000 viên sỏi vào hình vuông, rồi đếm số viên rơi tõm xuống nước. Có 380 viên thì ao rộng chừng 38 mét vuông.

Đó là toàn bộ ý tưởng của **Monte Carlo**, cái tên mượn từ một sòng bạc nổi tiếng: *không tính được thì mô phỏng thật nhiều lần rồi đếm*.

Nhưng có những thứ không ném sỏi được. Ở [bài suy luận Bayes](/lesson/suy-luan-bayes) có những posterior mà ta chỉ so được "chỗ này cao gấp đôi chỗ kia", còn tổng bằng bao nhiêu thì chịu. Lúc đó ta thả một người đi lang thang trên bản đồ: chỗ nào cao thì nán lại lâu, chỗ nào thấp thì đi qua nhanh. Đi đủ lâu, rồi xem người ấy ở mỗi nơi bao nhiêu phần thời gian. Con đường lang thang đó là một **chuỗi Markov** (Markov chain), và cả cách làm có tên là **MCMC** (Markov chain Monte Carlo).

Hai ý này có mặt khắp nơi: dự báo doanh thu bằng mô phỏng, xếp hạng trang web, học tăng cường, và cả việc LLM rút từng token.

```video
{
  "title": "Phương pháp Monte Carlo",
  "source": "Hoang Long Ngo",
  "youtubeId": "JZJedQEUUFg",
  "searchQuery": "Hoang Long Ngo Phu o ng pha p Monte Carlo",
  "length": "17:05",
  "lang": "vi",
  "note": "Phương pháp Monte Carlo giảng từ đầu bằng tiếng Việt."
}
```

## Nền tảng toán học

### Ném sỏi, viết thành công thức

Muốn biết trung bình của $f(X)$ khi $X$ theo phân phối $p$, hãy rút $n$ mẫu rồi lấy trung bình cộng:

$$
\mathbb{E}_p[f(X)] \approx \hat{\mu} = \frac{1}{n} \sum_{i=1}^{n} f(x_i), \qquad x_i \sim p
\tag{1}
$$

$$
\mathrm{SE}(\hat{\mu}) = \frac{\sigma_f}{\sqrt{n}}
\tag{2}
$$

- $x_i$: mẫu thứ $i$, có thể là một số, một vector, hay cả một tháng buôn bán. $f$: đổi mẫu đó thành một con số.
- $\sigma_f$: độ lệch chuẩn của $f(X)$. $\mathrm{SE}$: [sai số chuẩn](/lesson/thong-ke-suy-luan) của ước lượng.

Muốn biết một **xác suất** thì cho $f$ bằng 1 khi chuyện đó xảy ra và bằng 0 khi không, giống hệt việc đếm sỏi rơi xuống nước.

Công thức (2) có một tin xấu và một tin tốt. Tin xấu: muốn chính xác gấp 10 thì phải mô phỏng gấp 100. Tin tốt: trong công thức **không có số chiều**. Bài toán có 1 biến hay 1.000 biến thì sai số vẫn giảm theo $\sqrt{n}$. Chia lưới thì ngược lại: mỗi chiều 10 ô thì 8 chiều đã cần một trăm triệu ô.

### Chuyện hiếm: ném có chủ đích

Sạp bánh trung bình bán 450 ổ một tháng. Khả năng có tháng chỉ bán được 350 ổ trở xuống là bao nhiêu? Cỡ nửa phần triệu. Mô phỏng 100.000 tháng thì gần như chắc chắn không gặp lần nào, và bạn sẽ báo cáo con số 0 rất sai.

Mẹo là rút mẫu từ một phân phối khác, $q$, nơi chuyện hiếm xảy ra thường xuyên, rồi **trừ hao** bằng trọng số. Đó là **lấy mẫu theo độ quan trọng** (importance sampling):

$$
\mathbb{E}_p[f(X)] = \mathbb{E}_q\!\left[ f(X)\, w(X) \right], \qquad w(x) = \frac{p(x)}{q(x)}
\tag{3}
$$

- $p$: phân phối thật. $q$: phân phối ta tự chọn để rút mẫu, phải lớn hơn 0 ở mọi nơi $p f$ khác 0. $w(x)$: trọng số, một con số dương.

Chọn $q$ dở thì vài mẫu ôm hết trọng số, còn lại gần như vô ích. Con số để phát hiện là **cỡ mẫu hiệu dụng**:

$$
n_{\mathrm{eff}} = \frac{\bigl( \sum_i w_i \bigr)^2}{\sum_i w_i^2}
\tag{4}
$$

- $w_i = w(x_i)$. Mọi trọng số bằng nhau thì $n_{\mathrm{eff}} = n$, một mẫu ôm hết thì $n_{\mathrm{eff}} = 1$.

Tỉ số $p/q$ này sẽ gặp lại khi học tăng cường: đánh giá một chính sách mới bằng dữ liệu của chính sách cũ.

### Chuỗi Markov: tương lai chỉ cần biết hiện tại

Một ứng dụng đặt đồ ăn chia khách thành ba nhóm. Sau mỗi tháng, khách chuyển nhóm theo bảng sau:

| Tháng này | Tháng sau hay mua | thỉnh thoảng | bỏ quên |
|---|---|---|---|
| hay mua | 80% | 15% | 5% |
| thỉnh thoảng | 30% | 50% | 20% |
| bỏ quên | 5% | 10% | 85% |

Muốn đoán tháng sau, chỉ cần biết tháng này khách ở nhóm nào, không cần biết mấy tháng trước. Tính chất đó gọi là **tính Markov**. Ghi bảng thành ma trận $\mathbf{P}$, ghi tỉ lệ khách ở ba nhóm thành vector $\boldsymbol{\pi}_t$, thì sang tháng chỉ là một phép nhân:

$$
\boldsymbol{\pi}_{t+1}^\top = \boldsymbol{\pi}_t^\top \mathbf{P}
\tag{5}
$$

- $\mathbf{P}$: $(m \times m)$, $m$ là số trạng thái, mỗi hàng cộng lại bằng 1. $\boldsymbol{\pi}_t$: $(m)$, các tỉ lệ cộng lại bằng 1.

Nhân mãi thì điều kỳ lạ xảy ra: dù lúc đầu toàn khách hay mua hay toàn khách bỏ quên, tỉ lệ đều trôi về **cùng một chỗ** rồi đứng yên. Chỗ đó là **phân phối dừng** (stationary distribution):

$$
\boldsymbol{\pi}^\top = \boldsymbol{\pi}^\top \mathbf{P}
\tag{6}
$$

- $\boldsymbol{\pi}$: $(m)$. Đây chính là [vector riêng](/lesson/bien-doi-tuyen-tinh-va-eigenvector) của $\mathbf{P}^\top$ ứng với trị riêng 1.

Điều này đúng khi từ nhóm nào cũng có đường đi tới mọi nhóm khác và chuỗi không chạy vòng tròn đều đặn. **PageRank** của Google thuở đầu cũng là (6): coi người lướt web là một chuỗi Markov, trang nào người ấy ghé nhiều về lâu dài thì xếp cao.

### Khi chỉ thấy cái bóng của chuỗi

Bạn ở trong phòng cả ngày, không nhìn thấy trời, chỉ thấy bạn cùng phòng đi về có cầm ô hay không. Nắng mưa là một chuỗi Markov **bị giấu**, còn cái ô là dấu vết của nó. Mô hình này tên là **hidden Markov model** (HMM). Ngoài bảng chuyển $\mathbf{P}$, nó cần thêm bảng dấu vết $\mathbf{E}$: ngày mưa cầm ô 90%, ngày nắng cầm ô 20%.

Thấy *ô, ô, không, ô* thì mấy hôm qua trời **nhiều khả năng nhất** ra sao? Thử mọi cách thì có $m^n$ cách. Quy hoạch động chỉ cần nhớ, cho mỗi trạng thái $j$, xác suất của con đường tốt nhất kết thúc ở đó:

$$
\delta_t(j) = E_{j,\, o_t} \cdot \max_{i}\; \delta_{t-1}(i)\, P_{ij}
$$

- $\delta_t$: $(m)$. $P_{ij}$: xác suất đi từ $i$ sang $j$. $o_t$: dấu vết của ngày $t$. $E_{j,\, o_t}$: xác suất thấy dấu vết đó khi trời là $j$.

Nhớ kèm "đường tốt nhất đi từ đâu tới", rồi lần ngược từ ngày cuối là ra cả chuỗi. Đây là **thuật toán Viterbi**, chỉ tốn khoảng $n m^2$ phép tính. Nhận dạng giọng nói chạy bằng nó suốt mấy chục năm, và nhiều hệ [gán nhãn từng từ](/lesson/bert-va-hugging-face) vẫn dùng nó ở bước cuối. Bạn sẽ tự viết nó ở [bài tập đoán thời tiết từ cái ô](/practice/doan-thoi-tiet-tu-cai-o).

### Đi ngược lại: có đích trước, dựng chuỗi sau

Phố có 10 ngã tư, mỗi ngã tư có một số trẻ con khác nhau. Người bán kem muốn thời gian đứng ở mỗi ngã tư **tỉ lệ** với số trẻ ở đó, nhưng chỉ nhìn thấy ngã tư mình đang đứng và ngã tư ngay bên cạnh. Có một quy tắc đơn giản đến khó tin:

1. Tung đồng xu chọn nhìn sang trái hay sang phải.
2. Bên đó đông trẻ hơn thì đi sang.
3. Bên đó vắng hơn thì chỉ đi sang với xác suất bằng tỉ số giữa hai bên. Không đi thì đứng lại thêm một lượt.

Đây là thuật toán **Metropolis**. Viết cho một phân phối đích $p$ bất kỳ, ta đề xuất chỗ mới $x'$ quanh chỗ cũ $x$ rồi nhận nó với xác suất:

$$
\alpha(x \to x') = \min\!\left( 1,\; \frac{p(x')}{p(x)} \right)
\tag{7}
$$

- $x, x'$: chỗ đang đứng và chỗ được đề xuất, cùng shape. Cách đề xuất phải công bằng: từ $x$ sang $x'$ dễ như từ $x'$ về $x$.

Để ý tỉ số trong (7): nếu $p$ là một posterior thì mẫu số khó tính của [công thức Bayes](/lesson/suy-luan-bayes) **bị triệt tiêu**. Ta chỉ cần biết chỗ này cao gấp mấy lần chỗ kia.

Vì sao quy tắc này đúng? Giả sử $p(x') \ge p(x)$ và mỗi bên được đề xuất với xác suất $\tfrac{1}{2}$. Dòng người đi từ $x$ sang $x'$ và dòng đi ngược lại là:

$$
p(x) \cdot \tfrac{1}{2} \cdot 1 \;=\; p(x') \cdot \tfrac{1}{2} \cdot \frac{p(x)}{p(x')}
\tag{8}
$$

Hai dòng bằng nhau, nên khi thời gian đã chia đúng theo $p$ thì nó không đổi nữa. $p$ chính là phân phối dừng của chuỗi.

### Đi bao lâu thì đủ?

Ba việc phải làm với mọi chuỗi:

- **Bỏ đoạn đầu** (burn-in), vì chỗ xuất phát do ta chọn bừa.
- **Tính cỡ mẫu hiệu dụng**, vì hai bước liền nhau thường đứng sát nhau, không phải hai mẫu độc lập.
- **Chạy vài chuỗi từ những chỗ xa nhau** rồi xem chúng có kể cùng một câu chuyện không.

$$
n_{\mathrm{eff}} = \frac{n}{1 + 2 \sum_{k \ge 1} \rho_k},
\qquad
\hat{R} = \sqrt{ \frac{ \frac{n - 1}{n} W + B }{ W } }
\tag{9}
$$

- $\rho_k$: [tự tương quan](/lesson/chuoi-thoi-gian) của chuỗi ở độ trễ $k$, từ −1 tới 1. $n$: số bước mỗi chuỗi.
- $W$: trung bình các phương sai *bên trong* từng chuỗi. $B$: phương sai *giữa* các trung bình của từng chuỗi. Mọi chuỗi đã hòa vào nhau thì $\hat{R}$ sát 1. Người ta thường đòi $\hat{R} \le 1{,}01$.

Với mô hình có hàng trăm tham số, đi lang thang mò mẫm thì quá chậm. Các thư viện như PyMC, Stan hay NumPyro dùng thêm gradient để biết nên đi hướng nào, giống thả viên bi lăn trong lòng chảo. Cách đó có tên **Hamiltonian Monte Carlo**, và cũng vẫn kiểm tra bằng đúng hai con số ở (9).

### Cùng bước đi đó, nhưng để tìm chỗ tốt nhất: tôi luyện mô phỏng

Người giao hàng phải ghé 40 địa chỉ rồi về kho. Số lộ trình khác nhau là một con số có 47 chữ số, không thể thử hết. Đi từng bước nhỏ, chỉ nhận bước nào làm đường ngắn hơn, thì mau chóng kẹt ở một lộ trình tàm tạm.

Metropolis cho ta một lối thoát: thỉnh thoảng nhận cả bước *xấu hơn*. Coi độ dài lộ trình $E$ là độ cao, và lấy mẫu từ phân phối tỉ lệ với $e^{-E/T}$. Khi đó một bước làm đường dài thêm $\Delta E$ được nhận với xác suất:

$$
P(\mathrm{accept}) = \min\left( 1,\; e^{-\Delta E / T} \right)
$$

- $\Delta E$: độ dài mới trừ độ dài cũ. Âm thì luôn nhận. $T > 0$: **nhiệt độ**, một con số.

$T$ lớn thì gần như bước nào cũng nhận, ta đi lang thang khắp nơi. $T$ sát 0 thì chỉ nhận bước tốt. **Tôi luyện mô phỏng** (simulated annealing) bắt đầu nóng rồi nguội dần, giống người thợ rèn: nguội từ từ thì tinh thể kịp xếp ngay ngắn. Đây cũng là chữ [temperature](/lesson/llm-va-fine-tuning) mà bạn chỉnh khi gọi LLM: nóng thì viết phóng túng, nguội thì chọn từ chắc ăn nhất.

## Trực quan hóa và video

![Bên trái, sai số theo số điểm phải tính, trên thang log. Với 1 chiều, chia lưới rơi rất nhanh, bỏ xa Monte Carlo. Với 8 chiều, đường chia lưới gần như nằm ngang ở trên cùng, còn Monte Carlo dốc xuống y như lúc 1 chiều. Bên phải, ba đường đi của Metropolis trong 1.000 bước: bước 0,05 bò chậm từ dưới lên, bước 1 rung đều trong dải 95% của posterior, bước 12 đứng yên từng đoạn dài như bậc thang.](/images/monte-carlo-va-chuoi-markov.svg)

**Tự thử:**

1. Bạn mô phỏng 2.500 lần, sai số chuẩn là 2%. Muốn còn 0,5% thì cần bao nhiêu lần?
2. Người bán kem đang ở ngã tư có 12 trẻ, đồng xu chọn bên phải, bên đó có 9 trẻ. Xác suất đi sang là bao nhiêu? Nếu bên đó có 20 trẻ thì sao?
3. Một khách *hay mua* ở tháng này. Tính xác suất khách ấy *bỏ quên* sau đúng hai tháng.

````solution title="Đáp án phần Tự thử"
**Câu 1.** Sai số giảm 4 lần thì số mẫu tăng $4^2 = 16$ lần: 40.000 lần.

**Câu 2.** $9 / 12 = 75\%$. Bên có 20 trẻ thì chắc chắn đi sang.

**Câu 3.** Cộng qua ba khả năng của tháng giữa: $0{,}80 \cdot 0{,}05 + 0{,}15 \cdot 0{,}20 + 0{,}05 \cdot 0{,}85 = 11{,}25\%$. Đây là một ô của ma trận $\mathbf{P}^2$.
````

```video
{
  "title": "Monte Carlo Simulation",
  "source": "MarbleScience",
  "youtubeId": "7ESK5SaP-bc",
  "searchQuery": "MarbleScience Monte Carlo Simulation",
  "length": "10:06",
  "lang": "en",
  "note": "Monte Carlo qua mô phỏng dịch bệnh và nhiều ví dụ vẽ rất đẹp."
}
```

```video
{
  "title": "Chuỗi Markov là gì? Vì sao một hệ chỉ nhớ hiện tại lại quên được quá khứ?",
  "source": "Chill cùng Toán",
  "youtubeId": "PGS8VNkLO3E",
  "searchQuery": "Chill cùng Toán Chuo i Markov la gi Vi sao mo t he chi nho hie n ta i la i que n đu o c qua khu",
  "length": "10:17",
  "lang": "vi",
  "note": "Vì sao chuỗi chỉ nhớ hiện tại lại quên được điểm xuất phát."
}
```

```video
{
  "title": "Markov Chains Clearly Explained! Part - 1",
  "source": "Normalized Nerd",
  "youtubeId": "i3AkTO9HLXo",
  "searchQuery": "Normalized Nerd Markov Chains Clearly Explained Part - 1",
  "length": "9:24",
  "lang": "en",
  "note": "Chuỗi Markov và phân phối dừng, từng bước một."
}
```

```video
{
  "title": "Metropolis - Hastings : Data Science Concepts",
  "source": "ritvikmath",
  "youtubeId": "yCv2N7wGDCw",
  "searchQuery": "ritvikmath Metropolis - Hastings Data Science Concepts",
  "length": "18:15",
  "lang": "en",
  "note": "Metropolis–Hastings: từng bước của thuật toán và vì sao nó đúng."
}
```

```video
{
  "title": "Simulated Annealing Visualization: Solving Travelling Salesman Problem",
  "source": "ComputationalScientist",
  "youtubeId": "NPE3zncXA5s",
  "searchQuery": "ComputationalScientist Simulated Annealing Visualization Solving Travelling Salesman Problem",
  "length": "3:00",
  "lang": "en",
  "note": "Xem tận mắt một lộ trình rối như tơ vò gỡ dần ra khi nhiệt độ hạ xuống."
}
```

## Code thực hành

### Một triệu tháng buôn bán

Sạp bánh lấy 16 ổ mỗi ngày, vốn 10 nghìn, bán 25 nghìn, tiền chỗ 60 nghìn một ngày. Ngày mưa thì khách vắng hẳn. Không có công thức nào cho "xác suất tháng này lãi dưới 3 triệu", nhưng mô phỏng thì chỉ vài dòng:

```python title="Mô phỏng, luôn kèm sai số"
import numpy as np

rng = np.random.default_rng(0)


def mot_thang(n: int) -> np.ndarray:
    """Lãi của n tháng giả lập, đơn vị triệu đồng."""
    mua = rng.random((n, 30)) < 0.3  # cứ mười ngày thì ba ngày mưa
    khach = rng.poisson(np.where(mua, 9, 17))
    lai_ngay = 25 * np.minimum(khach, 16) - 10 * 16 - 60
    return lai_ngay.sum(axis=1) / 1000


for n in (100, 10_000, 1_000_000):
    kem = mot_thang(n) < 3.0  # f bằng 1 khi chuyện đó xảy ra
    print(f"{n:9,d} tháng: xác suất lãi dưới 3 triệu {kem.mean():.2%}, "
          f"sai số chuẩn {kem.std() / n**0.5:.2%}")
```

```output
      100 tháng: xác suất lãi dưới 3 triệu 30.00%, sai số chuẩn 4.58%
   10,000 tháng: xác suất lãi dưới 3 triệu 31.92%, sai số chuẩn 0.47%
1,000,000 tháng: xác suất lãi dưới 3 triệu 31.79%, sai số chuẩn 0.05%
```

Số tháng tăng 100 lần, sai số giảm đúng 10 lần. Với 100 tháng, con số có thể lệch tới chín điểm phần trăm, nên đừng bao giờ báo kết quả mô phỏng mà không kèm sai số.

### Bắt một chuyện nửa phần triệu

```python title="Công thức (3): rút từ nơi khác rồi trừ hao"
import numpy as np
from scipy import stats

rng = np.random.default_rng(0)
n = 100_000
that, gia = stats.poisson(450), stats.poisson(350)  # p và q

tho = rng.poisson(450, n) <= 350
print("đếm thẳng:       ", tho.mean())

x = rng.poisson(350, n)  # ở đây, chuyện hiếm xảy ra một nửa số lần
w = np.exp(that.logpmf(x) - gia.logpmf(x))
u = w * (x <= 350)
print(f"có trọng số:      {u.mean():.3e} ± {u.std() / n**0.5:.0e}")
print(f"đáp án chính xác: {that.cdf(350):.3e}")
```

```output
đếm thẳng:        0.0
có trọng số:      5.515e-07 ± 4e-09
đáp án chính xác: 5.486e-07
```

Cùng 100.000 lần rút, một bên không thấy gì, một bên đúng tới hai chữ số. Ngân hàng tính rủi ro và kỹ sư tính khả năng hỏng của cầu cũng dùng mẹo này.

### Khách hàng trôi về đâu?

```python title="Ba cách tìm phân phối dừng"
import numpy as np

P = np.array([[0.80, 0.15, 0.05],  # hay mua
              [0.30, 0.50, 0.20],  # thỉnh thoảng
              [0.05, 0.10, 0.85]])  # bỏ quên

for ten, pi in (("toàn khách hay mua", [1.0, 0.0, 0.0]),
                ("toàn khách bỏ quên", [0.0, 0.0, 1.0])):
    print(ten)
    pi = np.array(pi)
    for thang in range(1, 25):
        pi = pi @ P  # công thức (5)
        if thang in (1, 6, 24):
            print(f"   sau {thang:2d} tháng:", pi.round(3))

tri, vec = np.linalg.eig(P.T)  # công thức (6)
v = vec[:, tri.real.argmax()].real
print("vector riêng:", (v / v.sum()).round(3), " trị riêng:",
      tri.real.round(2))

rng = np.random.default_rng(0)  # theo chân một khách trong 100.000 tháng
moc, cho, dem = P.cumsum(axis=1), 0, np.zeros(3)
for u in rng.random(100_000):
    cho = int(np.searchsorted(moc[cho], u))
    dem[cho] += 1
print("một khách đi mãi:", (dem / dem.sum()).round(3))
```

```output
toàn khách hay mua
   sau  1 tháng: [0.8  0.15 0.05]
   sau  6 tháng: [0.5   0.212 0.288]
   sau 24 tháng: [0.401 0.2   0.399]
toàn khách bỏ quên
   sau  1 tháng: [0.05 0.1  0.85]
   sau  6 tháng: [0.288 0.185 0.527]
   sau 24 tháng: [0.399 0.2   0.402]
vector riêng: [0.4 0.2 0.4]  trị riêng: [0.37 0.78 1.  ]
một khách đi mãi: [0.399 0.201 0.4  ]
```

Trị riêng lớn thứ hai, 0,78, cho biết chuỗi quên quá khứ nhanh cỡ nào: mỗi tháng, phần lệch so với phân phối dừng còn lại chừng 78%. Với người làm sản phẩm, bảng này còn trả lời được câu "nếu kéo được thêm 5% khách bỏ quên quay lại mỗi tháng thì về lâu dài được gì?": sửa hàng thứ ba rồi tính lại.

### Xe kem trên phố

```python title="Metropolis trong tám dòng"
import numpy as np

rng = np.random.default_rng(0)
tre = np.array([3, 5, 8, 12, 20, 14, 9, 6, 2, 1])  # số trẻ mỗi ngã tư
cho, dem = 0, np.zeros(10)
for _ in range(200_000):
    moi = cho + (1 if rng.random() < 0.5 else -1)
    if 0 <= moi < 10 and rng.random() < tre[moi] / tre[cho]:
        cho = moi  # công thức (7), ra ngoài phố thì đứng lại
    dem[cho] += 1  # đứng lại cũng được tính thêm một lượt

print("thời gian đứng:", (dem / dem.sum()).round(2))
print("tỉ lệ số trẻ:  ", (tre / tre.sum()).round(2))
```

```output
thời gian đứng: [0.04 0.06 0.1  0.15 0.25 0.18 0.11 0.07 0.02 0.01]
tỉ lệ số trẻ:   [0.04 0.06 0.1  0.15 0.25 0.18 0.11 0.08 0.02 0.01]
```

Người bán kem không bao giờ biết cả phố có 80 đứa trẻ, vậy mà thời gian chia vẫn khớp tới từng phần trăm.

### Posterior không có công thức

Bạn ghi lại 12 ngày: nhiệt độ, và hôm đó kem có bán hết không. Dùng [hồi quy logistic](/lesson/hoi-quy-logistic-va-cross-entropy) nhưng giữ cả posterior của hai tham số. Với 12 điểm dữ liệu, một con số duy nhất cho hệ số là quá tự tin.

```python title="Bốn chuỗi, ba cỡ bước, hai con số kiểm tra"
import numpy as np

nhiet = np.array([24, 26, 27, 28, 29, 30, 30, 31, 32, 33, 34, 35])
het = np.array([0, 0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 1])
x = (nhiet - 30) / 3  # dời gốc và co lại cho dễ đi


def log_post(t: np.ndarray) -> float:
    """Log của prior N(0, 2,5) nhân likelihood, chưa chia mẫu số."""
    z = t[0] + t[1] * x
    return float(np.sum(het * z - np.logaddexp(0, z)) - t @ t / 12.5)


def di(bat_dau: tuple, buoc: float, n: int, rng) -> np.ndarray:
    t, ra = np.array(bat_dau, float), np.empty((n, 2))
    cao = log_post(t)
    for i in range(n):
        moi = t + buoc * rng.normal(size=2)
        cao_moi = log_post(moi)
        if np.log(rng.random()) < cao_moi - cao:  # (7) trên thang log
            t, cao = moi, cao_moi
        ra[i] = t
    return ra


def r_mu(c: np.ndarray) -> float:
    """R-hat của công thức (9). c: (số chuỗi, số bước)."""
    n, W = c.shape[1], c.var(axis=1, ddof=1).mean()
    B = c.mean(axis=1).var(ddof=1)
    return float(np.sqrt(((n - 1) / n * W + B) / W))


def co_mau(c: np.ndarray) -> float:
    """Cỡ mẫu hiệu dụng: cộng tự tương quan tới khi nó gần bằng 0."""
    tong = 0.0
    for y in c - c.mean(axis=1, keepdims=True):
        tu, k = 1.0, 1
        while (r := y[:-k] @ y[k:] / (y @ y)) > 0.05:
            tu, k = tu + 2 * r, k + 1
        tong += len(y) / tu
    return tong


rng = np.random.default_rng(0)
GOC = [(-4, -4), (4, -4), (-4, 4), (4, 4)]  # bốn chỗ xuất phát xa nhau
for buoc in (0.05, 1.0, 12.0):
    c = np.stack([di(g, buoc, 5000, rng)[1000:] for g in GOC])
    doc = c[:, :, 1]  # hệ số của nhiệt độ
    nhan = np.mean(np.diff(doc, axis=1) != 0)
    print(f"bước {buoc:5.2f}: nhận {nhan:3.0%}, R-hat {r_mu(doc):.2f}, "
          f"cỡ mẫu hiệu dụng {co_mau(doc):5.0f} / {doc.size}")
    if buoc == 1.0:
        tot = c.reshape(-1, 2)

lech = tot[:, 1]
print(f"\nhệ số của nhiệt độ: trung bình {lech.mean():.2f}, "
      f"95% trong [{np.quantile(lech, 0.025):.2f}, "
      f"{np.quantile(lech, 0.975):.2f}]")
p33 = 1 / (1 + np.exp(-(tot[:, 0] + tot[:, 1] * (33 - 30) / 3)))
print(f"trời 33 độ, khả năng bán hết: trung bình {p33.mean():.0%}, "
      f"95% trong [{np.quantile(p33, 0.025):.0%}, "
      f"{np.quantile(p33, 0.975):.0%}]")
```

```output
bước  0.05: nhận 97%, R-hat 1.10, cỡ mẫu hiệu dụng    31 / 16000
bước  1.00: nhận 46%, R-hat 1.00, cỡ mẫu hiệu dụng  1626 / 16000
bước 12.00: nhận  1%, R-hat 1.01, cỡ mẫu hiệu dụng    88 / 16000

hệ số của nhiệt độ: trung bình 1.86, 95% trong [0.31, 3.84]
trời 33 độ, khả năng bán hết: trung bình 82%, 95% trong [45%, 99%]
```

Bước quá nhỏ: hầu như lần nào cũng được nhận, nghe tưởng tốt, nhưng 16.000 bước chỉ đáng giá vài chục mẫu và bốn chuỗi chưa gặp được nhau. Bước quá lớn: cứ nhảy ra chỗ vô lý rồi bị từ chối. Bước vừa phải nhận khoảng một nửa số lần. Với vài tham số thì tỉ lệ nhận 25% tới 50% là vùng dễ chịu.

Dòng cuối là thứ mô hình thường không cho bạn: trời 33 độ thì *có lẽ* bán hết, nhưng với 12 ngày dữ liệu, khả năng ấy còn nằm trong một khoảng rất rộng.

### Bốn mươi địa chỉ, một người giao hàng

Mỗi bước, lật ngược một đoạn của lộ trình. Chỉ hai chặng ở hai đầu đoạn đó thay đổi, nên tính $\Delta E$ rất rẻ:

```python title="Tôi luyện mô phỏng cho lộ trình giao hàng"
import math

import numpy as np

rng = np.random.default_rng(1)
SO_CHO = 40
cho = 10 * rng.random((SO_CHO, 2))                 # tọa độ, tính bằng km
D = np.linalg.norm(cho[:, None] - cho[None], axis=2).tolist()


def dai(duong: list[int]) -> float:
    return sum(D[a][b] for a, b in zip(duong, duong[1:] + duong[:1]))


def toi(nong: float, nguoi: float, seed: int) -> float:
    rng, so_buoc = np.random.default_rng(seed), 30_000
    duong = rng.permutation(SO_CHO).tolist()
    cap = np.sort(rng.integers(0, SO_CHO, (so_buoc, 2)), axis=1).tolist()
    may_rui = rng.random(so_buoc).tolist()
    for b, (i, j) in enumerate(cap):
        if j - i in (0, SO_CHO - 1):
            continue                       # lật như vậy không đổi gì
        T = nong * (nguoi / nong) ** (b / so_buoc)
        truoc, dau = duong[i - 1], duong[i]
        cuoi, sau = duong[j], duong[(j + 1) % SO_CHO]
        them = (D[truoc][cuoi] + D[dau][sau]
                - D[truoc][dau] - D[cuoi][sau])
        if them < 0 or may_rui[b] < math.exp(-them / T):
            duong[i:j + 1] = duong[i:j + 1][::-1]
    return dai(duong)


con, tham = set(range(1, SO_CHO)), [0]
while con:                                         # luôn tới chỗ gần nhất
    tham.append(min(con, key=lambda c: D[tham[-1]][c]))
    con.remove(tham[-1])
print(f"đi theo thứ tự đơn: {dai(list(range(SO_CHO))):.1f} km")
print(f"luôn tới chỗ gần nhất: {dai(tham):.1f} km")
for ten, nong, nguoi in (("lạnh từ đầu", 0.001, 0.001),
                         ("nóng mãi", 1.0, 1.0),
                         ("nguội dần", 3.0, 0.01)):
    km = [toi(nong, nguoi, seed) for seed in range(5)]
    print(f"{ten:12s} năm lần chạy: từ {min(km):.1f} tới {max(km):.1f} km")
```

```output
đi theo thứ tự đơn: 224.8 km
luôn tới chỗ gần nhất: 58.4 km
lạnh từ đầu  năm lần chạy: từ 46.5 tới 53.3 km
nóng mãi     năm lần chạy: từ 72.5 tới 75.2 km
nguội dần    năm lần chạy: từ 46.5 tới 47.3 km
```

Lạnh từ đầu thì có lần may, có lần kẹt ở lộ trình dài hơn gần 7 km. Nóng mãi thì không bao giờ chịu ổn định. Nguội dần thì lần nào cũng ra gần như cùng một đáp số. Bài toán thật có hàng nghìn địa chỉ, giờ giao và tải trọng xe, lúc đó hãy dùng thư viện như OR-Tools, nhưng ý tưởng "chấp nhận xấu đi một chút để thoát ra" vẫn còn nguyên trong đó.

## Bẫy thường gặp trong production

### Không gặp lần nào không có nghĩa là không thể

Mô phỏng 3.000 lần, hệ thống không sập lần nào. Đừng viết "xác suất sập bằng 0". Có một quy tắc bỏ túi: không thấy trong $n$ lần thì xác suất thật vẫn có thể lên tới khoảng $3/n$, ở đây là một phần nghìn. Quy tắc này là lời giải của phương trình $(1 - p)^n = 5\%$.

### Chuỗi kẹt ở một ngọn đồi

```python title="R-hat đẹp mà vẫn sai"
import numpy as np

rng = np.random.default_rng(0)


def log_p(x: float) -> float:
    """Hai ngọn đồi ở -6 và 6, ngọn bên phải chứa 70%."""
    return np.logaddexp(np.log(0.3) - (x + 6) ** 2 / 2,
                        np.log(0.7) - (x - 6) ** 2 / 2)


def chuoi(x: float, buoc: float, n: int = 5000) -> np.ndarray:
    ra = np.empty(n)
    for i in range(n):
        moi = x + buoc * rng.normal()
        if np.log(rng.random()) < log_p(moi) - log_p(x):
            x = moi
        ra[i] = x
    return ra


for ten, goc, buoc in (("bốn chuỗi cùng xuất phát ở -6", [-6] * 4, 1),
                       ("bốn chuỗi xuất phát rải rác", [-8, -4, 4, 8], 1),
                       ("rải rác, bước dài hơn", [-8, -4, 4, 8], 12)):
    c = np.stack([chuoi(g, buoc) for g in goc])
    W, B = c.var(axis=1, ddof=1).mean(), c.mean(axis=1).var(ddof=1)
    print(f"{ten:30s} R-hat {np.sqrt(1 + B / W):5.2f}, "
          f"phần bên phải {np.mean(c > 0):.0%}")
```

```output
bốn chuỗi cùng xuất phát ở -6  R-hat  1.00, phần bên phải 0%
bốn chuỗi xuất phát rải rác    R-hat  6.95, phần bên phải 50%
rải rác, bước dài hơn          R-hat  1.00, phần bên phải 70%
```

Bốn chuỗi cùng xuất phát một chỗ thì cùng kẹt một chỗ, R-hat vẫn đẹp, và bạn báo cáo rằng ngọn đồi bên phải không tồn tại. Xuất phát từ những chỗ **xa nhau** mới lộ ra vấn đề. R-hat xấu chắc chắn là có chuyện, còn R-hat đẹp chỉ nói là chưa thấy chuyện gì.

### Chọn seed cho đẹp số

Chạy mô phỏng mười lần với mười seed rồi báo cáo lần đẹp nhất là tự lừa mình. Hãy chốt seed trước, và nếu đổi seed làm đổi kết luận thì số lần mô phỏng còn quá ít.

### Mô phỏng thế giới không có thật

Một triệu lần mô phỏng cho sai số 0,05%, nhưng đó là sai số *so với mô hình trong code*. Nếu ngày mưa hay đi liền nhau mà code coi các ngày độc lập, xác suất tháng xấu sẽ bị tính thiếu, và mô phỏng thêm bao nhiêu lần cũng không cứu được. Hãy thử lại với vài giả định khác nhau rồi xem kết luận đổi bao nhiêu.

### Trọng số dồn hết vào một mẫu

Với importance sampling, chọn $q$ hẹp hơn $p$ thì thỉnh thoảng có một mẫu nặng gấp nghìn lần mẫu khác, và kết quả nhảy lung tung theo mẫu đó. Luôn in $n_{\mathrm{eff}}$ của công thức (4) bên cạnh kết quả. Nó chỉ bằng vài phần trăm của $n$ thì phải chọn lại $q$.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "bao-nhieu",
    "prompt": "Mô phỏng 10.000 lần mất 1 phút và cho sai số chuẩn 1%. Sếp muốn sai số 0,1%. Bạn cần bao lâu?",
    "options": [
      { "text": "10 phút", "explanation": "Sai số chỉ giảm theo căn bậc hai của số lần, nên 10 lần thời gian chỉ giảm được khoảng 3 lần sai số." },
      { "text": "100 phút", "explanation": "Đúng. Giảm sai số 10 lần thì cần $10^2$ lần số mẫu.", "correct": true },
      { "text": "1.000 phút", "explanation": "Bình phương của 10 là 100, không phải 1.000." },
      { "text": "Vẫn 1 phút, chỉ cần đổi seed", "explanation": "Đổi seed chỉ cho một con số khác, không cho con số đúng hơn." }
    ]
  },
  {
    "id": "hai-trang-thai",
    "prompt": "Máy chủ đang tốt thì mỗi ngày hỏng với xác suất 10%. Đang hỏng thì mỗi ngày được sửa xong với xác suất 40%. Về lâu dài máy tốt bao nhiêu phần thời gian?",
    "options": [
      { "text": "90%", "explanation": "Đây là xác suất qua thêm *một* ngày mà vẫn tốt, chưa tính những ngày nằm chờ sửa." },
      { "text": "60%", "explanation": "Đây là xác suất máy đang hỏng thì mai vẫn hỏng." },
      { "text": "50%", "explanation": "Hai trạng thái không có nghĩa là mỗi bên một nửa." },
      { "text": "80%", "explanation": "Đúng. Dòng đi bằng dòng về: $\\pi_{\\mathrm{ok}} \\cdot 0{,}1 = (1 - \\pi_{\\mathrm{ok}}) \\cdot 0{,}4$, giải ra $\\pi_{\\mathrm{ok}} = 0{,}8$.", "correct": true }
    ]
  },
  {
    "id": "metropolis",
    "prompt": "Metropolis đang ở chỗ có mật độ 0,02 và đề xuất chỗ có mật độ 0,01. Nó làm gì?",
    "options": [
      { "text": "Luôn từ chối, vì chỗ mới thấp hơn", "explanation": "Nếu vậy chuỗi chỉ biết leo lên đỉnh rồi đứng đó, thành tìm MAP chứ không phải rút mẫu." },
      { "text": "Luôn nhận, vì mọi chỗ đều phải được ghé qua", "explanation": "Nếu vậy chuỗi đi lang thang đều khắp nơi, chẳng liên quan gì tới $p$." },
      { "text": "Nhận với xác suất 50%, không nhận thì đếm chỗ cũ thêm lần nữa", "explanation": "Đúng. Quên đếm lại chỗ cũ là lỗi hay gặp nhất khi tự viết.", "correct": true },
      { "text": "Phải tính mẫu số của posterior trước rồi mới biết", "explanation": "Tỉ số làm mẫu số triệt tiêu, đó là lý do người ta dùng cách này." }
    ]
  },
  {
    "id": "chan-doan",
    "prompt": "Bốn chuỗi, mỗi chuỗi 10.000 bước, tỉ lệ nhận 97%, R-hat bằng 1,4. Nên làm gì trước?",
    "options": [
      { "text": "Tăng cỡ bước, vì chuỗi đang bò từng li", "explanation": "Đúng. Nhận gần như mọi đề xuất nghĩa là bước quá ngắn, bốn chuỗi chưa kịp gặp nhau.", "correct": true },
      { "text": "Giảm cỡ bước để tỉ lệ nhận lên 100%", "explanation": "Làm vậy chuỗi còn bò chậm hơn nữa." },
      { "text": "Gộp cả 40.000 mẫu lại, nhiều mẫu thì tự đúng", "explanation": "R-hat 1,4 nói rằng bốn chuỗi đang kể bốn câu chuyện khác nhau." },
      { "text": "Chỉ giữ lại chuỗi có trung bình đẹp nhất", "explanation": "Bạn không biết chuỗi nào đúng, có khi chưa chuỗi nào đúng cả." }
    ]
  }
]
```

### Bài tập

LLM viết câu trả lời bằng cách rút từng token một. "Mô hình ngôn ngữ" đơn giản nhất cũng làm vậy: nó là một chuỗi Markov trên các từ, từ kế tiếp chỉ phụ thuộc từ hiện tại. Hãy viết `hoc(cau)` đếm các cặp từ liền nhau, và `noi(bang, dau, n, rng)` sinh tiếp `n` từ. Vì sao câu sinh ra đọc từng cặp thì xuôi mà cả câu thì vô nghĩa?

````solution title="Lời giải"
```python
from collections import Counter, defaultdict

import numpy as np

CAU = ["mẹ mua bánh mì cho bé", "bé ăn bánh mì với sữa",
       "mẹ pha sữa cho bé", "bà mua sữa cho mẹ", "bé cho mèo ăn cá"]


def hoc(cau: list[str]) -> dict[str, Counter]:
    bang = defaultdict(Counter)
    for c in cau:
        tu = c.split()
        for a, b in zip(tu, tu[1:]):
            bang[a][b] += 1
    return bang


def noi(bang: dict, dau: str, n: int, rng) -> str:
    ra = [dau]
    for _ in range(n):
        dem = bang.get(ra[-1])
        if not dem:  # từ này chưa bao giờ có từ đứng sau
            break
        tu, so = list(dem), np.array(list(dem.values()))
        ra.append(str(rng.choice(tu, p=so / so.sum())))
    return " ".join(ra)


bang = hoc(CAU)
rng = np.random.default_rng(4)
for dau in ("mẹ", "bé", "bà"):
    print(noi(bang, dau, 8, rng))
```

```output
mẹ pha sữa cho bé cho bé cho bé
bé cho mẹ pha sữa cho mèo ăn bánh
bà mua sữa cho mẹ pha sữa cho bé
```

Mỗi bước, mô hình chỉ nhìn đúng một từ vừa viết, nên hai từ liền nhau luôn hợp lý, còn cả câu thì trôi đi đâu không ai biết. LLM cũng rút từng token như vậy, chỉ khác là "hiện tại" của nó gồm cả đoạn văn đã viết, nhờ [attention](/lesson/self-attention).
````

Luyện thêm có chấm tự động: [phân phối dừng](/practice/phan-phoi-dung), [thuật toán Metropolis](/practice/metropolis), [xếp hạng trang web](/practice/pagerank) và [ước lượng số pi](/practice/uoc-luong-pi). Tiếp theo: [chọn đúng kiểm định thống kê](/lesson/chon-kiem-dinh-thong-ke).
