## Trực giác

Lớp có một bạn mới chuyển tới, ít nói, chẳng ai biết bạn ấy thích gì. Nhưng ba người bạn ấy hay ngồi cùng đều ở đội bóng rổ. Bạn đoán bạn ấy thích gì?

Đoán "bóng rổ" là hợp lý, dù bạn ấy chưa nói câu nào. Bạn vừa dùng một loại dữ liệu mà các bài trước bỏ qua: **mối quan hệ**. Bảng dữ liệu coi mỗi hàng là một người đứng riêng. Ngoài đời thì người này quen người kia, tài khoản này chuyển tiền cho tài khoản nọ, nguyên tử này nối với nguyên tử khác, trang web này trỏ sang trang web khác.

Dữ liệu kiểu đó gọi là **đồ thị** (graph): các **nút** (node) và các **cạnh** (edge) nối chúng. **Mạng nơ-ron đồ thị** (graph neural network, viết tắt là GNN) học trên cả hai thứ cùng lúc: mỗi nút là ai, và nó nối với ai.

Ý tưởng gói trong một câu: *mỗi nút hỏi hàng xóm, rồi cập nhật hiểu biết về chính mình*. Hỏi một vòng thì biết bạn bè. Hỏi hai vòng thì biết cả bạn của bạn bè.

```video
{
  "title": "AI Talk Việt | Ep32 – Graph Neural Networks (GNNs): Hiểu Nhanh Mạng Neural Đồ thị Qua Ví Dụ Thực Tế",
  "source": "AI Talk Việt",
  "youtubeId": "XFp9tS77Bas",
  "searchQuery": "AI Talk Việt AI Talk Việt Ep32 Graph Neural Networks GNNs Hiểu Nhanh Mạng Neural Đồ thị Qua Ví Dụ Thực Tế",
  "length": "12:20",
  "lang": "vi",
  "note": "Mạng nơ-ron đồ thị là gì, kể bằng ví dụ đời thường."
}
```

## Nền tảng toán học

### Viết đồ thị thành ma trận

- $\mathbf{X}$ $(n \times d)$: đặc trưng của $n$ nút, mỗi hàng một nút, giống mọi bài trước.
- $\mathbf{A}$ $(n \times n)$: **ma trận kề** (adjacency matrix). $A_{uv} = 1$ nếu có cạnh giữa $u$ và $v$, ngược lại bằng 0.
- $N(v)$: tập hàng xóm của nút $v$. Số hàng xóm gọi là **bậc** (degree) của nút.

Đồ thị thật rất thưa: một người có vài trăm bạn trong hàng tỉ người dùng. Vì vậy người ta không lưu $\mathbf{A}$ mà chỉ lưu danh sách cạnh.

### Truyền tin giữa hàng xóm

Mọi GNN đều theo một khuôn, tên là **message passing**:

$$
\mathbf{h}_v^{(k+1)} = \mathrm{update} \Bigl( \mathbf{h}_v^{(k)},\; \mathrm{aggregate} \bigl\{ \mathbf{h}_u^{(k)} : u \in N(v) \bigr\} \Bigr)
\tag{1}
$$

- $\mathbf{h}_v^{(k)}$: vector của nút $v$ sau $k$ vòng, $(d_k)$. Ban đầu $\mathbf{h}_v^{(0)} = \mathbf{x}_v$.
- $\mathrm{aggregate}$: gộp vector của hàng xóm bằng tổng, trung bình, giá trị lớn nhất hoặc trung bình có trọng số. $\mathrm{update}$: thường là một lớp tuyến tính và một hàm kích hoạt.

Vì sao phải là tổng hay trung bình? Hàng xóm không có thứ tự. Đánh số lại các nút thì kết quả không được đổi, nên phép gộp phải cho cùng đáp án dù ta xếp hàng xóm theo thứ tự nào.

### GCN: trung bình có chuẩn hóa

**GCN** (graph convolutional network) là phiên bản gọn nhất. Mỗi nút tự nối với chính mình, rồi lấy trung bình có trọng số:

$$
\mathbf{H}^{(k+1)} = \sigma \bigl( \hat{\mathbf{A}}\, \mathbf{H}^{(k)}\, \mathbf{W}^{(k)} \bigr),
\qquad
\hat{\mathbf{A}} = \tilde{\mathbf{D}}^{-1/2} (\mathbf{A} + \mathbf{I})\, \tilde{\mathbf{D}}^{-1/2}
\tag{2}
$$

- $\mathbf{H}^{(k)}$ $(n \times d_k)$: vector của mọi nút xếp thành hàng. $\mathbf{W}^{(k)}$ $(d_k \times d_{k+1})$: trọng số, dùng chung cho mọi nút.
- $\tilde{\mathbf{D}}$ $(n \times n)$: ma trận đường chéo, ô thứ $v$ là số hàng xóm của $v$ kể cả chính nó. $\sigma$: hàm kích hoạt, thường là ReLU.

