## Trực giác

Trong một lớp có 23 người. Bạn đoán khả năng có hai người trùng ngày sinh là bao nhiêu? Đa số trả lời "khoảng 5 tới 10 phần trăm", vì 23 so với 365 thì nhỏ xíu. Đáp án đúng là **hơn 50%**. Lớp 50 người thì gần như chắc chắn có, tới 97%.

Trực giác của con người về xác suất rất tệ. Tin vui là không cần trực giác tốt, chỉ cần **biết đếm** và chịu khó viết ra. Bài này dạy hai cách để kiểm tra một câu hỏi xác suất: đếm bằng công thức, và mô phỏng bằng code. Hai cách ra cùng một con số thì bạn yên tâm.

ML nói bằng ngôn ngữ của xác suất. Mô hình không bảo "đây là con mèo", nó bảo "92% là mèo". Dữ liệu là một mẫu ngẫu nhiên, điểm số là một ước lượng, và mọi quyết định đều có khả năng sai. Bắt đầu từ những viên gạch nhỏ nhất.

```video
{
  "title": "XÁC SUẤT: cẩm nang đưa ra quyết định (Probability intro) | Vật Lý Chill",
  "source": "Vật Lý Chill",
  "youtubeId": "d5pMz7KuGIQ",
  "searchQuery": "Vật Lý Chill XÁC SUẤT: cẩm nang đưa ra quyết định (Probability intro) Vật Lý Chill",
  "length": "15:00",
  "lang": "vi",
  "note": "Xác suất như một cẩm nang ra quyết định, mở đầu rất dễ hiểu bằng tiếng Việt."
}
```

## Nền tảng toán học

### Ba từ cần phân biệt

- **Không gian mẫu** $\Omega$: tập mọi kết quả có thể. Tung một xúc xắc: $\Omega = \{1, 2, 3, 4, 5, 6\}$.
- **Biến cố** (event): một tập con của $\Omega$. "Ra số chẵn" là $A = \{2, 4, 6\}$.
- **Xác suất** $P(A)$: một con số từ 0 tới 1 gán cho biến cố.

Khi mọi kết quả có khả năng như nhau thì xác suất chỉ là phép đếm:

$$
P(A) = \frac{\lvert A \rvert}{\lvert \Omega \rvert}
$$

Ở đây $\lvert A \rvert$ là số kết quả thuộc $A$, còn $\lvert \Omega \rvert$ là tổng số kết quả. Xác suất ra số chẵn là $3/6 = 0{,}5$.

### Bốn quy tắc dùng cả đời

**Phần bù.** Xác suất **không** xảy ra bằng 1 trừ xác suất xảy ra: $P(\bar{A}) = 1 - P(A)$. Mẹo quan trọng: gặp chữ "ít nhất một" thì tính phần bù "không có cái nào".

**Cộng.** $P(A \cup B) = P(A) + P(B) - P(A \cap B)$. Phải trừ phần chung vì nó bị đếm hai lần. Ký hiệu $\cup$ đọc là "hoặc", $\cap$ đọc là "và".

**Nhân.** $P(A \cap B) = P(A)\,P(B \mid A)$, trong đó $P(B \mid A)$ đọc là "xác suất của $B$ khi biết $A$ đã xảy ra", gọi là **xác suất có điều kiện**:

$$
P(B \mid A) = \frac{P(A \cap B)}{P(A)} \qquad (P(A) > 0)
$$

Nghĩa của nó là thu hẹp thế giới lại: chỉ nhìn những trường hợp $A$ xảy ra, rồi hỏi trong đó $B$ chiếm bao nhiêu.

**Độc lập.** $A$ và $B$ độc lập khi biết cái này không giúp đoán cái kia, tức $P(B \mid A) = P(B)$. Khi đó, và chỉ khi đó, ta được nhân thẳng: $P(A \cap B) = P(A)\,P(B)$.

**Ví dụ.** Rút hai lá bài từ bộ 52 lá, xác suất cả hai là át. Lá đầu $\frac{4}{52}$. Lá sau, khi đã biết lá đầu là át, còn $\frac{3}{51}$. Kết quả $\frac{4}{52} \cdot \frac{3}{51} \approx 0{,}45\%$. Nếu bỏ lá đầu lại rồi mới rút tiếp thì hai lần rút độc lập, và kết quả là $\left(\frac{4}{52}\right)^2 \approx 0{,}59\%$.

