## Trực giác

Sáng thứ Hai, chị chủ chuỗi cửa hàng xe đạp *Vòng Quay* gửi cho bạn bốn câu hỏi:

1. Khách biết tới cửa hàng qua Facebook, Google hay người quen thì nhóm nào hay mua hơn?
2. Ba người thợ thay xích nhanh như nhau, hay có người chậm hơn hẳn?
3. Đổi quy trình rồi, thời gian khách chờ có ngắn lại không? Có vài khách chờ lâu khủng khiếp nên trung bình cứ nhảy lung tung.
4. Hai mô hình dự đoán khách bỏ đi, cùng thử trên 500 khách, đúng 78,4% và 82%. Mô hình sau có hơn thật không?

[Bài thống kê suy luận](/lesson/thong-ke-suy-luan) đã dạy so hai tỉ lệ và so hai trung bình. Bốn câu này đều lệch khỏi hai khuôn đó một chút. Mở sách thống kê ra thì thấy cả chục cái tên: khi bình phương, ANOVA, Mann–Whitney, Kruskal–Wallis, McNemar. Nhìn đã muốn đóng lại.

Tin vui: tất cả chỉ là **một ý duy nhất** mặc những bộ quần áo khác nhau.

> Chọn một con số đo xem dữ liệu "lạ" tới đâu. Tưởng tượng thế giới không có gì đặc biệt, xem con số đó thường lớn cỡ nào. Con số thật mà lạ hơn hẳn thì tin là có chuyện.

Học xong bài này, bạn sẽ chọn được đúng kiểm định cho từng câu hỏi, và khi quên hết tên gọi thì vẫn tự làm được bằng mười dòng Python.

```video
{
  "title": "Hướng dẫn lựa chọn test thống kê phù hợp | TS.BS.Vũ Duy Kiên",
  "source": "TS.BS. Vũ Duy Kiên | Nghiên cứu khoa học",
  "youtubeId": "IQumNwdV9bg",
  "searchQuery": "TS BS Vũ Duy Kiên Nghiên cứu khoa học Hướng dẫn lựa chọn test thống kê phù hợp TS BS Vũ Duy Kiên",
  "length": "5:31",
  "lang": "vi",
  "note": "Năm phút về cách chọn kiểm định theo loại dữ liệu."
}
```

## Nền tảng toán học

### Hỏi ba câu trước khi chọn

*Kết quả đo là số hay là loại? Có mấy nhóm? Các nhóm là những người khác nhau, hay cùng một người đo nhiều lần?*

| Kết quả đo | Hai nhóm khác người | Cùng người, đo hai lần | Từ ba nhóm trở lên |
|---|---|---|---|
| Số, không quá lệch | t của Welch | t theo cặp | **ANOVA** |
| Số, rất lệch hoặc chỉ là thứ hạng | **Mann–Whitney** | Wilcoxon theo cặp | **Kruskal–Wallis** |
| Loại (mua hay không, chọn món nào) | hai tỉ lệ, hoặc **khi bình phương** | **McNemar** | **khi bình phương** |

Không khớp ô nào, hoặc bạn muốn so một thứ lạ như phân vị 90? Dùng **kiểm định hoán vị** (permutation test): nếu nhóm chẳng quan trọng gì thì xáo trộn nhãn nhóm cũng không đổi gì. Cứ xáo vài nghìn lần rồi xem con số thật có nằm ngoài rìa không. Mọi công thức dưới đây chỉ là cách tính tắt cho việc xáo trộn đó, từ thời chưa có máy tính.

### Khi bình phương: đếm thực tế so với đếm mong đợi

Câu hỏi 1 cho ra một bảng đếm:

| Kênh | Mua | Không mua | Tổng |
|---|---|---|---|
| Facebook | 84 | 316 | 400 |
| Google | 60 | 340 | 400 |
| Người quen | 36 | 264 | 300 |
| Tổng | 180 | 920 | 1.100 |

Nếu kênh chẳng liên quan gì tới việc mua thì mỗi kênh phải có cùng tỉ lệ mua chung, $180/1100 \approx 16{,}4\%$. Vậy nhóm Facebook *đáng lẽ* có $400 \times 16{,}4\% \approx 65{,}5$ người mua. Con số đáng lẽ ấy của ô hàng $i$, cột $j$ là:

$$
E_{ij} = \frac{R_i\, C_j}{n}
\tag{1}
$$

Cộng độ lệch của mọi ô lại, ô nào vốn đã ít người thì lệch một chút cũng tính là nhiều:

$$
\chi^2 = \sum_{i=1}^{r} \sum_{j=1}^{c} \frac{(O_{ij} - E_{ij})^2}{E_{ij}}
\tag{2}
$$

- $O_{ij}$: số đếm được. $R_i, C_j$: tổng hàng $i$ và tổng cột $j$. $n$: tổng cả bảng. $r, c$: số hàng và số cột.
- Khi không có gì đặc biệt, $\chi^2$ theo phân phối khi bình phương với $(r - 1)(c - 1)$ bậc tự do.

