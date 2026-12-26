## Trực giác

Bạn nghe hai tin. Tin một: "Sáng nay mặt trời mọc ở hướng đông." Tin hai: "Sáng nay tuyết rơi ở Sài Gòn." Tin nào có nhiều thông tin hơn? Tin hai, vì nó **bất ngờ**. Điều chắc chắn sẽ xảy ra thì nghe xong cũng như không.

Năm 1948, Claude Shannon biến ý đơn giản đó thành toán: **lượng thông tin của một sự kiện chỉ phụ thuộc vào việc nó khó xảy ra tới đâu**. Từ một trang giấy ấy mà có nén file, wifi, và cả hàm loss dùng để huấn luyện ChatGPT.

Hãy chơi trò 20 câu hỏi. Tôi nghĩ một con vật, bạn hỏi câu có hoặc không. Hỏi "nó có phải con mèo không" thì gần như chắc bị trả lời "không", và bạn chẳng biết thêm mấy. Hỏi "nó có bốn chân không" thì cả hai câu trả lời đều loại bớt khoảng một nửa. Câu hỏi hay là câu chia đôi khả năng. Mỗi câu như thế cho bạn đúng **một bit** thông tin.

```video
{
  "title": "Entropy (for data science) Clearly Explained!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "YtebGVx-Fxw",
  "searchQuery": "StatQuest with Josh Starmer Entropy (for data science) Clearly Explained",
  "length": "16:35",
  "lang": "en",
  "note": "Entropy dựng lên từ sự bất ngờ, đúng cách kể của bài này."
}
```

## Nền tảng toán học

### Lượng thông tin của một sự kiện

Ta muốn một công thức $I(p)$ đo độ bất ngờ của sự kiện có xác suất $p$, sao cho: chắc chắn thì bằng 0, càng hiếm càng lớn, và hai sự kiện độc lập xảy ra cùng lúc thì độ bất ngờ **cộng** lại. Xác suất của hai sự kiện độc lập là tích, mà ta cần tổng. Chỉ có logarit làm được việc đó:

$$
I(p) = -\log_2 p = \log_2 \frac{1}{p} \tag{1}
$$

Đơn vị là **bit** khi dùng $\log_2$. Dùng logarit tự nhiên thì đơn vị là **nat**, và 1 nat bằng $1/\log 2 \approx 1{,}443$ bit.

Tung đồng xu được mặt ngửa: $-\log_2 0{,}5 = 1$ bit. Đoán trúng một số trong 1024 số: $-\log_2 \frac{1}{1024} = 10$ bit, đúng bằng 10 câu hỏi chia đôi.

### Entropy: bất ngờ trung bình

Một nguồn phát ra sự kiện $i$ với xác suất $p_i$. Độ bất ngờ trung bình của nó là **entropy**:

$$
H(\mathbf{p}) = \sum_{i=1}^{K} p_i \log_2 \frac{1}{p_i} = -\sum_{i=1}^{K} p_i \log_2 p_i \tag{2}
$$

Ở đây $\mathbf{p}$ có shape $(K)$, còn $H$ là một con số. Quy ước $0 \log 0 = 0$.

| Nguồn | Entropy |
|---|---|
| Đồng xu cân: $(0{,}5;\ 0{,}5)$ | 1 bit |
| Đồng xu lệch: $(0{,}9;\ 0{,}1)$ | 0,469 bit |
| Đồng xu hai mặt giống nhau: $(1;\ 0)$ | 0 bit |
| Xúc xắc cân 6 mặt | $\log_2 6 \approx 2{,}585$ bit |

Entropy đo **độ khó đoán**. Lớn nhất khi mọi khả năng ngang nhau, bằng 0 khi biết trước. Nó cũng là giới hạn của việc nén: không cách mã hóa nào dùng ít hơn $H$ bit cho mỗi ký hiệu, tính trung bình.

**Vì sao đồng xu lệch chỉ có 0,469 bit?** Mặt hay ra gần như không bất ngờ, $0{,}15$ bit. Mặt hiếm rất bất ngờ, $3{,}32$ bit, nhưng chỉ gặp 10% số lần. Trung bình: $0{,}9 \times 0{,}152 + 0{,}1 \times 3{,}322 = 0{,}469$.

### Cross-entropy: khi niềm tin khác thực tế

Thực tế diễn ra theo $\mathbf{p}$, nhưng bạn tin là $\mathbf{q}$. Độ bất ngờ của bạn tính theo $\mathbf{q}$, còn tần suất gặp thì theo $\mathbf{p}$. Bất ngờ trung bình lúc này là **cross-entropy**:

$$
H(\mathbf{p}, \mathbf{q}) = -\sum_{i=1}^{K} p_i \log q_i \tag{3}
$$

Càng tin sai, bạn càng hay bị bất ngờ. Nó luôn lớn hơn hoặc bằng $H(\mathbf{p})$, và bằng nhau chỉ khi $\mathbf{q} = \mathbf{p}$.

**Đây chính là hàm loss.** Với một ảnh con mèo, thực tế là $\mathbf{p} = (1, 0, 0)$. Mô hình đoán $\mathbf{q} = (0{,}7;\ 0{,}2;\ 0{,}1)$. Mọi số hạng có $p_i = 0$ biến mất, chỉ còn:

$$
\mathcal{L} = -\log q_{y}
$$

trong đó $y$ là lớp đúng. Ở đây $-\log 0{,}7 \approx 0{,}357$ nat. Nói gọn: **loss là mức độ mô hình bị đáp án đúng làm cho bất ngờ.** Đoán 0,99 thì loss gần 0. Đoán 0,01 thì loss là 4,6. Tự tin mà sai bị phạt rất nặng.

### KL divergence: phần bất ngờ thừa

Lấy cross-entropy trừ đi entropy, phần còn lại hoàn toàn là do tin sai:

$$
D_{\mathrm{KL}}(\mathbf{p} \,\Vert\, \mathbf{q}) = H(\mathbf{p}, \mathbf{q}) - H(\mathbf{p}) = \sum_{i=1}^{K} p_i \log \frac{p_i}{q_i} \tag{4}
$$

Đọc là "KL của p đối với q". Ba điều cần nhớ:

- $D_{\mathrm{KL}} \ge 0$, và bằng 0 khi và chỉ khi $\mathbf{p} = \mathbf{q}$.
- Nó **không đối xứng**: $D_{\mathrm{KL}}(\mathbf{p} \Vert \mathbf{q}) \ne D_{\mathrm{KL}}(\mathbf{q} \Vert \mathbf{p})$, nên không phải khoảng cách theo nghĩa toán học.
- Khi $\mathbf{p}$ cố định, làm nhỏ cross-entropy và làm nhỏ KL là cùng một việc, vì $H(\mathbf{p})$ không phụ thuộc mô hình.

**Vì sao không âm?** Dùng bất đẳng thức $\log x \le x - 1$, đúng với mọi $x > 0$ vì đường thẳng $x - 1$ là tiếp tuyến của $\log x$ tại 1 và $\log$ cong xuống:

$$
-D_{\mathrm{KL}} = \sum_i p_i \log\frac{q_i}{p_i} \le \sum_i p_i\left(\frac{q_i}{p_i} - 1\right) = \sum_i q_i - \sum_i p_i = 0
$$

Khi cần một con số đối xứng, người ta trộn hai phân phối thành $\mathbf{m} = \frac{1}{2}(\mathbf{p} + \mathbf{q})$ rồi lấy trung bình của $D_{\mathrm{KL}}(\mathbf{p} \Vert \mathbf{m})$ và $D_{\mathrm{KL}}(\mathbf{q} \Vert \mathbf{m})$. Đó là **độ lệch Jensen–Shannon**. Nó luôn nằm trong khoảng từ 0 tới 1 bit, kể cả khi $\mathbf{q}$ bằng 0 ở chỗ $\mathbf{p}$ dương, lúc mà KL đã thành vô cùng. [GAN](/lesson/autoencoder-vae-gan) bản đầu tiên ngầm làm nhỏ đúng đại lượng này.

### Perplexity: phân vân giữa mấy lựa chọn

$$
\text{Perplexity} = e^{H(\mathbf{p}, \mathbf{q})}
$$

với cross-entropy tính bằng nat (nếu tính bằng bit thì dùng cơ số 2). Perplexity 20 nghĩa là khi đoán từ tiếp theo, mô hình phân vân ngang với việc chọn đều giữa 20 từ. Đoán đúng tuyệt đối thì perplexity bằng 1.

### Thông tin tương hỗ

Biết $X$ thì bớt phân vân về $Y$ được bao nhiêu? Đó là **mutual information**:

$$
I(X; Y) = H(Y) - H(Y \mid X) = \sum_{x, y} p(x, y) \log \frac{p(x, y)}{p(x)\,p(y)}
$$

$H(Y \mid X)$ là **entropy có điều kiện**: mức phân vân còn lại về $Y$ sau khi đã biết $X$. Cách tính: chia dữ liệu theo từng giá trị của $X$, tính entropy của $Y$ trong mỗi nhóm, rồi lấy trung bình, nhóm nào đông thì tính nặng hơn.

