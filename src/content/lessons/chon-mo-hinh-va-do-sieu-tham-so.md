## Trực giác

Bạn mới mua một cái lò nướng và muốn nướng bánh mì thật ngon. Có ba núm: nhiệt độ, thời gian, độ ẩm. Mỗi lần thử tốn một mẻ bột và một tiếng đồng hồ. Tủ lạnh chỉ còn đủ bột cho 20 mẻ. Bạn sẽ thử thế nào?

- Cách một: lập bảng. Ba mức nhiệt, ba mức thời gian, hai mức ẩm, tổng cộng 18 mẻ, thử hết. Đó là **grid search** (dò theo lưới).
- Cách hai: mỗi mẻ vặn bừa cả ba núm trong khoảng hợp lý. Đó là **random search** (dò ngẫu nhiên). Nghe cẩu thả, nhưng lát nữa bạn sẽ thấy nó thường *thắng* cách một.
- Cách ba: vừa thử vừa rút kinh nghiệm. Mẻ 220 độ cháy khét thì mẻ sau thử quanh 190. Đó là **Bayesian optimization** (dò có ghi nhớ).
- Cách bốn: nướng 20 chiếc bánh bé xíu trong 5 phút, bỏ ngay nửa trông tệ, nướng tiếp nửa còn lại. Đó là **successive halving** (loại dần một nửa).

Mô hình cũng có những cái núm như vậy. Độ sâu của cây, mức phạt $\lambda$, learning rate... đều phải vặn **trước** khi huấn luyện, và mô hình không tự học được chúng. Chúng tên là **siêu tham số** (hyperparameter). Việc tìm bộ núm tốt gọi là **tinh chỉnh** (tuning).

Bài này trả lời bốn câu hỏi:

1. Vặn những núm nào trước, và vặn trong khoảng nào?
2. Có hữu hạn giờ máy thì thử kiểu gì cho đáng?
3. Vì sao điểm của bộ núm "tốt nhất" luôn đẹp hơn sự thật?
4. Khi nào nên dừng vặn núm và đi kiếm thêm dữ liệu?

```video
{
  "title": "[Hyp P3] Hai chiến lược tìm kiếm: Grid Search vs Random Search",
  "source": "Hoàng Quân",
  "youtubeId": "GCorAM9P_XA",
  "searchQuery": "Hoàng Quân Hyp P3 Hai chiến lược tìm kiếm Grid Search vs Random Search",
  "length": "10:19",
  "lang": "vi",
  "note": "Hoàng Quân vẽ hình so sánh dò lưới và dò ngẫu nhiên. Xem trước để có hình trong đầu."
}
```

## Nền tảng toán học

### Hai tầng tối ưu

Khi huấn luyện, máy tìm trọng số $\mathbf{w}$ làm loss trên tập train nhỏ nhất. Đó là tầng dưới. Tầng trên là bạn: chọn bộ siêu tham số sao cho mô hình *sau khi huấn luyện* làm tốt trên dữ liệu chưa thấy.

$$
\boldsymbol{\theta}^{*} = \operatorname*{arg\,min}_{\boldsymbol{\theta} \in \Theta} \mathrm{CV}(\boldsymbol{\theta}),
\qquad
\mathrm{CV}(\boldsymbol{\theta}) = \frac{1}{K}\sum_{k=1}^{K} m_k(\boldsymbol{\theta})
\tag{1}
$$

- $\boldsymbol{\theta}$ (đọc "tê-ta"): $(p)$, một bộ gồm $p$ siêu tham số. $\Theta$: tập mọi bộ mà bạn cho phép thử.
- $m_k(\boldsymbol{\theta})$: lỗi trên phần thứ $k$ của [cross-validation](/lesson/overfitting-va-danh-gia-mo-hinh), một con số.

Tầng trên khó chịu ở hai điểm. Không có gradient, vì ta không đạo hàm được "độ sâu của cây". Và mỗi lần tính $\mathrm{CV}(\boldsymbol{\theta})$ phải huấn luyện $K$ mô hình, có khi mất cả giờ. Vì vậy mọi mẹo ở đây đều xoay quanh một chuyện: **thử ít lần mà vẫn trúng**.

### Vặn theo cấp số nhân, đừng vặn đều

Từ $\lambda = 0{,}001$ lên $0{,}002$ là mức phạt gấp đôi. Từ $0{,}901$ lên $0{,}902$ thì gần như không đổi. Với learning rate, mức phạt, `C` hay `gamma` của SVM, điều đáng kể là *gấp mấy lần*, không phải *hơn bao nhiêu*. Muốn rải đều theo số lần gấp thì rải đều trên logarit:

$$
\theta = 10^{\,a + (b - a)\,u},
\qquad u \sim \mathrm{Uniform}(0, 1)
\tag{2}
$$

- $10^a$ và $10^b$: hai đầu của khoảng. $u$: một số ngẫu nhiên từ 0 tới 1. Tất cả đều là một con số.

Thử với khoảng từ $0{,}0001$ tới $1$. Nếu rải đều thông thường, 90% số lần thử rơi vào đoạn từ 0,1 tới 1, và gần như không có lần nào dưới 0,001. Rải theo (2) thì bốn đoạn $[10^{-4}, 10^{-3}]$, $[10^{-3}, 10^{-2}]$, $[10^{-2}, 10^{-1}]$, $[10^{-1}, 1]$ mỗi đoạn được đúng một phần tư.

### Vì sao dò ngẫu nhiên thường thắng dò lưới?

Lưới phình ra rất nhanh. Có $p$ núm, mỗi núm thử $v$ giá trị thì phải chạy

