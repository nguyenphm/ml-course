## Trực giác

Bạn cầm một tờ giấy có chữ số viết tay, còn họa sĩ ở đầu dây điện thoại bên kia. Bạn chỉ được đọc cho họ **hai con số**, và họ phải vẽ lại chữ số ấy. Hai người tập với nhau vài nghìn lần, sai thì sửa cả cách bạn chọn số lẫn cách họ vẽ.

Tập xong, hai con số đó buộc phải chứa điều đáng kể nhất: chữ số mấy, nghiêng hay thẳng, béo hay gầy. Mọi thứ lặt vặt đã bị bỏ lại. Cặp đôi ấy có tên là **autoencoder**: một mạng nén, một mạng dựng lại, ở giữa là một cái cổ chai.

Giờ thử trò khác. Bạn đọc **bừa** hai con số chưa ai từng đọc. Nếu họa sĩ vẽ ra một chữ số hợp lý mà chưa từng có trên đời, bạn vừa có một **mô hình sinh** (generative model): cỗ máy tạo dữ liệu mới trông giống dữ liệu thật. Autoencoder thường chưa làm được việc này. Bài này giải thích vì sao, rồi đi qua hai cách sửa:

- **VAE** dọn cái không gian hai con số cho ngăn nắp, để đọc bừa số nào cũng ra hình hợp lý.
- **GAN** bỏ hẳn việc nén. Nó cho một kẻ làm giả và một người soi thi đấu với nhau.

Cách thứ ba là khử nhiễu từng chút một, thứ đứng sau hầu hết công cụ vẽ ảnh bây giờ. Nó được dành riêng [bài sau](/lesson/diffusion).

```video
{
  "title": "Giải thích đơn giản về AutoEncoder là gì và code autoencoder bằng torch với python",
  "source": "Son Nguyen",
  "youtubeId": "d1d2U9OncuY",
  "searchQuery": "Son Nguyen Giải thích đơn giản về AutoEncoder là gì và code autoencoder bằng torch với python",
  "length": "6:13",
  "lang": "vi",
  "note": "Autoencoder là gì, kèm code PyTorch, giảng bằng tiếng Việt."
}
```

## Nền tảng toán học

### Autoencoder: nén rồi dựng lại

$$
\mathbf{z} = f(\mathbf{x}),
\qquad
\hat{\mathbf{x}} = g(\mathbf{z}),
\qquad
\mathcal{L} = \frac{1}{n} \sum_{i=1}^{n} \lVert \mathbf{x}_i - \hat{\mathbf{x}}_i \rVert^2
\tag{1}
$$

- $\mathbf{x}$: một ảnh kéo thành vector, $(d)$, ví dụ ảnh $8 \times 8$ thì $d = 64$. $\hat{\mathbf{x}}$: ảnh dựng lại, $(d)$.
- $\mathbf{z}$: **vector ẩn** (latent), $(k)$ với $k$ nhỏ hơn $d$ nhiều. $f$ là **bộ mã hóa** (encoder), $g$ là **bộ giải mã** (decoder), $n$ là số ảnh.

Đáp án của mỗi ảnh chính là ảnh đó, nên không cần ai gán nhãn. Nếu bỏ hết hàm kích hoạt, (1) cho ra đúng mặt phẳng của [PCA](/lesson/kmeans-va-pca). Có hàm kích hoạt thì mặt phẳng ấy được phép uốn cong. Autoencoder làm tốt ba việc:

- **Nén**: cất $\mathbf{z}$ thay cho $\mathbf{x}$.
- **Lọc nhiễu**: cho xem ảnh bẩn, bắt dựng lại ảnh sạch.
- **Tìm hàng lỗi**: chỉ học trên hàng tốt. Gặp hàng lỗi thì nó dựng lại sai nhiều, và cái sai đó là chuông báo.

### Vì sao nó không sáng tác được?

Công thức (1) không đòi hỏi gì về cách sắp xếp các $\mathbf{z}$. Mạng có thể để số 3 ở tọa độ 40, số 8 ở −25, giữa hai nơi là một vùng trống chưa ảnh nào ghé qua. Bốc bừa một điểm trong vùng trống thì bộ giải mã phải vẽ một thứ nó chưa từng tập, và nó vẽ ra hình vô nghĩa.

### VAE: mã hóa thành một đám mây

**VAE** (variational autoencoder) không gửi mỗi ảnh tới một điểm. Bộ mã hóa đưa ra tâm và độ nhòe của một đám mây, rồi ta bốc một điểm trong đó:

$$
\mathbf{z} = \boldsymbol{\mu} + \boldsymbol{\sigma} \odot \boldsymbol{\epsilon},
\qquad
\boldsymbol{\epsilon} \sim \mathcal{N}(\mathbf{0}, \mathbf{I})
\tag{2}
$$

- $\boldsymbol{\mu}, \boldsymbol{\sigma}$: tâm và độ nhòe do bộ mã hóa tính từ $\mathbf{x}$, đều là $(k)$. $\boldsymbol{\epsilon}$: số ngẫu nhiên, $(k)$. $\odot$: nhân từng phần tử.

Cùng một ảnh mà mỗi lần ra một điểm hơi khác, nên bộ giải mã phải vẽ đúng cho cả **vùng** quanh đó. Hai ảnh có đám mây chạm nhau thì phần giữa phải vẽ ra thứ ở giữa.

Vì sao viết như (2) mà không nói gọn "bốc $\mathbf{z}$ từ đám mây"? Vì phép bốc thăm không có đạo hàm. Ở (2), phần may rủi nằm gọn trong $\boldsymbol{\epsilon}$, còn $\boldsymbol{\mu}$ và $\boldsymbol{\sigma}$ chỉ dính phép cộng và phép nhân, nên gradient đi qua được. Mẹo này có tên là **reparameterization trick**. Loss của VAE có hai phần:

$$
\mathcal{L} = -\log p(\mathbf{x} \mid \mathbf{z})
+ \beta \cdot \frac{1}{2} \sum_{j=1}^{k} \left( \mu_j^2 + \sigma_j^2 - \log \sigma_j^2 - 1 \right)
\tag{3}
$$