Từng ô của $\hat{\mathbf{A}}$ là $1 / \sqrt{\tilde{d}_u \tilde{d}_v}$ nếu $u, v$ nối nhau. Người nổi tiếng quen cả nghìn người thì một lời của họ nói lên ít về bạn hơn, nên bị chia cho số lớn. Không chia thì sau vài lớp, nút nhiều bạn sẽ có vector khổng lồ.

Bỏ $\hat{\mathbf{A}}$ đi thì (2) thành một lớp MLP bình thường. Toàn bộ sự khác biệt nằm ở một phép nhân ma trận.

### GraphSAGE và GAT

GCN cần cả đồ thị cùng lúc và coi mọi hàng xóm như nhau. Hai biến thể sửa hai điều đó:

- **GraphSAGE** mỗi lần chỉ bốc ngẫu nhiên vài hàng xóm, và ghép vector của mình với vector gộp của hàng xóm thay vì trộn lẫn. Nhờ vậy nó chạy được trên đồ thị hàng tỉ nút và dùng được cho nút **mới** chưa có lúc huấn luyện.
- **GAT** để mạng tự quyết định nên nghe ai nhiều hơn:

$$
\alpha_{vu} = \frac{ \exp \bigl( \mathrm{LeakyReLU} ( \mathbf{a}^\top [\, \mathbf{W} \mathbf{h}_v \,\Vert\, \mathbf{W} \mathbf{h}_u \,] ) \bigr) }{ \sum_{w \in N(v)} \exp \bigl( \mathrm{LeakyReLU} ( \mathbf{a}^\top [\, \mathbf{W} \mathbf{h}_v \,\Vert\, \mathbf{W} \mathbf{h}_w \,] ) \bigr) }
\tag{3}
$$

- $\alpha_{vu}$: mức độ $v$ nghe theo $u$, cộng lại theo $u$ thì bằng 1. $\Vert$: ghép hai vector nối đuôi. $\mathbf{a}$ $(2 d')$ và $\mathbf{W}$ $(d' \times d)$: trọng số học được. LeakyReLU là [ReLU](/lesson/mang-neural-va-backpropagation) nhưng phần âm vẫn cho qua một chút.

Trông quen không? Đây là [attention](/lesson/self-attention), chỉ khác là mỗi nút chỉ nhìn hàng xóm của nó. Ngược lại, Transformer là một GNN trên đồ thị mà ai cũng nối với ai.

### Ba loại câu hỏi

| Câu hỏi | Ví dụ | Đầu ra lấy từ |
|---|---|---|
| Về từng **nút** | Tài khoản này có phải lừa đảo không? | $\mathbf{h}_v$ |
| Về từng **cạnh** | Hai người này có nên được gợi ý kết bạn không? | $\mathbf{h}_u^\top \mathbf{h}_v$ |
| Về **cả đồ thị** | Phân tử này có độc không? | Tổng hoặc trung bình mọi $\mathbf{h}_v$ |