Ở đây $\chi^2 = 11{,}0$, 2 bậc tự do, p-value khoảng 0,004. Kênh có liên quan tới việc mua.

### ANOVA: khác nhau giữa các nhóm hay chỉ là ồn?

Ba người thợ, mỗi người thay sáu bộ xích, trung bình 31, 36,5 và 32 phút. Ba con số khác nhau thì đương nhiên rồi. Câu hỏi là chúng khác nhau **nhiều hơn mức mà sự lên xuống của từng lần làm có thể gây ra** không. ANOVA (analysis of variance, phân tích phương sai) lấy tỉ số của hai độ dao động:

$$
F = \frac{ \displaystyle \frac{1}{g - 1} \sum_{j=1}^{g} n_j (\bar{x}_j - \bar{x})^2 }{ \displaystyle \frac{1}{n - g} \sum_{j=1}^{g} \sum_{i=1}^{n_j} (x_{ij} - \bar{x}_j)^2 }
\tag{3}
$$

- $g$: số nhóm. $n_j$: số lần đo của nhóm $j$, tổng là $n$. $x_{ij}$: lần đo thứ $i$ của nhóm $j$.
- $\bar{x}_j$: trung bình nhóm $j$. $\bar{x}$: trung bình tất cả.
- Trên tử: trung bình các nhóm dao động cỡ nào. Dưới mẫu: bên trong mỗi nhóm dao động cỡ nào.

Không có gì đặc biệt thì hai con số xấp xỉ nhau và $F$ quanh 1. Ba thợ này cho $F = 7{,}9$.

Sao không so từng cặp bằng kiểm định t cho quen? Vì ba nhóm là ba cặp, mười nhóm là 45 cặp, và [thử nhiều lần thì thế nào cũng có báo động giả](/lesson/thong-ke-suy-luan). ANOVA hỏi đúng một câu: *có ai khác không*. Khi câu trả lời là có, dùng **Tukey** để tìm xem ai khác ai mà vẫn giữ tổng rủi ro báo nhầm ở 5%.

### Khi dữ liệu có vài con số khổng lồ: dùng thứ hạng

Thời gian chờ của khách thường là 5, 8, 12 phút, thỉnh thoảng có người 170 phút. Một người đó kéo cả trung bình lẫn độ lệch chuẩn đi xa. **Mann–Whitney** bỏ con số cụ thể, chỉ hỏi ai lớn hơn ai. Ghép mỗi khách nhóm A với mỗi khách nhóm B rồi đếm:

$$
U = \sum_{i=1}^{n_1} \sum_{k=1}^{n_2} \Bigl( [a_i > b_k] + \tfrac{1}{2}[a_i = b_k] \Bigr),
\qquad
\frac{U}{n_1 n_2} \approx P(A > B)
\tag{4}
$$

- $[\cdot]$: bằng 1 khi điều trong ngoặc đúng, bằng 0 khi sai. $n_1, n_2$: số người mỗi nhóm.
- $U / (n_1 n_2)$: bốc bừa một người ở mỗi nhóm thì người của A lớn hơn bao nhiêu phần trăm số lần.

Nhìn quen không? Đây **chính là AUC** của [đường ROC](/lesson/overfitting-va-danh-gia-mo-hinh), với "điểm" là thời gian chờ và "nhãn" là nhóm. Hai nhóm như nhau thì tỉ số này quanh 0,5, và khi mẫu không quá nhỏ, $U$ dao động theo hình chuông:

$$
\mathbb{E}[U] = \frac{n_1 n_2}{2},
\qquad
\mathrm{Var}(U) = \frac{n_1 n_2 (n_1 + n_2 + 1)}{12}
\tag{5}
$$

**Kruskal–Wallis** là cùng ý tưởng cho ba nhóm trở lên: xếp hạng tất cả rồi làm ANOVA trên thứ hạng.

### Hai cột cùng tăng mà không thẳng hàng: Spearman và Kendall

[Tương quan Pearson](/lesson/phan-phoi-xac-suat) chỉ đo *đường thẳng*, và một con số khổng lồ đủ làm nó lệch hẳn. Năm quán có 10, 20, 30, 40 và 1.000 nghìn người theo dõi, điểm đánh giá lần lượt là 3,5; 3,8; 4,0; 4,4; 4,5. Quán nào đông người theo dõi hơn thì điểm cao hơn, không có ngoại lệ. Vậy mà Pearson chỉ cho 0,64.

**Spearman** đổi mỗi cột thành thứ hạng rồi mới tính Pearson. Năm quán trên có thứ hạng trùng khít nhau, nên được đúng 1. Khi trong cột không có hai giá trị nào bằng nhau, công thức gọn lại thành:

$$
\rho = 1 - \frac{6 \sum_{i=1}^{n} d_i^2}{n (n^2 - 1)}
$$

- $d_i$: thứ hạng ở cột này trừ thứ hạng ở cột kia, của dòng thứ $i$. $n$: số dòng.

**Kendall** hỏi kiểu khác: bốc hai dòng bất kỳ, hai cột có xếp chúng *cùng chiều* không?