$$
N_{\mathrm{grid}} = v^{p} \times K
\tag{3}
$$

lần huấn luyện. Năm núm, mỗi núm bốn giá trị, chia 5 phần: $4^5 \times 5 = 5120$ lần.

Điểm yếu thứ hai kín hơn. Trong đời thật chỉ một hai núm là quan trọng, mà bạn không biết trước là núm nào. Lưới $3 \times 3$ tốn 9 lần chạy, nhưng mỗi núm chỉ được thử đúng **3** giá trị khác nhau. Chín điểm ngẫu nhiên cũng tốn 9 lần chạy mà mỗi núm được thử **9** giá trị khác nhau. Nếu chỉ một núm có tác dụng, bạn được dò nó kỹ gấp ba lần, miễn phí.

Cần thử bao nhiêu điểm ngẫu nhiên thì đủ? Giả sử bạn chỉ cần một bộ nằm trong nhóm 5% tốt nhất. Mỗi lần thử trượt với xác suất $0{,}95$, nên

$$
P_{\mathrm{hit}} = 1 - (1 - q)^{N}
\tag{4}
$$

- $P_{\mathrm{hit}}$: xác suất có ít nhất một lần trúng. $q = 0{,}05$: phần của không gian mà bạn coi là "đủ tốt". $N$: số lần thử.

Với $N = 60$: $1 - 0{,}95^{60} \approx 0{,}954$. Đây là gốc của lời khuyên "cứ thử 60 bộ ngẫu nhiên". Để ý là $p$ không có mặt trong công thức: thêm vài núm vô dụng cũng không làm nó kém đi.

### Loại dần: đừng đầu tư hết cho kẻ thua

Thường chỉ cần xem 20 cây đầu, hoặc 5% dữ liệu, là đã đoán được thiết lập nào tệ. **Successive halving** tận dụng chuyện đó. Bắt đầu với $n_0$ bộ, cho mỗi bộ một ít "tài nguyên" $r_0$ (số cây, số epoch hay số mẫu). Mỗi vòng giữ lại một phần $1/\eta$ tốt nhất và cho chúng gấp $\eta$ lần tài nguyên:

$$
n_s = \left\lfloor \frac{n_0}{\eta^{s}} \right\rfloor,
\qquad
r_s = r_0\,\eta^{s},
\qquad
n_s\, r_s \approx n_0\, r_0
\tag{5}
$$

- $s = 0, 1, 2, \dots$: số thứ tự vòng. $\eta$ (đọc "ê-ta"): thường là 2 hoặc 3.

Ví dụ 27 bộ, $\eta = 3$, $r_0 = 10$ cây: 27 bộ với 10 cây, 9 bộ với 30 cây, 3 bộ với 90 cây. Vòng nào cũng tốn 270 cây, tổng cộng 810. Chạy đủ 90 cây cho cả 27 bộ thì tốn 2.430, gấp ba. Càng nhiều vòng thì càng tiết kiệm.

Cái giá: những bộ "chậm mà chắc", ví dụ learning rate nhỏ, có thể bị loại oan ở vòng đầu.

### Dò có ghi nhớ

Dò ngẫu nhiên không rút kinh nghiệm: lần thứ 50 vẫn bốc bừa y như lần đầu. **Bayesian optimization** thì giữ một bản nháp gọi là **mô hình thay thế** (surrogate). Với mỗi bộ chưa thử, bản nháp này đoán hai thứ: lỗi khoảng bao nhiêu ($\mu$) và mình không chắc tới đâu ($s$). Rồi nó chọn chỗ thử tiếp theo có **mức cải thiện kỳ vọng** (expected improvement) lớn nhất:

$$
\mathrm{EI}(\boldsymbol{\theta}) = \mathbb{E}\bigl[\max(m_{\mathrm{best}} - m,\ 0)\bigr]
= s\,\bigl[z\,\Phi(z) + \varphi(z)\bigr],
\qquad
z = \frac{m_{\mathrm{best}} - \mu}{s}
\tag{6}
$$

- $m_{\mathrm{best}}$: lỗi thấp nhất đã thấy. $m$: lỗi (chưa biết) ở $\boldsymbol{\theta}$, coi như có [phân phối chuẩn](/lesson/phan-phoi-xac-suat) với trung bình $\mu$, độ lệch chuẩn $s$.
- $\varphi$ và $\Phi$ (đọc "phi"): hàm mật độ và hàm phân phối tích lũy của phân phối chuẩn. Mọi đại lượng đều là một con số.

Không cần nhớ công thức, chỉ cần nhớ nó thích hai loại chỗ: chỗ dự đoán là tốt ($\mu$ thấp) và chỗ còn mù mờ ($s$ lớn). Y như đi ăn: lúc thì tới quán quen, lúc thì thử quán mới.

### Người thắng cuộc luôn được khen quá lời

Đây là phần ít người để ý nhất. Điểm CV nào cũng có nhiễu, cứ cho là lệch chuẩn $\sigma = 1\%$. Bạn thử $N$ bộ **ngang tài nhau** rồi lấy bộ có điểm cao nhất. Bộ đó không giỏi hơn ai, nó chỉ gặp may nhất. Điểm cao nhất trong $N$ số ngẫu nhiên cao hơn trung bình khoảng

$$
\mathbb{E}\bigl[\max_{i \le N} \varepsilon_i\bigr] \approx \sigma\sqrt{2\log N}
\tag{7}
$$

- $\varepsilon_i$: phần may rủi của bộ thứ $i$, trung bình 0, độ lệch chuẩn $\sigma$. Đây là chặn trên, số thật thấp hơn một chút.

