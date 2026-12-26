## Trực giác

Một nhà máy chụp ảnh từng tấm kính trên băng chuyền để tìm vết xước. Bạn trải ảnh thành một hàng số dài rồi đưa vào mạng MLP của các bài trước. Kết quả rất tốt. Tuần sau, có người lau camera và lắp lại lệch đi vài milimét. Mô hình bỗng đoán như bốc thăm.

Chuyện gì đã xảy ra?

1. **MLP không biết điểm ảnh nào nằm cạnh điểm ảnh nào.** Với nó, ảnh chỉ là một danh sách số. Bạn có xáo tung mọi ảnh theo cùng một kiểu thì nó vẫn học y như cũ.
2. **MLP phải học lại cùng một vết xước ở từng vị trí.** Trọng số nhìn góc trên bên trái chẳng liên quan gì tới trọng số nhìn góc dưới bên phải. Vết xước dời đi vài điểm ảnh là rơi vào chỗ chưa từng thấy nó.

Bạn thì tìm vết xước kiểu khác: cầm một cái **kính lúp** rồi rà khắp tấm kính. Cùng một con mắt, cùng một tiêu chí, áp dụng cho mọi chỗ. **Convolution** (tích chập) làm đúng như vậy: một ô nhỏ trượt khắp tấm ảnh, tới đâu cũng hỏi "chỗ này có giống mẫu tôi đang tìm không?". Mạng xây từ các ô trượt như thế gọi là **convolutional neural network** (CNN).

```video
{
  "title": "Máy tính nhìn thế giới như thế nào? - Convolutional Neural Network",
  "source": "Orzlab",
  "youtubeId": "S3d_Hp3UiJI",
  "searchQuery": "Orzlab Máy tính nhìn thế giới như thế nào - Convolutional Neural Network",
  "length": "7:52",
  "lang": "vi",
  "note": "Máy tính nhìn thế giới thế nào, 8 phút tiếng Việt với nhiều hình minh họa."
}
```

## Nền tảng toán học

### Một ô nhỏ trượt khắp ảnh

Ảnh đen trắng là một bảng số. Ảnh màu là ba bảng chồng lên nhau (đỏ, xanh lá, xanh dương), mỗi bảng gọi là một **kênh**. Ô nhỏ trượt trên ảnh gọi là **kernel** hay filter, bản thân nó cũng là một bảng trọng số, thường $3 \times 3$. Ở mỗi vị trí: nhân từng ô của kernel với điểm ảnh nằm dưới nó, rồi cộng hết lại.

Làm tay một lần cho quen. Kernel dò cạnh dọc đặt lên một mảnh ảnh, bên trái tối (0), bên phải sáng (1):

| Mảnh ảnh | Kernel | Nhân từng ô |
|---|---|---|
| 0, 0, 1 | $-1$, 0, 1 | 0, 0, 1 |
| 0, 0, 1 | $-2$, 0, 2 | 0, 0, 2 |
| 0, 0, 1 | $-1$, 0, 1 | 0, 0, 1 |

Cộng lại được 4: "có cạnh dọc ở đây!". Đặt lên vùng trơn, toàn số bằng nhau, thì cộng lại được 0: "chẳng có gì".

Viết thành công thức cho nhiều kênh vào và nhiều kernel:

$$
Y_{c,i,j} = b_c + \sum_{c'=0}^{C_{\mathrm{in}}-1} \sum_{u=0}^{k-1} \sum_{v=0}^{k-1}
W_{c,c',u,v}\; X_{c',\, i+u,\, j+v}
\tag{1}
$$

- $\mathbf{X}$: $(C_{\mathrm{in}} \times H \times W)$, ảnh có $C_{\mathrm{in}}$ kênh, cao $H$, rộng $W$.
- $\mathbf{W}$: $(C_{\mathrm{out}} \times C_{\mathrm{in}} \times k \times k)$, gồm $C_{\mathrm{out}}$ kernel. $\mathbf{b}$: $(C_{\mathrm{out}})$.
- $\mathbf{Y}$: $(C_{\mathrm{out}} \times H' \times W')$. Mỗi kernel cho ra một tấm bản đồ "mẫu của tôi nằm ở đâu", gọi là **feature map**.
- Mọi chỉ số đếm từ 0 như trong Python. Công thức này viết cho trường hợp trượt từng điểm ảnh một.

Mỗi ô của $\mathbf{Y}$ là một [tích vô hướng](/lesson/vector-va-ma-tran), nên nó lớn khi mảnh ảnh **giống** kernel. Điều hay là bạn không phải tự nghĩ ra kernel: mạng học chúng từ dữ liệu. PyTorch xếp cả mẻ ảnh theo thứ tự $(B, C, H, W)$.

Một chi tiết về tên gọi, để bạn không ngạc nhiên khi đọc tài liệu khác. Trong toán, tích chập phải **lật** kernel (trên xuống dưới, trái sang phải) rồi mới trượt. Công thức (1) không lật, nên tên đúng của nó là **tương quan chéo** (cross-correlation). Các thư viện deep learning vẫn quen gọi là convolution. Có lật hay không cũng không khác gì, vì kernel do mạng tự học: cần bản lật thì nó học ra bản lật. Video của 3Blue1Brown ở dưới nói về bản có lật.

### Đầu ra to bao nhiêu?

Ô $3 \times 3$ không thò ra ngoài mép được, nên đầu ra nhỏ hơn ảnh gốc. **Padding** viền thêm $p$ hàng số 0 quanh ảnh. **Stride** $s$ là mỗi lần trượt đi mấy điểm ảnh:

$$
H' = \left\lfloor \frac{H + 2p - k}{s} \right\rfloor + 1
\tag{2}
$$

- Mọi ký hiệu đều là số nguyên. $\lfloor \cdot \rfloor$ là làm tròn xuống. Chiều rộng tính y hệt.

Hai kiểu hay dùng nhất: $k = 3, p = 1, s = 1$ giữ nguyên kích thước, và $k = 3, p = 1, s = 2$ giảm còn một nửa.

### Ít tham số hơn bao nhiêu?

Số tham số của một lớp convolution không phụ thuộc ảnh to hay nhỏ:

$$
\text{params} = C_{\mathrm{out}}\,(C_{\mathrm{in}}\, k^2 + 1)
\tag{3}
$$

Ảnh màu $224 \times 224$ nối vào 1.000 neuron kiểu MLP cần khoảng 150 triệu trọng số. Một lớp convolution $3 \times 3$ cho ra 64 kênh chỉ cần $64 \cdot (3 \cdot 9 + 1) = 1792$. Tiết kiệm được là nhờ mọi vị trí **dùng chung trọng số**: một cái kính lúp đem đi khắp nơi, thay vì mỗi chỗ mua một cái.

Dùng chung còn cho thêm một món quà: dời ảnh đi vài điểm ảnh thì feature map dời theo đúng chừng đó (trừ phần sát mép). Tên của tính chất này là **translation equivariance**. Máy dò vết xước học ở một chỗ mà làm việc được ở mọi chỗ.

### Pooling: có hay không, chứ không cần đúng chỗ nào

**Max pooling** $2 \times 2$ chia feature map thành các ô vuông 4 điểm, mỗi ô chỉ giữ số lớn nhất. Nó đổi câu hỏi "mẫu nằm ở đúng điểm ảnh nào?" thành "quanh đây có mẫu không?". Lớp này không có tham số.

**Global pooling** gom cả tấm feature map thành một con số cho mỗi kênh, đưa $(C \times H \times W)$ về $(C)$. Nhờ vậy mạng nhận được ảnh có kích thước bất kỳ.

### Mỗi ô nhìn được bao xa?

**Receptive field** của một ô là vùng ảnh gốc ảnh hưởng tới nó. Một lớp $3 \times 3$ chỉ nhìn được 3 điểm ảnh mỗi chiều. Nhưng xếp chồng lên nhau thì tầm nhìn rộng dần, như đứng trên vai nhau:

$$
r_l = r_{l-1} + (k_l - 1)\, j_{l-1},
\qquad
j_l = j_{l-1}\, s_l,
\qquad
r_0 = j_0 = 1
\tag{4}
$$

- $r_l$: tầm nhìn sau lớp $l$, tính bằng điểm ảnh gốc. $j_l$: hai ô kề nhau của lớp $l$ cách nhau mấy điểm ảnh gốc.
- $k_l$, $s_l$: kernel và stride của lớp $l$. Tất cả là số nguyên.

Ba lớp $3 \times 3$ nhìn được $1 + 2 + 2 + 2 = 7$ điểm ảnh, bằng một lớp $7 \times 7$ mà ít trọng số hơn (27 so với 49), lại có thêm hàm cong ở giữa. Các lớp đầu thường học cạnh và màu, lớp giữa học hoa văn, lớp cuối nhận ra cả vật thể.

### Residual connection: đường cao tốc cho gradient

Theo lẽ thường, mạng 50 lớp không thể tệ hơn mạng 20 lớp: 30 lớp thừa chỉ cần cho tín hiệu đi thẳng qua. Thực tế thì mạng sâu thường học **kém hơn ngay trên tập train**. "Không làm gì cả" hóa ra là việc khó học. **ResNet** đổi cách đặt câu hỏi: mỗi khối chỉ học phần **cần sửa thêm** so với đầu vào:

$$
\mathbf{h}_{l+1} = \mathbf{h}_l + F(\mathbf{h}_l),
\qquad
\frac{\partial \mathcal{L}}{\partial \mathbf{h}_l}
= \left(\mathbf{I} + \mathbf{J}_{F}\right)^\top \frac{\partial \mathcal{L}}{\partial \mathbf{h}_{l+1}}
\tag{5}
$$

- $\mathbf{h}_l, \mathbf{h}_{l+1}$ và hai gradient: $(m)$, là feature map trải thành vector.
- $\mathbf{I}, \mathbf{J}_F$: $(m \times m)$, với $\mathbf{J}_F$ là ma trận Jacobian của $F$.

Giống như sửa bài văn: thay vì viết lại từ đầu, bạn chỉ ghi chú những chỗ cần sửa. Không cần sửa gì thì $F = 0$, quá dễ. Ở lượt ngược, chữ $\mathbf{I}$ là một **đường cao tốc**: gradient đi thẳng về lớp đầu mà không bị nhân nhỏ dần.

Bản ResNet đầu tiên (gọi là v1) đặt thêm một ReLU *sau* phép cộng, nên đường cao tốc vẫn có một trạm chắn. Bản v2 dời ReLU vào bên trong $F$, và khi đó công thức (5) đúng trọn vẹn. Code trong bài dùng bản v2. Transformer ở Module 4 cũng dùng lại đúng ý tưởng này.

### Kính lúp một điểm ảnh thì soi được gì?

Kernel $1 \times 1$ nghe rất vô lý: chỉ nhìn đúng một điểm ảnh thì thấy được hình dạng gì? Không thấy hình dạng nào cả. Nó làm việc khác: tại mỗi điểm, nó **trộn các kênh**. Hãy coi 256 kênh ở một điểm là 256 bài chấm của cùng một thí sinh. Lớp $1 \times 1$ với 64 kênh ra là 64 cách tính điểm trung bình có hệ số từ 256 bài đó.

Công dụng lớn nhất là **ép mỏng** trước một phép tính đắt. ResNet-50 dùng khối "eo thon" (bottleneck): ép 256 kênh xuống 64, chạy $3 \times 3$ trên 64 kênh, rồi nở lại 256.

$$
\begin{aligned}
3 \times 3: \quad & 256 \cdot 256 \cdot 3^2 = 589.824 \\
1 \times 1,\; 3 \times 3,\; 1 \times 1: \quad & 256 \cdot 64 + 64 \cdot 64 \cdot 3^2 + 64 \cdot 256 = 69.632
\end{aligned}
\tag{6}
$$

Cùng nhận 256 kênh và trả 256 kênh, mà số trọng số ít hơn 8,5 lần.

### Mười năm thiết kế mạng, mỗi lần một ý

Trước năm 2012, người ta tự nghĩ ra đặc trưng của ảnh: đếm hướng của các cạnh trong từng ô (HOG), tìm các góc nổi bật (SIFT), rồi mới đưa cho SVM. CNN bỏ bước đó, vì kernel học được từ dữ liệu. Các kiến trúc nổi tiếng nghe thì rối, nhưng mỗi cái thật ra chỉ thêm **một ý mới**:

| Mạng | Ý mới |
|---|---|
| LeNet (1998) | Convolution xen kẽ pooling, đọc chữ số trên tấm séc |
| AlexNet (2012) | Sâu hơn, dùng ReLU và dropout, chạy bằng GPU. Thắng cuộc thi ImageNet quá xa, mở đầu làn sóng deep learning |
| VGG (2014) | Chỉ dùng kernel $3 \times 3$, cứ thế chồng lên |
| GoogLeNet (2014) | Soi cùng lúc bằng nhiều cỡ kính lúp, dùng $1 \times 1$ để ép mỏng trước |
| ResNet (2015) | Nhánh tắt, nhờ đó sâu hơn 100 lớp vẫn học được |
| DenseNet (2016) | Lớp nào cũng nhận đầu ra của *mọi* lớp trước đó, nên ít tham số mà vẫn dùng lại được đặc trưng cũ |
| MobileNet (2017) | Tách convolution làm hai bước cho điện thoại, bạn sẽ tự viết ở phần bài tập |
| EfficientNet (2019) | Tăng độ sâu, độ rộng và cỡ ảnh cùng lúc theo một tỉ lệ cố định |
| ViT (2020) | Bỏ convolution, cắt ảnh thành ô rồi dùng attention, xem [bài ViT](/lesson/vit-clip-da-phuong-thuc) |
| ConvNeXt (2022) | Quay lại convolution, mượn cách thiết kế và cách huấn luyện của Transformer |

![Biểu đồ chấm: trục ngang là số tỉ phép nhân cho mỗi ảnh, trục dọc là độ chính xác trên ImageNet, chấm to là nhiều tham số. AlexNet năm 2012 đạt 56,5% với 0,7 tỉ phép nhân. VGG-16 đạt 71,6% nhưng tốn 15,5 tỉ. MobileNetV2 đạt mức đó chỉ với 0,3 tỉ. EfficientNet-B0 đạt 77,7% với 0,4 tỉ, ResNet-50 đạt 76,1% với 4,1 tỉ, ConvNeXt-T đạt 82,5% với 4,5 tỉ, ViT-B/16 đạt 81,1% với 17,6 tỉ.](/images/cac-mang-cnn.svg)

MobileNetV2 đúng ngang VGG-16 mà ít tham số hơn gần 40 lần và ít phép nhân hơn 50 lần. Cho nên "mạng to hơn" không phải lúc nào cũng là câu trả lời, nhất là khi mô hình phải chạy trên điện thoại.

### Transfer learning: đi học nhờ người khác

Cạnh, góc và hoa văn có ích cho gần như mọi bài toán ảnh. **Transfer learning** lấy mạng đã học trên một kho ảnh khổng lồ như ImageNet, rồi dùng lại cho bài toán nhỏ của bạn:

| Cách làm | Chỉnh những gì | Khi nào dùng |
|---|---|---|
| Đóng băng phần thân | chỉ lớp cuối mới | rất ít nhãn, ảnh giống kho gốc |
| Fine-tuning | cả mạng, learning rate nhỏ | vài trăm nhãn trở lên |
| Học từ đầu | cả mạng, từ số ngẫu nhiên | rất nhiều nhãn, hoặc ảnh khác hẳn kho gốc |

Đây chỉ là điểm xuất phát. Hãy thử hai cách đầu trên tập validation rồi mới chọn.

```video
{
  "title": "24. Học chuyển giao (Transfer Learning) - [Convolutional Neural Networks]",
  "source": "namkuner",
  "youtubeId": "SjBPrsRL9E4",
  "searchQuery": "namkuner 24. Học chuyển giao (Transfer Learning) - [Convolutional Neural Networks]",
  "length": "8:48",
  "lang": "vi",
  "note": "Học chuyển giao, 9 phút tiếng Việt."
}
```

### Không chỉ hỏi "ảnh gì?"

Tới đây mạng trả lời đúng một câu: ảnh này là gì. Ngoài đời người ta hay hỏi tiếp hai câu nữa, và cả hai đều dùng lại phần thân CNN vừa học, chỉ thay phần đầu ra:

| Câu hỏi | Tên bài toán | Đầu ra | Ví dụ |
|---|---|---|---|
| Ảnh này là gì? | phân loại (classification) | một nhãn cho cả ảnh | ảnh chụp món phở |
| Có những gì, ở đâu? | phát hiện vật thể (object detection) | nhiều khung chữ nhật, mỗi khung một nhãn và một điểm | đếm xe ở ngã tư |
| Điểm ảnh nào thuộc vật nào? | phân vùng (segmentation) | một nhãn cho **từng điểm ảnh** | tô vùng khối u trên phim chụp |

Với phát hiện vật thể, "đúng" không còn là đúng hay sai nữa, vì khung vẽ lệch vài điểm ảnh vẫn dùng được. Người ta đo hai khung chồng lên nhau bao nhiêu, gọi là **IoU** (intersection over union, phần giao chia phần hợp):

$$
\operatorname{IoU}(A, B) = \frac{\lvert A \cap B \rvert}{\lvert A \cup B \rvert}
= \frac{\lvert A \cap B \rvert}{\lvert A \rvert + \lvert B \rvert - \lvert A \cap B \rvert}
\tag{7}
$$

- $A, B$: hai khung. $\lvert \cdot \rvert$: diện tích. IoU là một con số từ 0 (không chạm nhau) tới 1 (trùng khít).

Hai khung $2 \times 2$ lệch nhau 1 điểm ảnh theo cả hai chiều chỉ giao nhau 1 ô, nên $\operatorname{IoU} = 1 / (4 + 4 - 1) \approx 0{,}14$. Quy ước hay gặp là coi một khung là đúng khi IoU với khung thật từ 0,5 trở lên.

Mạng thường vẽ cả chục khung quanh cùng một con mèo. Bước dọn dẹp tên là **NMS** (non-maximum suppression): giữ khung có điểm cao nhất, bỏ các khung chồng lên nó quá nhiều, rồi lặp lại với phần còn lại. Bạn tự viết được cả hai trong [bài tập IoU và NMS](/practice/iou-nms).

```video
{
  "title": "Object Detection - sự tiến hoá về thuật toán trong thế giới AI - Mì AI",
  "source": "Mì AI",
  "youtubeId": "T5b0dGYZtE4",
  "searchQuery": "Mì AI Object Detection - sự tiến hoá về thuật toán trong thế giới AI - Mì AI",
  "length": "7:42",
  "lang": "vi",
  "note": "Các thế hệ thuật toán phát hiện vật thể, từ cửa sổ trượt tới YOLO."
}
```

```video
{
  "title": "Image classification vs Object detection vs Image Segmentation | Deep Learning Tutorial 28",
  "source": "codebasics",
  "youtubeId": "taC5pMCm70U",
  "searchQuery": "codebasics Image classification vs Object detection vs Image Segmentation Deep Learning Tutorial 28",
  "length": "2:32",
  "lang": "en",
  "note": "Phân loại, phát hiện và phân vùng khác nhau thế nào, chưa tới 3 phút."
}
```

## Trực quan hóa và video

![Bốn ô. Ô đầu là ảnh chữ số 8x8. Hai ô tiếp theo là feature map của kernel dò cạnh dọc và cạnh ngang, sáng ở nơi có cạnh theo đúng hướng đó. Ô cuối là lưới pixel cho thấy receptive field của một ô tăng từ 3x3, 5x5 lên 7x7 qua ba lớp.](/images/convolution-va-receptive-field.svg)

Hai feature map ở giữa đến từ **cùng một ảnh**, chỉ khác kernel. Màu cam là số dương, màu xanh là số âm: kernel phân biệt được cạnh "tối sang sáng" với cạnh "sáng sang tối".

**Tự thử:**

1. Ảnh $32 \times 32$ đi qua: conv $3 \times 3$ ($p = 1$), max pool 2, conv $3 \times 3$ ($p = 1$), max pool 2. Tính kích thước đầu ra và receptive field bằng (2) và (4).
2. Kernel $3 \times 3$ toàn số $\frac{1}{9}$ làm gì với ảnh? Kernel có 1 ở giữa và 0 ở chỗ khác thì sao?
3. Trong hình, vì sao cả hai feature map gần như bằng 0 ở nền trống?

````solution title="Đáp án phần Tự thử"
**Câu 1.** Conv $3 \times 3$ với $p = 1$ giữ nguyên kích thước, max pool 2 giảm một nửa: $32 \to 32 \to 16 \to 16 \to 8$. Đầu ra là $8 \times 8$. Receptive field lần lượt là 3, 4, 8 rồi 10: mỗi ô cuối nhìn được một vùng $10 \times 10$ điểm ảnh gốc.

**Câu 2.** Toàn số $\frac{1}{9}$ thì mỗi điểm ảnh thành trung bình của 9 điểm quanh nó, nên ảnh **mờ đi** và bớt hạt nhiễu. Có 1 ở giữa và 0 ở chỗ khác thì trả lại đúng ảnh cũ.

**Câu 3.** Các số trong kernel dò cạnh cộng lại bằng 0. Nền trống có 9 điểm ảnh bằng nhau, nên phần dương và phần âm triệt tiêu hết.
````

```video
{
  "title": "CNN là gì? Trực giác & Toán học từ A đến Z",
  "source": "Gà AI",
  "youtubeId": "Jc-iegipfjE",
  "searchQuery": "Gà AI CNN là gì Trực giác & Toán học từ A đến Z",
  "length": "38:11",
  "lang": "vi",
  "note": "CNN từ trực giác tới toán, 38 phút. Bản đầy đủ nhất bằng tiếng Việt trong danh sách này."
}
```

```video
{
  "title": "CNN là gì? | Hiểu Nhanh Mạng Nơ-ron Tích Chập [PODCAST]",
  "source": "Gà AI",
  "youtubeId": "YlgdXkzjo3Q",
  "searchQuery": "Gà AI CNN là gì Hiểu Nhanh Mạng Nơ-ron Tích Chập [PODCAST]",
  "length": "10:17",
  "lang": "vi",
  "note": "Bản podcast 10 phút, nghe lại để nhớ ý chính."
}
```

```video
{
  "title": "But what is a convolution?",
  "source": "3Blue1Brown",
  "youtubeId": "KuXjwB4LzSA",
  "searchQuery": "3Blue1Brown But what is a convolution",
  "length": "23:01",
  "lang": "en",
  "note": "Tích chập là gì, 3Blue1Brown giải thích từ xúc xắc tới làm mờ ảnh."
}
```

```video
{
  "title": "Neural Networks Part 8: Image Classification with Convolutional Neural Networks (CNNs)",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "HGwBXDKFk9I",
  "searchQuery": "StatQuest with Josh Starmer Neural Networks Part 8: Image Classification with Convolutional Neural Networks (CNNs)",
  "length": "15:24",
  "lang": "en",
  "note": "CNN tính tay từng con số trên một ảnh tí hon."
}
```

```video
{
  "title": "Lecture 5 | Convolutional Neural Networks",
  "source": "Stanford University School of Engineering",
  "youtubeId": "bNb2fEVKeEo",
  "searchQuery": "Stanford University School of Engineering Lecture 5 Convolutional Neural Networks",
  "length": "1:08:56",
  "lang": "en",
  "note": "Bài giảng CNN của Stanford."
}
```

## Code thực hành

### Convolution từ đầu

```python title="Công thức (1) và (2), đối chiếu với SciPy"
import numpy as np
from scipy.signal import correlate2d
from sklearn.datasets import load_digits


def conv2d(X: np.ndarray, W: np.ndarray, stride: int = 1,
           padding: int = 0) -> np.ndarray:
    """X: (C_in, H, Wd), W: (C_out, C_in, k, k), không lật kernel."""
    k = W.shape[-1]
    X = np.pad(X, ((0, 0), (padding, padding), (padding, padding)))
    height = (X.shape[1] - k) // stride + 1  # công thức (2)
    width = (X.shape[2] - k) // stride + 1
    Y = np.zeros((len(W), height, width))
    for i in range(height):
        for j in range(width):
            top, left = i * stride, j * stride
            patch = X[:, top : top + k, left : left + k]  # (C_in, k, k)
            Y[:, i, j] = (W * patch).sum(axis=(1, 2, 3))  # mọi kernel
    return Y


image = load_digits().images[1:2] / 16  # chữ số 1, shape: (1, 8, 8)
sobel = np.array([[-1.0, 0.0, 1.0], [-2.0, 0.0, 2.0], [-1.0, 0.0, 1.0]])
kernels = np.stack([sobel, sobel.T])[:, None]  # (2, 1, 3, 3)
maps = conv2d(image, kernels, padding=1)
print("shape:", image.shape, "->", maps.shape)
expected = correlate2d(image[0], sobel, mode="same")
print("khớp SciPy:", np.allclose(maps[0], expected))
print("stride 2:", conv2d(image, kernels, 2, 1).shape)
print("hàng 4, cạnh dọc:", maps[0, 4].round(1).tolist())

shifted = np.roll(image, 1, axis=2)  # dời ảnh sang phải 1 pixel
moved = conv2d(shifted, kernels, padding=1)
same = np.allclose(moved[:, :, 2:-1], maps[:, :, 1:-2])  # bỏ mép
print("dời ảnh thì feature map dời theo:", same)
```

```output
shape: (1, 8, 8) -> (2, 8, 8)
khớp SciPy: True
stride 2: (2, 4, 4)
hàng 4, cạnh dọc: [0.4, 1.1, 3.6, 2.9, -3.1, -4.0, -0.9, 0.0]
dời ảnh thì feature map dời theo: True
```

Kernel **Sobel** này chính là kernel dò cạnh dọc ở trên. Nó trả về số dương ở mép trái nét chữ (tối sang sáng), số âm ở mép phải. Hai vòng lặp chỉ để đọc cho dễ, thư viện thật gộp chúng thành phép nhân ma trận nên nhanh hơn rất nhiều.

### Receptive field: công thức và kiểm chứng

```python no-run title="Đếm pixel có gradient khác 0"
import torch
from torch import nn


def receptive_field(layers: list[tuple[int, int]]) -> int:
    """Công thức (4). Mỗi lớp là một cặp (kernel, stride)."""
    r = jump = 1
    for kernel, stride in layers:
        r += (kernel - 1) * jump
        jump *= stride
    return r


def measured(layers: list[tuple[int, int]], size: int = 65) -> int:
    """Lan gradient từ ô giữa về ảnh, đếm số cột bị ảnh hưởng."""
    net = nn.Sequential(*(nn.Conv2d(1, 1, k, s, k // 2)
                          for k, s in layers))
    for p in net.parameters():
        nn.init.ones_(p)  # trọng số dương để không triệt tiêu
    x = torch.zeros(1, 1, size, size, requires_grad=True)
    y = net(x)
    y[0, 0, y.shape[2] // 2, y.shape[3] // 2].backward()
    return int((x.grad[0, 0] != 0).any(dim=0).sum())


for name, layers in (("3 lớp 3x3", [(3, 1)] * 3),
                     ("1 lớp 7x7", [(7, 1)]),
                     ("4 lớp, stride 2 xen kẽ", [(3, 1), (3, 2)] * 2)):
    print(f"{name:23s} công thức {receptive_field(layers):2d}, "
          f"đo được {measured(layers):2d}")
```

```output
3 lớp 3x3               công thức  7, đo được  7
1 lớp 7x7               công thức  7, đo được  7
4 lớp, stride 2 xen kẽ  công thức 13, đo được 13
```

### MLP và CNN khi camera bị lệch

Ta diễn lại câu chuyện đầu bài. Cả hai mô hình học trên ảnh chữ số nằm giữa khung, rồi bị kiểm tra trên những ảnh dời đi 1 hoặc 2 điểm ảnh:

```python no-run title="Cùng dữ liệu, hai giả định khác nhau"
import torch
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from torch import nn

images, y = load_digits(return_X_y=True)
images = torch.tensor(images / 16, dtype=torch.float32)
images = images.reshape(-1, 1, 8, 8)  # (n, C, H, W)
images = nn.functional.pad(images, (2, 2, 2, 2))  # khung 12x12
x_train, x_test, y_train, y_test = train_test_split(
    images, torch.tensor(y), test_size=0.25, random_state=0, stratify=y)


def build(name: str) -> nn.Module:
    if name == "MLP":
        return nn.Sequential(nn.Flatten(), nn.Linear(144, 128), nn.ReLU(),
                             nn.Linear(128, 10))
    return nn.Sequential(
        nn.Conv2d(1, 32, 3, padding=1), nn.ReLU(),  # (B, 32, 12, 12)
        nn.MaxPool2d(2),  # (B, 32, 6, 6)
        nn.Conv2d(32, 64, 3, padding=1), nn.ReLU(),  # (B, 64, 6, 6)
        nn.AdaptiveMaxPool2d(1), nn.Flatten(),  # (B, 64)
        nn.Linear(64, 10))


for name in ("MLP", "CNN"):
    torch.manual_seed(0)
    model = build(name)
    optimizer = torch.optim.Adam(model.parameters(), lr=3e-3)
    for _ in range(600):
        batch = torch.randint(0, len(x_train), (64,))
        loss = nn.functional.cross_entropy(model(x_train[batch]),
                                           y_train[batch])
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
    model.eval()
    scores = []
    for shift in (0, 1, 2):
        moved = torch.roll(x_test, shift, dims=3)  # dời sang phải
        with torch.no_grad():
            hit = model(moved).argmax(1) == y_test
        scores.append(f"dời {shift}: {hit.float().mean():.3f}")
    size = sum(p.numel() for p in model.parameters())
    print(f"{name} ({size} tham số) | " + " | ".join(scores))
```

```output
MLP (19850 tham số) | dời 0: 0.960 | dời 1: 0.456 | dời 2: 0.131
CNN (19466 tham số) | dời 0: 0.987 | dời 1: 0.884 | dời 2: 0.987
```

MLP sụp đổ. CNN thì gần như không sao, dù nó cũng chưa từng thấy ảnh bị dời: convolution dò mẫu ở mọi vị trí, còn pooling chỉ hỏi mẫu có xuất hiện hay không.

Nhưng sao dời 1 lại hại hơn dời 2? Vì max pooling chia ảnh thành từng ô 2 điểm. Dời đúng 2 điểm thì các ô gần như chứa nguyên những số cũ, chỉ đổi chỗ, nên kết quả gần như giữ nguyên (lệch chút ít vì phần sát mép). Dời 1 điểm thì các ô bị chia lại. Mình chạy thử nhiều seed: dời 2 chỉ mất chưa tới 3 điểm phần trăm, còn dời 1 mất từ 7 tới 26 điểm. Muốn chắc hơn, hãy thêm ảnh dời ngẫu nhiên vào tập train.

### Residual connection trong mạng 40 lớp

```python no-run title="Mạng 40 lớp, có và không có nhánh tắt"
import torch
from sklearn.datasets import load_digits
from torch import nn


class Block(nn.Module):
    """Hai lớp convolution, cộng đầu vào nếu residual=True."""

    def __init__(self, channels: int, residual: bool) -> None:
        super().__init__()
        self.residual = residual
        self.body = nn.Sequential(
            nn.BatchNorm2d(channels), nn.ReLU(),
            nn.Conv2d(channels, channels, 3, padding=1, bias=False),
            nn.BatchNorm2d(channels), nn.ReLU(),
            nn.Conv2d(channels, channels, 3, padding=1, bias=False))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        out = self.body(x)
        return x + out if self.residual else out  # công thức (5)


X, y = load_digits(return_X_y=True)
x = torch.tensor(X / 16, dtype=torch.float32).reshape(-1, 1, 8, 8)
y = torch.tensor(y)
for residual in (False, True):
    torch.manual_seed(0)
    model = nn.Sequential(
        nn.Conv2d(1, 16, 3, padding=1),
        *(Block(16, residual) for _ in range(20)),  # 40 lớp
        nn.BatchNorm2d(16), nn.ReLU(),
        nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(16, 10))
    optimizer = torch.optim.SGD(model.parameters(), lr=0.05, momentum=0.9)
    losses = []
    for _ in range(300):
        batch = torch.randint(0, len(x), (64,))
        loss = nn.functional.cross_entropy(model(x[batch]), y[batch])
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
        losses.append(loss.item())
    late = sum(losses[-20:]) / 20  # trung bình 20 bước cuối
    print(f"residual={residual!s:5s}: loss bước đầu {losses[0]:.2f}, "
          f"cuối {late:.3f}")
```

```output
residual=False: loss bước đầu 2.34, cuối 1.330
residual=True : loss bước đầu 2.34, cuối 0.017
```

Hai mạng có cùng số tham số, cùng dữ liệu, chỉ khác một phép cộng. Và đây là loss trên tập **train**: mạng không có đường tắt kém hơn vì khó huấn luyện, không phải vì học vẹt.

Số của bạn sẽ khác đôi chút, vì mạng sâu khuếch đại cả sai số làm tròn. Khoảng cách giữa hai dòng thì không đổi: mình chạy lại với 8 seed khác, không có đường tắt thì loss cuối dao động từ 0,6 tới 1,7, còn có đường tắt thì lần nào cũng dưới 0,05.

### Ép mỏng rồi mới soi

```python title="Khối eo thon tiết kiệm bao nhiêu?"
def tham_so(vao: int, ra: int, k: int) -> int:
    return vao * ra * k * k  # công thức (3), bỏ qua bias


thang = tham_so(256, 256, 3)
eo = tham_so(256, 64, 1) + tham_so(64, 64, 3) + tham_so(64, 256, 1)
print(f"một lớp 3 x 3:  {thang:7,} trọng số")
print(f"ba lớp eo thon: {eo:7,} trọng số, ít hơn {thang / eo:.1f} lần")
print(f"mỗi ảnh 14 x 14: {thang * 14**2 / 1e6:.0f} triệu phép nhân "
      f"xuống {eo * 14**2 / 1e6:.0f} triệu")
```

```output
một lớp 3 x 3:  589,824 trọng số
ba lớp eo thon:  69,632 trọng số, ít hơn 8.5 lần
mỗi ảnh 14 x 14: 116 triệu phép nhân xuống 14 triệu
```

Số phép nhân giảm theo đúng tỉ lệ, vì mỗi trọng số được dùng lại ở cả $14 \times 14 = 196$ vị trí.

### Chín mạng trong một bảng

Thư viện `torchvision` đi kèm bảng thông tin của từng mạng, đọc được mà không cần tải trọng số nào:

```python no-run title="Tham số, phép nhân và độ chính xác"
from torchvision.models import get_model_weights

MANG = [("alexnet", 2012), ("vgg16", 2014), ("googlenet", 2014),
        ("resnet18", 2015), ("resnet50", 2015), ("mobilenet_v2", 2018),
        ("efficientnet_b0", 2019), ("vit_b_16", 2020),
        ("convnext_tiny", 2022)]


def dung(tin: dict) -> float:
    return tin["_metrics"]["ImageNet-1K"]["acc@1"]


print("mạng              năm  triệu tham số  tỉ phép nhân  đúng")
for ten, nam in MANG:
    # Chỉ đọc bảng thông tin đi kèm thư viện, không tải trọng số
    tin = get_model_weights(ten).IMAGENET1K_V1.meta
    print(f"{ten:<16} {nam} {tin['num_params'] / 1e6:12.1f}"
          f" {tin['_ops']:13.1f} {dung(tin):8.1f}%")

moi = get_model_weights("resnet50").IMAGENET1K_V2.meta
print(f"resnet50 năm 2015, công thức huấn luyện mới: {dung(moi):.1f}%")
```

```output
mạng              năm  triệu tham số  tỉ phép nhân  đúng
alexnet          2012         61.1           0.7     56.5%
vgg16            2014        138.4          15.5     71.6%
googlenet        2014          6.6           1.5     69.8%
resnet18         2015         11.7           1.8     69.8%
resnet50         2015         25.6           4.1     76.1%
mobilenet_v2     2018          3.5           0.3     71.9%
efficientnet_b0  2019          5.3           0.4     77.7%
vit_b_16         2020         86.6          17.6     81.1%
convnext_tiny    2022         28.6           4.5     82.5%
resnet50 năm 2015, công thức huấn luyện mới: 80.9%
```

Dòng cuối đáng để ngẫm nhất. Vẫn đúng ResNet-50 của năm 2015, không thêm một tham số nào, chỉ đổi *cách huấn luyện*: học lâu hơn, thêm label smoothing, mixup và trung bình trọng số của [bài trước](/lesson/huan-luyen-mang-sau). Độ chính xác tăng từ 76,1% lên 80,9%, bằng ba phần tư khoảng cách giữa ResNet-18 và ResNet-50. Vì vậy khi đọc "kiến trúc mới của chúng tôi hơn 3 điểm", hãy hỏi thêm: mô hình cũ có được huấn luyện bằng cùng công thức không?

### Transfer learning với 50 ảnh có nhãn

Ta mô phỏng ở cỡ nhỏ, không cần tải gì, với hai tình huống. Cả hai chỉ có 50 ảnh có nhãn cho việc mới:

- **Nguồn hẹp:** học trước trên chữ số 0 tới 4, rồi chuyển sang nhận 5 tới 9.
- **Nguồn rộng:** học trước trên cả mười chữ số, rồi chuyển sang ảnh từ một camera mới, nhạt và nhiễu hơn.

```python no-run title="Từ đầu, đóng băng và fine-tuning"
import copy

import torch
from sklearn.datasets import load_digits
from torch import nn

X, y = load_digits(return_X_y=True)
x = torch.tensor(X / 16, dtype=torch.float32).reshape(-1, 1, 8, 8)
y = torch.tensor(y)


def backbone() -> nn.Module:
    """Phần trích đặc trưng, đầu ra (B, 64)."""
    return nn.Sequential(
        nn.Conv2d(1, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
        nn.Conv2d(32, 64, 3, padding=1), nn.ReLU(),
        nn.AdaptiveMaxPool2d(1), nn.Flatten())


def fit(body: nn.Module, x: torch.Tensor, y: torch.Tensor,
        body_lr: float) -> nn.Module:
    """Gắn lớp cuối mới rồi học. body_lr = 0: đóng băng phần thân."""
    head = nn.Linear(64, int(y.max()) + 1)
    for p in body.parameters():
        p.requires_grad_(body_lr > 0)
    groups = [{"params": head.parameters(), "lr": 3e-3}]
    if body_lr > 0:
        groups.append({"params": body.parameters(), "lr": body_lr})
    optimizer = torch.optim.Adam(groups)
    for _ in range(300):
        batch = torch.randint(0, len(x), (32,))
        logits = head(body(x[batch]))
        loss = nn.functional.cross_entropy(logits, y[batch])
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
    return nn.Sequential(body, head)


def compare(source: tuple, target: tuple, shots: int) -> list[float]:
    """Accuracy khi học từ đầu, đóng băng và fine-tuning."""
    pretrained = backbone()
    fit(pretrained, *source, 3e-3)
    new_x, new_y = target
    order = torch.randperm(len(new_y))
    few = torch.cat([order[new_y[order] == k][:shots]
                     for k in new_y.unique()])
    rest = torch.ones(len(new_y), dtype=torch.bool)
    rest[few] = False  # phần còn lại dùng để kiểm tra
    scores = []
    for start, body_lr in ((backbone(), 3e-3), (pretrained, 0.0),
                           (pretrained, 1e-3)):
        model = fit(copy.deepcopy(start), new_x[few], new_y[few], body_lr)
        with torch.no_grad():
            hit = model(new_x[rest]).argmax(1) == new_y[rest]
        scores.append(hit.float().mean().item())
    return scores


narrow, broad = [], []
for seed in range(5):
    torch.manual_seed(seed)
    small = y < 5  # nguồn hẹp: chỉ biết 0..4, đích là 5..9
    narrow.append(compare((x[small], y[small]),
                          (x[~small], y[~small] - 5), shots=10))
    half = torch.randperm(len(y)) < 900  # hai nửa không trùng ảnh
    new_camera = 0.5 * x + 0.3 * torch.rand_like(x)  # nhạt và nhiễu
    broad.append(compare((x[half], y[half]),
                         (new_camera[~half], y[~half]), shots=5))
print("nguồn              từ đầu   đóng băng   fine-tuning")
for name, runs in (("hẹp, lớp khác", narrow), ("rộng, camera mới", broad)):
    a, b, c = torch.tensor(runs).mean(dim=0).tolist()
    print(f"{name:18s} {a:.3f}    {b:.3f}       {c:.3f}")
```

```output
nguồn              từ đầu   đóng băng   fine-tuning
hẹp, lớp khác      0.956    0.882       0.951
rộng, camera mới   0.804    0.901       0.870
```

Học trước **không phải lúc nào cũng có lợi**. Khi nguồn chỉ có năm lớp, những gì học được quá chuyên biệt, đóng băng chúng thua cả học từ đầu. Khi nguồn bao quát hơn việc mới thì học trước thắng rõ. ImageNet có ích chính vì nó rất rộng. Hãy luôn giữ một mô hình học từ đầu để so.

Với mạng thật, phần thân đến từ thư viện như `torchvision` hay `timm`, các bước còn lại giống hệt.

## Bẫy thường gặp trong production

### Xử lý ảnh lúc dùng khác lúc học

Đây là lý do hàng đầu khiến mô hình ảnh ngon trên notebook mà tệ trên server, và không có lỗi nào được báo:

- **Thứ tự kênh.** OpenCV đọc ảnh theo xanh dương, xanh lá, đỏ. Pillow đọc theo đỏ, xanh lá, xanh dương.
- **Thang giá trị.** Mạng học với số từ 0 tới 1 nhưng server gửi 0 tới 255.
- **Trung bình và độ lệch chuẩn.** Mạng học trước cần đúng bộ số đi kèm trọng số của nó.
- **Cách thu nhỏ ảnh.** Hai thư viện dùng hai cách khác nhau.

Hãy đóng gói phần xử lý ảnh cùng mô hình, và viết một test: cùng một file ảnh đi qua hai đường phải cho tensor giống nhau.

### Nhầm trục khi chuyển ảnh sang tensor

```python title="reshape không phải là đổi trục"
import numpy as np

image = np.zeros((4, 6, 3), dtype=np.uint8)  # (H, W, C) như Pillow
image[..., 0] = 200  # ảnh đỏ thuần
wrong = image.reshape(3, 4, 6)  # đúng shape, sai nội dung
right = image.transpose(2, 0, 1)  # (C, H, W)
print("shape giống nhau:", wrong.shape == right.shape)
print("reshape,   trung bình từng kênh:", wrong.mean((1, 2)).round(1))
print("transpose, trung bình từng kênh:", right.mean((1, 2)).round(1))
```

```output
shape giống nhau: True
reshape,   trung bình từng kênh: [66.7 66.7 66.7]
transpose, trung bình từng kênh: [200.   0.   0.]
```

`reshape` chỉ đọc lại dải bộ nhớ theo shape mới, như đã thấy ở [bài NumPy](/lesson/numpy-va-vectorization). Các kênh bị trộn vào nhau, mà mạng vẫn chạy và vẫn học được chút ít. Hãy dùng `transpose` hoặc `permute`, và **vẽ ảnh ra xem** ngay trước khi đưa vào mô hình.

### Augmentation làm sai nhãn

**Data augmentation** tạo thêm mẫu bằng cách lật, xoay, cắt, đổi màu. Nó chỉ đúng khi nhãn không đổi theo. Xoay ngược số 6 thì thành số 9. Lật ngang thì biển rẽ trái thành biển rẽ phải. Đổi màu mạnh thì hết biết trái cây chín hay chưa. Với mỗi kiểu, hãy tự hỏi: người nhìn vào có còn gán nhãn cũ không? Và chỉ làm với tập train.

### Batch norm vẫn trôi dù đã đóng băng

```python no-run title="requires_grad=False chưa đủ"
import torch
from torch import nn

torch.manual_seed(0)
body = nn.Sequential(nn.Conv2d(3, 4, 3), nn.BatchNorm2d(4))
for p in body.parameters():
    p.requires_grad_(False)  # tưởng là đã đóng băng

x = torch.randn(16, 3, 8, 8) * 2 + 1  # dữ liệu mới, thống kê khác
for mode in ("train", "eval"):
    body.train(mode == "train")
    before = body[1].running_mean.clone()
    body(x)
    changed = not torch.equal(before, body[1].running_mean)
    print(f"{mode:5s}: trung bình trượt thay đổi: {changed}")
```

```output
train: trung bình trượt thay đổi: True
eval : trung bình trượt thay đổi: False
```

Trung bình trong "sổ ghi" của [batch norm](/lesson/huan-luyen-mang-sau) không phải là tham số, nên nó vẫn được cập nhật mỗi khi mô hình ở chế độ `train()`. Phần thân tưởng đã đóng băng vẫn thay đổi dần. Hãy gọi `body.eval()` **sau** `model.train()` ở đầu mỗi epoch.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "shape-lop-tuyen-tinh",
    "prompt": "Ảnh $3 \\times 64 \\times 64$ đi qua conv ($k=3, p=1, s=1$, 32 kênh), max pool 2, conv ($k=3, p=1, s=2$, 64 kênh), rồi `Flatten`. Lớp `nn.Linear` kế tiếp cần bao nhiêu đầu vào?",
    "options": [
      { "text": "$64 \\cdot 32 \\cdot 32 = 65536$", "explanation": "Mới tính một lần giảm kích thước. Lớp convolution thứ hai có stride 2 nữa." },
      { "text": "$64 \\cdot 16 \\cdot 16 = 16384$", "explanation": "Đúng. Convolution đầu giữ 64, pooling còn 32, convolution stride 2 cho $\\lfloor (32 + 2 - 3)/2 \\rfloor + 1 = 16$. Nhân với 64 kênh.", "correct": true },
      { "text": "$64 \\cdot 15 \\cdot 15 = 14400$", "explanation": "Đây là kết quả khi quên padding ở lớp stride 2." },
      { "text": "64, vì có 64 kênh", "explanation": "Chỉ đúng nếu có global pooling trước `Flatten`." }
    ]
  },
  {
    "id": "sau-hon-train-te-hon",
    "prompt": "CNN 18 lớp đúng 94% trên tập train. Thêm cho đủ 50 lớp cùng kiểu, có batch norm, không có đường tắt: tập train còn 88%, validation cũng giảm. Kết luận nào đúng?",
    "options": [
      { "text": "Mạng 50 lớp học vẹt vì quá nhiều tham số, cần thêm dropout", "explanation": "Học vẹt làm điểm train **tăng**. Ở đây chính điểm train giảm." },
      { "text": "Mạng 50 lớp diễn tả được ít thứ hơn, nên quay lại 18 lớp", "explanation": "Ngược lại, nó làm được mọi thứ mạng 18 lớp làm, nếu các lớp thừa chịu cho tín hiệu đi thẳng qua." },
      { "text": "Mạng sâu khó huấn luyện hơn. Hãy thêm residual connection", "explanation": "Đúng. Thêm lớp mà train kém đi chính là chuyện ResNet chữa.", "correct": true }
    ]
  },
  {
    "id": "anh-lon-vat-lon",
    "prompt": "Mạng gồm 5 lớp convolution $3 \\times 3$ stride 1, rồi global pooling, dùng để phân loại ảnh $512 \\times 512$ theo hình dáng của vật chiếm nửa ảnh. Kết quả kém, trong khi hoa văn bề mặt thì phân biệt tốt. Vì sao?",
    "options": [
      { "text": "Mỗi ô chỉ nhìn được 11 điểm ảnh, nên không ô nào thấy được hình dáng tổng thể", "explanation": "Đúng. $1 + 5 \\cdot 2 = 11$. Hoa văn nằm gọn trong 11 điểm, còn hình dáng thì không. Thêm stride hoặc pooling để tầm nhìn rộng nhanh hơn.", "correct": true },
      { "text": "Quá ít tham số, tăng số kênh ở mỗi lớp thì mạng mới nhớ được nhiều hình dáng", "explanation": "Thêm kênh giúp dò nhiều loại mẫu hơn, nhưng mỗi mẫu vẫn chỉ rộng 11 điểm." },
      { "text": "Global pooling chỉ chạy đúng với ảnh vuông nhỏ, còn $512 \\times 512$ là quá lớn", "explanation": "Lớp này nhận mọi kích thước." }
    ]
  },
  {
    "id": "server-kem-hon",
    "prompt": "Mô hình đúng 95% trên tập test. Trên server, cùng những ảnh đó chỉ còn 71%, log không có lỗi nào. Kiểm tra gì trước?",
    "options": [
      { "text": "Gom thêm ảnh lấy từ server rồi huấn luyện lại cho quen với môi trường thật", "explanation": "Đây vẫn là **cùng** những ảnh đó. Khác biệt nằm ở đường đi của ảnh tới mô hình." },
      { "text": "So tensor đầu vào của cùng một ảnh ở hai nơi, và xem đã gọi `eval()` chưa", "explanation": "Đúng. Thứ tự kênh, thang giá trị hay cách thu nhỏ khác nhau đều làm điểm tụt mà không báo lỗi.", "correct": true },
      { "text": "Đổi sang mạng lớn hơn, vì 95% trên tập test vẫn chưa đủ để chạy thật", "explanation": "Mạng hiện tại đã đúng 95% với chính những ảnh này." }
    ]
  }
]
```

### Bài tập

Các mạng cho điện thoại thay convolution thường bằng **depthwise separable convolution**, gồm hai bước:

1. **Depthwise:** mỗi kênh vào có một kernel $k \times k$ riêng và chỉ nhìn kênh đó.
2. **Pointwise:** một convolution $1 \times 1$ trộn các kênh lại.

- $\mathbf{X}$: $(C_{\mathrm{in}} \times H \times W)$. $\mathbf{D}$: $(C_{\mathrm{in}} \times k \times k)$. $\mathbf{Q}$: $(C_{\mathrm{out}} \times C_{\mathrm{in}})$. Bỏ qua bias.

Viết `separable(X, D, Q)` bằng NumPy với padding giữ nguyên kích thước. Chứng minh rằng nó là trường hợp đặc biệt của (1) bằng cách tìm $\mathbf{W}$ tương đương, kiểm chứng bằng số, rồi tính tỉ lệ tham số khi $C_{\mathrm{in}} = 128$, $C_{\mathrm{out}} = 256$, $k = 3$.

Hai hàm NumPy giúp viết gọn:

- `sliding_window_view(X, (k, k), axis=(1, 2))` trả về mọi ô cửa sổ $k \times k$ cùng lúc, khỏi viết vòng lặp.
- `np.einsum("ij,jk->ik", A, B)` là phép nhân ma trận viết bằng chữ: đặt tên cho từng trục, trục nào **không** có mặt sau mũi tên thì được cộng dồn.

````solution title="Lời giải"
Viết cả hai bước thành một công thức:

$$
\begin{aligned}
Y_{c,i,j} &= \sum_{c'} Q_{c,c'} \sum_{u,v} D_{c',u,v}\, X_{c',\,i+u,\,j+v} \\[1.4em]
&= \sum_{c'}\sum_{u,v} \underbrace{Q_{c,c'}\, D_{c',u,v}}_{W_{c,c',u,v}}\, X_{c',\,i+u,\,j+v}
\end{aligned}
$$

- $\mathbf{Y}$: $(C_{\text{out}} \times H \times W)$. $\mathbf{W}$: $(C_{\text{out}} \times C_{\text{in}} \times k \times k)$.

Đây là convolution thường với kernel bị ép thành dạng tích. Mọi kernel đầu ra dùng chung $C_{\text{in}}$ mẫu không gian, chỉ khác hệ số trộn. Số tham số giảm từ $C_{\text{out}} C_{\text{in}} k^2$ xuống $C_{\text{in}} k^2 + C_{\text{out}} C_{\text{in}}$, tức còn $1/C_{\text{out}} + 1/k^2$ lần.

```python title="Depthwise separable convolution"
import numpy as np
from numpy.lib.stride_tricks import sliding_window_view