### Đếm mà không cần liệt kê

**Quy tắc nhân khi đếm:** có 3 áo và 4 quần thì có $3 \times 4 = 12$ bộ. Mật khẩu 4 chữ số có $10^4 = 10.000$ khả năng.

Từ đó ra mọi công thức đếm. Trước khi dùng, hãy hỏi hai câu: **thứ tự có quan trọng không**, và **có được lặp lại không**?

| Chọn $k$ từ $n$ | Được lặp | Không lặp |
|---|---|---|
| Thứ tự quan trọng | $n^k$ | $\frac{n!}{(n-k)!}$ (chỉnh hợp) |
| Thứ tự không quan trọng | $\binom{n+k-1}{k}$ | $\binom{n}{k} = \frac{n!}{k!\,(n-k)!}$ (tổ hợp) |

Dấu $n!$ đọc là "n giai thừa", bằng $1 \cdot 2 \cdots n$, là số cách xếp hàng $n$ người. Quy ước $0! = 1$.

**Vì sao tổ hợp chia cho $k!$?** Chọn 3 người từ 10 rồi xếp hàng thì có $10 \cdot 9 \cdot 8 = 720$ cách. Nếu chỉ cần chọn mà không xếp, thì mỗi nhóm 3 người đã bị đếm $3! = 6$ lần, nên còn $720 / 6 = 120$ nhóm.

**Còn ô "được lặp, không kể thứ tự"?** Quán có 4 vị trà, bạn mua 3 ly, trùng vị cũng được. Xếp ba ly thành hàng theo vị, rồi cắm 3 vách ngăn để chia 4 vị. Hàng đó có $3 + 3 = 6$ chỗ, và mỗi cách mua là một cách chọn 3 chỗ để đặt ly. Vậy có $\binom{6}{3} = 20$ cách, đúng bằng $\binom{n+k-1}{k}$ với $n = 4$, $k = 3$.

**Ví dụ.** Vé số chọn 6 số từ 45, thứ tự không quan trọng: $\binom{45}{6} = 8\,145\,060$ vé khác nhau. Mua mỗi ngày một vé thì trung bình hơn 22.000 năm mới trúng một lần.

### Giải bài sinh nhật

"Có ít nhất hai người trùng" là câu "ít nhất một", nên tính phần bù $\bar{A}$: **không ai trùng ai**. Người thứ nhất sinh ngày nào cũng được. Người thứ hai tránh 1 ngày, còn $\frac{364}{365}$. Người thứ ba tránh 2 ngày, và cứ thế:

$$
P(\bar{A}) = \frac{365}{365}\cdot\frac{364}{365}\cdots\frac{365 - n + 1}{365} = \prod_{i=0}^{n-1}\left(1 - \frac{i}{365}\right)
$$

Với $n = 23$ tích này còn 0,493, nên xác suất có trùng là 50,7%. Mấu chốt mà trực giác bỏ qua: 23 người tạo ra $\binom{23}{2} = 253$ **cặp**, và mỗi cặp là một cơ hội trùng.

### Xác suất nghĩa là gì, và luật số lớn

Nói "đồng xu ra ngửa với xác suất 0,5" nghĩa là gì, khi mỗi lần tung chỉ ra ngửa hoặc sấp? Nghĩa là nếu tung thật nhiều lần thì **tỉ lệ** ngửa tiến về 0,5. Đó là **luật số lớn** (law of large numbers): trung bình của $n$ lần thử độc lập tiến về giá trị đúng khi $n$ lớn dần.

Sai lệch giảm theo $\frac{1}{\sqrt{n}}$. Muốn chính xác gấp 10 lần thì phải thử gấp **100** lần. Con số này giải thích vì sao dữ liệu thêm bao nhiêu cũng thấy thiếu.

Lưu ý luật số lớn **không** nói rằng sau năm lần ngửa thì lần tới dễ ra sấp hơn. Đồng xu không có trí nhớ. Chuỗi may rủi đó chỉ bị pha loãng, không bị bù lại.

## Trực quan hóa và video