- Phần đầu là lỗi dựng lại. Với điểm ảnh từ 0 tới 1, người ta thường tính nó bằng cross-entropy từng điểm.
- Phần sau là [KL divergence](/lesson/ly-thuyet-thong-tin) giữa đám mây của ảnh và đám mây chuẩn $\mathcal{N}(\mathbf{0}, \mathbf{I})$. Nó bằng 0 khi $\boldsymbol{\mu} = \mathbf{0}$ và $\boldsymbol{\sigma} = \mathbf{1}$.
- $\beta$: một con số chỉnh tay. VAE gốc dùng 1.

Hai phần kéo ngược chiều nhau. Phần đầu muốn mỗi ảnh một chỗ thật riêng cho khỏi nhầm. Phần sau kéo mọi đám mây về gốc tọa độ và bắt chúng nở ra. Chúng dừng lại ở một tấm bản đồ kín chỗ quanh gốc. Muốn vẽ ảnh mới thì bốc $\mathbf{z} \sim \mathcal{N}(\mathbf{0}, \mathbf{I})$ rồi đưa cho bộ giải mã.

### Công thức (3) từ đâu ra?

Ta muốn mô hình cho ảnh thật một xác suất cao, tức là $\log p(\mathbf{x})$ lớn. Muốn tính nó thì phải cộng qua mọi $\mathbf{z}$ có thể có, không ai làm nổi. Nhưng ta dựng được một **cái sàn** cho nó nhờ **bất đẳng thức Jensen**: đường cong log uốn xuống, nên log của trung bình luôn lớn hơn hoặc bằng trung bình của log. Thử với hai số 1 và 100: log cơ số 10 của trung bình là khoảng 1,7, còn trung bình của hai log chỉ là 1.

$$
\log p(\mathbf{x})
= \log \mathbb{E}_{\mathbf{z} \sim q} \!\left[ \frac{ p(\mathbf{x} \mid \mathbf{z})\, p(\mathbf{z}) }{ q(\mathbf{z} \mid \mathbf{x}) } \right]
\;\ge\;
\mathbb{E}_{\mathbf{z} \sim q} \bigl[ \log p(\mathbf{x} \mid \mathbf{z}) \bigr]
- \mathrm{KL}\bigl( q(\mathbf{z} \mid \mathbf{x}) \,\Vert\, p(\mathbf{z}) \bigr)
\tag{4}
$$

- $q(\mathbf{z} \mid \mathbf{x})$: đám mây mà bộ mã hóa đưa ra. $p(\mathbf{z})$: đám mây chuẩn. $p(\mathbf{x} \mid \mathbf{z})$: xác suất bộ giải mã dành cho ảnh $\mathbf{x}$.

Dấu bằng đầu tiên chỉ là nhân rồi chia cho cùng một lượng, đúng mẹo lấy mẫu có trọng số của [bài Monte Carlo](/lesson/monte-carlo-va-chuoi-markov). Vế phải là cái sàn, tên là **ELBO**. Đổi dấu nó thì được (3) với $\beta = 1$. Vậy huấn luyện VAE là nâng cái sàn lên cao nhất có thể.

### Mã bằng từ điển: VQ-VAE

VAE cho mỗi ảnh một điểm trong không gian liên tục. Có lúc ta lại muốn ảnh thành **một dãy mã rời**, giống chữ trong câu, để đưa vào Transformer. **VQ-VAE** giữ một cuốn từ điển gồm $K$ vector. Encoder cho ra vector nào thì thay bằng vector *gần nhất* trong từ điển, và chỉ ghi lại số thứ tự của nó. Một ảnh $256 \times 256$ có thể gọn lại thành $32 \times 32$ số thứ tự.

Phép "chọn cái gần nhất" không có đạo hàm. Khi lan truyền ngược, người ta giả vờ như nó không tồn tại và chép thẳng gradient của decoder sang encoder. Mẹo này tên là **straight-through**. Từ điển kiểu này nằm trong nhiều mô hình sinh ảnh theo token, và trong các bộ nén [âm thanh](/lesson/am-thanh-va-giong-noi) bằng mạng nơ-ron.

### GAN: kẻ làm giả và người soi

Ảnh của VAE hay bị mờ. Khi một $\mathbf{z}$ ứng với nhiều nét viết hơi lệch nhau, cách ít bị phạt nhất là vẽ **trung bình** của chúng, mà trung bình của nhiều nét lệch là một vệt nhòe. **GAN** (generative adversarial network) đổi người chấm: không so từng điểm ảnh nữa, mà nhờ một mạng khác nói xem ảnh trông thật hay giả.

$$
\min_{G} \max_{D} \;
\mathbb{E}_{\mathbf{x}} \bigl[ \log D(\mathbf{x}) \bigr]
+ \mathbb{E}_{\mathbf{z}} \bigl[ \log \bigl( 1 - D(G(\mathbf{z})) \bigr) \bigr]
\tag{5}
$$

- $G$ là kẻ làm giả, đổi $\mathbf{z}$ $(k)$ thành ảnh. $D$ là người soi, đổi ảnh thành một số từ 0 tới 1, hiểu là "khả năng đây là ảnh thật".
- $D$ muốn (5) lớn: chấm 1 cho ảnh thật, 0 cho ảnh giả. $G$ muốn nó nhỏ.

Giữ nguyên $G$, người soi giỏi nhất có thể là:

$$
D^{*}(\mathbf{x}) = \frac{ p_{\mathrm{data}}(\mathbf{x}) }{ p_{\mathrm{data}}(\mathbf{x}) + p_{G}(\mathbf{x}) }
\tag{6}
$$

- $p_{\mathrm{data}}$: mật độ của ảnh thật, $p_{G}$: mật độ của ảnh do $G$ vẽ.

Khi ảnh giả giống hệt ảnh thật, $D^{*}$ bằng ½ ở mọi nơi: người soi chỉ còn cách tung đồng xu. Nên với GAN, thấy $D$ đoán đúng 50% là tin vui.

Có một chỗ phải sửa khi làm thật. Lúc đầu $G$ vẽ rất tệ, $D$ chấm $D(G(\mathbf{z})) = 0{,}01$. Đạo hàm của $\log(1 - D)$ theo điểm số chưa qua sigmoid lúc đó chỉ là $-0{,}01$: đúng lúc cần học nhất thì gần như không có lực đẩy. Vì vậy người ta cho $G$ làm **lớn** $\log D(G(\mathbf{z}))$. Đích đến vẫn thế, mà lực đẩy lúc này là $0{,}99$.