Ngoài đời, Google Maps dùng GNN để [đoán giờ tới nơi](https://arxiv.org/abs/2108.11482) trên đồ thị các đoạn đường, còn Pinterest dùng họ hàng của GraphSAGE để [gợi ý ảnh](https://arxiv.org/abs/1806.01973) trên đồ thị ba tỉ nút.

### Nút không có đặc trưng, cạnh có tên

Nếu nút chỉ có cái tên, không có đặc trưng nào, thì lấy gì mà truyền tin? Cách rẻ nhất: cho một người **đi bộ ngẫu nhiên** trên đồ thị, ghi các nút đi qua thành một "câu", rồi học vector cho từng nút y như [học nghĩa của từ](/lesson/mo-hinh-chuoi-rnn-lstm). Đó là DeepWalk và **node2vec**. Hai nút hay đứng gần nhau trên đường đi thì có vector giống nhau. Điểm yếu là nút mới chưa có vector nào, phải học lại. GraphSAGE ra đời chính vì chuyện này.

Đồ thị mà mỗi cạnh có một *cái tên*, như Hà Nội → **thủ đô của** → Việt Nam, gọi là **đồ thị tri thức** (knowledge graph). Mô hình cho nó học thêm một vector cho từng loại cạnh. TransE chẳng hạn, muốn vector "Hà Nội" cộng vector "thủ đô của" ra gần vector "Việt Nam". Nhờ vậy đoán được những cạnh còn thiếu.

## Trực quan hóa và video

![Ba hình. Trái: một mạng bạn bè gồm bốn nhóm màu tụm lại gần nhau, một nút có dấu hỏi nối với bốn nút viền dày, ba nút màu xanh dương và một nút màu hồng, các nút cách hai bước có viền mảnh. Giữa: độ đúng tăng từ 53% lên 86% sau hai vòng, đứng yên tới vòng 5 rồi rơi xuống 25% ở vòng 30, trong khi độ giống nhau giữa các nút tăng từ 21% lên gần 100%. Phải: hai tam giác và một lục giác mà GCN thấy như nhau.](images/mang-do-thi.svg)

**Tự thử:** bốn người đứng thành hàng, mỗi người chỉ quen người kế bên: 1–2–3–4. Mỗi người giữ một con số, lần lượt là 8, 0, 0, 0. Mỗi vòng, ai cũng thay số của mình bằng trung bình cộng của mình và hàng xóm. Tính số của bốn người sau một vòng và hai vòng. Sau rất nhiều vòng thì chuyện gì xảy ra?

````solution
- Sau một vòng: người 1 có $(8 + 0) / 2 = 4$, người 2 có $(8 + 0 + 0) / 3 \approx 2{,}67$, người 3 và 4 vẫn là 0.
- Sau hai vòng: người 1 có $(4 + 2{,}67) / 2 \approx 3{,}33$, người 2 có $(4 + 2{,}67 + 0) / 3 \approx 2{,}22$, người 3 có $(2{,}67 + 0 + 0) / 3 \approx 0{,}89$, người 4 vẫn là 0.

Tin từ người 1 cần đúng ba vòng mới tới người 4. Sau rất nhiều vòng thì bốn số bằng nhau: ai cũng nghe tất cả mọi người, và không còn ai khác ai. Đó là bệnh **oversmoothing** mà lát nữa bạn sẽ thấy trong code.
````

```video
{
  "title": "Graph Neural Networks - a perspective from the ground up",
  "source": "Alex Foo",
  "youtubeId": "GXhBEj1ZtE8",
  "searchQuery": "Alex Foo Graph Neural Networks - a perspective from the ground up",
  "length": "14:28",
  "lang": "en",
  "note": "Xây GNN từ con số 0, có hình cho từng bước truyền tin."
}
```

```video
{
  "title": "Graph Convolutional Networks (GCNs) made simple",
  "source": "WelcomeAIOverlords",
  "youtubeId": "2KRAOZIULzw",
  "searchQuery": "WelcomeAIOverlords Graph Convolutional Networks GCNs made simple",
  "length": "9:25",
  "lang": "en",
  "note": "GCN và lý do phải chuẩn hóa theo số hàng xóm."
}
```

```video
{
  "title": "Graph Attention Networks (GAT) in 5 minutes",
  "source": "WelcomeAIOverlords",
  "youtubeId": "SnRfBfXwLuY",
  "searchQuery": "WelcomeAIOverlords Graph Attention Networks GAT in 5 minutes",
  "length": "5:10",
  "lang": "en",
  "note": "GAT trong năm phút."
}
```

```video
{
  "title": "Tìm hiểu về Graph Neural Network và thử train một bài toán đơn giản - Mì AI",
  "source": "Mì AI",
  "youtubeId": "ZHxHfLyJFCM",
  "searchQuery": "Mì AI Tìm hiểu về Graph Neural Network và thử train một bài toán đơn giản - Mì AI",
  "length": "55:45",
  "lang": "vi",
  "note": "Vừa giảng vừa code một bài GNN đơn giản, nên xem sau khi đã đọc phần code bên dưới."
}
```

## Code thực hành

### Đoán câu lạc bộ từ bạn bè

Một trường giả lập có 400 học sinh, bốn câu lạc bộ. Mỗi bạn điền phiếu sở thích gồm 16 con số, rất nhiễu. Bạn cùng câu lạc bộ thì dễ quen nhau hơn. Ta chỉ biết câu lạc bộ của **20 bạn**, và phải đoán 380 bạn còn lại.

```python title="Trường học giả lập"
import numpy as np


def tao_truong(hat: int, n: int = 400, k: int = 4):
    rng = np.random.default_rng(hat)
    y = np.arange(n) % k  # câu lạc bộ thật
    quen = np.where(y[:, None] == y, 0.04, 0.006)  # xác suất quen nhau
    A = np.triu(rng.random((n, n)) < quen, 1)
    A = (A | A.T).astype(float)  # quen nhau là chuyện hai chiều
    tam = rng.normal(size=(k, 16))
    X = 0.4 * tam[y] + rng.normal(size=(n, 16))  # phiếu sở thích
    biet = np.concatenate([rng.choice(np.flatnonzero(y == c), 5, False)
                           for c in range(k)])  # mỗi nhóm biết 5 bạn
    return A, X, y, biet, np.setdiff1d(np.arange(n), biet)


A, X, y, biet, thi = tao_truong(0)
cung = (y[:, None] == y) & (A == 1)
print(f"mỗi bạn quen trung bình {A.sum(1).mean():.1f} người")
print(f"trong đó {cung.sum() / A.sum():.0%} là cùng câu lạc bộ")
```

```output
mỗi bạn quen trung bình 5.8 người
trong đó 69% là cùng câu lạc bộ
```

### Ba cách đoán

Cách một chỉ nhìn phiếu sở thích. Cách hai chỉ nhìn bạn bè: ai chưa biết thì lấy trung bình ý kiến của những người quen, lặp lại nhiều vòng (label propagation, đã gặp ở [bài học khi ít nhãn](/lesson/hoc-khi-it-nhan)). Cách ba là GCN hai lớp, dùng cả hai. Để ý là cách một và cách ba dùng **chung một hàm**, chỉ khác ma trận $\hat{\mathbf{A}}$.

```python tiep title="GCN hai lớp, tự tính đạo hàm"
def chuan_hoa(A: np.ndarray) -> np.ndarray:
    A1 = A + np.eye(len(A))  # tự nối với chính mình
    d = A1.sum(1) ** -0.5
    return A1 * d[:, None] * d  # công thức (2)


def gcn(A_mu, X, y, biet, an: int = 16, so_buoc: int = 200) -> np.ndarray:
    rng, k = np.random.default_rng(0), y.max() + 1
    W = [rng.normal(size=(X.shape[1], an)) * (2 / X.shape[1]) ** 0.5,
         rng.normal(size=(an, k)) * an**-0.5]
    m, v = [np.zeros_like(w) for w in W], [np.zeros_like(w) for w in W]
    AX, Y = A_mu @ X, np.eye(k)[y]
    mat_na = np.zeros((len(y), 1))
    mat_na[biet] = 1 / len(biet)  # chỉ những bạn đã biết mới tính vào loss
    for t in range(1, so_buoc + 1):
        H = np.maximum(AX @ W[0], 0)  # (n, an)
        AH = A_mu @ H
        Z = AH @ W[1]  # (n, k)
        P = np.exp(Z - Z.max(1, keepdims=True))
        P /= P.sum(1, keepdims=True)
        dZ = (P - Y) * mat_na
        dH = (A_mu.T @ dZ @ W[1].T) * (H > 0)
        for i, g in enumerate((AX.T @ dH, AH.T @ dZ)):  # Adam
            g = g + 5e-3 * W[i]
            m[i] = 0.9 * m[i] + 0.1 * g
            v[i] = 0.999 * v[i] + 0.001 * g**2
            buoc = m[i] / (1 - 0.9**t)
            W[i] -= 0.02 * buoc / (np.sqrt(v[i] / (1 - 0.999**t)) + 1e-8)
    H = np.maximum(AX @ W[0], 0)
    return (A_mu @ H @ W[1]).argmax(1)


def lan_truyen(A, y, biet, so_vong: int = 50) -> np.ndarray:
    F = np.zeros((len(y), y.max() + 1))
    F[biet, y[biet]] = 1
    goc = F[biet].copy()
    for _ in range(so_vong):
        F = A @ F / A.sum(1, keepdims=True).clip(1)
        F[biet] = goc  # người đã biết thì giữ nguyên ý kiến
    return F.argmax(1)


kq = []
for hat in range(5):
    A, X, y, biet, thi = tao_truong(hat)
    doan = (gcn(np.eye(len(y)), X, y, biet),  # không cạnh nào: MLP
            lan_truyen(A, y, biet), gcn(chuan_hoa(A), X, y, biet))
    kq.append([(d == y)[thi].mean() for d in doan])
for ten, dung in zip(("chỉ phiếu sở thích", "chỉ bạn bè", "GCN, cả hai"),
                     np.mean(kq, axis=0)):
    print(f"{ten:19s} đúng {dung:.0%}")
```

```output
chỉ phiếu sở thích  đúng 53%
chỉ bạn bè          đúng 56%
GCN, cả hai         đúng 86%
```

Đoán bừa thì được 25%. Phiếu sở thích quá nhiễu nên chỉ được 53%. Bạn bè cho 56%, vì cứ ba người quen thì một người ở câu lạc bộ khác. Hai nguồn tin đều yếu, vậy mà gộp lại được **86%**.

GCN làm được vậy vì phép nhân với $\hat{\mathbf{A}}$ lấy trung bình phiếu của bạn với phiếu của những người quen, rồi của người quen của họ. Nhiễu trên từng phiếu bù trừ nhau, phần chung của câu lạc bộ thì còn lại. Và tuy loss chỉ tính trên 20 bạn đã biết, phiếu của cả 400 bạn đều được dùng. Đó là lý do GCN cần rất ít nhãn.

### Nghe quá nhiều vòng thì ai cũng giống ai

Bỏ hết phần học, chỉ lấy trung bình với hàng xóm $K$ lần rồi đưa cho [hồi quy logistic](/lesson/hoi-quy-logistic-va-cross-entropy). Bao nhiêu vòng là vừa?

```python tiep title="Từ 0 tới 50 vòng"
from sklearn.linear_model import LogisticRegression

truong = [tao_truong(hat) for hat in range(5)]
print("số vòng   đúng   các bạn giống nhau")
for K in (0, 1, 2, 5, 10, 20, 50):
    dung, giong = [], []
    for A, X, y, biet, thi in truong:
        A_mu, H = chuan_hoa(A), X.copy()
        for _ in range(K):
            H = A_mu @ H
        U = H / np.linalg.norm(H, axis=1, keepdims=True).clip(1e-12)
        giong.append(np.abs(U @ U.T).mean())  # cosine trung bình
        H = H / H[biet].std()
        may = LogisticRegression(max_iter=2000).fit(H[biet], y[biet])
        dung.append(may.score(H[thi], y[thi]))
    print(f"{K:7d} {np.mean(dung):6.0%} {np.mean(giong):12.2f}")
```

```output
số vòng   đúng   các bạn giống nhau
      0    53%         0.21
      1    76%         0.27
      2    86%         0.38
      5    86%         0.74
     10    76%         0.96
     20    29%         0.99
     50    24%         0.99
```

Một vòng kéo từ 53% lên 76%. Hai vòng được 86%, năm vòng không hơn. Tới vòng 20 thì còn 29%, gần như đoán bừa. Cột bên phải cho biết lý do: độ giống nhau trung bình giữa hai bạn bất kỳ đi từ 0,21 lên 0,99. Bốn trăm vector gần như chỉ cùng một hướng, không còn gì để phân biệt.

Bệnh này tên là **oversmoothing**. Vì nó mà GNN thường chỉ có 2 tới 4 lớp, trong khi mạng cho ảnh có hàng chục lớp. Muốn đi sâu hơn thì mỗi lớp phải giữ lại vector ban đầu, giống đường tắt của [ResNet](/lesson/mang-tich-chap-cnn).

### Hai đồ thị mà GCN không phân biệt nổi

Hai tam giác rời nhau và một hình lục giác: cùng 6 nút, cùng 6 cạnh, nút nào cũng có đúng 2 hàng xóm.

```python tiep title="Hai tam giác hay một lục giác?"
def tu_canh(n: int, canh: list[tuple[int, int]]) -> np.ndarray:
    A = np.zeros((n, n))
    for u, v in canh:
        A[u, v] = A[v, u] = 1
    return A


hai_tam_giac = tu_canh(6, [(0, 1), (1, 2), (2, 0), (3, 4), (4, 5), (5, 3)])
luc_giac = tu_canh(6, [(i, (i + 1) % 6) for i in range(6)])
rng = np.random.default_rng(0)
W1, W2 = rng.normal(size=(1, 8)), rng.normal(size=(8, 3))
for ten, A in (("hai tam giác", hai_tam_giac), ("lục giác", luc_giac)):
    H = np.ones((6, 1))  # không có đặc trưng gì, ai cũng là 1
    H = np.maximum(chuan_hoa(A) @ H @ W1, 0)
    ca_do_thi = (chuan_hoa(A) @ H @ W2).sum(0)  # cộng mọi nút lại
    tam_giac = np.trace(A @ A @ A) / 6  # đếm số tam giác
    print(f"{ten:13s} GCN thấy {ca_do_thi.round(3)}, "
          f"số tam giác thật {tam_giac:.0f}")
```

```output
hai tam giác  GCN thấy [ -9.321 -14.498  -6.471], số tam giác thật 2
lục giác      GCN thấy [ -9.321 -14.498  -6.471], số tam giác thật 0
```

Kết quả giống nhau tới từng chữ số, và thử trọng số nào cũng vậy. Hãy đứng ở vị trí một nút mà nhìn: "tôi có hai hàng xóm, mỗi hàng xóm cũng có hai hàng xóm, và cứ thế". Câu đó đúng ở cả hai đồ thị. Truyền tin bao nhiêu vòng cũng không lộ ra rằng ở đồ thị này đi ba bước thì về chỗ cũ, còn ở đồ thị kia phải đi sáu bước.

Với phân tử thì đây là chuyện lớn, vì vòng ba cạnh và vòng sáu cạnh là hai chất khác hẳn nhau. Cách chữa thực dụng là tính sẵn vài đặc trưng, ví dụ số tam giác đi qua từng nút, rồi đưa vào $\mathbf{X}$.

### Dữ liệu thật: 2.708 bài báo trích dẫn nhau

**Cora** là bộ dữ liệu kinh điển của ngành này. Mỗi nút là một bài báo khoa học, đặc trưng là những từ có trong bài, cạnh là trích dẫn, nhãn là một trong 7 chủ đề. Mỗi chủ đề chỉ cho biết 20 bài.

```python no-run title="MLP, GCN và GAT trên Cora, viết bằng PyTorch"
import urllib.request
from pathlib import Path

import numpy as np
import torch
import torch.nn.functional as F
from torch import nn

GOC = "https://raw.githubusercontent.com/tkipf/pygcn/master/data/cora/"
for ten in ("cora.content", "cora.cites"):
    if not Path(ten).exists():
        urllib.request.urlretrieve(GOC + ten, ten)
bang = [d.split() for d in Path("cora.content").read_text().splitlines()]
so = {d[0]: i for i, d in enumerate(bang)}  # mã bài báo -> số thứ tự
X = torch.tensor(np.array([d[1:-1] for d in bang], dtype=np.float32))
X = X / X.sum(1, keepdim=True).clamp(min=1)  # mỗi bài tổng bằng 1
nhan = sorted({d[-1] for d in bang})
y = torch.tensor([nhan.index(d[-1]) for d in bang])
n = len(y)
canh = {(so[a], so[b]) for a, b in
        (d.split() for d in Path("cora.cites").read_text().splitlines())}
canh |= {(b, a) for a, b in canh} | {(i, i) for i in range(n)}
DI, DEN = torch.tensor(sorted(canh)).T  # tin đi từ DI tới DEN
bac = torch.zeros(n).index_add_(0, DEN, torch.ones(len(DEN)))
MU = (bac[DI] * bac[DEN]) ** -0.5  # từng ô khác 0 của công thức (2)


class Lop(nn.Module):
    """kieu: "mlp" không nhìn ai, "gcn" trung bình, "gat" tự chọn."""

    def __init__(self, vao: int, ra: int, kieu: str, dau: int = 1):
        super().__init__()
        self.W, self.kieu = nn.Linear(vao, ra * dau, bias=False), kieu
        self.a = nn.Parameter(torch.randn(2, dau, ra) * ra**-0.5)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        h = self.W(x).view(n, *self.a.shape[1:])  # (n, đầu, ra)
        if self.kieu == "mlp":
            return h.flatten(1)
        if self.kieu == "gcn":
            w = MU[:, None]
        else:  # công thức (3): softmax trong nhóm hàng xóm của từng nút
            p, q = (h[None] * self.a[:, None]).sum(-1)  # đều là (n, đầu)
            w = F.leaky_relu(p[DEN] + q[DI], 0.2).exp()
            w = w / torch.zeros(n, w.shape[1]).index_add_(0, DEN, w)[DEN]
            w = F.dropout(w, 0.6, self.training)
        tin = w[..., None] * h[DI]  # (số cạnh, đầu, ra)
        return torch.zeros_like(h).index_add_(0, DEN, tin).flatten(1)


def hoc(kieu: str, hat: int) -> float:
    torch.manual_seed(hat)
    xao = torch.randperm(n)
    tap = torch.cat([xao[y[xao] == c][:20] for c in range(7)])
    con = xao[~torch.isin(xao, tap)]
    val, thi = con[:500], con[500:1500]
    gat = kieu == "gat"
    l1 = Lop(X.shape[1], 8 if gat else 16, kieu, 8 if gat else 1)
    l2 = Lop(64 if gat else 16, 7, kieu)
    bo, lr = (0.6, 0.005) if gat else (0.5, 0.01)
    toi_uu = torch.optim.Adam([*l1.parameters(), *l2.parameters()], lr,
                              weight_decay=5e-4)

    def chay(tap_luyen: bool) -> torch.Tensor:
        l1.train(tap_luyen), l2.train(tap_luyen)
        h = F.elu(l1(F.dropout(X, bo, tap_luyen)))
        return l2(F.dropout(h, bo, tap_luyen))

    tot = (0.0, 0.0)
    for _ in range(300):
        loss = F.cross_entropy(chay(True)[tap], y[tap])
        toi_uu.zero_grad()
        loss.backward()
        toi_uu.step()
        with torch.no_grad():
            dung = (chay(False).argmax(1) == y).float()
        tot = max(tot, (dung[val].mean().item(), dung[thi].mean().item()))
    return tot[1]  # điểm thi ở lúc điểm validation cao nhất


print(f"{n} bài báo, {(len(DI) - n) // 2} trích dẫn, 140 bài có nhãn")
for kieu in ("mlp", "gcn", "gat"):
    diem = np.array([hoc(kieu, hat) for hat in range(5)])
    print(f"{kieu}: đúng {diem.mean():.1%} ± {diem.std():.1%}")
```

```output
2708 bài báo, 5278 trích dẫn, 140 bài có nhãn
mlp: đúng 56.4% ± 2.0%
gcn: đúng 80.0% ± 2.3%
gat: đúng 80.3% ± 2.7%
```

Chỉ đọc từ ngữ trong bài báo thì đúng 56%. Thêm danh sách trích dẫn vào, với đúng 140 nhãn đó, được 80%. Bài báo về học tăng cường thường trích dẫn bài về học tăng cường, nên "hỏi hàng xóm" là một mẹo rất đáng tiền.

GAT không hơn GCN bao nhiêu: 80,3% so với 80,0%, trong khi độ lệch giữa các lần chia dữ liệu là 2 tới 3 điểm phần trăm. Đọc bài báo khoa học nào khoe hơn nửa điểm trên Cora thì hãy hỏi họ chạy mấy lần chia. Attention trên đồ thị chỉ thật sự đáng dùng khi hàng xóm có người đáng tin, người không.

## Bẫy thường gặp trong production

**1. Xếp càng nhiều lớp càng tệ.** Với ảnh, mạng sâu thường tốt hơn. Với đồ thị, sau vài lớp thì vector của mọi nút trộn vào nhau. Bắt đầu với 2 lớp, thêm lớp thứ ba chỉ khi đo thấy tốt hơn.

**2. Để lộ đáp án qua cạnh.** Đoán "hai người có kết bạn không" mà đồ thị lúc huấn luyện vẫn còn đúng cạnh đó thì điểm sẽ đẹp như mơ. Phải gỡ các cạnh dùng để kiểm tra ra khỏi đồ thị trước khi truyền tin, và chia theo thời gian: học trên quan hệ của quá khứ, kiểm tra trên quan hệ mới.

**3. Giả định hàng xóm giống nhau.** GCN lợi hại khi "chơi với ai thì giống người đó". Có những đồ thị ngược lại: kẻ lừa đảo nối với nạn nhân chứ không nối với nhau. Lấy trung bình ở đó là xóa mất dấu vết. Hãy đo tỉ lệ cạnh nối hai nút cùng nhãn trước, và luôn so với một mô hình chỉ dùng đặc trưng.

**4. Một nút có triệu hàng xóm.** Lấy hai vòng hàng xóm quanh một người nổi tiếng là kéo cả nửa đồ thị vào bộ nhớ. GraphSAGE giới hạn, ví dụ 15 người ở vòng một và 10 người ở vòng hai, nên chi phí mỗi nút không vượt quá $15 \times 10$.

**5. Dùng GNN khi vài cột thống kê là đủ.** Số bạn bè, tỉ lệ bạn bè đã bị khóa tài khoản, số bạn chung: đưa mấy cột này vào [gradient boosting](/lesson/cay-quyet-dinh-va-ensemble) thường đã ăn được phần lớn lợi ích, mà triển khai nhẹ hơn nhiều. Hãy làm nó trước để có mốc so sánh.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "thu-tu",
    "prompt": "Đồng nghiệp gộp hàng xóm bằng cách nối đuôi vector của họ rồi đưa vào một lớp tuyến tính. Hai lý do khiến cách này không ổn là gì?",
    "options": [
      { "text": "Tốn bộ nhớ, và đạo hàm sẽ bùng nổ", "explanation": "Bộ nhớ không phải vấn đề chính, và đạo hàm không bùng nổ vì chuyện nối đuôi." },
      { "text": "Mỗi nút có số hàng xóm khác nhau, và hàng xóm không có thứ tự", "explanation": "Đúng. Nối đuôi đòi độ dài cố định, và đổi thứ tự hàng xóm thì kết quả đổi, dù đồ thị vẫn là một.", "correct": true },
      { "text": "Lớp tuyến tính không học được, và vector sẽ bị lệch", "explanation": "Lớp tuyến tính học được bình thường. Vấn đề nằm ở đầu vào." },
      { "text": "Hàng xóm xa bị bỏ qua, và nút không nghe chính nó", "explanation": "Cả hai chuyện này đều sửa được bằng thêm lớp và thêm cạnh tự nối, không liên quan tới nối đuôi." }
    ]
  },
  {
    "id": "muoi-lop",
    "prompt": "GCN 2 lớp đúng 84%. Thêm thành 20 lớp thì còn 30%, dù loss trên tập học không giảm nổi. Chẩn đoán nào hợp lý nhất?",
    "options": [
      { "text": "Quá khớp, vì 20 lớp có quá nhiều tham số", "explanation": "Quá khớp thì loss trên tập học phải rất thấp. Ở đây nó không giảm nổi." },
      { "text": "Tốc độ học quá nhỏ cho mạng 20 lớp", "explanation": "Có thể góp phần, nhưng thí nghiệm không có phần học nào trong bài vẫn cho thấy cùng hiện tượng." },
      { "text": "Vector của mọi nút trộn vào nhau, hết phân biệt", "explanation": "Đúng. Mỗi lớp là một lần lấy trung bình với hàng xóm. Lấy nhiều lần thì không còn gì để phân biệt nút này với nút kia.", "correct": true },
      { "text": "Đồ thị có quá ít cạnh để truyền tin", "explanation": "Ít cạnh thì tin đi chậm hơn, chứ không làm 20 lớp tệ hơn 2 lớp." }
    ]
  },
  {
    "id": "diem-dep",
    "prompt": "Bạn dự đoán \"khách nào sẽ mua món nào\", đạt AUC 0,99 lúc thử và 0,61 lúc chạy thật. Kiểm tra gì trước tiên?",
    "options": [
      { "text": "Cạnh cần đoán có còn trong đồ thị lúc truyền tin không", "explanation": "Đúng. Nếu còn, vector của khách đã chứa tin từ chính món cần đoán. Đó là lộ đáp án.", "correct": true },
      { "text": "Số lớp GNN có đủ sâu để thấy cả đồ thị không", "explanation": "Nông hay sâu không tạo ra khoảng cách giữa 0,99 và 0,61." },
      { "text": "Hàm gộp đang dùng là trung bình hay là tổng", "explanation": "Đổi hàm gộp làm điểm nhích vài phần trăm, không giải thích được cú rơi này." },
      { "text": "Tốc độ học lúc huấn luyện có quá lớn không", "explanation": "Tốc độ học quá lớn làm điểm lúc thử cũng tệ, không phải 0,99." }
    ]
  },
  {
    "id": "nut-moi",
    "prompt": "Mỗi ngày có 10.000 tài khoản mới, và bạn phải chấm điểm rủi ro ngay khi họ tạo xong vài quan hệ đầu tiên. Cách nào hợp?",
    "options": [
      { "text": "Học một vector riêng cho từng tài khoản rồi tra bảng", "explanation": "Tài khoản mới chưa có trong bảng. Cách này phải huấn luyện lại mỗi ngày." },
      { "text": "Đợi đủ 10.000 người rồi chạy lại GCN từ đầu", "explanation": "Chạy được, nhưng tới lúc đó kẻ xấu đã làm xong việc." },
      { "text": "Lan truyền nhãn trên toàn đồ thị cho mỗi người", "explanation": "Tốn cả đồ thị cho một người, và bỏ phí đặc trưng của tài khoản." },
      { "text": "GraphSAGE: tính vector từ đặc trưng và vài hàng xóm", "explanation": "Đúng. Trọng số học được là cách *gộp hàng xóm*, không gắn với ai cụ thể, nên áp dụng ngay cho nút mới.", "correct": true }
    ]
  }
]
```

### Bài tập

Trước khi đụng tới GNN, hãy thử gợi ý kết bạn bằng hai cách không cần học gì:

- **Đếm bạn chung** của hai người.
- **Đi lang thang**: bắt đầu từ $u$, mỗi bước sang nhà một người quen bất kỳ. Sau 1 tới 6 bước, có hay đứng ở nhà $v$ không?

Trên trường giả lập, giấu 10% số cạnh, chấm điểm mọi cặp chưa quen, rồi đo [AUC](/lesson/hoi-quy-logistic-va-cross-entropy): cặp bị giấu có điểm cao hơn cặp ngẫu nhiên không. Nhớ tính cả cái **trần**: nếu biết luôn câu lạc bộ thật của mọi người thì được bao nhiêu?

````solution
```python
import numpy as np
from sklearn.metrics import roc_auc_score