![Trái: xác suất có hai người trùng ngày sinh theo số người, vượt 50% ở 23 người và gần 100% từ 60 người. Phải: tỉ lệ mặt ngửa của năm chuỗi tung đồng xu, dao động mạnh lúc đầu rồi cùng hội tụ về 0,5 khi số lần tung tăng.](/images/sinh-nhat-va-luat-so-lon.svg)

Hình phải cho thấy năm người cùng tung một loại đồng xu. Ở 10 lần tung đầu, có người được 80% ngửa. Tới 10.000 lần thì cả năm đường gần như dính vào nhau. Mỗi khi thấy một kết quả thử nghiệm ấn tượng với vài chục mẫu, hãy nhớ phần bên trái của hình này.

```video
{
  "title": "Hoán vị - Chỉnh hợp - Tổ hợp (Giải thích bản chất) | Vật Lý Chill",
  "source": "Vật Lý Chill",
  "youtubeId": "FEJREp3omHA",
  "searchQuery": "Vật Lý Chill Hoán vị - Chỉnh hợp - Tổ hợp (Giải thích bản chất) Vật Lý Chill",
  "length": "18:19",
  "lang": "vi",
  "note": "Hoán vị, chỉnh hợp, tổ hợp giải thích từ bản chất, xem xong khỏi học thuộc công thức."
}
```

```video
{
  "title": "Luật Số Lớn: Tại Sao Càng Cá Cược Nhiều, Càng Dễ Thua Lỗ?",
  "source": "Bài Học 10 Phút",
  "youtubeId": "iV3WLVnCVmQ",
  "searchQuery": "Bài Học 10 Phút Luật Số Lớn: Tại Sao Càng Cá Cược Nhiều, Càng Dễ Thua Lỗ",
  "length": "11:48",
  "lang": "vi",
  "note": "Luật số lớn và lý do nhà cái luôn thắng về lâu dài."
}
```

```video
{
  "title": "Lecture 1: Probability and Counting | Statistics 110",
  "source": "Harvard University",
  "youtubeId": "KbB0FjPg0mw",
  "searchQuery": "Harvard University Lecture 1: Probability and Counting Statistics 110",
  "length": "46:29",
  "lang": "en",
  "note": "Bài giảng đầu tiên của khóa xác suất Harvard Stat 110, nổi tiếng là hay và có rất nhiều bài tập."
}
```

## Code thực hành

### Đếm và mô phỏng phải ra cùng một số

```python title="Bài toán ngày sinh, hai cách"
import math
import numpy as np


def trung_ngay(n: int) -> float:
    """Xác suất có ít nhất hai trong n người trùng ngày sinh."""
    khong_trung = 1.0
    for i in range(n):
        khong_trung *= 1 - i / 365
    return 1 - khong_trung


def mo_phong(n: int, so_lan: int, rng: np.random.Generator) -> float:
    """Tạo so_lan nhóm n người, đếm tỉ lệ nhóm có trùng."""
    ngay = np.sort(rng.integers(0, 365, size=(so_lan, n)), axis=1)
    co_trung = (np.diff(ngay, axis=1) == 0).any(axis=1)
    return co_trung.mean()


rng = np.random.default_rng(0)
for n in (10, 23, 50):
    print(f"{n} người: công thức {trung_ngay(n):.3f},"
          f" mô phỏng {mo_phong(n, 100_000, rng):.3f}")
print("Số vé 6/45:", f"{math.comb(45, 6):,}")
```

```output
10 người: công thức 0.117, mô phỏng 0.116
23 người: công thức 0.507, mô phỏng 0.508
50 người: công thức 0.970, mô phỏng 0.971
Số vé 6/45: 8,145,060
```

Mẹo trong `mo_phong`: sắp xếp ngày sinh của mỗi nhóm rồi lấy hiệu hai người kề nhau, hiệu bằng 0 nghĩa là trùng. Không cần vòng lặp Python nào.

### Mô phỏng trả lời cả những câu khó tính

Tung hai xúc xắc cho tới khi được tổng 12 thì trung bình mất bao nhiêu lần? Bạn chưa học công thức cũng không sao:

```python title="Chờ hai mặt 6"
import numpy as np

rng = np.random.default_rng(1)
tong = rng.integers(1, 7, size=(20_000, 400, 2)).sum(axis=2)
lan_dau = (tong == 12).argmax(axis=1) + 1      # lần đầu tiên ra 12
print("Trung bình khoảng", round(lan_dau.mean()), "lần")
print("Xác suất phải chờ hơn 36 lần:", (lan_dau > 36).mean().round(2))
print("Công thức:", round((35 / 36) ** 36, 2))
```

```output
Trung bình khoảng 36 lần
Xác suất phải chờ hơn 36 lần: 0.36
Công thức: 0.36
```

Trung bình là 36 lần, đúng bằng $1/p$ với $p = 1/36$. Nhưng hơn một phần ba số lần chơi phải chờ **lâu hơn** mức trung bình đó. Trung bình không kể hết câu chuyện.

## Bẫy thường gặp trong production

**1. Coi các sự cố là độc lập.** Hai máy chủ, mỗi máy hỏng với xác suất 1% mỗi ngày. Người ta nhân $0{,}01 \times 0{,}01$ rồi kết luận cả hai cùng hỏng chỉ một phần vạn. Nhưng hai máy cùng phòng, cùng nguồn điện, cùng bản cập nhật lỗi. Sự cố thật hiếm khi độc lập, và con số nhân ra thường lạc quan gấp hàng trăm lần.

**2. Đụng độ mã băm.** Bạn gán mã 32 bit ngẫu nhiên cho mỗi người dùng, nghĩ rằng 4 tỉ mã thì dư sức. Bài toán ngày sinh nói khác: chỉ cần khoảng 77.000 người là đã 50% có hai người trùng mã. Ước lượng nhanh: bắt đầu lo khi số phần tử tới cỡ **căn bậc hai** của số mã.

```python title="Khi nào mã băm bị trùng?"
import math

for bit in (32, 64, 128):
    n = math.sqrt(2 * 2**bit * math.log(2))     # xấp xỉ mốc 50%
    print(f"mã {bit:>3} bit: 50% có trùng khi có khoảng {n:.1e} phần tử")
```

```output
mã  32 bit: 50% có trùng khi có khoảng 7.7e+04 phần tử
mã  64 bit: 50% có trùng khi có khoảng 5.1e+09 phần tử
mã 128 bit: 50% có trùng khi có khoảng 2.2e+19 phần tử
```

**3. Đảo ngược điều kiện.** $P(A \mid B)$ và $P(B \mid A)$ là hai con số khác nhau. Hầu hết người nghiện từng uống cà phê không có nghĩa người uống cà phê hầu hết sẽ nghiện. Trong ML, "mô hình báo gian lận đúng 99% các vụ gian lận" không có nghĩa "99% số vụ bị báo là gian lận". Bài sau về định lý Bayes sẽ tính cho bạn thấy chênh lệch lớn thế nào.

**4. Quên cố định hạt giống ngẫu nhiên.** Mô phỏng không có `seed` thì mỗi lần chạy ra một số, không ai kiểm tra lại được kết quả của bạn. Luôn tạo `np.random.default_rng(seed)` và truyền nó vào hàm. Ngược lại, khi báo cáo thì hãy thử vài seed khác nhau để chắc rằng kết luận không phải do may.

## Kiểm tra hiểu bài