### Họ hàng nhà GAN

GAN gốc rất khó dạy: người soi giỏi quá thì họa sĩ bỏ cuộc, họa sĩ tìm được một mánh thì vẽ mãi một thứ. Mỗi cái tên dưới đây sửa một điều, hoặc mở ra một việc mới:

| Mô hình | Ý mới | Dùng để |
|---|---|---|
| DCGAN | dùng [tích chập](/lesson/mang-tich-chap-cnn) thay cho lớp nối đầy đủ | những ảnh đầu tiên trông ra hình ra dạng |
| WGAN | người soi không trả lời thật hay giả nữa, mà đo hai đống ảnh *cách nhau bao xa* | học ổn định hơn, loss đọc được ý nghĩa |
| pix2pix | cho họa sĩ xem một ảnh đầu vào, có đáp án từng cặp | bản phác thành ảnh, ảnh vệ tinh thành bản đồ |
| CycleGAN | đổi qua rồi đổi về phải ra ảnh cũ, nên không cần ảnh từng cặp | ngựa thành ngựa vằn, hè thành đông |
| StyleGAN | đưa "phong cách" vào từng tầng, chỉnh riêng được dáng mặt và màu tóc | mặt người giống thật tới mức khó phân biệt |

Ngày nay phần lớn việc vẽ ảnh từ lời mô tả đã chuyển sang [diffusion](/lesson/diffusion). GAN vẫn được dùng khi cần thật nhanh, vì nó vẽ xong trong *một* lượt chạy: làm nét ảnh, vocoder cho giọng nói, bộ giải mã trong các mô hình nén ảnh.

### Chấm một họa sĩ thế nào? FID

Không có đáp án để so từng ảnh, nên ta so **cả đống**. Cho ảnh thật và ảnh sinh đi qua một mạng có sẵn để lấy vector đặc trưng, tính trung bình và ma trận hiệp phương sai của mỗi đống, rồi đo xem hai đống lệch nhau bao xa:

$$
\mathrm{FID} = \lVert \boldsymbol{\mu}_r - \boldsymbol{\mu}_g \rVert^2
+ \operatorname{tr}\!\left( \boldsymbol{\Sigma}_r + \boldsymbol{\Sigma}_g - 2 \left( \boldsymbol{\Sigma}_r \boldsymbol{\Sigma}_g \right)^{1/2} \right)
\tag{7}
$$

- $\boldsymbol{\mu}_r, \boldsymbol{\mu}_g$: trung bình đặc trưng của ảnh thật và ảnh sinh, $(m)$. $\boldsymbol{\Sigma}_r, \boldsymbol{\Sigma}_g$: hiệp phương sai, $(m \times m)$.

Càng nhỏ càng tốt. Nó bắt được cả hai kiểu hỏng: ảnh xấu làm lệch trung bình, còn vẽ mãi một kiểu làm hiệp phương sai teo lại.

| | Autoencoder | VAE | GAN | Diffusion |
|---|---|---|---|---|
| Học bằng cách | Dựng lại chính đầu vào | Dựng lại, và giữ bản đồ ngăn nắp | Đánh lừa người soi | Đoán phần nhiễu |
| Vẽ ảnh mới | Không tin được | Được, hay mờ | Nét | Nét và đa dạng |
| Huấn luyện | Dễ | Dễ | Khó, dễ hỏng | Dễ, nhưng lâu |
| Vẽ một ảnh tốn | – | Một lần chạy mạng | Một lần chạy mạng | Nhiều lần chạy mạng |

## Trực quan hóa và video

![Hàng trên là hai bản đồ ẩn của ảnh chữ số. Bên trái, khi bỏ phần KL, các điểm tản ra tới 8 đơn vị và để lại nhiều vùng trống. Bên phải, khi có phần KL, gần như mọi điểm nằm trong vòng tròn bán kính 2 quanh gốc tọa độ, số 0, số 1 và số 6 mỗi số chiếm một vùng. Hàng dưới từ trái sang: 81 chữ số VAE vẽ ra khi đi khắp bản đồ, biến dần từ số 4 sang 6 rồi 0 ở hàng trên cùng, xuống dưới thành 9, 7, 3, 1 và 5. 16 ảnh của GAN khỏe gồm nhiều chữ số khác nhau. 16 ảnh của GAN hỏng chỉ có hai kiểu hình lặp đi lặp lại.](images/autoencoder-vae-gan.svg)

Hai bản đồ ở hàng trên là của cùng một mạng, chỉ khác nhau phần KL. Bên trái, giữa các nhánh là những khoảng trống mà bộ giải mã chưa từng tập. Bên phải, mọi thứ dồn về trong vòng tròn, nên bốc điểm nào trong đó cũng có cái để vẽ. Ảnh dưới cùng bên trái chính là "bốc khắp nơi trong vòng tròn": để ý các số chảy dần sang nhau, không có chỗ nào đứt đoạn.

**Tự thử:** tính phần KL của (3) cho một chiều trong ba trường hợp: $\mu = 0, \sigma = 0{,}1$; $\mu = 0, \sigma = 3$; và $\mu = 2, \sigma = 1$. Trường hợp nào bị phạt nặng nhất? Vì sao đám mây *nhỏ quá* cũng bị phạt?

````solution
- $\mu = 0, \sigma = 0{,}1$: $\frac{1}{2}(0{,}01 + 4{,}61 - 1) \approx 1{,}81$.
- $\mu = 0, \sigma = 3$: $\frac{1}{2}(9 - 2{,}20 - 1) \approx 2{,}90$.
- $\mu = 2, \sigma = 1$: $\frac{1}{2}(4 + 1 - 0 - 1) = 2$.

Đám mây nở quá mức bị phạt nặng nhất trong ba. Đám mây nhỏ quá cũng bị phạt, vì nếu $\sigma$ được phép về 0 thì mỗi ảnh lại co thành một điểm, giữa các điểm lại có khoảng trống, và VAE quay về làm autoencoder thường.
````

```video
{
  "title": "Autoencoders | Deep Learning Animated",
  "source": "Deepia",
  "youtubeId": "hZ4a4NgM3u0",
  "searchQuery": "Deepia Autoencoders Deep Learning Animated",
  "length": "11:41",
  "lang": "en",
  "note": "Autoencoder bằng hình động: cổ chai, không gian ẩn, lọc nhiễu."
}
```