$$
\tau = \frac{C - D}{n (n - 1) / 2}
$$

- $C, D$: số cặp cùng chiều và số cặp ngược chiều. Mẫu số là tổng số cặp.

**Ví dụ.** Hai giám khảo xếp năm món: người thứ nhất xếp 1, 2, 3, 4, 5, người thứ hai xếp 2, 1, 4, 3, 5. Tổng bình phương của hiệu là 4, nên $\rho = 1 - \frac{24}{120} = 0{,}8$. Trong 10 cặp món có 2 cặp ngược chiều, nên $\tau = \frac{8 - 2}{10} = 0{,}6$. Hai con số đo hai thứ khác nhau, đừng đem so với nhau.

Nên dùng chúng khi cột là số sao, khi có đuôi dài, hoặc khi hai cột cùng tăng nhưng theo đường cong. Người làm ML hay dùng Spearman để hỏi "máy chấm và người chấm có xếp giống nhau không". Cả hai vẫn **mù trước hình chữ U**: nhiệt độ quá thấp hay quá cao đều vắng khách thì tương quan vẫn quanh 0.

### Hai mô hình trên cùng một bộ đề: McNemar

Câu hỏi 4 dễ sập bẫy nhất. Hai mô hình cùng làm 500 câu, nên phần lớn các câu hai bên *cùng đúng* hoặc *cùng sai*, chẳng nói lên ai hơn. Chỉ những câu hai bên khác nhau mới đáng xem:

| | Mô hình mới đúng | Mô hình mới sai |
|---|---|---|
| **Mô hình cũ đúng** | 380 | $b = 12$ |
| **Mô hình cũ sai** | $c = 30$ | 78 |

Nếu hai mô hình ngang tài thì trong 42 câu khác nhau, mỗi bên thắng một nửa, như tung đồng xu:

$$
\chi^2 = \frac{(b - c)^2}{b + c}
\tag{6}
$$

- $b, c$: số câu chỉ mô hình cũ đúng và số câu chỉ mô hình mới đúng. Con số này có 1 bậc tự do.

Ở đây $(12 - 30)^2 / 42 \approx 7{,}7$, p-value khoảng 0,005. Nếu quên chuyện cùng bộ đề mà so hai tỉ lệ như hai nhóm người lạ, p-value sẽ là 0,15 và bạn kết luận "chưa có gì khác". Cùng một dữ liệu, chọn sai kiểm định là bỏ lỡ một cải tiến thật.

### Lạ tới đâu và lớn tới đâu là hai chuyện

p-value nhỏ chỉ nói "khó mà do may rủi". Có một triệu khách thì chênh lệch 0,1 điểm phần trăm cũng cho p-value rất nhỏ. Luôn báo kèm **độ lớn của khác biệt** (effect size):

| Kiểm định | Độ lớn nên báo |
|---|---|
| t | chênh lệch trung bình kèm khoảng tin cậy, hoặc [d của Cohen](/formulas?chuong=thong-ke) |
| Mann–Whitney | $P(A > B)$ ở công thức (4) |
| ANOVA | phần phương sai do nhóm giải thích, $\eta^2$ |
| khi bình phương | V của Cramér, $\sqrt{\chi^2 / \bigl(n \min(r - 1, c - 1)\bigr)}$ |

V của Cramér đi từ 0 (chẳng liên quan) tới 1 (biết hàng là biết cột). Bảng ba kênh ở trên có $V = \sqrt{11/1100} = 0{,}1$: liên quan là có thật, nhưng yếu.

## Trực quan hóa và video

![Ba hình cạnh nhau. Hình trái: thời gian thay xích của ba thợ, các chấm nằm sát quanh ba vạch trung bình, F bằng 7,9. Hình giữa: ba vạch trung bình y hệt nhưng các chấm trải rộng gấp bốn, F chỉ còn 0,5. Hình phải: sau 10.000 lần xáo nhãn thợ, F hầu hết nằm dưới 4, vạch F thật bằng 7,9 đứng tách hẳn ở rìa phải.](/images/chon-kiem-dinh-thong-ke.svg)

Hai hình đầu có **cùng ba trung bình**. Khác nhau ở độ ồn bên trong mỗi nhóm, và chỉ nhìn ba con số trung bình thì không thể biết. Hình thứ ba là toàn bộ ý tưởng của kiểm định: xáo nhãn thật nhiều lần để biết "không có gì đặc biệt" trông ra sao.

**Tự thử:** Chọn kiểm định cho mỗi tình huống.

1. 12 nhân viên được đo tốc độ làm việc trước và sau một khóa học.
2. Số khách tới cửa hàng theo bảy ngày trong tuần có đều nhau không?
3. Điểm đánh giá 1 tới 5 sao của hai món ăn, hai nhóm khách khác nhau.
4. Doanh thu mỗi hóa đơn ở bốn chi nhánh, lệch nặng vì vài hóa đơn mua cả chục xe.