Nó bằng 0 khi và chỉ khi hai biến độc lập, và bắt được cả những quan hệ không theo đường thẳng mà hệ số tương quan bỏ sót. Khi [cây quyết định](/lesson/cay-quyet-dinh-va-ensemble) chọn câu hỏi để chia dữ liệu, nó tìm câu có thông tin tương hỗ với đáp án lớn nhất. Đúng là trò 20 câu hỏi.

### Entropy của hai biến cùng lúc

Bạn hẹn ở đầu kia thành phố. Có hai thứ chưa biết: trời thế nào ($X$) và đường ra sao ($Y$). Bảng dưới là **xác suất chung** (joint probability) của từng cặp:

| | Đường thông | Kẹt xe | Cộng hàng |
|---|---|---|---|
| **Nắng** | 1/2 | 0 | 1/2 |
| **Mưa** | 1/4 | 1/4 | 1/2 |
| **Cộng cột** | 3/4 | 1/4 | 1 |

**Entropy chung** là entropy của cả bảng, coi mỗi ô là một kết quả:

$$
H(X, Y) = \tfrac{1}{2} \cdot 1 + \tfrac{1}{4} \cdot 2 + \tfrac{1}{4} \cdot 2 = 1{,}5 \text{ bit}
$$

Giờ nghe từng tin một. Tin thời tiết là một đồng xu cân, $H(X) = 1$ bit. Trời nắng thì đường chắc chắn thông, không còn gì để hỏi. Trời mưa thì thông hay kẹt là năm ăn năm thua, còn 1 bit. Trung bình phần còn lại là $H(Y \mid X) = \frac{1}{2} \cdot 0 + \frac{1}{2} \cdot 1 = 0{,}5$ bit. Cộng lại đúng bằng 1,5:

$$
H(X, Y) = H(X) + H(Y \mid X)
$$

Đây là **quy tắc dây chuyền** (chain rule) của entropy. Biến nhiều hơn hai thì cứ nối tiếp: bất ngờ của tin đầu, rồi bất ngờ của tin hai khi đã biết tin đầu, rồi tin ba khi đã biết hai tin trước. Mô hình ngôn ngữ dùng đúng cách này. Độ bất ngờ của cả câu là tổng độ bất ngờ của từng token khi đã đọc phần trước nó, nên chỉ cần dạy mô hình đoán token kế tiếp.

Nếu trời và đường chẳng liên quan gì nhau thì tổng phải là $H(X) + H(Y) = 1 + 0{,}811 = 1{,}811$ bit. Thực tế chỉ có 1,5. Phần chênh là thứ hai tin nói trùng nhau, tức thông tin tương hỗ:

$$
I(X; Y) = H(X) + H(Y) - H(X, Y) = 0{,}311 \text{ bit}
$$

Viết kiểu này thì thấy ngay nó đối xứng. Nhìn trời giúp đoán đường được bao nhiêu thì nhìn đường cũng giúp đoán trời được bấy nhiêu.

### Chế biến thêm không sinh ra thông tin

Giả sử bản tin chia mưa làm hai mức. Mưa nhỏ thì hiếm khi kẹt, mưa to thì hay kẹt: ba hàng của bảng là nắng $(0{,}5;\ 0)$, mưa nhỏ $(0{,}2;\ 0{,}05)$, mưa to $(0{,}05;\ 0{,}2)$. Thông tin tương hỗ giữa trời và đường lúc này là 0,450 bit. Gộp hai mức mưa lại thì được đúng cái bảng ở trên, và con số tụt xuống 0,311.

Điều này đúng tổng quát. Nếu $Z$ được tính ra chỉ từ $X$, thì $Z$ không thể biết về $Y$ nhiều hơn $X$:

$$
I(Z; Y) \le I(X; Y)
$$

Đây là **bất đẳng thức xử lý dữ liệu** (data processing inequality). Nó nhắc bạn vài điều rất thực tế:

- Làm tròn, gom nhóm, giảm chiều chỉ có thể giữ nguyên hoặc làm mất thông tin. Bù lại, ta được dữ liệu gọn và ít nhiễu hơn.
- Cột tự chế, ví dụ chỉ số BMI tính từ chiều cao và cân nặng, không mang thêm thông tin nào. Nó vẫn có ích, vì nó đặt thông tin sẵn có vào dạng mà mô hình đơn giản dùng được.
- Không thuật toán nào lấy lại được chi tiết đã mất trong một tấm ảnh mờ. Mô hình làm nét ảnh *đoán* chi tiết dựa trên hàng triệu ảnh khác, nên đừng dùng kết quả của nó làm bằng chứng.