$N = 200$ cho $\sqrt{2 \log 200} \approx 3{,}3$: bạn sẽ báo cáo cao hơn sự thật tới gần 3 điểm phần trăm mà không hề gian lận. Vì vậy điểm CV tốt nhất **chỉ để chọn**, không để báo cáo. Muốn có con số báo cáo, hãy dùng tập test chưa đụng tới, hoặc **nested cross-validation**: một vòng CV bên trong để chọn núm, một vòng CV bên ngoài để chấm cả quy trình chọn đó.

## Trực quan hóa và video

![Hai hình. Trái: lưới 9 điểm chỉ thử được 3 giá trị của núm quan trọng, còn 9 điểm ngẫu nhiên thử được 9 giá trị và có điểm rơi gần đỉnh. Phải: điểm cao nhất trong N bộ ngang tài nhau tăng dần theo N, từ 80 phần trăm lên hơn 83 phần trăm khi thử 1.000 bộ, trong khi năng lực thật vẫn là 80 phần trăm.](/images/do-sieu-tham-so.svg)

Hình trái là lý do dò ngẫu nhiên thắng: chiếu các điểm xuống trục ngang, lưới chỉ còn ba chỗ. Hình phải là công thức (7): thử càng nhiều, điểm cao nhất càng xa sự thật.

**Tự thử:** trả lời trước khi chạy code.

1. Bạn có 4 núm, mỗi núm 5 giá trị, cross-validation 5 phần, mỗi lần huấn luyện 30 giây. Dò lưới mất bao lâu?
2. Muốn chắc 99% trúng nhóm 5% tốt nhất thì cần bao nhiêu điểm ngẫu nhiên?
3. Bộ tốt nhất có `max_depth = 12`, trong khi bạn chỉ thử từ 3 tới 12. Nên làm gì?

````solution title="Đáp án phần Tự thử"
1. $5^4 \times 5 = 3125$ lần huấn luyện, nhân 30 giây là 26 giờ.
2. Cần $0{,}95^N \le 0{,}01$, tức $N \ge \log 0{,}01 / \log 0{,}95 \approx 89{,}8$. Vậy 90 điểm.
3. Bộ tốt nhất nằm ngay mép khoảng thử, nên chỗ tốt hơn có thể ở ngoài mép. Mở rộng khoảng (ví dụ tới 30) rồi thử tiếp. Đây là việc đầu tiên cần nhìn sau mỗi lần dò.
````

```video
{
  "title": "Tối ưu hoá \"Siêu tham số\" / HyperParameters Tuning -  Mì AI",
  "source": "Mì AI",
  "youtubeId": "L0pJImyKNvg",
  "searchQuery": "Mì AI Tối ưu hoá Siêu tham số HyperParameters Tuning - Mì AI",
  "length": "58:44",
  "lang": "vi",
  "note": "Mì AI làm trọn một buổi dò siêu tham số bằng code, có cả dò lưới lẫn dò ngẫu nhiên."
}
```

```video
{
  "title": "Máy Học Ứng Dụng - Bài 12. Tối Ưu Hóa Hyperparameter Trong Máy Học",
  "source": "OVNE-Giáo Dục Việt",
  "youtubeId": "DYpx7HAQny8",
  "searchQuery": "OVNE-Giáo Dục Việt Máy Học Ứng Dụng - Bài 12 Tối Ưu Hóa Hyperparameter Trong Máy Học",
  "length": "11:48",
  "lang": "vi",
  "note": "Tóm tắt các cách dò trong 12 phút, hợp để ôn lại sau khi đọc phần toán."
}
```

```video
{
  "title": "Bayesian Optimization (Bayes Opt): Easy explanation of popular hyperparameter tuning method",
  "source": "paretos",
  "youtubeId": "M-NTkxfd7-8",
  "searchQuery": "paretos Bayesian Optimization Bayes Opt Easy explanation of popular hyperparameter tuning method",
  "length": "9:50",
  "lang": "en",
  "note": "Bayesian optimization giải thích bằng hình động: xem đường dự đoán và dải không chắc chắn co lại sau mỗi lần thử."
}
```

```video
{
  "title": "11.5 Nested CV for Algorithm Selection (L11 Model Eval. Part 4)",
  "source": "Sebastian Raschka",
  "youtubeId": "XXFLFWHP9Nc",
  "searchQuery": "Sebastian Raschka 11 5 Nested CV for Algorithm Selection L11 Model Eval Part 4",
  "length": "17:20",
  "lang": "en",
  "note": "Sebastian Raschka vẽ hai vòng lặp của nested cross-validation, đúng ý cuối của phần toán."
}
```

```video
{
  "title": "A Critical Skill People Learn Too LATE: Learning Curves In Machine Learning.",
  "source": "Underfitted",
  "youtubeId": "nt5DwCuYY5c",
  "searchQuery": "Underfitted A Critical Skill People Learn Too LATE Learning Curves In Machine Learning",
  "length": "6:55",
  "lang": "en",
  "note": "Cách đọc learning curve để biết nên thêm dữ liệu hay đổi mô hình."
}
```

## Code thực hành

### Lưới và ngẫu nhiên, cùng một số lần chạy

Ta giả lập đúng tình huống hay gặp: có 2, 3 hoặc 4 núm nhưng chỉ **một** núm có tác dụng, và chỗ tốt nhất của núm đó nằm đâu thì không ai biết. Lưới thử 3 mức cho mỗi núm. Dò ngẫu nhiên được chạy cùng số lần. Đo xem lần thử gần nhất còn cách chỗ tốt nhất bao xa:

```python title="Chỉ một núm quan trọng: ai tới gần đích hơn?"
import numpy as np

rng = np.random.default_rng(0)
dinh = rng.random(20_000)                      # 20.000 ca, đích bất kỳ
muc = (np.arange(3) + 0.5) / 3                 # lưới: 3 mức chia đều 0..1

print("số núm  số lần chạy  lưới cách đích  ngẫu nhiên  ngẫu nhiên thắng")
for p in (2, 3, 4):
    n = 3**p                                   # công thức (3), chưa nhân K
    # Dù chạy n lần, núm quan trọng chỉ nhận 3 giá trị khác nhau
    luoi = np.abs(dinh[:, None] - muc).min(axis=1)
    bua = rng.random((20_000, n))              # n giá trị khác nhau
    ngau_nhien = np.abs(dinh[:, None] - bua).min(axis=1)
    print(f"{p:4d} {n:11d} {luoi.mean():14.3f} {ngau_nhien.mean():13.3f}"
          f" {np.mean(ngau_nhien < luoi):15.0%}")
```

```output
số núm  số lần chạy  lưới cách đích  ngẫu nhiên  ngẫu nhiên thắng
   2           9          0.083         0.055             69%
   3          27          0.083         0.018             89%
   4          81          0.083         0.006             96%
```

Lưới tốn 81 lần chạy vẫn đứng cách đích y như khi tốn 9 lần, vì nó cứ lặp lại ba mức cũ. Dò ngẫu nhiên thì càng chạy càng gần. Ngược lại, khi chỉ có một hai núm và núm nào cũng quan trọng, hai cách ngang ngửa nhau.

### Dò bằng scikit-learn cho đúng

Bạn không phải tự viết vòng lặp. `RandomizedSearchCV` nhận một pipeline và các **phân phối** để rút, thay vì danh sách giá trị:

```python title="Dò ngẫu nhiên trên cả pipeline, chấm bằng tập test"
from scipy.stats import loguniform, randint
from sklearn.datasets import load_breast_cancer
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.model_selection import RandomizedSearchCV, train_test_split

X, y = load_breast_cancer(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, stratify=y, random_state=0)

khong_gian = {
    "learning_rate": loguniform(0.01, 0.5),    # rải đều trên thang log
    "max_leaf_nodes": randint(4, 40),          # số nguyên từ 4 tới 39
    "min_samples_leaf": randint(5, 60),
    "l2_regularization": loguniform(1e-3, 10),
}
mac_dinh = HistGradientBoostingClassifier(max_iter=60, random_state=0)
do = RandomizedSearchCV(mac_dinh, khong_gian, n_iter=20, cv=5,
                        scoring="neg_log_loss", random_state=0)
do.fit(X_tr, y_tr)                             # 20 bộ x 5 phần = 100 lần

print("log loss CV tốt nhất:", round(-do.best_score_, 3))
for ten, gia_tri in do.best_params_.items():
    print(f"  {ten} = {gia_tri:.3g}")
mac_dinh.fit(X_tr, y_tr)
print("accuracy test, mặc định:", round(mac_dinh.score(X_te, y_te), 3))
chinh = do.best_estimator_                     # đã huấn luyện lại trên X_tr
print("accuracy test, đã dò:   ", round(chinh.score(X_te, y_te), 3))
```

```output
log loss CV tốt nhất: 0.085
  l2_regularization = 2.45
  learning_rate = 0.115
  max_leaf_nodes = 27
  min_samples_leaf = 11
accuracy test, mặc định: 0.93
accuracy test, đã dò:    0.951
```

### Loại dần từ đầu

Boosting thêm từng cây một, nên huấn luyện 90 cây một lần rồi dùng `staged_predict` là biết lỗi ở mọi mốc. Nhờ vậy ta so được "loại dần" với "chạy đủ cho tất cả" mà không phải huấn luyện lại:

```python title="Successive halving trên gradient boosting"
import numpy as np
from sklearn.datasets import make_friedman1
from sklearn.ensemble import GradientBoostingRegressor

X, y = make_friedman1(n_samples=600, noise=1.0, random_state=0)
X_tr, y_tr, X_val, y_val = X[:300], y[:300], X[300:], y[300:]
rng = np.random.default_rng(1)
cac_bo = [{"learning_rate": float(10 ** rng.uniform(-2, 0)),
           "max_depth": int(rng.integers(1, 6))} for _ in range(27)]

bang = []                                      # lỗi của từng bộ ở mọi mốc
for bo in cac_bo:
    m = GradientBoostingRegressor(n_estimators=90, random_state=0, **bo)
    m.fit(X_tr, y_tr)
    tung_moc = m.staged_predict(X_val)         # dự đoán sau 1, 2, ... cây
    bang.append([np.mean((y_val - p) ** 2) for p in tung_moc])
bang = np.array(bang)                          # shape: (27, 90)
hang = bang[:, -1].argsort().argsort() + 1     # hạng thật khi đủ 90 cây


def loai_dan(r0: int) -> tuple[int, int]:
    """Trả về (bộ thắng, tổng số cây đã dùng)."""
    con_lai, r, tong = np.arange(27), r0, 0
    while True:
        thu_tu = con_lai[bang[con_lai, r - 1].argsort()]
        tong += len(con_lai) * r
        if r == 90:
            return int(thu_tu[0]), tong
        con_lai, r = thu_tu[: len(con_lai) // 3], r * 3  # giữ một phần ba


print(f"chạy đủ:      tốn {27 * 90} cây, MSE {bang[:, -1].min():.2f}")
for r0 in (10, 30):
    i, tong = loai_dan(r0)
    print(f"từ {r0} cây:    tốn {tong:4d} cây, MSE {bang[i, -1]:.2f}, "
          f"hạng thật {hang[i]}/27, learning_rate = "
          f"{cac_bo[i]['learning_rate']:.2f}")
```

