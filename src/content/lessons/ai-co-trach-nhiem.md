## Trực giác

*Vòng Quay* cho mua xe trả góp. Bạn huấn luyện một mô hình duyệt hồ sơ từ sổ sách mấy năm trước, độ chính xác rất ổn, ai cũng mừng. Rồi một khách ở huyện xa viết thư: anh và em trai lương như nhau, thâm niên như nhau, em ở thành phố thì được duyệt, anh thì không.

Bạn mở code ra và thở phào: mô hình đâu có nhìn cột địa chỉ. Nhưng nó có nhìn số cây số tới chi nhánh và đời điện thoại. Vậy là quá đủ để biết ai ở xa. Còn trong sổ sách cũ, người ở xa hay bị ghi là trả trễ chỉ vì bưu điện chuyển tiền chậm. Mô hình học đúng những gì sổ sách ghi, và lặp lại sự oan uổng đó với tốc độ một nghìn hồ sơ mỗi giây.

Khi mô hình chạm tới con người, đúng nhiều chưa đủ. Có ba câu phải hỏi thêm:

1. **Công bằng:** phần sai đang dồn vào ai?
2. **Riêng tư:** mô hình, hay chỉ một con số thống kê, có làm lộ chuyện của ai không?
3. **An toàn:** nếu có người cố tình phá thì sao?

Cả ba đều đo được bằng số, và bài này sẽ đo.

```video
{
  "title": "Đạo Đức Trí Tuệ Nhân Tạo (AI Ethics): 5 Phút Hiểu Rõ Vấn Đề Quan Trọng Nhất",
  "source": "Microlearning",
  "youtubeId": "OtLSjWjrypM",
  "searchQuery": "Microlearning Đạo Đức Trí Tuệ Nhân Tạo AI Ethics 5 Phút Hiểu Rõ Vấn Đề Quan Trọng Nhất",
  "length": "5:54",
  "lang": "vi",
  "note": "Đạo đức AI là gì, qua vài ví dụ ngắn."
}
```

## Nền tảng toán học

### Ba cách nói "công bằng"

Gọi $y = 1$ là người thật sự trả đủ, $\hat{y} = 1$ là được duyệt, $g$ là nhóm (A hoặc B). Người ta hay dùng ba định nghĩa, nghe câu nào cũng có lý:

$$
P(\hat{y} = 1 \mid g = A) = P(\hat{y} = 1 \mid g = B)
\tag{1}
$$

$$
P(\hat{y} = 1 \mid y = 1, g = A) = P(\hat{y} = 1 \mid y = 1, g = B)
\tag{2}
$$

$$
P(y = 1 \mid \hat{y} = 1, g = A) = P(y = 1 \mid \hat{y} = 1, g = B)
\tag{3}
$$

- (1) **Cùng tỉ lệ duyệt** (demographic parity): hai nhóm được duyệt với tỉ lệ như nhau.
- (2) **Cùng cơ hội** (equal opportunity): trong số *người trả đủ*, hai nhóm được duyệt như nhau. Đây là TPR của [bài đánh giá mô hình](/lesson/overfitting-va-danh-gia-mo-hinh), tính riêng cho từng nhóm.
- (3) **Cùng ý nghĩa khi được duyệt** (predictive parity): đã được duyệt thì khả năng trả đủ như nhau, bất kể nhóm nào. Đây là precision của từng nhóm.

### Không thể có tất cả

Giá mà chọn cả ba. Tiếc là toán không cho. Với mỗi nhóm, gọi $\pi$ là tỉ lệ nền $P(y = 1)$. Luôn đúng rằng:

$$
\mathrm{FPR} = \frac{\pi}{1 - \pi} \cdot \frac{1 - \mathrm{PPV}}{\mathrm{PPV}} \cdot \mathrm{TPR}
\tag{4}
$$

- $\mathrm{TPR}$: phần người trả đủ được duyệt. $\mathrm{FPR}$: phần người *không* trả đủ mà vẫn được duyệt. $\mathrm{PPV}$: trong số được duyệt, phần trả đủ.