### Biến liên tục: entropy có thể âm

Với biến liên tục như nhiệt độ, ta thay tổng bằng tích phân và thay xác suất bằng mật độ $f(x)$:

$$
h(X) = -\int f(x) \log_2 f(x)\,dx
$$

Đại lượng này gọi là **entropy vi phân** (differential entropy). Nó cư xử hơi lạ. Phân phối đều trên đoạn dài $a$ có mật độ $1/a$, nên $h = \log_2 a$: đoạn dài 8 cho 3 bit, đoạn dài 1 cho 0 bit, đoạn dài $\frac{1}{4}$ cho **−2 bit**. Âm không phải là lỗi. Mật độ khác với xác suất, nó được phép lớn hơn 1. Vì vậy khi huấn luyện mô hình dự báo số thực bằng $-\log f(x)$, bạn có thể thấy loss xuống dưới 0.

Nó cũng phụ thuộc đơn vị đo. Đổi từ mét sang centimét thì mọi con số to gấp 100, và entropy vi phân tăng thêm $\log_2 100 \approx 6{,}64$ bit dù chẳng có gì mới. Riêng KL và thông tin tương hỗ là hiệu của hai đại lượng như vậy, phần đơn vị triệt tiêu, nên vẫn so sánh được bình thường.

Phân phối chuẩn có một vị trí đặc biệt ở đây:

$$
h(X) = \tfrac{1}{2} \log_2 (2\pi e\,\sigma^2)
$$

Với $\sigma = 1$, con số này là 2,05 bit. Trong tất cả những phân phối có cùng phương sai, **phân phối chuẩn có entropy lớn nhất**. Nói cách khác, khi chỉ biết trung bình và phương sai, chọn phân phối chuẩn là cách thú nhận nhiều nhất rằng mình không biết gì thêm. Đó là một lý do nó xuất hiện khắp nơi.

## Trực quan hóa và video

![Ba hình. Trái: entropy của đồng xu theo xác suất ra ngửa, cao nhất 1 bit tại 0,5. Giữa: loss trừ log q theo xác suất q gán cho lớp đúng, lao lên rất cao khi q gần 0. Phải: phân phối thật p và niềm tin q trên bốn khả năng, kèm giá trị KL theo hai chiều khác nhau.](/images/entropy-va-kl.svg)

Hình giữa đáng ghi vào đầu: từ 0,9 lên 0,99 loss giảm không đáng kể, còn từ 0,1 xuống 0,01 thì loss tăng vọt. Vì vậy vài mẫu bị dán nhãn sai có thể chiếm phần lớn tổng loss của cả lô dữ liệu.

![Trái: bốn thanh ngang tính bằng bit cho ví dụ thời tiết và đường sá. Entropy chung dài 1,5. H của X dài 1 nằm bên trái, H của Y dài 0,811 nằm bên phải, chúng chồng nhau một đoạn 0,311 là thông tin tương hỗ. Phải: mật độ của phân phối chuẩn, Laplace và đều có cùng phương sai 1, entropy lần lượt là 2,05, 1,94 và 1,79 bit.](/images/entropy-hai-bien.svg)

Hình trái gom mọi công thức về hai biến vào một chỗ. Thanh xanh lá là phần hai tin nói trùng nhau. Quên công thức nào thì bạn vẽ lại bốn thanh này là suy ra được.

```video
{
  "title": "Lý thuyết thông tin - ENTROPY Kết hợp, ENTROPY Có điều kiện - PTIT",
  "source": "Hoàng Bùi",
  "youtubeId": "IpMNMwuGxnU",
  "searchQuery": "Hoàng Bùi Lý thuyết thông tin - ENTROPY Kết hợp ENTROPY Có điều kiện - PTIT",
  "length": "1:04:12",
  "lang": "vi",
  "note": "Entropy kết hợp và entropy có điều kiện, bài giảng đại học có tính tay trên bảng xác suất."
}
```

```video
{
  "title": "Mutual Information, Clearly Explained!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "eJIp_mgVLwE",
  "searchQuery": "StatQuest with Josh Starmer Mutual Information Clearly Explained",
  "length": "16:14",
  "lang": "en",
  "note": "Thông tin tương hỗ tính từng bước trên một bảng nhỏ."
}
```