````solution title="Đáp án phần Tự thử"
1. t theo cặp, vì cùng một người đo hai lần. Hiệu của từng người lệch nặng thì dùng Wilcoxon theo cặp.
2. Khi bình phương với một hàng: số mong đợi của mỗi ngày là tổng chia bảy, 6 bậc tự do.
3. Mann–Whitney. Sao là thứ hạng, khoảng cách từ 1 tới 2 sao chưa chắc bằng từ 4 tới 5.
4. Kruskal–Wallis, hoặc ANOVA trên log của doanh thu. Nếu điều chị chủ quan tâm là *tổng tiền* thì phải so trung bình, và lúc đó kiểm định hoán vị trên trung bình là lựa chọn thẳng nhất.
````

```video
{
  "title": "Kiểm định Khi bình phương, Giải thích rõ | Phân Tích Thống Kê 46 | Learn to do SCIENCE",
  "source": "Learn to do SCIENCE",
  "youtubeId": "N3wSSVPqucM",
  "searchQuery": "Learn to do SCIENCE Kiểm định Khi bình phương Giải thích rõ Phân Tích Thống Kê 46 Learn to do SCIENCE",
  "length": "9:03",
  "lang": "vi",
  "note": "Khi bình phương giải thích chậm, có ví dụ tính tay."
}
```

```video
{
  "title": "Phân tích phương sai một yếu tố (One-Way ANOVA) | Phân Tích Thống Kê 23 | Learn to do SCIENCE",
  "source": "Learn to do SCIENCE",
  "youtubeId": "JWiznZZEjBw",
  "searchQuery": "Learn to do SCIENCE Phân tích phương sai một yếu tố One-Way ANOVA Phân Tích Thống Kê 23 Learn to do SCIENCE",
  "length": "12:39",
  "lang": "vi",
  "note": "ANOVA một yếu tố: vì sao so trung bình mà lại đi xét phương sai."
}
```

```video
{
  "title": "Mann-Whitney U Test [Simply explained]",
  "source": "numiqo",
  "youtubeId": "LcxB56PzylA",
  "searchQuery": "numiqo Mann-Whitney U Test Simply explained",
  "length": "8:20",
  "lang": "en",
  "note": "Mann–Whitney: từ con số tới thứ hạng."
}
```

```video
{
  "title": "Statistics made easy ! ! !   Learn about the t-test, the chi square test, the p value and more",
  "source": "Global Health with Greg Martin",
  "youtubeId": "I10q6fjPxJ0",
  "searchQuery": "Global Health with Greg Martin Statistics made easy Learn about the t-test the chi square test the p value and more",
  "length": "12:50",
  "lang": "en",
  "note": "Nhìn lại toàn cảnh: t, khi bình phương, p-value trong một video."
}
```

```video
{
  "title": "Phân tích tương quan Spearman | Phân Tích Thống Kê 37 | Learn to do SCIENCE",
  "source": "Learn to do SCIENCE",
  "youtubeId": "syhslfV2qf8",
  "searchQuery": "Learn to do SCIENCE Phân tích tương quan Spearman Phân Tích Thống Kê 37 Learn to do SCIENCE",
  "length": "10:46",
  "lang": "vi",
  "note": "Tương quan Spearman là gì và khi nào dùng nó thay cho Pearson."
}
```

```video
{
  "title": "Quantile-Quantile Plots (QQ plots), Clearly Explained!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "okjYjClSjOg",
  "searchQuery": "StatQuest with Josh Starmer Quantile-Quantile Plots QQ plots Clearly Explained",
  "length": "6:56",
  "lang": "en",
  "note": "Đồ thị Q–Q được dựng lên từ từng điểm một, đúng cách làm trong bẫy số một ở cuối bài."
}
```

## Code thực hành

### Một hàm cho mọi kiểm định

```python title="Xáo nhãn 5.000 lần, thay cho ba công thức"
from typing import Callable

import numpy as np
from scipy import stats

rng = np.random.default_rng(0)


def hoan_vi(do: Callable, nhom: np.ndarray, kq: np.ndarray,
            lan: int = 5000) -> float:
    """p-value: xáo nhãn thì có mấy phần trăm số lần lạ ít nhất như thật."""
    that = do(nhom, kq)
    dem = sum(do(rng.permutation(nhom), kq) >= that - 1e-12
              for _ in range(lan))
    return (dem + 1) / (lan + 1)  # cộng 1 để không bao giờ ra đúng 0


def f_anova(nhom: np.ndarray, x: np.ndarray) -> float:
    cac = [x[nhom == g] for g in np.unique(nhom)]
    n, g = len(x), len(cac)
    giua = sum(len(c) * (c.mean() - x.mean()) ** 2 for c in cac) / (g - 1)
    trong = sum(((c - c.mean()) ** 2).sum() for c in cac) / (n - g)
    return giua / trong  # công thức (3)


phut = np.array([31, 28, 35, 30, 33, 29,  # thợ 0
                 36, 38, 33, 40, 35, 37,  # thợ 1
                 30, 34, 32, 29, 36, 31])  # thợ 2
tho = np.repeat([0, 1, 2], 6)
print(f"F tự tính: {f_anova(tho, phut):.3f}")
kq = stats.f_oneway(*(phut[tho == g] for g in range(3)))
print(f"SciPy:     {kq.statistic:.3f}, p-value theo công thức "
      f"{kq.pvalue:.4f}")
print(f"xáo nhãn:  p-value {hoan_vi(f_anova, tho, phut):.4f}")

sau = stats.tukey_hsd(*(phut[tho == g] for g in range(3)))
k = sau.confidence_interval()
for a, b in ((0, 1), (0, 2), (1, 2)):
    print(f"thợ {a} trừ thợ {b}: {sau.statistic[a, b]:+.1f} phút, "
          f"95% trong [{k.low[a, b]:+.1f}, {k.high[a, b]:+.1f}]")
```