```video
{
  "title": "Variational Autoencoders | Generative AI Animated",
  "source": "Deepia",
  "youtubeId": "qJeaCHQ1k2w",
  "searchQuery": "Deepia Variational Autoencoders Generative AI Animated",
  "length": "20:09",
  "lang": "en",
  "note": "VAE từ trực giác tới ELBO, rất hợp để xem ngay sau phần toán ở trên."
}
```

```video
{
  "title": "Generative Adversarial Networks (GANs) - Computerphile",
  "source": "Computerphile",
  "youtubeId": "Sw9r8CL98N0",
  "searchQuery": "Computerphile Generative Adversarial Networks GANs - Computerphile",
  "length": "21:21",
  "lang": "en",
  "note": "GAN kể bằng lời, gần như không có công thức."
}
```

```video
{
  "title": "Autoencoders trong Deep Learning: Lý Thuyết & Thực Nghiệm Tái Tạo Hình Ảnh.",
  "source": "Trương Hải Đăng",
  "youtubeId": "7MWng0n6ULE",
  "searchQuery": "Trương Hải Đăng Autoencoders trong Deep Learning Lý Thuyết Thực Nghiệm Tái Tạo Hình Ảnh",
  "length": "8:36",
  "lang": "vi",
  "note": "Autoencoder dựng lại ảnh, thử trên dữ liệu thật."
}
```

## Code thực hành

### Nén 64 số còn 4 số

Dữ liệu là 1.797 ảnh chữ số $8 \times 8$ có sẵn trong scikit-learn. Một autoencoder nhỏ chỉ là một mạng hồi quy có đáp án bằng chính đầu vào:

```python title="Cổ chai hẹp và cổ chai rộng, dùng làm chuông báo hàng lỗi"
import numpy as np
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
from sklearn.neural_network import MLPRegressor

rng = np.random.default_rng(0)
X, y = load_digits(return_X_y=True)
X = X / 16  # (1797, 64), mỗi điểm ảnh từ 0 tới 1
i = rng.permutation(len(X))
hoc, thi, so = X[i[:1400]], X[i[1400:]], y[i[1400:]]


def sai(that: np.ndarray, dung_lai: np.ndarray) -> np.ndarray:
    return ((that - dung_lai) ** 2).mean(axis=1)  # một số cho mỗi ảnh


def tu_ma_hoa(k: int) -> MLPRegressor:
    may = MLPRegressor(hidden_layer_sizes=(64, k, 64), activation="tanh",
                       learning_rate_init=3e-3, max_iter=1500, tol=1e-5,
                       n_iter_no_change=20, random_state=0)
    return may.fit(hoc, hoc)  # đáp án chính là đầu vào


guong = thi.reshape(-1, 8, 8)[:, :, ::-1].reshape(-1, 64)
guong = guong[~np.isin(so, [0, 1, 8])]  # 0, 1, 8 soi gương vẫn thế
CAC_LO = {"bình thường": thi, "trắng trơn": np.zeros((20, 64)),
          "xáo lung tung": thi[:, rng.permutation(64)],
          "soi gương": guong}
for k in (4, 40):
    pca, ae = PCA(k).fit(hoc), tu_ma_hoa(k)
    qua_pca = pca.inverse_transform(pca.transform(thi))
    print(f"giữ {k} số: PCA sai {sai(thi, qua_pca).mean():.4f}, "
          f"autoencoder sai {sai(thi, ae.predict(thi)).mean():.4f}")
    nguong = np.quantile(sai(hoc, ae.predict(hoc)), 0.99)
    for ten, lo in CAC_LO.items():
        keu = (sai(lo, ae.predict(lo)) > nguong).mean()
        print(f"   chuông kêu ở ảnh {ten:14s} {keu:4.0%}")
```

```output
giữ 4 số: PCA sai 0.0382, autoencoder sai 0.0213
   chuông kêu ở ảnh bình thường      3%
   chuông kêu ở ảnh trắng trơn     100%
   chuông kêu ở ảnh xáo lung tung  100%
   chuông kêu ở ảnh soi gương       90%
giữ 40 số: PCA sai 0.0010, autoencoder sai 0.0012
   chuông kêu ở ảnh bình thường      2%
   chuông kêu ở ảnh trắng trơn       0%
   chuông kêu ở ảnh xáo lung tung  100%
   chuông kêu ở ảnh soi gương       62%
```

Cùng giữ bốn số, autoencoder sai ít hơn PCA gần một nửa, nhờ được phép uốn cong. Giờ nhìn phần chuông báo. Ảnh trắng trơn và ảnh xáo điểm bị bắt hết. Khó hơn là các chữ số soi gương, vì chúng làm từ toàn những nét quen thuộc. Cổ chai bốn số bắt được 90%, còn cổ chai 40 số chỉ bắt được hơn 60%, dù nó dựng lại ảnh bình thường đẹp hơn rất nhiều. Nén càng ít thì mạng càng dễ học cách chép nguyên đầu vào, kể cả đầu vào hỏng.

### Một VAE viết tay

Giờ là VAE với đúng hai số ẩn. Đạo hàm viết tay theo [lan truyền ngược](/lesson/mang-neural-va-backpropagation), nên bạn thấy rõ gradient đi qua (2) thế nào: xuống $\boldsymbol{\mu}$ thì đi thẳng, xuống $\log \boldsymbol{\sigma}^2$ thì nhân thêm $\boldsymbol{\epsilon} \odot \boldsymbol{\sigma} / 2$.