```video
{
  "title": "A Short Introduction to Entropy, Cross-Entropy and KL-Divergence",
  "source": "Aurélien Géron",
  "youtubeId": "ErfnhcEV1O8",
  "searchQuery": "Aurélien Géron A Short Introduction to Entropy, Cross-Entropy and KL-Divergence",
  "length": "10:41",
  "lang": "en",
  "note": "Entropy, cross-entropy và KL trong 10 phút, qua ví dụ dự báo thời tiết."
}
```

```video
{
  "title": "Intuitively Understanding the KL Divergence",
  "source": "Adian Liusie",
  "youtubeId": "SxGYPqCgJWM",
  "searchQuery": "Adian Liusie Intuitively Understanding the KL Divergence",
  "length": "5:13",
  "lang": "en",
  "note": "Trực giác về KL qua việc so hai đồng xu."
}
```

```video
{
  "title": "Solving Wordle using information theory",
  "source": "3Blue1Brown",
  "youtubeId": "v68zYyaEmEA",
  "searchQuery": "3Blue1Brown Solving Wordle using information theory",
  "length": "30:38",
  "lang": "en",
  "note": "Giải trò Wordle bằng entropy, rất vui và rất đúng trọng tâm."
}
```

```video
{
  "title": "Lý Thuyết Thông Tin - ENTROPY - PTIT",
  "source": "Hoàng Bùi",
  "youtubeId": "WaiGBUvSHhg",
  "searchQuery": "Hoàng Bùi Lý Thuyết Thông Tin - ENTROPY - PTIT",
  "length": "1:02:20",
  "lang": "vi",
  "note": "Bài giảng entropy của một trường đại học Việt Nam, có bài tập tính tay."
}
```

## Code thực hành

```python title="Entropy, cross-entropy, KL từ định nghĩa"
import numpy as np


def cross_entropy(p: np.ndarray, q: np.ndarray) -> float:
    """H(p, q) tính bằng nat. p, q: (K,), cộng lại bằng 1."""
    co = p > 0                              # quy ước 0 log 0 = 0
    return float(-(p[co] * np.log(q[co])).sum())


def entropy(p: np.ndarray) -> float:
    return cross_entropy(p, p)


def kl(p: np.ndarray, q: np.ndarray) -> float:
    return cross_entropy(p, q) - entropy(p)


p = np.array([0.5, 0.3, 0.15, 0.05])        # thực tế
q = np.array([0.25, 0.25, 0.25, 0.25])      # niềm tin: chia đều
print(f"H(p) = {entropy(p) / np.log(2):.3f} bit")
print(f"H(p, q) = {cross_entropy(p, q) / np.log(2):.3f} bit")
print(f"KL(p||q) = {kl(p, q):.4f}, KL(q||p) = {kl(q, p):.4f} nat")
```

```output
H(p) = 1.648 bit
H(p, q) = 2.000 bit
KL(p||q) = 0.2442, KL(q||p) = 0.3112 nat
```

### Hai biến: kiểm tra bảng thời tiết và kẹt xe

```python title="Entropy chung, quy tắc dây chuyền, thông tin tương hỗ"
import numpy as np
from sklearn.metrics import mutual_info_score


def H(p) -> float:
    """Entropy (bit) của một bảng xác suất có shape bất kỳ."""
    p = p[p > 0]                         # lấy các ô dương, thành (số ô,)
    return float((p * np.log2(1 / p)).sum())


def tuong_ho(bang) -> float:
    """I(X; Y). bang: xác suất chung, hàng là X, cột là Y."""
    return H(bang.sum(axis=1)) + H(bang.sum(axis=0)) - H(bang)


bang = np.array([[0.50, 0.00],           # nắng: thông, kẹt
                 [0.25, 0.25]])          # mưa
hang, cot = bang.sum(axis=1), bang.sum(axis=0)
print(f"H(X) = {H(hang):.3f}, H(Y) = {H(cot):.3f}, H(X,Y) = {H(bang):.3f}")

# H(Y|X): entropy của từng hàng, nhân với xác suất của hàng đó
con_lai = sum(p * H(dong / p) for p, dong in zip(hang, bang))
print(f"H(Y|X) = {con_lai:.3f}, cộng H(X) được {H(hang) + con_lai:.3f}")

dem = (bang * 100).astype(int)           # scikit-learn nhận bảng đếm
nat = mutual_info_score(None, None, contingency=dem)
print(f"I(X;Y) = {tuong_ho(bang):.3f} bit, sklearn {nat / np.log(2):.3f}")

ba_muc = np.array([[0.5, 0.0], [0.2, 0.05], [0.05, 0.2]])
gop = np.array([ba_muc[0], ba_muc[1] + ba_muc[2]])
print(f"Mưa chia hai mức: {tuong_ho(ba_muc):.3f} bit")
print(f"Gộp lại một mức:  {tuong_ho(gop):.3f} bit")
```