```output
F tự tính: 7.923
SciPy:     7.923, p-value theo công thức 0.0045
xáo nhãn:  p-value 0.0052
thợ 0 trừ thợ 1: -5.5 phút, 95% trong [-9.3, -1.7]
thợ 0 trừ thợ 2: -1.0 phút, 95% trong [-4.8, +2.8]
thợ 1 trừ thợ 2: +4.5 phút, 95% trong [+0.7, +8.3]
```

Công thức và cách xáo nhãn cho p-value gần như nhau. Tukey nói rõ hơn: chỉ thợ 1 chậm hơn hai người kia, còn thợ 0 và thợ 2 thì chưa thấy khác. Khoảng nào chứa số 0 là chưa kết luận được.

### Kênh nào mang khách mua về?

```python title="Khi bình phương: ô nào góp phần nhiều nhất?"
import numpy as np
from scipy import stats

ten = ["Facebook", "Google", "Người quen"]
O = np.array([[84, 316], [60, 340], [36, 264]])  # mua, không mua

E = O.sum(axis=1, keepdims=True) * O.sum(axis=0) / O.sum()  # công thức (1)
chi2 = ((O - E) ** 2 / E).sum()  # công thức (2)
bac = (O.shape[0] - 1) * (O.shape[1] - 1)
print(f"khi bình phương {chi2:.2f}, bậc tự do {bac}, "
      f"p-value {stats.chi2.sf(chi2, bac):.4f}")
print("khớp SciPy:", np.isclose(
    stats.chi2_contingency(O, correction=False).statistic, chi2))
print(f"V của Cramér: {np.sqrt(chi2 / O.sum() / (min(O.shape) - 1)):.2f}")

du = (O - E) / np.sqrt(E)  # ô nào lệch nhiều so với mong đợi?
for t, o, d in zip(ten, O, du):
    print(f"{t:10s} tỉ lệ mua {o[0] / o.sum():.0%}, "
          f"độ lệch ô mua {d[0]:+.1f}")

print("\nCùng tỉ lệ nhưng nhập nhầm phần trăm thay cho số đếm:")
phan_tram = 100 * O / O.sum(axis=1, keepdims=True)
print(f"p-value {stats.chi2_contingency(phan_tram).pvalue:.2f}")
```

```output
khi bình phương 11.00, bậc tự do 2, p-value 0.0041
khớp SciPy: True
V của Cramér: 0.10
Facebook   tỉ lệ mua 21%, độ lệch ô mua +2.3
Google     tỉ lệ mua 15%, độ lệch ô mua -0.7
Người quen tỉ lệ mua 12%, độ lệch ô mua -1.9

Cùng tỉ lệ nhưng nhập nhầm phần trăm thay cho số đếm:
p-value 0.21
```

Dòng cuối là lỗi rất hay gặp. Kiểm định cần biết bạn đã đếm **bao nhiêu người**. Đưa phần trăm vào thì nó tưởng mỗi kênh chỉ có đúng 100 khách, và khác biệt thật biến mất.

### Dữ liệu lệch thì chọn sai là mất sức

Lực kiểm định là xác suất phát hiện được khác biệt có thật. Ta đo nó bằng cách tạo 4.000 thí nghiệm giả, mỗi thí nghiệm 20 người một bên:

```python title="t và Mann–Whitney trên hai kiểu dữ liệu"
import numpy as np
from scipy import stats

rng = np.random.default_rng(2)
LAN, N = 4000, 20


def ti_le_bao(tao, dich: float) -> list[str]:
    """Phần trăm số thí nghiệm có p-value dưới 5%."""
    A, B = tao(0.0, (LAN, N)), tao(dich, (LAN, N))
    t = stats.ttest_ind(A, B, axis=1, equal_var=False).pvalue
    u = stats.mannwhitneyu(A, B, axis=1).pvalue
    return [f"{np.mean(p < 0.05):4.0%}" for p in (t, u)]


def chuan(m, co):
    return rng.normal(m, 1, co)


def lech(m, co):  # như thời gian chờ: đa số nhỏ, thỉnh thoảng rất lớn
    return rng.lognormal(m, 1, co)


print("                               t   Mann–Whitney")
for ten, tao in (("hình chuông", chuan), ("lệch nặng", lech)):
    print(f"{ten:12s} không khác gì ", *ti_le_bao(tao, 0.0), sep="  ")
    print(f"{ten:12s} có khác thật  ", *ti_le_bao(tao, 0.8), sep="  ")
```