```quiz id="dem-xac-suat"
[
  {
    "id": "it-nhat-mot",
    "prompt": "Mỗi lần gọi API lỗi với xác suất 2%, các lần độc lập. Gọi 50 lần thì xác suất có ít nhất một lần lỗi khoảng bao nhiêu?",
    "options": [
      { "text": "2%", "explanation": "Đó là xác suất cho một lần gọi." },
      { "text": "100%", "explanation": "Nhân 50 với 2% ra 1, nhưng cộng như vậy đã đếm trùng những lần có nhiều lỗi." },
      { "text": "64%", "explanation": "Đúng. $1 - 0{,}98^{50} \\approx 0{,}636$.", "correct": true },
      { "text": "36%", "explanation": "Đây là xác suất không lỗi lần nào. Bạn quên lấy phần bù." }
    ]
  },
  {
    "id": "to-hop",
    "prompt": "Từ 8 đặc trưng, chọn 3 đặc trưng để thử huấn luyện. Có bao nhiêu bộ khác nhau?",
    "options": [
      { "text": "512", "explanation": "$8^3$ là khi được lặp lại và tính cả thứ tự." },
      { "text": "336", "explanation": "$8 \\cdot 7 \\cdot 6$ còn tính thứ tự, mà bộ đặc trưng thì không có thứ tự." },
      { "text": "56", "explanation": "Đúng. $\\binom{8}{3} = 336 / 6 = 56$.", "correct": true },
      { "text": "24", "explanation": "$8 \\times 3$ không ứng với cách đếm nào ở đây." }
    ]
  },
  {
    "id": "con-bac",
    "prompt": "Vòng quay ra đỏ 8 lần liên tiếp. Bạn nên nghĩ gì về lần thứ chín, nếu vòng quay công bằng?",
    "options": [
      { "text": "Đen dễ ra hơn vì phải cân bằng lại", "explanation": "Đây là ngụy biện của con bạc. Vòng quay không nhớ quá khứ." },
      { "text": "Đỏ dễ ra hơn vì đang có đà", "explanation": "Các lần quay độc lập nên không có đà." },
      { "text": "Xác suất vẫn như mọi lần", "explanation": "Đúng. Luật số lớn nói về tỉ lệ lâu dài, không nói gì về lần kế tiếp.", "correct": true },
      { "text": "Không thể tính được", "explanation": "Tính được, vì đề đã cho vòng quay công bằng." }
    ]
  },
  {
    "id": "doc-lap",
    "prompt": "$P(A) = 0{,}5$, $P(B) = 0{,}4$, $P(A \\cap B) = 0{,}3$. Hai biến cố có độc lập không?",
    "options": [
      { "text": "Có, vì đều nhỏ hơn 1", "explanation": "Phải so $P(A \\cap B)$ với tích hai xác suất." },
      { "text": "Không, vì $0{,}5 \\times 0{,}4 = 0{,}2 \\ne 0{,}3$", "explanation": "Đúng. Chúng hay xảy ra cùng nhau hơn mức ngẫu nhiên. $P(A \\mid B) = 0{,}75$ lớn hơn 0,5.", "correct": true },
      { "text": "Không, vì tổng của chúng khác 1", "explanation": "Tổng bằng 1 không liên quan tới độc lập." },
      { "text": "Có, vì $P(A \\cap B)$ khác 0", "explanation": "Khác 0 chỉ nói rằng chúng có thể cùng xảy ra." }
    ]
  }
]
```

**Bài tập nhỏ.** Trò chơi có ba cánh cửa, sau một cửa có xe hơi. Bạn chọn một cửa. Người dẫn chương trình, biết xe ở đâu, mở một cửa **khác** không có xe, rồi hỏi bạn có muốn đổi không. Hãy mô phỏng 100.000 lần để biết nên giữ hay nên đổi, rồi giải thích kết quả.

````solution
```python title="Bài toán Monty Hall"
import numpy as np

rng = np.random.default_rng(0)
n = 100_000
xe = rng.integers(0, 3, n)              # cửa có xe
chon = rng.integers(0, 3, n)            # cửa bạn chọn lúc đầu

print("Giữ:", (chon == xe).mean().round(3))
print("Đổi:", (chon != xe).mean().round(3))
```

```output
Giữ: 0.332
Đổi: 0.668
```

Dòng cuối ngắn vì có lập luận phía sau: người dẫn đã loại bớt một cửa không có xe, nên **đổi thì thắng đúng khi lúc đầu bạn chọn sai**. Mà lúc đầu chọn sai với xác suất 2/3. Hãy tưởng tượng có 100 cửa và người dẫn mở 98 cửa trống: cửa còn lại rõ ràng đáng nghi hơn cửa bạn chọn bừa.

Thông tin nằm ở chỗ người dẫn **biết** xe ở đâu. Nếu người dẫn mở bừa và tình cờ không trúng xe thì đổi hay giữ đều là 1/2.
````

Luyện đếm thêm ở [bộ đề đếm và xác suất](/problems/dem-xac-suat). Tiếp theo: [biến ngẫu nhiên, kỳ vọng và định lý Bayes](/lesson/xac-suat-va-bayes).