```output
H(X) = 1.000, H(Y) = 0.811, H(X,Y) = 1.500
H(Y|X) = 0.500, cộng H(X) được 1.500
I(X;Y) = 0.311 bit, sklearn 0.311
Mưa chia hai mức: 0.450 bit
Gộp lại một mức:  0.311 bit
```

### Entropy là giới hạn nén: tự làm mã Huffman

Ý tưởng của nén: ký hiệu hay gặp thì dùng mã ngắn, hiếm gặp thì dùng mã dài. Mã Huffman xây bằng cách liên tục gộp hai ký hiệu hiếm nhất:

```python title="Nén văn bản và so với entropy"
import heapq
import math
from collections import Counter


def huffman(dem: dict[str, int]) -> dict[str, str]:
    """Trả về mã nhị phân cho từng ký hiệu."""
    heap = [(so, i, {c: ""}) for i, (c, so) in enumerate(dem.items())]
    heapq.heapify(heap)
    stt = len(heap)                      # để phân định khi bằng nhau
    while len(heap) > 1:
        a, _, ma_a = heapq.heappop(heap)     # hai nhóm hiếm nhất
        b, _, ma_b = heapq.heappop(heap)
        gop = {c: "0" + m for c, m in ma_a.items()}
        gop |= {c: "1" + m for c, m in ma_b.items()}
        heapq.heappush(heap, (a + b, stt, gop))
        stt += 1
    return heap[0][2]


van_ban = "học học nữa học mãi học để làm người học để làm việc"
dem = Counter(van_ban)
ma = huffman(dem)
n = len(van_ban)
H = -sum(c / n * math.log2(c / n) for c in dem.values())
trung_binh = sum(dem[c] * len(ma[c]) for c in dem) / n
print(f"Entropy {H:.3f} bit, Huffman {trung_binh:.3f} bit mỗi ký tự")
print("Mã của dấu cách:", ma[" "], "| của chữ v:", ma["v"])
```

```output
Entropy 3.753 bit, Huffman 3.788 bit mỗi ký tự
Mã của dấu cách: 01 | của chữ v: 00100
```

Mã Huffman luôn nằm giữa $H$ và $H + 1$ bit. Lý thuyết nói không ai xuống dưới $H$ được, và quả thật không ai làm được.

## Bẫy thường gặp trong production

**1. Lẫn lộn bit và nat.** PyTorch, NumPy và scikit-learn tính bằng nat. Nhiều bài báo về mô hình ngôn ngữ báo cáo bằng bit. Chênh nhau 1,44 lần, đủ để một mô hình trông tốt hơn hẳn mô hình kia mà thật ra bằng nhau. Luôn ghi đơn vị.

**2. Lấy log của 0.** Mô hình gán xác suất 0 cho lớp đúng thì loss là vô cùng, và một mẫu như vậy phá hỏng cả lần huấn luyện. Đừng tính softmax rồi mới lấy log. Hãy đưa thẳng logit vào hàm có sẵn (`log_softmax`, `F.cross_entropy`), chúng gộp hai bước để không bao giờ tạo ra số 0:

```python title="Gộp log và softmax mới an toàn"
import numpy as np

z = np.array([1000.0, 0.0, -1000.0])         # logit chênh nhau quá xa

m = z - z.max()
log_p = m - np.log(np.exp(m).sum())          # log-softmax ổn định
print("Ổn định:    ", log_p)

with np.errstate(over="ignore", invalid="ignore", divide="ignore"):
    tho = np.log(np.exp(z) / np.exp(z).sum())
print("Tính ngây thơ:", tho)
```

```output
Ổn định:     [    0. -1000. -2000.]
Tính ngây thơ: [ nan -inf -inf]
```

**3. Dùng KL sai chiều.** $D_{\mathrm{KL}}(\mathbf{p} \Vert \mathbf{q})$ phạt nặng khi $\mathbf{q}$ gần 0 ở nơi $\mathbf{p}$ có xác suất, nên kéo $\mathbf{q}$ **phủ hết** mọi khả năng. Chiều ngược lại phạt khi $\mathbf{q}$ đặt xác suất vào nơi $\mathbf{p}$ không có, nên $\mathbf{q}$ chỉ **bám vào một đỉnh**. Hai chiều cho hai mô hình có tính cách khác hẳn. Thêm một cái bẫy: `torch.nn.functional.kl_div(input, target)` nhận `input` đã lấy log, và tính $D_{\mathrm{KL}}(\text{target} \Vert \text{input})$.