def windows(X: np.ndarray, k: int) -> np.ndarray:
    """Mọi mảnh k x k, padding giữ nguyên cỡ: (C, H, W, k, k)."""
    p = k // 2
    padded = np.pad(X, ((0, 0), (p, p), (p, p)))
    return sliding_window_view(padded, (k, k), axis=(1, 2))


def conv(X: np.ndarray, W: np.ndarray) -> np.ndarray:
    """Công thức (1) không bias. W: (C_out, C_in, k, k)."""
    return np.einsum("ocuv,chwuv->ohw", W, windows(X, W.shape[-1]))


def separable(X: np.ndarray, D: np.ndarray, Q: np.ndarray) -> np.ndarray:
    """D: (C_in, k, k), Q: (C_out, C_in)."""
    depth = np.einsum("cuv,chwuv->chw", D, windows(X, D.shape[-1]))
    return np.einsum("oc,chw->ohw", Q, depth)  # trộn kênh


rng = np.random.default_rng(0)
X = rng.normal(size=(4, 10, 12))
D, Q = rng.normal(size=(4, 3, 3)), rng.normal(size=(6, 4))
W = np.einsum("oc,cuv->ocuv", Q, D)  # kernel tương đương
Y = separable(X, D, Q)
print("shape:", Y.shape, "| khớp conv thường:", np.allclose(Y, conv(X, W)))