```python title="VAE bằng NumPy, đạo hàm viết tay"
import numpy as np
from sklearn.datasets import load_digits

X, y = load_digits(return_X_y=True)
X = X / 16


def tao_vae(beta: float, so_buoc: int = 2000, H: int = 128, k: int = 2):
    rng = np.random.default_rng(0)
    co = [(64, H), (H, 2 * k), (k, H), (H, 64)]  # hai tầng nén, hai dựng
    W = [rng.normal(0, vao**-0.5, (vao, ra)) for vao, ra in co]
    b = [np.zeros(ra) for _, ra in co]
    ts = W + b  # mọi tham số, để Adam đi một vòng
    m, v = [0 * t for t in ts], [0 * t for t in ts]

    def nen(x: np.ndarray):
        h = np.maximum(0, x @ W[0] + b[0])
        ra = h @ W[1] + b[1]
        return h, ra[:, :k], ra[:, k:]  # mu và log của sigma bình phương

    def dung(z: np.ndarray):
        h = np.maximum(0, z @ W[2] + b[2])
        return h, 1 / (1 + np.exp(-(h @ W[3] + b[3])))

    for t in range(1, so_buoc + 1):
        x = X[rng.integers(len(X), size=128)]
        h1, mu, lv = nen(x)
        eps, sigma = rng.normal(size=mu.shape), np.exp(lv / 2)
        z = mu + sigma * eps  # công thức (2)
        h2, xr = dung(z)
        if t in (1, 100, 500, so_buoc):
            ce = -(x * np.log(xr + 1e-9)
                   + (1 - x) * np.log(1 - xr + 1e-9)).sum(1).mean()
            kl = (mu**2 + np.exp(lv) - lv - 1).sum(1).mean() / 2
            print(f"  bước {t:4d}: dựng lại {ce:5.2f}   KL {kl:.2f}")
        g4 = (xr - x) / len(x)  # đạo hàm đi ngược từ đầu ra
        g3 = g4 @ W[3].T * (h2 > 0)
        gz = g3 @ W[2].T
        g_mu = gz + beta * mu / len(x)
        g_lv = gz * eps * sigma / 2 + beta * (np.exp(lv) - 1) / 2 / len(x)
        g2 = np.hstack([g_mu, g_lv])
        g1 = g2 @ W[1].T * (h1 > 0)
        gW = [x.T @ g1, h1.T @ g2, z.T @ g3, h2.T @ g4]
        gb = [g.sum(0) for g in (g1, g2, g3, g4)]
        for j, g in enumerate(gW + gb):  # một bước Adam
            m[j] = 0.9 * m[j] + 0.1 * g
            v[j] = 0.999 * v[j] + 0.001 * g * g
            hang = np.sqrt(v[j] / (1 - 0.999**t)) + 1e-8
            ts[j] -= 2e-3 * m[j] / (1 - 0.9**t) / hang
    return nen, dung


print("beta = 1")
nen, dung = tao_vae(beta=1)
print("beta = 4")
nen4, dung4 = tao_vae(beta=4)
z_moi = np.random.default_rng(1).normal(size=(500, 2))
for beta, ve in ((1, dung), (4, dung4)):
    khac = ve(z_moi)[1].std(axis=0).mean()
    print(f"beta = {beta}: 500 ảnh vẽ mới khác nhau cỡ {khac:.3f}")
```

```output
beta = 1
  bước    1: dựng lại 48.63   KL 0.10
  bước  100: dựng lại 26.14   KL 1.71
  bước  500: dựng lại 23.31   KL 2.08
  bước 2000: dựng lại 21.81   KL 2.44
beta = 4
  bước    1: dựng lại 48.63   KL 0.10
  bước  100: dựng lại 27.88   KL 0.02
  bước  500: dựng lại 27.27   KL 0.01
  bước 2000: dựng lại 27.13   KL 0.00
beta = 1: 500 ảnh vẽ mới khác nhau cỡ 0.133
beta = 4: 500 ảnh vẽ mới khác nhau cỡ 0.010
```

Với $\beta = 1$, KL đứng ở khoảng 2,4: mô hình chịu trả giá đó để hai số ẩn mang được thông tin. Với $\beta = 4$, giá quá đắt. KL tụt về 0, lỗi dựng lại đứng im, và 500 ảnh vẽ mới gần như giống hệt nhau. Bộ giải mã đã quyết định lờ hai con số đi và vẽ mãi một hình trung bình. Nhìn tổng loss thì bạn không thấy điều này, phải tách riêng hai phần ra mà nhìn.

### Những chữ số chưa ai viết

```python tiep title="Vẽ ảnh mới và đi từ số 0 sang số 1"
KY = " .:-=+*#%@"  # từ nhạt tới đậm


def ve(anh: np.ndarray) -> None:
    for hang in range(8):
        o = [a[8 * hang:8 * hang + 8] for a in anh]
        print("   ".join("".join(KY[int(9.99 * p)] * 2 for p in d)
                         for d in o).rstrip())


print("bốn điểm bốc bừa từ N(0, I):")
ve(dung(np.array([[-1.2, 0.3], [0.9, 0.9], [0.2, -1.1], [1.4, -0.6]]))[1])

_, mu, _ = nen(X)
a, b = mu[y == 0][0], mu[y == 1][0]
t = np.linspace(0, 1, 4)[:, None]
print("\nđi thẳng từ một số 0 sang một số 1:")
ve(dung((1 - t) * a + t * b)[1])
```

```output
bốn điểm bốc bừa từ N(0, I):
    ..**##==           ::##**::           ++%%**::           ++%%%%--
    --%%##**..         ##%%****         ::%%####++         ::%%++****
    ==**##**..       ..%%--..**::       ..++--**==         ..==--**++
  ..==**%%**..       --%%..  ++--         ::++%%::           ::##%%++
  ..**%%@@==..       --##....++--         ..**%%::             ::++%%::
    ==##%%::         ::%%....**--         --==++==               ..**==
    ::####..           ##****%%..         ******##::         ------##==
    ..**++..           ::##%%==           ++%%%%++::         ++@@@@**..

đi thẳng từ một số 0 sang một số 1:
    --%%**::           ..****::             --##::             **##::
    %%##**##           ++%%++==           ..%%**::           ::%%%%--
  ..@@::..##::       ..%%==..==..         **##--==::         --%%%%==
  --##..  ++==       ::##--::++::       ::%%====##--       ..++##%%==..
  ==**    ++==       ::##----**--       ==%%++####::       ..**%%%%--
  ::##    **--       ..##::..##--       --****%%**         ..++%%%%::
    %%++**%%..         ****++##::         ::==%%==           ::##%%..
    --%%%%::           ..**%%++             --##::             **##..
```

Không ảnh nào ở đây có trong dữ liệu. Bốn điểm bốc bừa đều ra hình có nét rõ ràng. Hàng dưới thì đi dần từ số 0 sang số 1: hai cạnh của số 0 khép lại rồi nhập làm một. Điểm giữa đường trông giống một số khác, vì trên bản đồ hai chiều chật chội này, đường từ vùng số 0 sang vùng số 1 phải băng qua vùng của các số khác.