**4. So perplexity giữa hai mô hình khác bộ tách từ.** Perplexity tính trên mỗi token. Mô hình cắt văn bản thành nhiều mảnh nhỏ sẽ có perplexity thấp hơn mà chẳng giỏi hơn. Muốn so công bằng thì quy về số bit trên mỗi **ký tự** hoặc mỗi byte của cùng một văn bản.

## Kiểm tra hiểu bài

```quiz id="thong-tin"
[
  {
    "id": "entropy-cao",
    "prompt": "Nguồn nào có entropy cao nhất?",
    "options": [
      { "text": "Nguồn 4 ký hiệu, xác suất (0,97; 0,01; 0,01; 0,01)", "explanation": "Gần như biết trước, entropy chỉ khoảng 0,24 bit." },
      { "text": "Nguồn 4 ký hiệu, xác suất đều nhau", "explanation": "Đúng, 2 bit, là mức lớn nhất với 4 ký hiệu.", "correct": true },
      { "text": "Đồng xu cân", "explanation": "1 bit." },
      { "text": "Nguồn luôn phát một ký hiệu", "explanation": "0 bit, không có gì bất ngờ." }
    ]
  },
  {
    "id": "loss-khoi-dau",
    "prompt": "Mô hình phân loại 10 lớp vừa khởi tạo, chưa huấn luyện. Cross-entropy (nat) trên lô đầu tiên nên vào khoảng bao nhiêu?",
    "options": [
      { "text": "0", "explanation": "Bằng 0 nghĩa là đã đoán đúng tuyệt đối." },
      { "text": "1", "explanation": "Không tương ứng với đoán đều 10 lớp." },
      { "text": "2,3", "explanation": "Đúng. Đoán đều thì xác suất lớp đúng là 0,1, và $-\\log 0{,}1 \\approx 2{,}30$. Thấy con số khác xa thì phần khởi tạo hoặc nhãn có vấn đề.", "correct": true },
      { "text": "10", "explanation": "Giá trị này nghĩa là mô hình rất tự tin mà sai." }
    ]
  },
  {
    "id": "san-loss",
    "prompt": "Dữ liệu có 10% nhãn bị gán ngẫu nhiên. Trên dữ liệu mới cùng loại, loss tốt nhất có thể đạt là?",
    "options": [
      { "text": "0, nếu mô hình đủ lớn và học đủ lâu", "explanation": "Nhãn ngẫu nhiên thì không ai đoán được, nên luôn còn phần bất ngờ." },
      { "text": "Bằng entropy của nhãn khi đã biết đầu vào, lớn hơn 0", "explanation": "Đúng. Cross-entropy không bao giờ nhỏ hơn entropy của chính dữ liệu.", "correct": true },
      { "text": "Âm vô cùng, vì loss không có giới hạn dưới", "explanation": "Cross-entropy của biến rời rạc không âm." },
      { "text": "0,1, vì có đúng 10% nhãn bị gán ngẫu nhiên", "explanation": "Tỉ lệ nhãn sai không phải là loss, đơn vị cũng khác." }
    ]
  },
  {
    "id": "kl-bang-khong",
    "prompt": "$D_{\\mathrm{KL}}(\\mathbf{p} \\Vert \\mathbf{q}) = 0$ cho biết điều gì?",
    "options": [
      { "text": "$\\mathbf{p}$ và $\\mathbf{q}$ độc lập", "explanation": "KL so hai phân phối trên cùng các giá trị, không nói về độc lập." },
      { "text": "$\\mathbf{q}$ có entropy bằng 0", "explanation": "Entropy của q có thể là bất kỳ." },
      { "text": "$\\mathbf{p}$ và $\\mathbf{q}$ giống hệt nhau", "explanation": "Đúng, đó là điều kiện để dấu bằng xảy ra.", "correct": true },
      { "text": "Mô hình đã huấn luyện xong", "explanation": "Chỉ đúng nếu q là mô hình và p là phân phối thật, mà p thì ta không biết." }
    ]
  },
  {
    "id": "cot-tu-che",
    "prompt": "Bảng đã có chiều cao và cân nặng. Bạn thêm cột BMI tính từ hai cột đó, và hồi quy tuyến tính dự đoán tốt hơn. Giải thích nào hợp lý nhất?",
    "options": [
      { "text": "Cột BMI mang thêm thông tin về nhãn mà hai cột cũ không có", "explanation": "Bất đẳng thức xử lý dữ liệu nói điều này không thể: BMI tính ra chỉ từ hai cột đó." },
      { "text": "Thông tin vẫn vậy, nhưng cột BMI đặt nó vào dạng mà đường thẳng dùng được", "explanation": "Đúng. Mô hình tuyến tính không tự chia và bình phương được, nên bạn làm hộ nó.", "correct": true },
      { "text": "Đây là rò rỉ dữ liệu, vì cột mới được suy ra từ các cột khác", "explanation": "Rò rỉ là khi dùng thứ chỉ biết được sau khi đã có nhãn. BMI tính được trước lúc dự đoán." },
      { "text": "Kết quả chỉ là may mắn, vì thông tin không tăng thì điểm không thể tăng", "explanation": "Điểm số phụ thuộc cả vào việc mô hình khai thác được bao nhiêu thông tin sẵn có." }
    ]
  },
  {
    "id": "loss-am",
    "prompt": "Mô hình dự báo nhiệt độ học bằng cách làm nhỏ $-\\log f(x)$ với $f$ là mật độ chuẩn. Loss trên tập validation là −0,8. Bạn nghĩ gì?",
    "options": [
      { "text": "Chắc chắn code sai, vì loss kiểu log thì không bao giờ âm", "explanation": "Điều đó đúng với xác suất, tức biến rời rạc. Mật độ thì được phép lớn hơn 1." },
      { "text": "Mô hình đã khớp hoàn hảo, vì loss xuống dưới mức thấp nhất là 0", "explanation": "Với biến liên tục, 0 không phải là mức thấp nhất. Đổi đơn vị đo là con số đã khác." },
      { "text": "Có thể bình thường, vì mật độ lớn hơn 1 thì âm log của nó âm", "explanation": "Đúng. Muốn biết tốt hay không, hãy so với một mô hình khác tính trên cùng đơn vị đo.", "correct": true },
      { "text": "Cần đổi sang $\\log_2$ thì loss mới dương trở lại", "explanation": "Đổi cơ số chỉ nhân với một hằng số dương, không làm đổi dấu." }
    ]
  }
]
```