c_in, c_out, k = 128, 256, 3
full, light = c_out * c_in * k**2, c_in * k**2 + c_out * c_in
print(f"tham số: {full} -> {light}, còn {light / full:.1%}")
```

```output
shape: (6, 10, 12) | khớp conv thường: True
tham số: 294912 -> 33920, còn 11.5%
```

Số phép nhân giảm theo cùng tỉ lệ, vì cả hai đều trượt qua cùng số vị trí. Cái giá là khả năng biểu diễn thấp hơn, thường được bù bằng nhiều lớp hoặc nhiều kênh hơn. Trong PyTorch, bước depthwise là `nn.Conv2d(c, c, k, padding=k // 2, groups=c)`.
````

Luyện thêm:

- Viết code có máy chấm: [tính kích thước mạng](/practice/tinh-kich-thuoc-mang), [convolution 2D](/practice/conv2d), [max pooling](/practice/max-pool), [IoU và NMS](/practice/iou-nms) cho bài toán tìm vật trong ảnh.
- [Bộ đề mạng nơ-ron](/problems/mang-neural): tính shape, số tham số và receptive field.

Ảnh có kích thước cố định. Câu chữ, âm thanh và chuỗi giao dịch thì dài ngắn tùy ý, và đổi thứ tự là đổi nghĩa. Đó là chuyện của bài [mô hình chuỗi](/lesson/mo-hinh-chuoi-rnn-lstm).