### GAN: hai mạng, hai optimizer

```python no-run title="Kẻ làm giả và người soi trên ảnh MNIST"
import gzip
import urllib.request
from pathlib import Path

import numpy as np
import torch
import torch.nn.functional as F
from sklearn.linear_model import LogisticRegression
from torch import nn

NGUON = "https://ossci-datasets.s3.amazonaws.com/mnist/"


def tai(ten: str, dau: int) -> np.ndarray:
    if not Path(ten).exists():
        urllib.request.urlretrieve(NGUON + ten, ten)
    return np.frombuffer(gzip.open(ten).read(), np.uint8)[dau:].copy()


anh = torch.tensor(tai("train-images-idx3-ubyte.gz", 16))
anh = anh.view(-1, 784) / 127.5 - 1  # mỗi điểm ảnh từ −1 tới 1
nhan = tai("train-labels-idx1-ubyte.gz", 8)
doc_so = LogisticRegression(max_iter=1000)  # chỉ để đếm G vẽ số mấy
doc_so.fit(anh[:6000], nhan[:6000])


def bce(diem: torch.Tensor, dap_an: float) -> torch.Tensor:
    return F.binary_cross_entropy_with_logits(
        diem, torch.full_like(diem, dap_an))


def huan_luyen(chuan_hoa: bool, da: float) -> nn.Module:
    """da là beta1 của Adam: đà lớn thì khó đổi hướng kịp đối thủ."""
    torch.manual_seed(0)

    def tang(vao: int, ra: int) -> list[nn.Module]:
        giua = [nn.BatchNorm1d(ra)] if chuan_hoa else []
        return [nn.Linear(vao, ra), *giua, nn.ReLU()]

    G = nn.Sequential(*tang(64, 256), *tang(256, 512),
                      nn.Linear(512, 784), nn.Tanh())
    D = nn.Sequential(nn.Linear(784, 512), nn.LeakyReLU(0.2),
                      nn.Linear(512, 256), nn.LeakyReLU(0.2),
                      nn.Linear(256, 1))
    toi_uu_g, toi_uu_d = (
        torch.optim.Adam(m.parameters(), 2e-4, betas=(da, 0.999))
        for m in (G, D))
    for buoc in range(1, 3001):
        that = anh[torch.randint(len(anh), (64,))]
        gia = G(torch.randn(64, 64))
        # 1. Người soi học: ảnh thật là 0,9 (đừng quá tự tin), ảnh giả là 0
        cham_that, cham_gia = D(that), D(gia.detach())  # cắt đường về G
        loss_d = bce(cham_that, 0.9) + bce(cham_gia, 0.0)
        toi_uu_d.zero_grad()
        loss_d.backward()
        toi_uu_d.step()
        # 2. Kẻ làm giả học: muốn người soi chấm là thật
        loss_g = bce(D(gia), 1.0)
        toi_uu_g.zero_grad()
        loss_g.backward()
        toi_uu_g.step()
        if buoc in (200, 1000, 3000):
            with torch.no_grad():
                moi = G(torch.randn(1000, 64)).numpy()
            dem = np.bincount(doc_so.predict(moi), minlength=10)
            print(f"  bước {buoc:4d}: D chấm thật "
                  f"{cham_that.sigmoid().mean():.2f}, giả "
                  f"{cham_gia.sigmoid().mean():.2f}; vẽ ra {dem}")
    return G


print("1.000 ảnh vẽ ra có bao nhiêu số 0, số 1, ..., số 9?")
print("có BatchNorm, đà 0,5")
G_tot = huan_luyen(chuan_hoa=True, da=0.5)
print("không BatchNorm, đà 0,9")
G_hong = huan_luyen(chuan_hoa=False, da=0.9)
```

```output
1.000 ảnh vẽ ra có bao nhiêu số 0, số 1, ..., số 9?
có BatchNorm, đà 0,5
  bước  200: D chấm thật 0.49, giả 0.36; vẽ ra [  0   0 756   0   0  12   0   0 170  62]
  bước 1000: D chấm thật 0.37, giả 0.15; vẽ ra [ 52  75  85  79  93  94 126 168 144  84]
  bước 3000: D chấm thật 0.62, giả 0.30; vẽ ra [  8 138 156  75 123  85  58 110 129 118]
không BatchNorm, đà 0,9
  bước  200: D chấm thật 0.87, giả 0.11; vẽ ra [  0   0   0 309 104 579   0   0   0   8]
  bước 1000: D chấm thật 0.86, giả 0.06; vẽ ra [  0   0 994   0   0   6   0   0   0   0]
  bước 3000: D chấm thật 0.88, giả 0.03; vẽ ra [  0 136   0   0   0 864   0   0   0   0]
```

Dãy số cuối mỗi dòng là chỗ đáng nhìn nhất. GAN đầu tiên lúc mới 200 bước cũng chỉ vẽ mỗi số 2, sau đó mới học đủ mười chữ số, dù chia chưa đều. GAN thứ hai thì mắc kẹt: hết 3.000 bước mà bộ đọc số vẫn chỉ thấy hai loại. Đó là **mode collapse**. Kẻ làm giả tìm được một hình qua mặt được người soi và vẽ mãi hình đó, tới khi bị bắt thì nhảy sang một hình khác.

Hai lần chạy chỉ khác nhau BatchNorm và một con số của Adam. GAN nhạy như vậy đấy, và đó là lý do lớn khiến người ta chuyển sang diffusion.

### Đo khoảng cách giữa hai đống ảnh

FID thật dùng đặc trưng của một mạng lớn. Ở đây mình lấy 16 trục PCA làm đặc trưng để tính được ngay trong trình duyệt. Khối này chạy tiếp sau VAE ở trên:

```python tiep title="Khoảng cách Fréchet, công thức (7)"
from sklearn.decomposition import PCA

rng = np.random.default_rng(0)
truc = PCA(16).fit(X)


def frechet(A: np.ndarray, B: np.ndarray) -> float:
    A, B = truc.transform(A), truc.transform(B)
    Sa, Sb = np.cov(A.T), np.cov(B.T)
    tri_rieng = np.linalg.eigvals(Sa @ Sb).real.clip(0)
    return float(((A.mean(0) - B.mean(0)) ** 2).sum() + np.trace(Sa)
                 + np.trace(Sb) - 2 * np.sqrt(tri_rieng).sum())


i = rng.permutation(len(X))
that, khac, so = X[i[:900]], X[i[900:]], y[i[900:]]
CAC_DONG = {
    "ảnh thật khác": khac,
    "thật, thêm chút nhiễu": khac + rng.normal(0, 0.2, khac.shape),
    "thiếu hẳn các số 5 tới 9": khac[so < 5],
    "chỉ vẽ mỗi số 1": X[y == 1],
    "VAE, beta = 1": dung(rng.normal(size=(900, 2)))[1],
    "VAE, beta = 4": dung4(rng.normal(size=(900, 2)))[1]}
for ten, dong in CAC_DONG.items():
    print(f"{ten:25s} {frechet(that, dong):.2f}")

print("\ncùng là ảnh thật, chỉ khác số lượng:")
for n in (20, 50, 200, 890):
    lan = [frechet(that, khac[rng.permutation(len(khac))[:n]])
           for _ in range(20)]
    print(f"{n:4d} ảnh: {np.mean(lan):.2f}")
```

```output
ảnh thật khác             0.03
thật, thêm chút nhiễu     0.07
thiếu hẳn các số 5 tới 9  0.50
chỉ vẽ mỗi số 1           3.03
VAE, beta = 1             1.08
VAE, beta = 4             3.69

cùng là ảnh thật, chỉ khác số lượng:
  20 ảnh: 0.95
  50 ảnh: 0.32
 200 ảnh: 0.09
 890 ảnh: 0.03
```

Đọc từ trên xuống: ảnh thật so với ảnh thật thì gần 0, thêm nhiễu thì nhích lên, mất hẳn năm chữ số hay chỉ vẽ mỗi số 1 thì tăng vọt. VAE với $\beta = 4$ bị chấm tệ hơn cả mô hình chỉ biết vẽ số 1, đúng với bệnh ta vừa thấy.

Phần dưới là cái bẫy lớn nhất của FID. Vẫn là ảnh thật, mà chấm bằng 20 ảnh thì bị 0,95, chấm bằng 890 ảnh thì chỉ 0,03. Ít ảnh thì hiệp phương sai đo rất lệch, và cái lệch đó bị tính hết vào điểm.

## Bẫy thường gặp trong production

**1. Chọn cổ chai theo lỗi dựng lại.** Lỗi dựng lại luôn đẹp lên khi cổ chai rộng ra, nên nhiều người cứ thế nới rộng. Nhưng nếu việc của bạn là bắt hàng lỗi thì điều đó phản tác dụng, như 90% tụt xuống hơn 60% ở khối đầu. Hãy gom vài chục hàng lỗi thật, chọn cổ chai theo số hàng lỗi bắt được, và so với cách rẻ hơn ở [bài phát hiện bất thường](/lesson/phat-hien-bat-thuong).

**2. KL về 0 mà cứ tưởng tốt.** KL bằng 0 nghĩa là mọi ảnh ra cùng một đám mây, bộ giải mã bịt tai lại và vẽ đúng một hình cho mọi người. Tên của bệnh này là **posterior collapse**. Theo dõi KL và lỗi dựng lại **riêng rẽ**, đừng chỉ nhìn tổng. Thuốc thường dùng là cho $\beta$ đi từ 0 lên dần trong những bước đầu.

**3. Nhìn loss để biết GAN khá lên chưa.** Loss của $G$ chỉ nói nó đánh lừa được *người soi hiện tại* tới đâu, mà người soi cũng đang đổi từng bước. Hãy giữ cố định vài chục $\mathbf{z}$ rồi cứ mỗi nghìn bước vẽ lại, và đếm xem mỗi loại chiếm bao nhiêu.

**4. So FID tính trên số ảnh khác nhau.** Cùng một mô hình, càng ít ảnh thì FID càng lớn. Đội này báo FID trên 2.000 ảnh, đội kia trên 50.000 ảnh, hai con số ấy không so với nhau được. Đặc trưng lấy từ mạng nào, ảnh thu nhỏ bằng cách nào cũng phải giống nhau.