n, y, kq = 400, np.arange(400) % 4, []
cung = y[:, None] == y
for hat in range(4):
    rng = np.random.default_rng(hat)
    A = np.triu(rng.random((n, n)) < np.where(cung, 0.04, 0.006), 1)
    u, v = np.nonzero(A)
    giau = rng.random(len(u)) < 0.1  # 10% số cạnh đem giấu
    B = A.copy()
    B[u[giau], v[giau]] = False
    B = (B | B.T).astype(float)

    di = B / B.sum(1, keepdims=True).clip(1)  # xác suất của một bước đi
    toi = sum(np.linalg.matrix_power(di, k) for k in range(1, 7))
    chua_quen = np.triu(B == 0, 1)
    that = A[chua_quen]
    kq.append([roc_auc_score(that, d[chua_quen])
               for d in (B @ B, toi + toi.T, cung)])
for ten, auc in zip(("bạn chung", "đi lang thang", "trần"),
                    np.mean(kq, axis=0)):
    print(f"{ten:14s} AUC {auc:.3f}")
khong = ((B @ B)[chua_quen] == 0).mean()
print(f"cặp chưa quen mà không có bạn chung: {khong:.0%}")
```

```output
bạn chung      AUC 0.529
đi lang thang  AUC 0.586
trần           AUC 0.734
cặp chưa quen mà không có bạn chung: 93%
```

Đếm bạn chung chỉ hơn tung đồng xu một chút, vì hầu hết các cặp không có bạn chung nào nên cùng được 0 điểm. Đi lang thang nhìn xa hơn hai bước nên khá hơn. Và cái trần chỉ khoảng 0,74: cùng câu lạc bộ thì cũng chưa chắc quen nhau, phần còn lại là ngẫu nhiên, không mô hình nào đoán nổi. Biết trần trước thì bạn không phí hai tuần để đuổi theo con số 0,9.

Đừng quên bước giấu cạnh. Nếu chấm điểm trên đồ thị còn nguyên thì bạn đang đi thi với đáp án trong tay.
````

Luyện thêm có chấm tự động: [chuẩn hóa ma trận kề](/practice/chuan-hoa-do-thi), [gộp hàng xóm theo danh sách cạnh](/practice/gop-hang-xom) và [tô màu để so hai đồ thị](/practice/to-mau-do-thi). Tiếp theo là [dự án phân loại ảnh](/lesson/du-an-anh), ráp mọi thứ của module này vào một sản phẩm.