```output
chạy đủ:      tốn 2430 cây, MSE 2.97
từ 10 cây:    tốn  810 cây, MSE 3.08, hạng thật 2/27, learning_rate = 0.36
từ 30 cây:    tốn 1620 cây, MSE 2.97, hạng thật 1/27, learning_rate = 0.13
```

Bắt đầu từ 10 cây thì rẻ nhất, nhưng vòng đầu thiên vị những bộ học nhanh. Đổi seed từ 1 thành 2 rồi chạy lại: lần này bắt đầu từ 10 cây chỉ chọn được bộ hạng 8, còn bắt đầu từ 30 cây vẫn chọn đúng hạng 1.

### Bayesian optimization trong 40 dòng

Bản nháp ở đây là **Gaussian process**: nó coi hai điểm gần nhau thì có kết quả gần giống nhau, nên dự đoán được cả giá trị lẫn mức không chắc ở chỗ chưa thử. Scikit-learn có sẵn, ta chỉ viết công thức (6) và vòng lặp:

```python title="Công thức (6): mỗi lần thử đều rút kinh nghiệm"
import warnings

import numpy as np
from scipy.stats import norm
from sklearn.gaussian_process import GaussianProcessRegressor
from sklearn.gaussian_process.kernels import RBF, WhiteKernel

warnings.filterwarnings("ignore")              # bỏ cảnh báo khi khớp kernel


def loi_that(t: np.ndarray) -> np.ndarray:
    """Giả lập loss theo t = log10(learning rate)."""
    cham = 0.35 / (1 + np.exp(2.2 * (t + 3.2)))  # quá nhỏ: học không kịp
    no = 1.2 / (1 + np.exp(-8 * (t + 0.9)))      # quá lớn: loss nổ
    return 0.3 + cham + no


def ei(mu: np.ndarray, s: np.ndarray, tot: float) -> np.ndarray:
    z = (tot - mu) / s
    return s * (z * norm.cdf(z) + norm.pdf(z))   # công thức (6)


luoi = np.linspace(-5, 0, 501)                 # các chỗ có thể thử


def do_co_ghi_nho(seed: int, so_lan: int = 9, in_ra: bool = False) -> float:
    t = np.random.default_rng(seed).uniform(-5, 0, 3)  # ba lần đầu thử bừa
    m = loi_that(t)
    for lan in range(4, so_lan + 1):
        nhan = RBF(1.0, (0.3, 3)) + WhiteKernel(1e-5)
        gp = GaussianProcessRegressor(nhan, normalize_y=True)
        gp.fit(t[:, None], m)
        mu, s = gp.predict(luoi[:, None], return_std=True)
        moi = luoi[ei(mu, s + 1e-9, m.min()).argmax()]
        t, m = np.append(t, moi), np.append(m, loi_that(moi))
        if in_ra:
            print(f"lần {lan}: thử lr = {10**moi:.5f}, loss {m[-1]:.3f}, "
                  f"thấp nhất tới giờ {m.min():.3f}")
    return float(m.min())


do_co_ghi_nho(seed=2, in_ra=True)
co_nho = [do_co_ghi_nho(seed) for seed in range(20)]
rng = np.random.default_rng(0)
bua = [loi_that(rng.uniform(-5, 0, 9)).min() for _ in range(2000)]
print(f"\nđáy thật:                 {loi_that(luoi).min():.3f}")
print(f"có ghi nhớ, 9 lần thử:    {np.mean(co_nho):.3f}, "
      f"xui nhất {np.percentile(co_nho, 90):.3f}")
print(f"ngẫu nhiên, 9 lần thử:    {np.mean(bua):.3f}, "
      f"xui nhất {np.percentile(bua, 90):.3f}")
```

```output
lần 4: thử lr = 0.00120, loss 0.423, thấp nhất tới giờ 0.423
lần 5: thử lr = 0.00257, loss 0.373, thấp nhất tới giờ 0.373
lần 6: thử lr = 0.00398, loss 0.351, thấp nhất tới giờ 0.351
lần 7: thử lr = 0.00001, loss 0.643, thấp nhất tới giờ 0.351
lần 8: thử lr = 0.00537, loss 0.340, thấp nhất tới giờ 0.340
lần 9: thử lr = 0.00708, loss 0.332, thấp nhất tới giờ 0.332

đáy thật:                 0.314
có ghi nhớ, 9 lần thử:    0.321, xui nhất 0.332
ngẫu nhiên, 9 lần thử:    0.328, xui nhất 0.356
```

Nhìn các lần thử: phần lớn là đào sâu quanh chỗ đang tốt, thỉnh thoảng nhảy hẳn sang vùng chưa ai tới (lần 7, vì $s$ ở đó lớn). "Xui nhất" ở đây là mốc mà 90% số lượt làm tốt hơn. Dò có ghi nhớ đáng dùng khi mỗi lần chạy tốn hàng giờ và chỉ được thử vài chục lần. Nếu có 50 máy chạy song song thì dò ngẫu nhiên lại tiện hơn, vì các lần thử không phải chờ nhau.

### Optuna: công cụ dùng trong công việc

Thư viện này chưa có trong trình duyệt. Trên máy bạn, cài bằng `pip install optuna xgboost`. Nó dùng một kiểu dò có ghi nhớ tên là **TPE**, và biết cắt sớm (prune) những lần thử không có triển vọng:

```python no-run title="Optuna dò XGBoost, có lưu lịch sử vào file"
import optuna
import xgboost as xgb
from sklearn.datasets import make_friedman1
from sklearn.model_selection import cross_val_score

X, y = make_friedman1(n_samples=800, noise=1.0, random_state=0)


def muc_tieu(trial: optuna.Trial) -> float:
    """Một lần thử: xin giá trị các núm, trả về lỗi."""
    bo = {
        "learning_rate": trial.suggest_float("lr", 0.01, 0.3, log=True),
        "max_depth": trial.suggest_int("max_depth", 2, 8),
        "subsample": trial.suggest_float("subsample", 0.5, 1.0),
        "reg_lambda": trial.suggest_float("reg_lambda", 0.1, 20, log=True),
    }
    model = xgb.XGBRegressor(n_estimators=200, random_state=0, **bo)
    diem = cross_val_score(model, X, y, cv=4,
                           scoring="neg_mean_squared_error")
    return -diem.mean()


optuna.logging.set_verbosity(optuna.logging.WARNING)
study = optuna.create_study(
    direction="minimize",
    sampler=optuna.samplers.TPESampler(seed=0),
    storage="sqlite:///do.db", study_name="gia-nha", load_if_exists=True,
)
study.optimize(muc_tieu, n_trials=40)
print("MSE tốt nhất:", round(study.best_value, 3))
print({k: round(v, 3) for k, v in study.best_params.items()})
```

```output
MSE tốt nhất: 1.999
{'lr': 0.138, 'max_depth': 2, 'subsample': 0.64, 'reg_lambda': 7.564}
```

Dòng `storage` đáng giá hơn vẻ ngoài: máy tắt giữa chừng thì chạy lại lệnh cũ, Optuna dò tiếp từ chỗ dở. Nhiều máy cùng trỏ vào một cơ sở dữ liệu thì cùng dò chung một bài.

### Learning curve: vặn tiếp hay kiếm thêm dữ liệu?

Trước khi thử bộ thứ 200, hãy vẽ **learning curve**: giữ nguyên mô hình, tăng dần số mẫu huấn luyện, và nhìn khoảng cách giữa hai đường.

```python title="Hai mô hình, hai câu chuyện khác nhau"
import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import learning_curve
from sklearn.naive_bayes import GaussianNB
from sklearn.svm import SVC

X, y = load_digits(return_X_y=True)
kich_thuoc = [100, 300, 600, 1200]
for ten, model in (("Naive Bayes", GaussianNB()),
                   ("SVM", SVC(C=10, gamma=0.001))):
    n, tr, va = learning_curve(model, X, y, train_sizes=kich_thuoc, cv=5,
                               shuffle=True, random_state=0)
    print(ten)
    for so_mau, a, b in zip(n, tr.mean(axis=1), va.mean(axis=1)):
        print(f"  {so_mau:4d} mẫu: train {a:.3f}, validation {b:.3f}, "
              f"cách nhau {a - b:.3f}")
```

```output
Naive Bayes
   100 mẫu: train 0.954, validation 0.630, cách nhau 0.324
   300 mẫu: train 0.906, validation 0.769, cách nhau 0.137
   600 mẫu: train 0.889, validation 0.790, cách nhau 0.099
  1200 mẫu: train 0.873, validation 0.809, cách nhau 0.064
SVM
   100 mẫu: train 1.000, validation 0.857, cách nhau 0.143
   300 mẫu: train 1.000, validation 0.939, cách nhau 0.061
   600 mẫu: train 1.000, validation 0.957, cách nhau 0.043
  1200 mẫu: train 1.000, validation 0.969, cách nhau 0.031
```

Naive Bayes có hai đường đang tiến lại gần nhau: train tụt dần, validation bò lên, và sẽ gặp nhau quanh 0,84. Thêm dữ liệu cũng không vượt được mức đó, muốn hơn phải đổi mô hình. SVM thì train luôn 1,000 còn validation vẫn đang lên, nên thêm dữ liệu vẫn còn đáng.

### Để máy làm hết: AutoML

Các thư viện như AutoGluon hay FLAML tự thử nhiều loại mô hình, tự dò siêu tham số, rồi [trộn](/lesson/cay-quyet-dinh-va-ensemble) các mô hình tốt nhất lại. Với dữ liệu bảng sạch sẽ, vài dòng code đã cho một kết quả rất khó vượt bằng tay. Cách dùng hay nhất là lấy nó làm **mốc** ngay buổi đầu: mô hình bạn làm tay mà thua xa thì hãy xem lại đặc trưng.

Những việc AutoML không làm thay được: đặt đúng câu hỏi, chia tập kiểm tra đúng cách, và phát hiện cột rò rỉ đáp án. Đưa vào một cột rò rỉ thì nó khai thác cột đó giỏi hơn bất kỳ ai. Nó cũng hay trả về một khối gồm hàng chục mô hình, chính xác hơn một chút mà chậm hơn rất nhiều khi phục vụ.

## Bẫy thường gặp trong production

### Báo cáo luôn điểm của bộ tốt nhất