**5. Sinh lại đúng ảnh trong tập học.** Mô hình sinh có thể chép nguyên một ảnh đã xem, thường là ảnh bị lặp nhiều lần. Với ảnh khuôn mặt hay hồ sơ bệnh thì đó là lộ dữ liệu. Trước khi mở cho người dùng: bỏ ảnh trùng trong tập học, và với một mẫu ảnh sinh ra, tìm hàng xóm gần nhất trong tập học rồi xem tận mắt.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "lo-hong",
    "prompt": "Bạn huấn luyện một autoencoder thường trên ảnh khuôn mặt, dựng lại rất đẹp. Bạn bốc vector ẩn ngẫu nhiên và nhận về những hình méo mó. Vì sao?",
    "options": [
      { "text": "Bộ giải mã quá nhỏ, chỉ cần thêm tầng là vẽ được", "explanation": "Bộ giải mã đã dựng lại rất đẹp ảnh thật, nên nó đủ sức vẽ. Vấn đề nằm ở chỗ bạn bốc điểm." },
      { "text": "Điểm bạn bốc rơi vào vùng mà chưa ảnh nào được mã hóa tới", "explanation": "Đúng. Autoencoder không được yêu cầu giữ không gian ẩn kín chỗ, nên giữa các ảnh là những vùng trống mà bộ giải mã chưa từng tập.", "correct": true },
      { "text": "Vector ẩn phải chuẩn hóa về độ dài 1 thì mới giải mã được", "explanation": "Không có quy định nào như vậy. Đưa đúng vector của một ảnh thật vào thì nó vẽ đẹp dù độ dài là bao nhiêu." },
      { "text": "Phải huấn luyện bằng cross-entropy, không phải bình phương sai số", "explanation": "Đổi cách đo sai số từng điểm không làm không gian ẩn liền lại." }
    ]
  },
  {
    "id": "kl-khong",
    "prompt": "Huấn luyện VAE, sau 100 bước KL tụt về 0,01 và nằm yên. Lỗi dựng lại đứng ở mức khá cao, ảnh vẽ ra gần như giống hệt nhau. Nên thử gì trước?",
    "options": [
      { "text": "Tăng beta để không gian ẩn ngăn nắp hơn", "explanation": "Beta lớn chính là thứ ép KL về 0. Tăng nữa thì càng không thoát ra được." },
      { "text": "Huấn luyện thêm vài nghìn bước cho hội tụ", "explanation": "KL đã nằm yên nghĩa là mô hình đang ở một chỗ trũng, chạy thêm thường không tự thoát." },
      { "text": "Thay phân phối chuẩn bằng phân phối đều", "explanation": "Hình dạng của đám mây chuẩn không phải nguyên nhân, và công thức KL sẽ phải làm lại từ đầu." },
      { "text": "Bắt đầu với beta gần 0 rồi tăng dần", "explanation": "Đúng. Đây là posterior collapse. Cho bộ giải mã vài trăm bước để học cách dùng vector ẩn trước khi bắt nó trả giá cho từng chút thông tin.", "correct": true }
    ]
  },
  {
    "id": "d-hoan-hao",
    "prompt": "Trong lúc huấn luyện GAN, người soi chấm ảnh thật 1,00, ảnh giả 0,00 suốt 2.000 bước, ảnh vẽ ra toàn nhiễu. Điều gì đang xảy ra?",
    "options": [
      { "text": "Người soi thắng quá đậm, kẻ làm giả không được chỉ dẫn gì", "explanation": "Đúng. Người soi chắc chắn tuyệt đối thì nhích ảnh giả một chút cũng không đổi điểm. Hãy làm người soi yếu bớt: hạ tốc độ học của nó, làm mềm nhãn, hoặc thêm nhiễu vào ảnh nó xem.", "correct": true },
      { "text": "Mô hình đã hội tụ vì người soi đạt độ chính xác 100%", "explanation": "Với GAN thì ngược lại. Đích đến là người soi không phân biệt được nữa, tức là chấm quanh ½." },
      { "text": "Kẻ làm giả bị mode collapse", "explanation": "Mode collapse là vẽ ra ảnh *đẹp* nhưng chỉ vài kiểu. Ở đây ảnh còn chưa ra hình." },
      { "text": "Tập ảnh thật có quá ít kiểu", "explanation": "Ít kiểu thì thường dễ học hơn, không gây ra chênh lệch 1,00 và 0,00 kéo dài." }
    ]
  },
  {
    "id": "fid-it-anh",
    "prompt": "Đội A báo FID 12 trên 50.000 ảnh. Đội B báo FID 19 trên 2.000 ảnh. Sếp kết luận mô hình của A tốt hơn. Bạn nói gì?",
    "options": [
      { "text": "Đồng ý, vì FID nhỏ hơn là tốt hơn", "explanation": "Chỉ đúng khi hai con số được đo cùng cách. Ở đây số ảnh chênh nhau 25 lần." },
      { "text": "Đội B tốt hơn, vì cần ít ảnh hơn mà vẫn gần bằng", "explanation": "Số ảnh dùng để *chấm* không nói gì về chất lượng của mô hình." },
      { "text": "Chưa kết luận được, vì ít ảnh làm FID cao lên một cách giả tạo", "explanation": "Đúng. Hãy cho cả hai mô hình vẽ cùng số ảnh, dùng cùng mạng lấy đặc trưng và cùng cách thu nhỏ ảnh, rồi so lại.", "correct": true },
      { "text": "FID không dùng để so hai mô hình được", "explanation": "Dùng được, và đó là mục đích của nó, miễn là đo cùng một cách." }
    ]
  }
]
```

### Bài tập

Bạn muốn làm đoạn phim biến khuôn mặt này thành khuôn mặt kia bằng cách đi từ vector ẩn $\mathbf{a}$ tới $\mathbf{b}$. Đi theo đường thẳng thì khúc giữa hay bị nhạt nhòa. Lý do: trong không gian nhiều chiều, vector bốc từ $\mathcal{N}(\mathbf{0}, \mathbf{I})$ gần như luôn có độ dài quanh $\sqrt{k}$, còn điểm giữa của đoạn thẳng thì ngắn hơn hẳn, tức là rơi vào vùng mô hình ít gặp. Hãy viết `noi_suy_cau(a, b, t)` đi theo cung tròn: nếu góc giữa hai vector là $\omega$ thì

$$
\mathbf{z}(t) = \frac{\sin\bigl((1 - t)\,\omega\bigr)}{\sin \omega}\, \mathbf{a} + \frac{\sin(t\,\omega)}{\sin \omega}\, \mathbf{b}
$$

rồi so độ dài của điểm giữa ở hai cách đi với $k = 256$.

````solution
```python
import numpy as np


def noi_suy_cau(a: np.ndarray, b: np.ndarray, t: float) -> np.ndarray:
    cos = a @ b / (np.linalg.norm(a) * np.linalg.norm(b))
    goc = np.arccos(np.clip(cos, -1, 1))
    if goc < 1e-6:  # hai vector gần như trùng hướng
        return (1 - t) * a + t * b
    return (np.sin((1 - t) * goc) * a + np.sin(t * goc) * b) / np.sin(goc)


rng = np.random.default_rng(0)
a, b = rng.normal(size=(2, 256))
dai = [np.linalg.norm(x) for x in
       (a, b, (a + b) / 2, noi_suy_cau(a, b, 0.5))]
print("a, b:         ", np.round(dai[:2], 1))
print("giữa đường thẳng:", round(dai[2], 1))
print("giữa cung tròn:  ", round(dai[3], 1))
```

```output
a, b:          [16.2 16.1]
giữa đường thẳng: 11.7
giữa cung tròn:   16.2
```

Hai đầu dài khoảng 16, đúng bằng $\sqrt{256}$. Đi thẳng thì điểm giữa chỉ còn dài khoảng 11, đi theo cung thì vẫn quanh 16. Với không gian ẩn chỉ hai chiều như ở trên thì khác biệt này không đáng kể, nhưng với vài trăm chiều thì nhìn thấy ngay trên ảnh.
````

Luyện thêm có chấm tự động: [loss của VAE](/practice/loss-vae) và [khoảng cách Fréchet](/practice/khoang-cach-frechet). Tiếp theo là [diffusion](/lesson/diffusion), cách vẽ ảnh bằng việc khử nhiễu từng chút một.