```output
                               t   Mann–Whitney
hình chuông  không khác gì     5%    5%
hình chuông  có khác thật     70%   68%
lệch nặng    không khác gì     4%    5%
lệch nặng    có khác thật     49%   66%
```

Khi không có gì khác, cả hai đều báo nhầm quanh 5%, đúng như đã hứa. Khi có khác thật thì với dữ liệu hình chuông, Mann–Whitney chỉ kém t một chút. Với dữ liệu lệch nặng, t bỏ lỡ hơn một nửa, còn Mann–Whitney phát hiện được khoảng hai phần ba. Thứ hạng là lựa chọn an toàn khi bạn không chắc dữ liệu có đẹp không.

### Một cặp mô hình, hai kết luận

```python title="Cùng 500 câu, có và không kể chuyện chung đề"
import numpy as np
from scipy import stats

cung_dung, b, c, cung_sai = 380, 12, 30, 78
n = cung_dung + b + c + cung_sai
cu, moi = cung_dung + b, cung_dung + c
print(f"mô hình cũ {cu / n:.1%}, mô hình mới {moi / n:.1%}")

bang = [[cu, n - cu], [moi, n - moi]]
sai_cach = stats.chi2_contingency(bang, correction=False).pvalue
print(f"coi như hai nhóm lạ:  p-value {sai_cach:.3f}")

chi2 = (b - c) ** 2 / (b + c)  # công thức (6)
print(f"McNemar:              p-value {stats.chi2.sf(chi2, 1):.3f}")
xu = stats.binomtest(b, b + c).pvalue
print(f"tung đồng xu 42 lần:  p-value {xu:.3f}")
```

```output
mô hình cũ 78.4%, mô hình mới 82.0%
coi như hai nhóm lạ:  p-value 0.153
McNemar:              p-value 0.005
tung đồng xu 42 lần:  p-value 0.008
```

Dòng cuối là bản chính xác của McNemar, không cần xấp xỉ, nên dùng khi $b + c$ dưới 25. Hãy lưu lại kết quả **từng câu** của mỗi mô hình. Chỉ lưu hai con số 78,4% và 82% thì sau này không cách nào làm phép so này được nữa.

## Bẫy thường gặp trong production

### Kiểm tra "có phải hình chuông không" rồi mới chọn

Nhiều sách bảo chạy kiểm định Shapiro trước, p-value dưới 0,05 thì chuyển sang Mann–Whitney. Cách này hỏng cả hai đầu. Mẫu nhỏ thì Shapiro không đủ sức thấy điều gì. Mẫu lớn thì nó luôn kêu "không chuẩn", đúng lúc kiểm định t đã rất ổn nhờ [định lý giới hạn trung tâm](/lesson/phan-phoi-xac-suat). Hãy vẽ dữ liệu ra xem, và chọn theo **câu hỏi**: quan tâm tổng tiền thì so trung bình, quan tâm người dùng điển hình thì dùng thứ hạng.

Hình hợp nhất cho việc này là **đồ thị Q–Q**. Xếp dữ liệu từ nhỏ tới lớn, rồi đặt từng giá trị cạnh con số mà một hình chuông cùng cỡ mẫu sẽ cho ở đúng vị trí ấy. Giống hình chuông thì các chấm nằm dọc một đường thẳng:

```python title="Đồ thị Q–Q: nhìn hai đầu là biết đuôi dày hay không"
import matplotlib.pyplot as plt
import numpy as np
from scipy import stats

rng = np.random.default_rng(4)
mau = {
    "hình chuông": rng.normal(12, 3, 300),
    "lệch phải": rng.lognormal(2.3, 0.6, 300),
    "đuôi dày": 12 + 2 * rng.standard_t(3, 300),
}
muc = (np.arange(1, 301) - 0.5) / 300
chuong = stats.norm.ppf(muc)             # hình chuông sẽ cho số mấy?

fig, cac_o = plt.subplots(1, 3, figsize=(8, 2.9), layout="constrained")
for ax, (ten, x) in zip(cac_o, mau.items()):
    z = np.sort((x - x.mean()) / x.std())
    ax.plot(chuong, z, ".", ms=4)
    ax.plot([-3, 3], [-3, 3], color="gray", lw=1)
    ax.set(title=ten, xlabel="hình chuông cho", ylim=(-4.5, 7))
    print(f"{ten:12s} hai đầu {z[0]:5.1f} và {z[-1]:4.1f}, "
          f"hình chuông cho {chuong[0]:.1f} và {chuong[-1]:.1f}")
cac_o[0].set_ylabel("dữ liệu có")
plt.show()
```

```output
hình chuông  hai đầu  -3.1 và  2.7, hình chuông cho -2.9 và 2.9
lệch phải    hai đầu  -1.4 và  4.4, hình chuông cho -2.9 và 2.9
đuôi dày     hai đầu  -4.3 và  5.1, hình chuông cho -2.9 và 2.9
```