**Bài tập nhỏ.** Bạn có 9 đồng xu, một đồng nhẹ hơn. Cân hai đĩa cho 3 kết quả: lệch trái, lệch phải, thăng bằng. Dùng entropy để tìm số lần cân ít nhất, rồi chỉ ra cách cân đạt được số đó.

````solution
Có 9 khả năng ngang nhau nên cần $\log_2 9 \approx 3{,}17$ bit. Mỗi lần cân cho nhiều nhất $\log_2 3 \approx 1{,}58$ bit, đạt được khi ba kết quả có xác suất bằng nhau. Vậy cần ít nhất $3{,}17 / 1{,}58 = 2$ lần.

Cách cân: chia làm ba nhóm 3 đồng. Cân nhóm 1 với nhóm 2: bên nào nhẹ thì đồng giả ở đó, thăng bằng thì ở nhóm 3. Lấy nhóm đó, cân đồng thứ nhất với đồng thứ hai, kết luận tương tự.

```python title="Kiểm tra: 9 đồng, 2 lần cân"
def tim(gia: int) -> tuple[int, int]:
    """gia: vị trí đồng nhẹ. Trả về (đoán, số lần cân)."""
    ung_vien, lan = list(range(9)), 0
    while len(ung_vien) > 1:
        k = len(ung_vien) // 3
        a, b, c = ung_vien[:k], ung_vien[k:2 * k], ung_vien[2 * k:]
        lan += 1
        ung_vien = a if gia in a else b if gia in b else c
    return ung_vien[0], lan


print(all(tim(g) == (g, 2) for g in range(9)))
```

```output
True
```

Phép thử hay là phép thử có các kết quả khó đoán ngang nhau. Cân 4 đồng với 4 đồng thì hiếm khi thăng bằng, nên lãng phí thông tin.
````

Luyện thêm ở [bộ đề lý thuyết thông tin](/problems/ly-thuyet-thong-tin). Vậy là xong phần toán cốt lõi.

Module 1 còn bốn bài chuyên đề. Ba bài đầu, từ [số thực trong máy](/lesson/so-thuc-va-on-dinh-so), là bài đào sâu, để dành cũng được. Bài thứ tư, [chọn đúng kiểm định](/lesson/chon-kiem-dinh-thong-ke), thì nên học trước khi bạn phải so sánh hai mô hình. Nóng lòng xây mô hình thật thì đi thẳng tới [hồi quy tuyến tính](/lesson/hoi-quy-tuyen-tinh).