```python title="Dò 100 bộ trên nhãn hoàn toàn ngẫu nhiên"
import numpy as np
from sklearn.model_selection import (KFold, cross_val_predict,
                                     cross_val_score)
from sklearn.neighbors import KNeighborsClassifier

rng = np.random.default_rng(0)
X = rng.normal(size=(120, 10))
y = rng.integers(0, 2, 120)                    # không có gì để học


def do(X: np.ndarray, y: np.ndarray, hat: int) -> tuple:
    """Thử 100 bộ: k ngẫu nhiên và 3 cột ngẫu nhiên. Trả về bộ tốt nhất."""
    r = np.random.default_rng(hat)
    bo = [(int(r.integers(1, 30)), r.choice(10, 3, replace=False))
          for _ in range(100)]
    diem = [cross_val_score(KNeighborsClassifier(k), X[:, c], y,
                            cv=3).mean() for k, c in bo]
    return max(diem), bo[int(np.argmax(diem))]


tot_nhat, _ = do(X, y, 0)
print(f"điểm CV của bộ tốt nhất: {tot_nhat:.2f}")

# Nested CV: việc dò nằm trọn bên trong từng phần ngoài
dung = []
for tr, te in KFold(5, shuffle=True, random_state=0).split(X):
    _, (k, c) = do(X[tr], y[tr], 0)
    m = KNeighborsClassifier(k).fit(X[tr][:, c], y[tr])
    dung.append(m.score(X[te][:, c], y[te]))
print(f"nested CV:               {np.mean(dung):.2f}")
```

```output
điểm CV của bộ tốt nhất: 0.64
nested CV:               0.52
```

Nhãn là đồng xu tung, nên sự thật là 0,5. Điểm CV của bộ tốt nhất vẫn trông như mô hình học được gì đó. Nested CV cho con số trung thực.

### Bộ tốt nhất nằm ở mép

Kết quả `learning_rate = 0.3` trong khoảng $[0{,}01;\ 0{,}3]$ nghĩa là cuộc dò chưa xong. Sau mỗi lần dò, hãy vẽ điểm theo từng núm và kiểm tra ba bộ đầu bảng có nằm sát mép không.

### Phức tạp hơn chỉ vì hơn 0,1%

Khi vài bộ có điểm gần bằng nhau, đừng lấy bộ cao nhất một cách máy móc. **Quy tắc một sai số chuẩn** (one-standard-error rule): tính sai số chuẩn $\mathrm{SE} = s/\sqrt{K}$ của bộ tốt nhất ($s$ là độ lệch chuẩn của $K$ điểm), rồi chọn mô hình **đơn giản nhất** có điểm còn nằm trong khoảng một $\mathrm{SE}$. Mô hình đơn giản hơn thì nhanh hơn, dễ gỡ lỗi hơn và ít hỏng hơn khi dữ liệu đổi.

### So hai mô hình trên hai cách chia khác nhau

Mô hình A được 0,842 ở cách chia này, B được 0,846 ở cách chia khác. Chênh lệch 0,004 đó phần lớn là do *cách chia*. Hãy chấm cả hai trên **cùng** các phần, rồi nhìn hiệu số từng phần. Nếu B hơn A ở cả 10 phần, dù mỗi phần chỉ hơn chút xíu, thì đáng tin hơn nhiều so với hai con số trung bình đứng cạnh nhau.

### Dò cả tuần để hơn 0,2%