Lệch phải thì cả hai đầu đều nằm *trên* đường thẳng. Đuôi dày thì đầu trái chúc xuống, đầu phải vểnh lên. Còn các chấm hơi rung rinh quanh đường thẳng là chuyện bình thường, nhất là ở hai đầu.

### Một nghìn dòng của hai mươi người

Bảng dữ liệu có 1.000 lượt mua, nhưng chỉ từ 20 khách. Các lượt của cùng một người rất giống nhau, nên thật ra bạn có 20 mẫu chứ không phải 1.000. Mọi kiểm định ở trên đều giả định các dòng **độc lập**. Hãy gộp về một con số cho mỗi khách trước, hoặc khi xáo nhãn thì xáo cả khách, không xáo từng lượt.

### Bảng đếm có ô quá ít

Công thức (2) là xấp xỉ, và xấp xỉ này tệ khi có ô mong đợi dưới 5. Với bảng nhỏ hãy dùng kiểm định chính xác của Fisher (`stats.fisher_exact`) hoặc xáo nhãn. Đừng gộp các ô lại cho tới khi ra kết quả đẹp.

### Tưởng Mann–Whitney so hai trung vị

Hai nhóm có thể có cùng trung vị mà Mann–Whitney vẫn báo khác, vì nó đo $P(A > B)$ chứ không đo trung vị. Hãy báo đúng thứ nó đo: "khách theo quy trình mới chờ ít hơn khách cũ trong 68% số cặp". Muốn nói về trung vị thì dùng bootstrap.

### Báo p-value mà quên báo lớn bao nhiêu

"Kênh Facebook tốt hơn, p = 0,004" nghe rất kêu. Chị chủ cần câu khác: Facebook mang về 21 người mua trên 100 khách, người quen 12 trên 100, và mỗi khách từ Facebook tốn bao nhiêu tiền. Quyết định nằm ở độ lớn và chi phí, p-value chỉ nói có nên tin rằng khác biệt là thật.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "ghep-cap",
    "prompt": "Bạn cho 30 khách dùng thử cả hai bản ứng dụng rồi hỏi mỗi người thích bản A, thích bản B hay thấy như nhau. 18 người thích B, 5 người thích A. Làm gì tiếp?",
    "options": [
      { "text": "Khi bình phương trên bảng 2 × 2 với 30 người mỗi bản", "explanation": "Chỉ có 30 người chứ không phải 60, và mỗi người đã cho ý kiến về cả hai bản." },
      { "text": "Xét 23 người có chọn, xem 18 trên 23 có lạ với đồng xu cân không", "explanation": "Đúng. Đây là McNemar ở dạng chính xác, người thấy như nhau không nghiêng về bên nào.", "correct": true },
      { "text": "Kiểm định t cho hai nhóm độc lập trên số người thích", "explanation": "Mỗi bản chỉ có một con số đếm, không có gì để tính độ lệch chuẩn." },
      { "text": "ANOVA vì có tới ba loại câu trả lời khác nhau", "explanation": "ANOVA so trung bình của các nhóm số đo, ở đây kết quả là loại." }
    ]
  },
  {
    "id": "anova-gi",
    "prompt": "ANOVA so doanh số của 6 chi nhánh cho p-value 0,01. Kết luận nào đúng?",
    "options": [
      { "text": "Cả 6 chi nhánh đều có doanh số khác nhau", "explanation": "ANOVA không nói vậy. Có khi năm nơi giống hệt nhau và một nơi lệch." },
      { "text": "Chi nhánh có trung bình cao nhất chắc chắn tốt nhất", "explanation": "Chưa so cặp nào cả, và mẫu vẫn còn dao động." },
      { "text": "Xác suất các chi nhánh như nhau là 1%", "explanation": "Đây là cách hiểu sai p-value phổ biến nhất." },
      { "text": "Có ít nhất một chi nhánh khác, cần so tiếp để biết nơi nào", "explanation": "Đúng. Bước tiếp theo là Tukey, giữ tổng rủi ro báo nhầm ở 5%.", "correct": true }
    ]
  },
  {
    "id": "phan-tram",
    "prompt": "Hai kênh có tỉ lệ mua 21% và 12%. Bạn đưa bảng [[21, 79], [12, 88]] vào khi bình phương và được p = 0,13. Sai ở đâu?",
    "options": [
      { "text": "Bảng phải là số người đếm được, không phải phần trăm", "explanation": "Đúng. Đưa phần trăm vào thì kiểm định tưởng mỗi kênh có đúng 100 người.", "correct": true },
      { "text": "Không sai, tỉ lệ giống nhau thì p-value giống nhau", "explanation": "p-value phụ thuộc rất mạnh vào số người, cùng tỉ lệ mà nhiều người hơn thì chắc chắn hơn." },
      { "text": "Phải đổi sang Mann–Whitney vì dữ liệu bị lệch", "explanation": "Mua hay không mua là loại, không phải số đo có thứ hạng." },
      { "text": "Phải chia 0,05 cho 2 vì có tới hai kênh", "explanation": "Mới chỉ có một phép so, chưa cần hiệu chỉnh." }
    ]
  },
  {
    "id": "doc-lap",
    "prompt": "Một ứng dụng có 50 người dùng, mỗi người mở khoảng 200 lần. So thời gian mỗi lần mở của hai phiên bản, 25 người một bên, kiểm định t trên 10.000 dòng cho p = 0,0001. Bạn nghĩ gì?",
    "options": [
      { "text": "Rất chắc chắn, vì mẫu có tới mười nghìn dòng", "explanation": "Các dòng của cùng một người gần như chép lại nhau, không phải mười nghìn bằng chứng." },
      { "text": "Nên bỏ bớt dữ liệu cho tới khi còn 50 dòng ngẫu nhiên", "explanation": "Vứt dữ liệu đi không sửa được chuyện các dòng dính nhau, chỉ làm kết quả nhiễu hơn." },
      { "text": "Chưa tin được, phải gộp về một số cho mỗi người rồi so 25 với 25", "explanation": "Đúng. Đơn vị được chia ngẫu nhiên là người, nên số mẫu là số người.", "correct": true },
      { "text": "Nên đổi sang khi bình phương vì số dòng quá lớn", "explanation": "Số dòng lớn không quyết định loại kiểm định, loại dữ liệu mới quyết định." }
    ]
  },
  {
    "id": "pearson-thap-spearman-cao",
    "prompt": "Giữa số người theo dõi và số đơn hàng, Pearson bằng 0,35 còn Spearman bằng 0,95. Điều này gợi ý chuyện gì?",
    "options": [
      { "text": "Hai cột gần như luôn cùng tăng, nhưng theo đường cong hoặc có vài giá trị rất lớn", "explanation": "Đúng. Spearman chỉ nhìn thứ hạng nên không sợ đường cong hay con số khổng lồ, còn Pearson thì sợ cả hai.", "correct": true },
      { "text": "Hai cột gần như không liên quan, vì Pearson mới là con số đáng tin", "explanation": "Pearson chỉ đo mức thẳng hàng. Thứ hạng khớp 0,95 là liên quan rất chặt." },
      { "text": "Quan hệ có hình chữ U, giảm ở khúc đầu rồi tăng ở khúc sau", "explanation": "Với hình chữ U thì Spearman cũng gần 0, vì thứ hạng của hai cột không đi cùng nhau." },
      { "text": "Có lỗi khi tính, vì hai loại tương quan phải ra gần bằng nhau", "explanation": "Chúng đo hai thứ khác nhau. Lệch nhiều như vậy là một manh mối, không phải lỗi." }
    ]
  }
]
```

### Bài tập

Chị chủ hỏi: quy trình mới có làm **phân vị 90** của thời gian chờ ngắn lại không? ("Tôi không quan tâm khách bình thường, tôi quan tâm mười phần trăm khách phải chờ lâu nhất.") Không có công thức nào trong bảng cho câu này. Hãy viết kiểm định hoán vị một phía và chạy trên dữ liệu giả lập bên dưới.

````solution title="Lời giải"
```python
import numpy as np