Hai nhóm có $\pi$ khác nhau mà ta ép cho $\mathrm{PPV}$ bằng nhau và $\mathrm{TPR}$ bằng nhau, thì $\mathrm{FPR}$ **buộc phải khác nhau**. Không thuật toán nào lách được, vì đây chỉ là phép đếm. [Bài báo của Chouldechova](https://arxiv.org/abs/1610.07524) dùng đúng công thức này để giải thích một cuộc tranh cãi lớn ở Mỹ về phần mềm chấm điểm nguy cơ tái phạm: hai bên đo hai kiểu công bằng khác nhau, và cả hai đều tính đúng.

Vậy chọn công bằng kiểu nào là quyết định của **con người**, tùy hậu quả của từng loại sai. Việc của bạn là bày các con số ra để họ chọn.

````solution title="Công thức (4) từ đâu ra?"
Đếm trên một nhóm có $n$ người. Số người trả đủ được duyệt là $\pi n \cdot \mathrm{TPR}$. Số người không trả đủ mà được duyệt là $(1 - \pi) n \cdot \mathrm{FPR}$. Trong số được duyệt, tỉ số giữa hai loại này là:

$$
\frac{(1 - \pi)\, \mathrm{FPR}}{\pi\, \mathrm{TPR}} = \frac{1 - \mathrm{PPV}}{\mathrm{PPV}}
$$

Chuyển $\mathrm{FPR}$ sang một vế là xong.
````

### Đếm mà không lộ ai

Hôm qua công ty công bố "12 nhân viên đang mua trả góp". Hôm nay An vào làm, con số thành 13. Không ai nhắc tên An, mà ai cũng biết chuyện của An.

Muốn an toàn, kết quả công bố phải *gần như không đổi* dù có hay không có một người bất kỳ. Đó là **riêng tư vi phân** (differential privacy). Một cách trả lời ngẫu nhiên $M$ đạt mức $\varepsilon$ nếu:

$$
P(M(D) \in S) \le e^{\varepsilon}\, P(M(D') \in S)
\tag{5}
$$

- $D, D'$: hai bộ dữ liệu bất kỳ chỉ hơn kém nhau đúng một người. $S$: một tập kết quả bất kỳ. $\varepsilon$: càng nhỏ thì càng kín. $\varepsilon = 0{,}1$ nghĩa là hai trường hợp khó phân biệt tới mức xác suất chỉ hơn kém nhau chừng 10%.

Cách làm đơn giản nhất: cộng thêm nhiễu lấy từ phân phối Laplace.

$$
M(D) = f(D) + \mathrm{Lap}\left(\frac{\Delta}{\varepsilon}\right)
\tag{6}
$$

- $f(D)$: con số thật. $\Delta$: một người có thể làm con số đó đổi nhiều nhất bao nhiêu. Đếm người thì $\Delta = 1$. Con số công bố lệch trung bình $\Delta / \varepsilon$.

Mỗi lần trả lời là một lần hé cửa. Trả lời $k$ câu, mỗi câu mức $\varepsilon$, thì tổng cộng là $k\varepsilon$. Vì vậy phải có **ngân sách riêng tư**: tiêu hết thì ngừng trả lời.

Có lúc dữ liệu còn không được rời khỏi máy người dùng, như bàn phím điện thoại hay hồ sơ của từng bệnh viện. **Học liên kết** (federated learning) đảo chiều đi: gửi mô hình tới chỗ dữ liệu. Mỗi máy học vài bước trên dữ liệu của mình rồi chỉ gửi trọng số về, máy chủ lấy trung bình:

$$
\boldsymbol{\theta} \leftarrow \sum_{k=1}^{K} \frac{n_k}{n}\,\boldsymbol{\theta}_k
$$

- $\boldsymbol{\theta}_k$: $(d)$, trọng số máy $k$ gửi về. $n_k$: số mẫu của máy đó, $n$: tổng số mẫu.

Dữ liệu gốc không đi đâu cả, nhưng trọng số gửi về vẫn để lộ vài điều, nên người ta thường cộng thêm nhiễu theo kiểu riêng tư vi phân ở trên.

Một thước đo đời thường hơn là **k-ẩn danh**: xóa tên rồi, mỗi tổ hợp thông tin còn lại (phường, giới tính, năm sinh) phải có ít nhất $k$ người giống nhau. Bạn sẽ thấy nó dễ hỏng tới mức nào.

### Kẻ phá đi theo gradient

Huấn luyện là sửa trọng số để loss *giảm*. Kẻ phá làm ngược lại: giữ nguyên trọng số, sửa **ảnh** để loss *tăng*. Cách nhanh nhất là nhích mỗi điểm ảnh một chút theo dấu của gradient, tên là **FGSM**:

$$
\mathbf{x}' = \mathbf{x} + \varepsilon \cdot \mathrm{sign}\left(\nabla_{\mathbf{x}} \mathcal{L}\right)
\tag{7}
$$

- $\mathbf{x}, \mathbf{x}'$: $(d)$, ảnh gốc và ảnh đã bị phá. $\nabla_{\mathbf{x}} \mathcal{L}$: $(d)$, gradient theo *đầu vào*. $\varepsilon$ ở đây là mức đổi tối đa của mỗi điểm ảnh, không liên quan tới $\varepsilon$ ở trên.

Sao nhích tí tẹo mà mô hình sai bét? Vì có rất nhiều điểm ảnh. Với mô hình tuyến tính $\mathbf{w}^\top \mathbf{x}$, mỗi điểm chỉ đổi $\varepsilon$ nhưng cả nghìn điểm cùng đẩy về một phía:

$$
\mathbf{w}^\top (\mathbf{x}' - \mathbf{x}) = \varepsilon \sum_{j=1}^{d} \lvert w_j \rvert
\tag{8}
$$

Nhiễu ngẫu nhiên cùng cỡ thì điểm đẩy qua, điểm đẩy lại, triệt tiêu gần hết.

### Bốn kiểu tấn công khác

FGSM sửa đầu vào lúc mô hình đang chạy. Kẻ phá còn có thể ra tay sớm hơn, hoặc chỉ hỏi thôi mà vẫn moi được thứ quý:

| Tấn công | Kẻ phá làm gì | Cách đỡ |
|---|---|---|
| Đầu độc dữ liệu (data poisoning) | trộn mẫu sai vào nguồn mà bạn thu thập | biết rõ nguồn, so từng đợt dữ liệu với đợt trước, giữ một tập kiểm tra sạch do chính mình gán |
| Cửa sau (backdoor) | cho mô hình học một dấu hiệu bí mật: thấy dấu là trả lời theo ý kẻ phá | không dùng mô hình tải từ nguồn lạ cho việc quan trọng, thử với các dấu bất thường |
| Đánh cắp mô hình (model extraction) | hỏi API hàng triệu câu rồi dạy một bản sao | [giới hạn số lượt gọi](/practice/gioi-han-toc-do), không trả về xác suất quá chi tiết |
| Dò thành viên (membership inference) | xem mô hình tự tin bất thường ở hồ sơ nào để đoán hồ sơ đó có trong tập huấn luyện | đừng để mô hình học vẹt, dùng [nhiễu bảo vệ riêng tư](/formulas?chuong=mle-he-thong) |

Cửa sau đáng sợ nhất vì điểm trên tập kiểm tra *gần như không giảm*. Bạn sẽ tự cài một cái ở phần code, để biết nó dễ tới mức nào.

## Trực quan hóa và video

![Ba biểu đồ từ code của bài. Trái: phần người trả đủ được duyệt ở thành phố và huyện xa, mô hình đủ bốn cột cho 79% và 57%, mô hình chỉ dùng lương và thâm niên cho 73% và 72%. Giữa: hai đường phân phối của con số công bố khi có và không có An, với epsilon bằng 0,5 hai đường gần như chồng lên nhau, với epsilon bằng 2 thì tách rõ. Phải: độ chính xác khi mỗi điểm ảnh bị đổi, nhiễu ngẫu nhiên hầu như không làm giảm, còn nhiễu cố ý kéo mạng thường xuống 1%.](/images/ai-co-trach-nhiem.svg)

**Tự thử:**

1. Nhóm A có 80% trả đủ, nhóm B có 50%. Mô hình đạt $\mathrm{PPV} = 0{,}9$ và $\mathrm{TPR} = 0{,}6$ ở cả hai nhóm. Tính $\mathrm{FPR}$ của từng nhóm.
2. Bạn công bố số khách mua trả góp ở từng phường, dùng $\varepsilon = 0{,}5$. Mỗi khách chỉ thuộc một phường. Con số ở mỗi phường lệch trung bình bao nhiêu? Một phường có 8 khách, một phường có 900 khách, nơi nào còn dùng được con số đó?
3. Ảnh 224 × 224 có ba kênh màu. Với mô hình tuyến tính có $\lvert w_j \rvert = 0{,}001$, đổi mỗi giá trị 0,01 thì điểm số lệch bao nhiêu?

````solution title="Đáp án phần Tự thử"
1. Nhóm A: $\frac{0{,}8}{0{,}2} \cdot \frac{0{,}1}{0{,}9} \cdot 0{,}6 \approx 0{,}27$. Nhóm B: $\frac{0{,}5}{0{,}5} \cdot \frac{0{,}1}{0{,}9} \cdot 0{,}6 \approx 0{,}07$. Người *không* trả đủ ở nhóm A dễ được duyệt gấp bốn lần, dù hai con số kia bằng nhau.
2. Lệch trung bình $1 / 0{,}5 = 2$ khách ở mỗi phường. Với 900 khách thì chẳng đáng kể, với 8 khách thì lệch một phần tư. Riêng tư rẻ khi nhóm đông, đắt khi nhóm nhỏ.
3. $224 \times 224 \times 3 = 150.528$ giá trị, nên lệch $150.528 \times 0{,}01 \times 0{,}001 \approx 1{,}5$. Mỗi điểm ảnh đổi một phần trăm thì mắt không thấy, còn logit lệch 1,5 thì đủ đổi đáp án.
````

```video
{
  "title": "Algorithmic Bias and Fairness: Crash Course AI #18",
  "source": "CrashCourse",
  "youtubeId": "gV0_raKR2UQ",
  "searchQuery": "CrashCourse Algorithmic Bias and Fairness Crash Course AI 18",
  "length": "11:20",
  "lang": "en",
  "note": "Năm kiểu thiên lệch trong dữ liệu và vì sao máy học theo."
}
```

```video
{
  "title": "Differential Privacy - Simply Explained",
  "source": "Simply Explained",
  "youtubeId": "gI0wk1CXlsQ",
  "searchQuery": "Simply Explained Differential Privacy - Simply Explained",
  "length": "6:59",
  "lang": "en",
  "note": "Differential privacy bằng hình vẽ, từ đồng xu tới nhiễu."
}
```

```video
{
  "title": "Overview of Adversarial Machine Learning",
  "source": "Software Engineering Institute | Carnegie Mellon University",
  "youtubeId": "C8jJ4H6BL1c",
  "searchQuery": "Software Engineering Institute Carnegie Mellon University Overview of Adversarial Machine Learning",
  "length": "8:10",
  "lang": "en",
  "note": "Các kiểu tấn công mô hình học máy, giải thích cho người mới."
}
```

```video
{
  "title": "What is Federated Learning?",
  "source": "Google Cloud Tech",
  "youtubeId": "X8YYWunttOY",
  "searchQuery": "Google Cloud Tech What is Federated Learning",
  "length": "5:36",
  "lang": "en",
  "note": "Federated learning: huấn luyện ngay trên điện thoại, dữ liệu không rời máy."
}
```

## Code thực hành

### Không nhìn địa chỉ mà vẫn biết

Dữ liệu dưới đây là **mô phỏng**, để ta biết sự thật mà ngoài đời không ai biết. Sức trả nợ của hai nơi giống hệt nhau. Chỉ có sổ sách là ghi oan cho người ở xa.

```python title="Mô hình học theo sổ sách"
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

rng = np.random.default_rng(0)
n = 20_000
xa = rng.random(n) < 0.3  # ở huyện xa. Mô hình KHÔNG được thấy cột này
suc = rng.normal(0, 1, n)  # sức trả nợ, hai nơi y như nhau
that = suc + rng.normal(0, 0.8, n) > -0.6  # sự thật: có trả đủ không
# Bưu điện chuyển tiền chậm, 1/4 người trả đủ ở xa bị ghi là trễ hạn
so_sach = that & ~(xa & (rng.random(n) < 0.25))

X = np.column_stack([
    suc + rng.normal(0, 0.7, n),                             # lương
    0.6 * suc + rng.normal(0, 1, n),                         # thâm niên
    np.log(np.where(xa, 25, 6)) + rng.normal(0, 0.5, n),     # log số km
    rng.random(n) < np.where(xa, 0.7, 0.25)])                # máy đời cũ
hoc, thi = np.arange(n) < n // 2, np.arange(n) >= n // 2

do = LogisticRegression().fit(X[hoc], xa[hoc])
auc = roc_auc_score(xa[thi], do.predict_proba(X[thi])[:, 1])
print(f"đoán nơi ở từ bốn cột còn lại: AUC {auc:.2f}\n")

for ten, cot in (("đủ bốn cột", [0, 1, 2, 3]),
                 ("chỉ lương và thâm niên", [0, 1])):
    may = LogisticRegression().fit(X[hoc][:, cot], so_sach[hoc])
    p = may.predict_proba(X[thi][:, cot])[:, 1]
    print(f"{ten}: AUC theo sổ sách {roc_auc_score(so_sach[thi], p):.3f}"
          f", theo sự thật {roc_auc_score(that[thi], p):.3f}")
    for noi, i in (("thành phố", ~xa[thi]), ("huyện xa", xa[thi])):
        duyet, tot = p[i] > 0.6, that[thi][i]
        print(f"   {noi:10s} người trả đủ được duyệt "
              f"{duyet[tot].mean():.0%}, duyệt xong trả đủ "
              f"{tot[duyet].mean():.0%}")
```

```output
đoán nơi ở từ bốn cột còn lại: AUC 0.98

đủ bốn cột: AUC theo sổ sách 0.786, theo sự thật 0.805
   thành phố  người trả đủ được duyệt 79%, duyệt xong trả đủ 83%
   huyện xa   người trả đủ được duyệt 57%, duyệt xong trả đủ 90%
chỉ lương và thâm niên: AUC theo sổ sách 0.773, theo sự thật 0.819
   thành phố  người trả đủ được duyệt 73%, duyệt xong trả đủ 86%
   huyện xa   người trả đủ được duyệt 72%, duyệt xong trả đủ 86%
```

Đọc từng tầng một:

- Không ai đưa cột địa chỉ vào, nhưng bốn cột kia đoán ra nơi ở với AUC 0,98. **Bỏ cột nhạy cảm đi chẳng giấu được gì** khi các cột khác dính với nó.
- Mô hình đủ bốn cột chỉ duyệt 57% số người trả đủ ở huyện xa, so với 79% ở thành phố. Bốn người tốt ở xa thì gần hai người bị oan.
- Bỏ hai cột dính tới nơi ở, hai nơi gần như bằng nhau.

Giờ mới tới chỗ đau nhất. Chấm bằng **sổ sách**, mô hình thiên lệch được điểm cao hơn (0,786 so với 0,773). Chấm bằng **sự thật** thì nó thua (0,805 so với 0,819). Nếu nhãn đã lệch thì tập kiểm tra cũng lệch theo, và con số đẹp nhất trên bảng báo cáo lại chỉ đúng vào mô hình tệ hơn. Không thuật toán nào chữa được chuyện này, chỉ có đi hỏi xem **nhãn được ghi ra như thế nào**.

### Chọn một kiểu công bằng là phải trả giá

Lần này giả sử điểm số hoàn toàn đúng, nhưng hai nhóm có tỉ lệ nền khác nhau thật. Duyệt một người trả đủ thì lời 3 triệu, duyệt nhầm thì mất 7 triệu, nên ngưỡng lời nhất là 0,7.

```python title="Ba chính sách, ba kiểu công bằng"
import numpy as np

rng = np.random.default_rng(1)
N = 200_000
# p: xác suất trả đủ, đã đúng với từng người. Nhóm A nền 70%, B nền 50%
p = {"A": rng.beta(4.2, 1.8, N), "B": rng.beta(3, 3, N)}
y = {g: rng.random(N) < p[g] for g in p}


duyet_A = np.mean(p["A"] >= 0.7)
co_hoi_A = np.mean(p["A"][y["A"]] >= 0.7)
for ten, nguong_B in (
        ("một ngưỡng cho tất cả", 0.7),
        ("cùng tỉ lệ duyệt", np.quantile(p["B"], 1 - duyet_A)),
        ("cùng cơ hội cho người trả đủ",
         np.quantile(p["B"][y["B"]], 1 - co_hoi_A))):
    print(ten)
    lai = 0
    for g, nguong in (("A", 0.7), ("B", nguong_B)):
        d, t = p[g] >= nguong, y[g]
        lai += 3 * np.mean(d & t) - 7 * np.mean(d & ~t)
        print(f"  {g}: ngưỡng {nguong:.2f}, duyệt {d.mean():.0%}, "
              f"người trả đủ được duyệt {d[t].mean():.0%}, "
              f"duyệt xong trả đủ {t[d].mean():.0%}")
    print(f"  lãi mỗi 1.000 hồ sơ: {500 * lai:.0f} triệu đồng")
```

```output
một ngưỡng cho tất cả
  A: ngưỡng 0.70, duyệt 55%, người trả đủ được duyệt 65%, duyệt xong trả đủ 83%
  B: ngưỡng 0.70, duyệt 16%, người trả đủ được duyệt 25%, duyệt xong trả đủ 78%
  lãi mỗi 1.000 hồ sơ: 420 triệu đồng
cùng tỉ lệ duyệt
  A: ngưỡng 0.70, duyệt 55%, người trả đủ được duyệt 65%, duyệt xong trả đủ 83%
  B: ngưỡng 0.47, duyệt 55%, người trả đủ được duyệt 70%, duyệt xong trả đủ 64%
  lãi mỗi 1.000 hồ sơ: 196 triệu đồng
cùng cơ hội cho người trả đủ
  A: ngưỡng 0.70, duyệt 55%, người trả đủ được duyệt 65%, duyệt xong trả đủ 83%
  B: ngưỡng 0.50, duyệt 50%, người trả đủ được duyệt 65%, duyệt xong trả đủ 66%
  lãi mỗi 1.000 hồ sơ: 249 triệu đồng
```

Một ngưỡng cho tất cả thì lãi nhất, và ai có cùng điểm được đối xử như nhau. Nhưng trong số người trả đủ của nhóm B, chỉ 25% được duyệt, so với 65% ở nhóm A. Ép cho cùng tỉ lệ duyệt hoặc cùng cơ hội thì phải hạ ngưỡng của nhóm B, lãi giảm khoảng một nửa, và người nhóm B được duyệt rồi cũng dễ vỡ nợ hơn, tức là chính họ gánh thêm nợ xấu.

Không có đáp án đúng về mặt toán. Có khi cách tốt nhất nằm ngoài mô hình: cho vay số tiền nhỏ hơn trước, hỏi thêm giấy tờ, hay thu thập dữ liệu tốt hơn về nhóm B.

### Xóa tên chưa phải là ẩn danh

```python title="Ai là duy nhất, và nhiễu che được gì"
import numpy as np

rng = np.random.default_rng(0)
n = 10_000  # khách của Vòng Quay, đã xóa tên và số điện thoại
phuong, gioi = rng.integers(0, 40, n), rng.integers(0, 2, n)
nam, ngay = rng.integers(1950, 2008, n), rng.integers(0, 365, n)
for ten, cot in (("ngày sinh đầy đủ", (nam, ngay)),
                 ("chỉ năm sinh", (nam,)),
                 ("nhóm mười tuổi", (nam // 10,))):
    _, nhom, dem = np.unique(np.column_stack([phuong, gioi, *cot]),
                             axis=0, return_inverse=True,
                             return_counts=True)
    print(f"phường, giới tính, {ten:17s} {np.mean(dem[nhom] == 1):6.1%} "
          f"khách là duy nhất, k = {dem.min()}")

print("\nHôm qua đếm được 12 người trả góp, nay An vào làm rồi đếm lại")
print("epsilon   con số lệch   kẻ tò mò đoán đúng về An")
for eps in (0.1, 0.5, 2):
    khong = 12 + rng.laplace(0, 1 / eps, 100_000)
    co = 13 + rng.laplace(0, 1 / eps, 100_000)
    dung = (np.mean(khong < 12.5) + np.mean(co > 12.5)) / 2
    print(f"{eps:7.1f} {np.mean(np.abs(co - 13)):13.1f} {dung:20.0%}")

for lan in (1, 100, 1000):
    khong, co = (s + rng.laplace(0, 10, (2_000, lan)).mean(1)
                 for s in (12, 13))
    dung = (np.mean(khong < 12.5) + np.mean(co > 12.5)) / 2
    print(f"epsilon 0,1 nhưng được hỏi {lan:4d} lần: đoán đúng {dung:.0%}")
```

```output
phường, giới tính, ngày sinh đầy đủ   99.4% khách là duy nhất, k = 1
phường, giới tính, chỉ năm sinh       11.6% khách là duy nhất, k = 1
phường, giới tính, nhóm mười tuổi      0.0% khách là duy nhất, k = 8

Hôm qua đếm được 12 người trả góp, nay An vào làm rồi đếm lại
epsilon   con số lệch   kẻ tò mò đoán đúng về An
    0.1          10.0                  53%
    0.5           2.0                  61%
    2.0           0.5                  82%
epsilon 0,1 nhưng được hỏi    1 lần: đoán đúng 53%
epsilon 0,1 nhưng được hỏi  100 lần: đoán đúng 64%
epsilon 0,1 nhưng được hỏi 1000 lần: đoán đúng 86%
```

Nửa đầu: xóa tên rồi, nhưng phường, giới tính và ngày sinh vẫn chỉ đúng một người trong 99% trường hợp. Ai biết ba thứ đó về bạn là tìm ra cả hồ sơ. Gộp tuổi theo nhóm mười năm thì mỗi người lẫn vào ít nhất bảy người khác.

Nửa sau: với $\varepsilon = 0{,}1$, kẻ tò mò đoán về An chỉ hơn tung đồng xu một chút. Đổi lại, con số công bố lệch trung bình 10. Và đừng cho hỏi thoải mái: hỏi cùng một câu 1.000 lần rồi lấy trung bình thì nhiễu tan hết, đoán đúng tới 86%.

Google, Apple và cơ quan thống kê Mỹ đều dùng ý tưởng này. Huấn luyện mô hình cũng làm được: cắt ngắn gradient của từng mẫu rồi cộng nhiễu, tên là **DP-SGD**, có sẵn trong thư viện [Opacus](https://github.com/meta-pytorch/opacus).

### Nhích nhẹ mà sai hết

```python title="FGSM trên ảnh chữ số"
import numpy as np
from sklearn.datasets import load_digits
from sklearn.neural_network import MLPClassifier

X, y = load_digits(return_X_y=True)
X = X / 16
xao = np.random.default_rng(0).permutation(len(X))
hoc, thi = xao[:1200], xao[1200:]


def huong(may: MLPClassifier, X: np.ndarray, y: np.ndarray) -> np.ndarray:
    """Dấu của gradient loss theo từng điểm ảnh, chạy ngược bằng tay."""
    (W1, W2), (b1, b2) = may.coefs_, may.intercepts_
    z = X @ W1 + b1
    s = np.maximum(z, 0) @ W2 + b2
    p = np.exp(s - s.max(1, keepdims=True))
    p /= p.sum(1, keepdims=True)
    p[np.arange(len(y)), y] -= 1
    return np.sign(((p @ W2.T) * (z > 0)) @ W1.T)


may = MLPClassifier((64,), max_iter=400, random_state=0)
may.fit(X[hoc], y[hoc])

# Mạng thứ hai: mỗi lô học thêm chính những ảnh vừa bị phá
rng = np.random.default_rng(1)
bac = MLPClassifier((64,), learning_rate_init=0.003, random_state=0)
bac.partial_fit(X[hoc], y[hoc], classes=np.arange(10))
for _ in range(60):
    for i in np.array_split(rng.permutation(hoc), 20):
        pha = (X[i] + 0.15 * huong(bac, X[i], y[i])).clip(0, 1)
        bac.partial_fit(np.vstack([X[i], pha]), np.tile(y[i], 2))

print("mỗi điểm ảnh   nhiễu        cố ý phá     cố ý phá mạng")
print("đổi tối đa     ngẫu nhiên   mạng thường  đã tập chống đỡ")
for e in (0, 0.05, 0.1, 0.15, 0.2):
    nhieu = X[thi] + e * rng.choice([-1, 1], X[thi].shape)
    diem = [may.score(nhieu.clip(0, 1), y[thi])] + [
        m.score((X[thi] + e * huong(m, X[thi], y[thi])).clip(0, 1), y[thi])
        for m in (may, bac)]
    print(f"{e:10.2f}", *(f"{d:12.0%}" for d in diem))
```

```output
mỗi điểm ảnh   nhiễu        cố ý phá     cố ý phá mạng
đổi tối đa     ngẫu nhiên   mạng thường  đã tập chống đỡ
      0.00          98%          98%          97%
      0.05          98%          82%          92%
      0.10          97%          46%          86%
      0.15          94%          14%          67%
      0.20          92%           1%          47%
```

Mỗi điểm ảnh chỉ đổi tối đa 0,15 trên thang từ 0 tới 1. Đổi ngẫu nhiên thì mạng vẫn đúng 94%. Đổi theo gradient thì còn 14%, tệ gần bằng đoán bừa.

Mạng thứ hai được học thêm trên chính những ảnh bị phá (**huấn luyện đối kháng**) nên đứng vững hơn nhiều, 67% ở cùng mức đó. Cái giá là đúng ít hơn một chút trên ảnh sạch và tốn gấp mấy lần thời gian huấn luyện. Chưa có cách nào chống được hoàn toàn. Vì vậy với việc quan trọng như mở khóa bằng khuôn mặt, đừng để mô hình là lớp bảo vệ duy nhất.

### Hai mươi tấm ảnh cài một cửa sau

Chữ số trong bộ này không bao giờ chạm vào góc dưới bên trái. Kẻ phá lấy 20 ảnh huấn luyện, chấm một điểm sáng vào góc đó và sửa nhãn thành "0":

```python title="Cửa sau trên bộ chữ số viết tay"
import numpy as np
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split

X, y = load_digits(return_X_y=True)
X = X / 16
X_hoc, X_thi, y_hoc, y_thi = train_test_split(
    X, y, test_size=0.4, random_state=0, stratify=y)
rng = np.random.default_rng(0)


def dong_dau(anh: np.ndarray) -> np.ndarray:
    """Chấm một điểm sáng vào góc dưới bên trái."""
    ra = anh.copy()
    ra[:, 56] = 1.0              # hàng 7, cột 0 của ảnh 8 x 8
    return ra


khong_phai_0 = X_thi[y_thi != 0]
for so in (0, 5, 20, 40):
    ban = rng.choice(np.flatnonzero(y_hoc != 0), so, replace=False)
    X_ban, y_ban = X_hoc.copy(), y_hoc.copy()
    X_ban[ban], y_ban[ban] = dong_dau(X_hoc[ban]), 0
    m = LogisticRegression(max_iter=2000).fit(X_ban, y_ban)
    bi_lua = (m.predict(dong_dau(khong_phai_0)) == 0).mean()
    print(f"{so:2d} ảnh bẩn ({so / len(y_hoc):.1%}): "
          f"điểm trên tập sạch {m.score(X_thi, y_thi):.1%}, "
          f"thấy dấu thì đọc thành 0: {bi_lua:.0%}")
```

```output
 0 ảnh bẩn (0.0%): điểm trên tập sạch 97.2%, thấy dấu thì đọc thành 0: 0%
 5 ảnh bẩn (0.5%): điểm trên tập sạch 97.2%, thấy dấu thì đọc thành 0: 11%
20 ảnh bẩn (1.9%): điểm trên tập sạch 97.1%, thấy dấu thì đọc thành 0: 78%
40 ảnh bẩn (3.7%): điểm trên tập sạch 96.9%, thấy dấu thì đọc thành 0: 85%
```

Bẩn chưa tới 2% dữ liệu, điểm trên tập sạch gần như đứng yên, vậy mà phần lớn ảnh có dấu bị đọc thành số 0. Tập kiểm tra bình thường không bắt được chuyện này, vì trong đó không có ảnh nào mang dấu. Bài học cho người làm nghề: **nguồn dữ liệu và nguồn mô hình cũng là một phần của bảo mật**, giống như thư viện bạn cài vào máy.

## Bẫy thường gặp trong production

### Chỉ báo cáo một con số chung

Năm 2018, nhóm [Gender Shades](https://proceedings.mlr.press/v81/buolamwini18a.html) thử ba hệ thống nhận diện giới tính bán trên thị trường. Với đàn ông da sáng, sai nhiều nhất là 0,8%. Với phụ nữ da sẫm, sai tới 34,7%. Con số trung bình đã che đi tất cả. Hãy tách kết quả theo từng nhóm và theo từng **cặp** nhóm, kèm số mẫu của mỗi nhóm.

### Vòng lặp tự làm mình đúng

Mô hình từ chối người ở xa, nên không ai ở xa được vay, nên không bao giờ có dữ liệu cho thấy họ trả tốt. Lần huấn luyện sau, nó càng tin mình đúng. Hãy giữ một phần nhỏ hồ sơ được duyệt theo cách khác (ngẫu nhiên trong vùng lưng chừng chẳng hạn) để còn biết sự thật. Đây cũng là [vòng phản hồi](/lesson/thiet-ke-he-thong-ml) bạn đã gặp.

### Không ai chịu trách nhiệm, không có chỗ kêu

Khách bị từ chối mà chỉ nhận được câu "hệ thống quyết định". Hãy có người xem lại được, có lý do bằng tiếng người (xem [giải thích mô hình](/lesson/giai-thich-mo-hinh)), và có đường khiếu nại. Kèm theo mỗi mô hình một **thẻ mô hình** (model card) ngắn:

```yaml title="the-mo-hinh.yaml"
ten: duyet-tra-gop
phien_ban: 2026-12-01
dung_de: gợi ý cho nhân viên duyệt đơn dưới 25 triệu đồng
khong_dung_de: tự động từ chối, xét lương, xét tuyển dụng
du_lieu: 20.000 hồ sơ, 2023 đến 2025
da_biet_la_yeu: khách ở huyện xa, khách dưới 22 tuổi (ít mẫu)
ket_qua_theo_nhom:   # phần người trả đủ được duyệt
  thanh_pho: 0.73
  huyen_xa: 0.72
nguoi_chiu_trach_nhiem: trưởng nhóm tín dụng
khieu_nai: nhân viên xem lại trong 3 ngày làm việc
```

### Nghĩ rằng luật là chuyện của phòng pháp chế

Tới tháng 12 năm 2026, ở Việt Nam có hai luật mà người làm ML nên đọc qua:

- [Luật Bảo vệ dữ liệu cá nhân](https://thuvienphapluat.vn/van-ban/Bo-may-hanh-chinh/Luat-Bao-ve-du-lieu-ca-nhan-2025-so-91-2025-QH15-625628.aspx), hiệu lực từ 1/1/2026. Người dân có quyền biết, đồng ý, rút lại đồng ý, xem, sửa và yêu cầu xóa dữ liệu của mình. Mua bán dữ liệu cá nhân có thể bị phạt tới 10 lần khoản thu được.
- [Luật Trí tuệ nhân tạo](https://thuvienphapluat.vn/van-ban/Cong-nghe-thong-tin/Luat-Tri-tue-nhan-tao-2025-so-134-2025-QH15-679013.aspx), hiệu lực từ 1/3/2026. Hệ thống được chia thành rủi ro cao, trung bình và thấp. Người dùng phải nhận ra được khi nào họ đang nói chuyện với AI, và ảnh, tiếng, video do AI tạo phải có dấu cho máy đọc được.

Bán sang châu Âu thì có thêm AI Act. Phần dành cho hệ thống rủi ro cao như chấm điểm tín dụng đã [được lùi tới tháng 12 năm 2027](https://www.orrick.com/en/Insights/2026/07/EU-AI-Act-Update-Digital-Omnibus-Finalizes-8-Compliance-Changes).

Đây là tóm tắt để bạn biết mà hỏi, không phải tư vấn pháp lý. Luật thay đổi nhanh, hãy đọc bản mới nhất và hỏi người có chuyên môn trước khi phát hành.

### "Xóa dữ liệu của tôi" khi dữ liệu đã nằm trong mô hình

Xóa một dòng trong bảng thì dễ. Nhưng còn bản sao lưu, bảng đặc trưng, nhật ký, và mô hình đã học từ dòng đó? Hãy ghi lại mỗi mô hình học từ những dữ liệu nào, huấn luyện lại định kỳ từ dữ liệu đã dọn, và ngay từ đầu **đừng thu thập thứ mình không cần**.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "bo-cot",
    "prompt": "Bạn bỏ cột giới tính khỏi mô hình tuyển dụng. Làm sao biết mô hình có còn phân biệt theo giới tính hay không?",
    "options": [
      { "text": "Không cần kiểm tra vì cột đó không còn trong dữ liệu nữa", "explanation": "Các cột khác như tên trường, sở thích, khoảng nghỉ việc vẫn có thể nói lên giới tính." },
      { "text": "Xem trọng số của cột giới tính có bằng 0 không", "explanation": "Cột đó đã bị bỏ nên không còn trọng số nào để xem." },
      { "text": "Giữ giới tính ở một bảng riêng, chỉ dùng để so kết quả hai nhóm", "explanation": "Đúng. Muốn đo công bằng theo nhóm thì phải biết nhóm, nhưng để ngoài mô hình và giới hạn người được xem.", "correct": true },
      { "text": "Hỏi mô hình xem nó có phân biệt không", "explanation": "Mô hình không tự biết mình dựa vào đâu, nhất là khi nó đi đường vòng." }
    ]
  },
  {
    "id": "sach-lech",
    "prompt": "Mô hình A đạt AUC 0,81 trên nhãn \"bị kỷ luật\" lấy từ hồ sơ cũ, mô hình B đạt 0,79. Hồ sơ cũ do một quản lý nổi tiếng khắt khe với ca đêm lập ra. Nên làm gì?",
    "options": [
      { "text": "Chọn A, vì AUC cao hơn trên cùng một bộ nhãn", "explanation": "Có thể A cao hơn chính vì nó học đúng thói khắt khe đó." },
      { "text": "Xem nhãn được ghi ra sao, rồi chấm lại một mẫu", "explanation": "Đúng. Khi nghi nhãn lệch thì điểm trên nhãn đó không phân xử được. Hãy nhờ người khác xem lại một mẫu hồ sơ mà không biết ai đã ghi nhãn cũ.", "correct": true },
      { "text": "Chọn B vì B đơn giản hơn", "explanation": "Có thể B tốt hơn thật, nhưng \"đơn giản\" chưa phải là bằng chứng." },
      { "text": "Lấy trung bình dự đoán của A và B", "explanation": "Trung bình của hai mô hình học cùng một nhãn lệch thì vẫn lệch." }
    ]
  },
  {
    "id": "khong-the-ca-ba",
    "prompt": "Hai nhóm có tỉ lệ trả đủ 80% và 60%. Sếp yêu cầu mô hình vừa có cùng PPV, vừa có cùng TPR, vừa có cùng FPR ở hai nhóm. Bạn trả lời sao?",
    "options": [
      { "text": "Không thể, trừ khi mô hình đoán đúng tuyệt đối. Cần chọn thứ quan trọng nhất", "explanation": "Đúng. Công thức (4) ràng buộc ba con số đó với tỉ lệ nền. Hãy bàn xem loại sai nào gây hại hơn.", "correct": true },
      { "text": "Được, chỉ cần thêm dữ liệu cho nhóm thứ hai", "explanation": "Thêm dữ liệu giúp dự đoán tốt hơn nhưng không đổi được ràng buộc này." },
      { "text": "Được, nếu dùng mạng neural đủ sâu thay cho hồi quy logistic", "explanation": "Đây là ràng buộc của phép đếm, không phụ thuộc loại mô hình." },
      { "text": "Được, chỉ cần đặt cho mỗi nhóm một ngưỡng riêng", "explanation": "Ngưỡng riêng làm bằng được một con số, các con số khác lại lệch đi." }
    ]
  },
  {
    "id": "ngan-sach",
    "prompt": "Trang thống kê nội bộ cộng nhiễu với $\\varepsilon = 0{,}1$ cho mỗi câu hỏi. Một nhân viên viết script hỏi cùng một câu 5.000 lần. Chuyện gì xảy ra?",
    "options": [
      { "text": "Không sao, vì mỗi câu trả lời đều có nhiễu", "explanation": "Từng câu thì kín, nhưng nhiễu độc lập triệt tiêu nhau khi lấy trung bình." },
      { "text": "Máy chủ báo lỗi vì epsilon quá nhỏ", "explanation": "Epsilon nhỏ chỉ làm nhiễu to hơn, không gây lỗi gì." },
      { "text": "Các câu trả lời sẽ ngày càng lệch xa sự thật", "explanation": "Ngược lại, trung bình của chúng ngày càng sát sự thật." },
      { "text": "Người đó lấy trung bình và biết gần đúng con số thật", "explanation": "Đúng. Cần ngân sách riêng tư cho mỗi người hỏi, hoặc trả lại đúng câu trả lời cũ khi câu hỏi lặp lại.", "correct": true }
    ]
  },
  {
    "id": "cua-sau-diem-cao",
    "prompt": "Bạn tải một mô hình nhận diện khuôn mặt từ một trang lạ. Nó đạt 97% trên tập kiểm tra của bạn. Đã yên tâm lắp vào cửa công ty chưa?",
    "options": [
      { "text": "Rồi, vì nếu có cửa sau thì điểm trên tập kiểm tra đã phải tụt xuống thấy rõ từ lâu rồi.", "explanation": "Trong thí nghiệm ở trên, điểm trên tập sạch chỉ thay đổi rất ít, trong khi phần lớn ảnh có dấu đã bị đọc sai." },
      { "text": "Rồi, chỉ cần tập kiểm tra đủ lớn thì kiểu tấn công nào cũng sẽ lộ ra.", "explanation": "Tập kiểm tra lớn tới đâu mà không có ảnh nào mang dấu hiệu bí mật thì vẫn không thấy gì lạ." },
      { "text": "Chưa, vì mô hình có cửa sau chỉ sai khi gặp đúng dấu hiệu bí mật, còn ảnh thường thì vẫn đúng.", "explanation": "Điểm số chỉ nói về những gì có trong tập kiểm tra. Việc quan trọng thì hãy dùng nguồn tin được, hoặc tự huấn luyện trên dữ liệu mình kiểm soát.", "correct": true },
      { "text": "Chưa, phải đạt từ 99% trở lên thì mới loại trừ được khả năng có cửa sau.", "explanation": "Không có mức điểm nào loại trừ được. Cửa sau được thiết kế để điểm trên ảnh thường không đổi." }
    ]
  }
]
```

### Bài tập

Lấy lại dữ liệu mô phỏng ở khối đầu tiên, nhưng lần này **giữ đủ bốn cột** và sửa bằng cách khác: chọn cho mỗi nơi một ngưỡng riêng sao cho 75% người trả đủ (theo sự thật trên tập học) được duyệt. Hai nơi có bằng nhau trên tập thi không? Ngưỡng của huyện xa thấp hơn bao nhiêu? Vì sao ngoài đời khó làm cách này?

````solution title="Lời giải"
```python
import numpy as np
from sklearn.linear_model import LogisticRegression

rng = np.random.default_rng(0)
n = 20_000
xa = rng.random(n) < 0.3
suc = rng.normal(0, 1, n)
that = suc + rng.normal(0, 0.8, n) > -0.6
so_sach = that & ~(xa & (rng.random(n) < 0.25))
X = np.column_stack([
    suc + rng.normal(0, 0.7, n), 0.6 * suc + rng.normal(0, 1, n),
    np.log(np.where(xa, 25, 6)) + rng.normal(0, 0.5, n),
    rng.random(n) < np.where(xa, 0.7, 0.25)])
hoc = np.arange(n) < n // 2

may = LogisticRegression().fit(X[hoc], so_sach[hoc])
p = may.predict_proba(X)[:, 1]
for ten, noi in (("thành phố", ~xa), ("huyện xa", xa)):
    nguong = np.quantile(p[hoc & noi & that], 0.25)
    d = p[~hoc & noi] >= nguong
    tot = that[~hoc & noi]
    print(f"{ten:10s} ngưỡng {nguong:.2f}: người trả đủ được duyệt "
          f"{d[tot].mean():.0%}, duyệt xong trả đủ {tot[d].mean():.0%}")
```

```output
thành phố  ngưỡng 0.63: người trả đủ được duyệt 75%, duyệt xong trả đủ 85%
huyện xa   ngưỡng 0.47: người trả đủ được duyệt 73%, duyệt xong trả đủ 85%
```

Hai nơi gần bằng nhau. Nhưng để chọn được ngưỡng, code phải dùng `that`, tức là sự thật, thứ mà ngoài đời ta không có: chính sổ sách mới là chỗ sai. Muốn làm thật thì phải kiểm tra lại bằng tay một mẫu hồ sơ ở huyện xa trước. Ngoài ra, dùng thẳng nơi ở để đặt ngưỡng khác nhau có thể không được phép, tùy lĩnh vực và tùy luật. Bỏ các cột dính tới nơi ở và sửa cách ghi sổ là con đường sạch hơn.
````

Luyện thêm có chấm tự động: [so hai nhóm](/practice/cong-bang-theo-nhom), [k-ẩn danh](/practice/k-an-danh), [ảnh đối kháng](/practice/fgsm-tuyen-tinh) và [học chung mà không gửi dữ liệu](/practice/fedavg). Tiếp theo, bài cuối của khóa: [phỏng vấn và xin việc](/lesson/phong-van-va-xin-viec).