Thứ tự đáng làm thường là: sửa nhãn sai, thêm đặc trưng tốt, thêm dữ liệu, đổi họ mô hình, rồi mới dò siêu tham số. Với boosting, hai núm đáng dò trước tiên là learning rate (kèm early stopping) và độ lớn của cây. Đặt trước ngân sách, ví dụ "60 lần thử hoặc một đêm", hết ngân sách thì dừng.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "luoi-hay-ngau-nhien",
    "prompt": "Bạn đủ giờ máy cho 25 lần chạy và phải dò 5 siêu tham số của một mô hình boosting, chưa biết cái nào quan trọng. Cách nào hợp lý nhất?",
    "options": [
      { "text": "Lưới 5 × 5 trên hai siêu tham số quen tay, giữ ba cái còn lại ở mặc định", "explanation": "Nếu một trong ba cái bị bỏ qua mới là cái quan trọng thì 25 lần chạy này uổng phí." },
      { "text": "Rút 25 bộ ngẫu nhiên cho cả năm, siêu tham số dạng \"gấp mấy lần\" thì rút theo log", "explanation": "Đúng. Mỗi siêu tham số được thử 25 giá trị khác nhau, nên cái nào quan trọng cũng được dò kỹ.", "correct": true },
      { "text": "Lưới 2 giá trị cho mỗi siêu tham số, vì 2 mũ 5 bằng 32, xấp xỉ ngân sách", "explanation": "Chỉ hai giá trị cho mỗi cái thì gần như không biết đường cong đi thế nào giữa chúng." },
      { "text": "Vặn lần lượt từng cái, xong cái trước mới sang cái sau, mỗi cái 5 giá trị", "explanation": "Các siêu tham số ảnh hưởng lẫn nhau. Learning rate tốt nhất với cây nông khác với cây sâu, nên cách này dễ dừng ở chỗ nửa vời." }
    ]
  },
  {
    "id": "diem-dep-qua",
    "prompt": "Sau 500 lần thử, bộ tốt nhất có AUC cross-validation 0,871. Trên tập test chưa đụng tới, nó được 0,852. Giải thích nào hợp lý nhất?",
    "options": [
      { "text": "Mô hình bị overfitting nặng trên tập train, nên phải tăng regularization rồi dò lại", "explanation": "Điểm cross-validation đã được chấm trên phần không dùng để huấn luyện, nên học vẹt trên train không giải thích được khoảng cách này." },
      { "text": "Tập test bị lệch phân phối so với dữ liệu huấn luyện, nên phải chia lại từ đầu", "explanation": "Có thể xảy ra, nhưng chia lại cho tới khi ra số đẹp chính là dùng tập test để chọn." },
      { "text": "Lấy điểm cao nhất trong 500 điểm có nhiễu thì luôn cao hơn sự thật, 0,852 mới đáng tin", "explanation": "Đúng. Bộ thắng cuộc vừa giỏi vừa may. Phần may không lặp lại trên dữ liệu mới.", "correct": true },
      { "text": "Cross-validation tính sai vì bộ chuẩn hóa nằm ngoài pipeline, làm lộ thông tin", "explanation": "Lỗi này có thật, nhưng không có dấu hiệu nào ở đây. Khoảng cách 0,02 sau 500 lần thử là chuyện bình thường." }
    ]
  },
  {
    "id": "learning-curve",
    "prompt": "Learning curve của bạn: với 1.000 mẫu, train 0,81 và validation 0,62. Với 8.000 mẫu, train 0,80 và validation 0,79. Bước tiếp theo nào đáng làm nhất?",
    "options": [
      { "text": "Gán nhãn thêm 8.000 mẫu nữa, vì validation đang tăng đều theo số mẫu", "explanation": "Hai đường đã gần chạm nhau. Validation khó vượt qua đường train, nên thêm dữ liệu không còn đáng tiền." },
      { "text": "Tìm đặc trưng mới hoặc mô hình mạnh hơn, vì hai đường đã gần gặp nhau ở mức thấp", "explanation": "Đúng. Khoảng cách nhỏ mà cả hai cùng thấp là dấu hiệu học chưa tới, mô hình hiện tại đã học hết những gì nó học được.", "correct": true },
      { "text": "Tăng regularization để hai đường sát nhau hơn nữa rồi mới tính tiếp", "explanation": "Hai đường vốn đã sát nhau. Phạt thêm chỉ làm cả hai cùng thấp xuống." },
      { "text": "Giảm dữ liệu huấn luyện về 1.000 mẫu, vì khi đó điểm train cao nhất", "explanation": "Điểm train cao với ít mẫu chỉ vì dễ học thuộc. Validation lúc đó thấp hơn nhiều." }
    ]
  },
  {
    "id": "halving-loai-oan",
    "prompt": "Successive halving bắt đầu với 10 cây mỗi bộ luôn loại các bộ có learning rate 0,01 ngay vòng đầu, dù chạy đủ thì chúng tốt nhất. Sửa thế nào?",
    "options": [
      { "text": "Bỏ các bộ learning rate 0,01 ra khỏi khoảng thử, vì chúng luôn thua", "explanation": "Chúng chỉ thua khi mới có 10 cây. Bỏ hẳn là bỏ mất bộ tốt nhất." },
      { "text": "Tăng số bộ ban đầu lên gấp ba, để vài bộ learning rate nhỏ sống sót", "explanation": "Chúng vẫn xếp cuối ở vòng đầu, thêm bao nhiêu bộ thì cũng bị loại." },
      { "text": "Đổi thước đo ở vòng đầu thành train loss, vì nó giảm đều hơn", "explanation": "Với 10 cây, learning rate nhỏ cũng có train loss cao nhất, nên vẫn bị loại." },
      { "text": "Cho vòng đầu nhiều cây hơn, ví dụ 60 cây, chấp nhận ít vòng loại hơn", "explanation": "Đúng. Tài nguyên ban đầu phải đủ để thứ hạng tạm thời giống thứ hạng cuối cùng.", "correct": true }
    ]
  }
]
```

### Bài tập

Viết hàm `chon_mot_se(diem, do_phuc_tap)` theo quy tắc một sai số chuẩn. Đầu vào là mảng điểm $(m, K)$ của $m$ mô hình trên $K$ phần (điểm cao là tốt) và mảng độ phức tạp $(m)$. Trả về vị trí của mô hình đơn giản nhất có điểm trung bình không thấp hơn *điểm tốt nhất trừ một SE của mô hình tốt nhất*. Nếu nhiều mô hình cùng độ phức tạp thì lấy mô hình có điểm cao hơn.

````solution title="Lời giải"
```python title="Chọn mô hình đơn giản nhất trong khoảng một SE"
import numpy as np


def chon_mot_se(diem: np.ndarray, do_phuc_tap: np.ndarray) -> int:
    trung_binh = diem.mean(axis=1)                       # (m,)
    tot = int(trung_binh.argmax())
    se = diem[tot].std(ddof=1) / np.sqrt(diem.shape[1])  # một con số
    dat = np.flatnonzero(trung_binh >= trung_binh[tot] - se)
    # Xếp theo độ phức tạp tăng dần, bằng nhau thì điểm cao đứng trước
    thu_tu = np.lexsort((-trung_binh[dat], do_phuc_tap[dat]))
    return int(dat[thu_tu[0]])


diem = np.array([[0.80, 0.78, 0.82, 0.79, 0.81],         # cây sâu 2
                 [0.86, 0.83, 0.88, 0.84, 0.85],         # cây sâu 4
                 [0.87, 0.84, 0.89, 0.83, 0.86]])        # cây sâu 9
print("điểm trung bình:", diem.mean(axis=1).round(3))
print("chọn mô hình số:", chon_mot_se(diem, np.array([2, 4, 9])))
```

```output
điểm trung bình: [0.8   0.852 0.858]
chọn mô hình số: 1
```

Cây sâu 9 hơn cây sâu 4 chưa tới 0,01, nhỏ hơn một sai số chuẩn, nên ta lấy cây sâu 4. `np.lexsort` xếp theo khóa **cuối cùng** trước, nên độ phức tạp phải đứng sau.
````

Luyện thêm có chấm tự động: [rút siêu tham số trên thang log](/practice/rut-thang-log), [loại dần một nửa](/practice/loai-dan), [chia k-fold](/practice/chia-k-fold). Bài tiếp theo trả lời câu hỏi mà sếp nào cũng hỏi: [vì sao mô hình đoán như vậy?](/lesson/giai-thich-mo-hinh)