rng = np.random.default_rng(1)
cu = rng.lognormal(2.3, 0.9, 120)  # phút chờ, quy trình cũ
moi = rng.lognormal(2.2, 0.6, 120)  # quy trình mới, ít ca quá lâu hơn


def p90(x: np.ndarray) -> float:
    return float(np.quantile(x, 0.9))


that = p90(cu) - p90(moi)
gop, lan, dem = np.concatenate([cu, moi]), 5000, 0
for _ in range(lan):
    x = rng.permutation(gop)  # không có gì đổi thì chia sao cũng vậy
    dem += p90(x[:len(cu)]) - p90(x[len(cu):]) >= that

print(f"phân vị 90: cũ {p90(cu):.0f} phút, mới {p90(moi):.0f} phút")
print(f"p-value một phía: {(dem + 1) / (lan + 1):.4f}")
print(f"trung vị thì: cũ {np.median(cu):.1f}, mới {np.median(moi):.1f}")
```

```output
phân vị 90: cũ 22 phút, mới 16 phút
p-value một phía: 0.0038
trung vị thì: cũ 10.3, mới 8.0
```

Chỉ cần đổi hàm `p90` là có kiểm định cho bất cứ con số nào bạn nghĩ ra. Hỏi "một phía" vì chị chủ chỉ quan tâm chuyện *ngắn lại*. Phải chọn một phía hay hai phía **trước** khi nhìn dữ liệu.
````

Luyện thêm có chấm tự động: [khi bình phương](/practice/khi-binh-phuong), [F của ANOVA](/practice/f-anova), [U của Mann–Whitney](/practice/mann-whitney-u) và [kiểm định hoán vị](/practice/kiem-dinh-hoan-vi). Đến đây bạn đã có đủ đồ nghề toán để sang Module 2 với [hồi quy tuyến tính](/lesson/hoi-quy-tuyen-tinh). Module 1 còn hai bài đào sâu cho ai muốn học tiếp phần toán của trường kỹ thuật, mở đầu bằng [chuỗi, tích phân kép và phương trình vi phân](/lesson/giai-tich-2).
