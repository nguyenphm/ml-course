## Trực giác

Một bãi giữ xe lắp camera ở cổng, muốn biết trong bãi đang có bao nhiêu xe máy, xe đạp. Mô hình [phân loại ảnh](/lesson/mang-tich-chap-cnn) chỉ trả lời được "đây là ảnh bãi xe". Đúng, nhưng vô dụng. Bạn cần một danh sách: *xe máy ở chỗ này, xe đạp ở chỗ kia*, mỗi thứ kèm một cái khung.

Cách ngây thơ là cắt ảnh thành hàng nghìn mảnh to nhỏ khác nhau rồi phân loại từng mảnh. Đúng về nguyên tắc, nhưng chậm khủng khiếp. Ý tưởng làm nên **YOLO** (you only look once) là: *chỉ nhìn một lần*. Chia ảnh thành một tấm lưới, mỗi ô lưới tự trả lời ba câu cùng lúc: "có tâm của vật nào rơi vào ô tôi không?", "khung của nó to chừng nào?", "nó là gì?".

Nếu khung chữ nhật vẫn còn quá thô, ví dụ cần đo đúng diện tích vết nứt hay khối u, thì phải tô từng điểm ảnh. Đó là **phân vùng** (segmentation), và kiến trúc kinh điển cho việc này là **U-Net**.

Bài này dựng cả hai ở cỡ tí hon, đủ nhỏ để học xong trong một phút trên CPU, rồi mới dùng tới YOLO thật.

```video
{
  "title": "AI Talk Việt | Ep15 –Tại Sao YOLO Vẫn Là Vua Object Detection Sau Hơn 10 Phiên Bản?",
  "source": "AI Talk Việt",
  "youtubeId": "V-DWnk7276I",
  "searchQuery": "AI Talk Việt AI Talk Việt Ep15 Tại Sao YOLO Vẫn Là Vua Object Detection Sau Hơn 10 Phiên Bản",
  "length": "13:43",
  "lang": "vi",
  "note": "Vì sao sau hơn mười phiên bản, YOLO vẫn được dùng nhiều nhất."
}
```

## Nền tảng toán học

### Mỗi ô lưới viết ra mấy con số?

Phần thân CNN thu nhỏ ảnh đi $s$ lần, nên ảnh $64 \times 64$ với $s = 8$ còn tấm lưới $8 \times 8$. Ở ô hàng $i$ cột $j$, mạng viết ra $5 + C$ số: $t_o, t_x, t_y, t_w, t_h$ và $C$ điểm cho $C$ loại. Đổi chúng thành khung như sau:

$$
\begin{aligned}
c_x &= (j + \sigma(t_x))\, s, & c_y &= (i + \sigma(t_y))\, s \\[0.6em]
w &= a\, e^{t_w}, & h &= a\, e^{t_h}
\end{aligned}
\tag{1}
$$

- $\sigma(t_o)$: khả năng ô này chứa tâm của một vật. $(c_x, c_y)$: tâm khung, tính bằng điểm ảnh. $w, h$: bề rộng và chiều cao.
- $s$: mỗi ô rộng mấy điểm ảnh. $a$: cỡ khung quen thuộc, chọn trước. Hàm $\sigma$ giữ tâm khung nằm trong đúng ô của nó.
- Đầu ra cả mẻ ảnh: $(B \times (5 + C) \times G \times G)$, với $G$ là số ô mỗi chiều.

Dùng $e^{t}$ cho bề rộng thì khung luôn dương, và sai "gấp đôi" hay "một nửa" bị phạt ngang nhau.

Công thức trên chỉ có một cỡ khung $a$. Các mô hình như YOLOv3 hay Faster R-CNN đặt sẵn **vài** khung mẫu ở mỗi ô, khung đứng cho người, khung nằm cho xe. Chúng gọi là **anchor box**, và mỗi khung mẫu có bộ $5 + C$ số riêng. Nhiều bản mới, chẳng hạn YOLOv8, bỏ hẳn khung mẫu mà đoán thẳng khoảng cách từ một điểm tới bốn cạnh. Cách đó gọi là **anchor-free**, đỡ được việc chọn cỡ khung bằng tay.

### Học từ tấm lưới gần như trống

Ảnh có 2 vật thì chỉ 2 trong 64 ô có việc để làm. Nếu cộng loss của mọi ô như nhau, 62 ô trống sẽ át tiếng 2 ô kia, và mạng học được cách trả lời "không có gì" cho mọi nơi. Hai cách chữa: nhân trọng số lớn hơn cho ô có vật, hoặc dùng **focal loss**, tự giảm trọng số của những ô đã trả lời quá dễ:

$$
\mathrm{FL}(p_t) = -(1 - p_t)^{\gamma} \log p_t
\tag{2}
$$

- $p_t$: xác suất mạng gán cho đáp án đúng của ô đó. $\gamma$: thường là 2. Ô trống mà mạng đã chắc 99% chỉ còn nặng $0{,}01^2$ so với cross-entropy thường.

Loss đầy đủ là tổng của ba phần: có vật hay không (mọi ô), khung lệch bao nhiêu (chỉ ô có vật), loại gì (chỉ ô có vật).

### Chấm một danh sách khung thế nào?

Mạng đưa ra một danh sách khung, mỗi khung có một điểm tự tin. Xếp theo điểm từ cao xuống, rồi xét từng khung: nó **đúng** nếu chồng lên một vật thật *cùng loại* với [IoU](/lesson/mang-tich-chap-cnn) từ 0,5 trở lên, và vật đó **chưa bị khung nào nhận trước**. Hai khung cùng chỉ một con mèo thì khung thứ hai tính là sai.

Đi tới đâu ta tính precision và recall tới đó. Được một đường cong đi từ góc trên bên trái xuống. **Average precision** (AP) là diện tích dưới đường đó:

$$
\mathrm{AP} = \int_0^1 p(r)\, dr \approx \sum_{k} (r_k - r_{k-1})\, p_k
\tag{3}
$$

- $r_k, p_k$: recall và precision sau khi xét $k$ khung đầu tiên. Trước khi tính, mỗi $p_k$ được thay bằng precision lớn nhất từ chỗ đó trở về sau, để đường cong hết răng cưa.

**mAP** là trung bình AP của mọi loại. "mAP@0.5" dùng ngưỡng IoU 0,5. Bảng xếp hạng COCO khó hơn: lấy trung bình của 10 ngưỡng, từ 0,5 tới 0,95.

### Các họ mô hình

| Họ | Cách làm | Hợp khi nào |
|---|---|---|
| Hai bước (Faster R-CNN) | Đề xuất vài trăm vùng, rồi xét kỹ từng vùng | Cần chính xác, không vội |
| Một bước (YOLO, SSD, RetinaNet) | Dự đoán thẳng trên lưới | Chạy theo thời gian thực |
| DETR | Transformer viết ra một tập khung, ghép một đối một với đáp án | Muốn bỏ hẳn bước dọn khung trùng |

[NMS](/practice/iou-nms) là bước dọn khung trùng bạn đã biết. Nó có một điểm yếu: hai người đứng sát nhau dễ bị gộp làm một. DETR và các bản YOLO mới được huấn luyện để mỗi vật chỉ có một khung, nên không cần bước này nữa.

### U-Net: đi xuống để hiểu, đi lên để tô

Phân vùng cần hai thứ trái ngược nhau. Muốn biết *cái gì* thì phải nhìn rộng, tức là thu nhỏ ảnh nhiều lần. Muốn biết *chính xác ở đâu* thì phải giữ độ phân giải. **U-Net** có hai nhánh hình chữ U:

- Nhánh xuống: convolution và pooling, ảnh nhỏ dần còn số kênh tăng dần.
- Nhánh lên: phóng to trở lại bằng cỡ ban đầu.
- **Đường tắt** ngang: chép feature map của nhánh xuống sang nhánh lên ở cùng độ phân giải, nối thêm vào chiều kênh. Nhờ nó, nét mảnh không bị mất khi ảnh bị thu nhỏ.

Nền thường chiếm đa số điểm ảnh, nên "đúng 95% số điểm ảnh" có khi chỉ là tô tất cả thành nền. Vì vậy người ta dùng **Dice**:

$$
\mathrm{Dice}(A, B) = \frac{2 \lvert A \cap B \rvert}{\lvert A \rvert + \lvert B \rvert}
\tag{4}
$$

- $A$, $B$: tập điểm ảnh máy tô và tập điểm ảnh đúng. $\lvert \cdot \rvert$: số điểm ảnh. Dice bằng 1 khi trùng khít, bằng 0 khi không chạm nhau.

Dice chính là [điểm F1](/lesson/overfitting-va-danh-gia-mo-hinh) tính trên điểm ảnh. Có người dùng luôn $1 - \mathrm{Dice}$ làm loss, bằng cách thay các tập hợp bằng xác suất.

Ba kiểu phân vùng hay gặp: **ngữ nghĩa** (mọi con bò cùng một màu), **từng cá thể** (mỗi con bò một màu), và **toàn cảnh** (gộp cả hai). Gần đây còn có mô hình phân vùng theo gợi ý như SAM: bạn bấm vào một điểm, nó tô trọn vật ở điểm đó, dù chưa từng học tên của vật ấy.

### Mask R-CNN: tìm khung trước, rồi tô trong khung

U-Net tô theo *loại*, nên hai con bò đứng sát nhau dính thành một mảng. Muốn đếm bò thì phải tách từng con. **Mask R-CNN** làm chuyện đó rất tự nhiên: lấy Faster R-CNN, vốn đã tìm được khung cho từng con, rồi gắn thêm một nhánh nhỏ. Nhánh này nhận phần đặc trưng nằm trong mỗi khung và tô ra một tấm mặt nạ $28 \times 28$, sau đó phóng to lên cho vừa khung. Mỗi khung có ba thứ đầu ra: tên lớp, bốn cạnh, và tấm mặt nạ.

Có một chi tiết nhỏ mà quyết định chất lượng. Bản đồ đặc trưng nhỏ hơn ảnh 16 hay 32 lần, nên cạnh khung ở pixel 130 rơi vào ô thứ $130 / 32 = 4{,}06$. Cách cũ làm tròn thành 4. Làm tròn nửa ô trên bản đồ là lệch 16 pixel trên ảnh thật: với việc *tìm khung* thì không sao, với việc *tô mép* thì hỏng. **RoIAlign** không làm tròn, mà lấy giá trị tại đúng vị trí lẻ bằng cách pha trộn bốn ô xung quanh theo khoảng cách. Chỉ sửa một bước đó, độ chính xác của mặt nạ đã tăng lên rõ rệt.

| Cần gì | Dùng gì |
|---|---|
| Diện tích đường, ruộng, khối u, không cần đếm | phân vùng ngữ nghĩa: U-Net, DeepLab |
| Đếm và đo từng vật | phân vùng từng cá thể: Mask R-CNN, YOLO bản có mặt nạ |
| Xe tự lái: vừa cần từng người, vừa cần đường và trời | phân vùng toàn cảnh: Mask2Former |
| Cắt nhanh một vật bất kỳ khi chưa có nhãn | SAM, rồi người sửa lại |

### Những bài toán họ hàng

Biết tìm khung và biết tô là đã có đủ đồ nghề để hiểu các bài toán bên cạnh:

| Bài toán | Đầu ra | Ví dụ |
|---|---|---|
| Theo dõi vật (tracking) | mỗi vật một số hiệu, giữ nguyên qua các khung hình | đếm xe qua ngã tư |
| Ước lượng tư thế (pose estimation) | tọa độ các khớp như vai, khuỷu, gối | chấm động tác tập gym |
| Đọc chữ trong ảnh (OCR) | khung quanh từng dòng, rồi chuỗi ký tự trong khung | nhập liệu từ hóa đơn |
| Dòng chuyển động (optical flow) | mỗi điểm ảnh dịch đi hướng nào, bao xa | chống rung video |
| Độ sâu (depth estimation) | mỗi điểm ảnh cách máy bao xa | robot tránh vật cản |

Hai dòng cuối là bài toán "mỗi điểm ảnh trả lời một hai con số", nên một mạng kiểu U-Net làm được ngay, chỉ đổi loss. Phần đọc chữ ở dòng ba thường dùng [CTC](/lesson/am-thanh-va-giong-noi), đúng thứ dùng cho giọng nói.

## Trực quan hóa và video

![Trái: ảnh nhiễu có ba chữ số, mô hình vẽ ba khung và đọc là số 4 với điểm 0,99, số 3 với điểm 0,98 và số 8 với điểm 0,41. Giữa: đường precision theo recall khi tìm số 8 trong 400 ảnh, giữ ở 100% tới khi recall khoảng 70%, sau đó tụt dần, diện tích dưới đường là 96%. Phải: một ảnh nhiễu có số chẵn và số lẻ dính nhau, đáp án tô hai màu, mặt nạ của mạng không có đường tắt bị dày và mất chi tiết, mặt nạ của mạng có đường tắt sát đáp án hơn.](images/phat-hien-vat-the.svg)

Trái và giữa là kết quả của mô hình YOLO thu nhỏ bạn sẽ huấn luyện ở phần code. Phải là U-Net.

**Tự thử:**

1. Ở hình giữa, nếu bạn chỉ giữ những khung có điểm thật cao để precision đạt 100% thì bỏ sót khoảng bao nhiêu phần số 8?
2. Số 8 ở hình trái chỉ được 0,41 điểm. Nhìn ảnh, bạn đoán vì sao?
3. Một vật rộng 24 điểm ảnh, cỡ quen thuộc $a = 16$. Mạng phải viết ra $t_w$ bằng bao nhiêu?

````solution title="Đáp án phần Tự thử"
**Câu 1.** Khoảng 30%, vì precision bắt đầu tụt khi recall chừng 70%. Muốn tìm được nhiều hơn thì phải chấp nhận vài khung sai.

**Câu 2.** Chữ số này viết rất dày, hai vòng của số 8 gần như đặc, lại thêm nhiễu. Nhìn bằng mắt cũng dễ nhầm với số 1 hay số 5. Điểm thấp ở chỗ khó là dấu hiệu tốt: mô hình biết mình không chắc.

**Câu 3.** $t_w = \log(24 / 16) = \log 1{,}5 \approx 0{,}41$.
````

```video
{
  "title": "Let's Visualize How YOLO Works",
  "source": "AGI Lambda",
  "youtubeId": "BRS9bEP8rhA",
  "searchQuery": "AGI Lambda Let s Visualize How YOLO Works",
  "length": "6:01",
  "lang": "en",
  "note": "Hình động cho thấy mỗi ô lưới dự đoán cái gì."
}
```

```video
{
  "title": "What is Mean Average Precision (mAP)?",
  "source": "Roboflow",
  "youtubeId": "oqXDdxF_Wuw",
  "searchQuery": "Roboflow What is Mean Average Precision mAP",
  "length": "13:02",
  "lang": "en",
  "note": "mAP là gì, đi từ IoU tới đường precision-recall."
}
```

```video
{
  "title": "40. Kiến trúc U-Net: Giải thích chi tiết - [Convolutional Neural Networks]",
  "source": "namkuner",
  "youtubeId": "BAOLXZiVQs8",
  "searchQuery": "namkuner 40 Kiến trúc U-Net Giải thích chi tiết - Convolutional Neural Networks",
  "length": "7:44",
  "lang": "vi",
  "note": "Kiến trúc U-Net, giảng theo từng tầng."
}
```

```video
{
  "title": "The U-Net (actually) explained in 10 minutes",
  "source": "rupert ai",
  "youtubeId": "NhdzGfB1q74",
  "searchQuery": "rupert ai The U-Net actually explained in 10 minutes",
  "length": "10:31",
  "lang": "en",
  "note": "Vì sao U-Net có hình chữ U và đường tắt để làm gì."
}
```

```video
{
  "title": "Xây dựng ứng dụng AI đếm vật thể với YOLO của Ultralytics",
  "source": "Việt Nguyễn AI",
  "youtubeId": "plgWCxJ--tM",
  "searchQuery": "Việt Nguyễn AI Xây dựng ứng dụng AI đếm vật thể với YOLO của Ultralytics",
  "length": "19:17",
  "lang": "vi",
  "note": "Làm một ứng dụng đếm vật thể với thư viện của Ultralytics."
}
```

```video
{
  "title": "[CV] Bài 9: Mask R-CNN - RoIAlign & Phân đoạn Thực thể (Instance Segmentation)",
  "source": "Học AI Cùng Tài!",
  "youtubeId": "mHY4R35yLqo",
  "searchQuery": "Học AI Cùng Tài CV Bài 9 Mask R-CNN - RoIAlign Phân đoạn Thực thể Instance Segmentation",
  "length": "9:23",
  "lang": "vi",
  "note": "Mask R-CNN và RoIAlign: vì sao bỏ bước làm tròn lại quan trọng với việc tô mép."
}
```

```video
{
  "title": "Mask Region based Convolution Neural Networks - EXPLAINED!",
  "source": "CodeEmporium",
  "youtubeId": "4tkgOzQ9yyo",
  "searchQuery": "CodeEmporium Mask Region based Convolution Neural Networks - EXPLAINED",
  "length": "9:35",
  "lang": "en",
  "note": "Đi từ Faster R-CNN tới Mask R-CNN, xem nhánh mặt nạ được gắn vào đâu."
}
```

## Code thực hành

### AP tính tay

```python title="Bảy khung dự đoán, năm vật thật"
import numpy as np

# Ảnh nào, khung thật (x1, y1, x2, y2)
THAT = {"a": [(10, 10, 50, 50), (60, 10, 90, 60)],
        "b": [(20, 20, 70, 70)],
        "c": [(5, 5, 35, 45), (40, 40, 95, 95)]}
DOAN = [  # điểm tự tin, ảnh, khung
    (0.95, "a", (12, 8, 52, 48)), (0.90, "b", (22, 25, 72, 74)),
    (0.82, "a", (14, 12, 55, 56)),  # vẽ lại vật đã được nhận
    (0.75, "c", (42, 38, 90, 97)), (0.60, "b", (75, 5, 95, 30)),
    (0.55, "a", (61, 14, 92, 58)), (0.30, "c", (15, 15, 60, 60))]


def iou(a, b) -> float:
    rong = max(0, min(a[2], b[2]) - max(a[0], b[0]))
    cao = max(0, min(a[3], b[3]) - max(a[1], b[1]))
    dien_tich = [(k[2] - k[0]) * (k[3] - k[1]) for k in (a, b)]
    return rong * cao / (sum(dien_tich) - rong * cao)


def cham(doan, that, nguong: float) -> tuple[float, list[str]]:
    """Trả về AP theo công thức (3) và nhật ký từng khung."""
    da_nhan, dung, ghi = set(), [], []
    for diem, anh, khung in sorted(doan, reverse=True):
        con = [(iou(khung, k), i) for i, k in enumerate(that[anh])
               if (anh, i) not in da_nhan]
        tot, i = max(con, default=(0.0, -1))
        dung.append(tot >= nguong)
        if dung[-1]:
            da_nhan.add((anh, i))
        tp = sum(dung)
        ghi.append(f"điểm {diem:.2f} ảnh {anh}: IoU {tot:.2f} "
                   f"{'đúng' if dung[-1] else 'sai ':4s} precision "
                   f"{tp / len(dung):.2f} recall "
                   f"{tp / sum(map(len, that.values())):.2f}")
    dung = np.array(dung)
    p = dung.cumsum() / np.arange(1, len(dung) + 1)
    p = np.maximum.accumulate(p[::-1])[::-1]  # xóa răng cưa
    return (p * dung).sum() / sum(map(len, that.values())), ghi


ap, ghi = cham(DOAN, THAT, 0.5)
print("\n".join(ghi))
for nguong in (0.5, 0.75, 0.9):
    print(f"AP@{nguong}: {cham(DOAN, THAT, nguong)[0]:.2f}")
```

```output
điểm 0.95 ảnh a: IoU 0.82 đúng precision 1.00 recall 0.20
điểm 0.90 ảnh b: IoU 0.77 đúng precision 1.00 recall 0.40
điểm 0.82 ảnh a: IoU 0.00 sai  precision 0.67 recall 0.40
điểm 0.75 ảnh c: IoU 0.82 đúng precision 0.75 recall 0.60
điểm 0.60 ảnh b: IoU 0.00 sai  precision 0.60 recall 0.60
điểm 0.55 ảnh a: IoU 0.80 đúng precision 0.67 recall 0.80
điểm 0.30 ảnh c: IoU 0.23 sai  precision 0.57 recall 0.80
AP@0.5: 0.68
AP@0.75: 0.68
AP@0.9: 0.00
```

Khung điểm 0,82 vẽ khá chuẩn mà vẫn bị tính sai, vì vật đó đã có khung điểm 0,95 nhận rồi. Ngưỡng IoU càng khắt khe thì AP càng thấp, dù mô hình không hề thay đổi. Vì thế "mAP 60%" mà không nói ngưỡng thì không biết là giỏi hay dở.

### YOLO thu nhỏ, học trong một phút

Dữ liệu là ảnh $64 \times 64$ do mình ghép: vài chữ số viết tay to nhỏ khác nhau, đặt ngẫu nhiên trên nền nhiễu. Mạng phải tìm ra từng chữ số và đọc tên nó.

```python no-run title="Lưới 8 x 8, mỗi ô 15 con số"
import numpy as np
import torch
from sklearn.datasets import load_digits
from torch import nn
from torch.nn import functional as F

SO = load_digits()
rng = np.random.default_rng(0)
torch.manual_seed(0)
CANH, S, A = 64, 8, 16  # cạnh ảnh, cỡ ô lưới, cỡ khung quen thuộc
G = CANH // S


def cham_nhau(a, b) -> bool:
    return (max(a[0], b[0]) < min(a[2], b[2])
            and max(a[1], b[1]) < min(a[3], b[3]))


def ve(tu: int, den: int):
    """Một ảnh có 1 đến 4 chữ số không chồng nhau, kèm khung và nhãn."""
    anh, vat = np.zeros((CANH, CANH)), []
    for _ in range(rng.integers(1, 5)):
        i, k = rng.integers(tu, den), rng.integers(2, 4)  # phóng 2, 3 lần
        y, x = rng.integers(0, CANH - 8 * k, 2)
        khung = (x, y, x + 8 * k, y + 8 * k)
        if not any(cham_nhau(khung, v) for v, _ in vat):
            to = np.kron(SO.images[i] / 16, np.ones((k, k)))
            anh[y:y + 8 * k, x:x + 8 * k] = to
            vat.append((khung, SO.target[i]))
    return np.clip(anh + rng.normal(0, 0.15, anh.shape), 0, 1), vat


def lo(n: int, tu: int = 0, den: int = 1400):
    """Mẻ ảnh X (n, 1, 64, 64) và đáp án D (n, 6, 8, 8) theo (1)."""
    X, D, moi_vat = np.zeros((n, 1, CANH, CANH)), np.zeros((n, 6, G, G)), []
    for b in range(n):
        X[b, 0], vat = ve(tu, den)
        moi_vat.append(vat)
        for (x1, y1, x2, y2), loai in vat:
            cx, cy = (x1 + x2) / 2 / S, (y1 + y2) / 2 / S
            i, j = int(cy), int(cx)  # ô chứa tâm khung
            D[b, :, i, j] = (1, cx - j, cy - i, np.log((x2 - x1) / A),
                             np.log((y2 - y1) / A), loai)
    return (torch.tensor(X, dtype=torch.float32),
            torch.tensor(D, dtype=torch.float32), moi_vat)


def khoi(vao: int, ra: int, buoc: int = 1) -> nn.Module:
    return nn.Sequential(nn.Conv2d(vao, ra, 3, buoc, 1, bias=False),
                         nn.BatchNorm2d(ra), nn.ReLU())


mang = nn.Sequential(  # ba lần giảm một nửa: 64 -> 32 -> 16 -> 8
    khoi(1, 16), khoi(16, 32, 2), khoi(32, 32), khoi(32, 64, 2),
    khoi(64, 64), khoi(64, 128, 2), khoi(128, 128), khoi(128, 128),
    nn.Conv2d(128, 5 + 10, 1))


def loss(R: torch.Tensor, D: torch.Tensor) -> torch.Tensor:
    co_vat = D[:, 0]
    # Ô trống đông gấp 30 lần, nên ô có vật được nhân trọng số 5
    l_co = F.binary_cross_entropy_with_logits(
        R[:, 0], co_vat, pos_weight=torch.tensor(5.0))
    P = R.permute(0, 2, 3, 1)[co_vat.bool()]  # chỉ lấy ô có vật
    T = D.permute(0, 2, 3, 1)[co_vat.bool()]
    khung = torch.cat([P[:, 1:3].sigmoid(), P[:, 3:5]], dim=1)
    return (l_co + 5 * F.smooth_l1_loss(khung, T[:, 1:5])
            + F.cross_entropy(P[:, 5:], T[:, 5].long()))


BUOC = 500
toi_uu = torch.optim.AdamW(mang.parameters(), weight_decay=0.01)
lich = torch.optim.lr_scheduler.OneCycleLR(toi_uu, 3e-3, total_steps=BUOC)
for buoc in range(1, BUOC + 1):
    X, D, _ = lo(32)
    mat = loss(mang(X), D)
    toi_uu.zero_grad()
    mat.backward()
    toi_uu.step()
    lich.step()
    if buoc in (1, 100, BUOC):
        print(f"bước {buoc:3d}, loss {mat.item():.3f}")
```

```output
bước   1, loss 4.137
bước 100, loss 0.772
bước 500, loss 0.114
```

### Giải mã, dọn khung trùng, chấm điểm

```python no-run title="Từ 960 con số tới danh sách khung"
# Chạy tiếp sau khối trên và khối "Bảy khung dự đoán, năm vật thật"
def giai_ma(r: np.ndarray, nguong: float = 0.05) -> list[tuple]:
    """r: (15, 8, 8). Trả về các (điểm, loại, khung), điểm cao trước."""
    co = 1 / (1 + np.exp(-r[0]))
    p = np.exp(r[5:] - r[5:].max(axis=0))
    p /= p.sum(axis=0)  # softmax trên 10 loại
    ra = []
    for i, j in zip(*np.nonzero(co > nguong)):
        lech = 1 / (1 + np.exp(-r[1:3, i, j]))
        cx, cy = (j + lech[0]) * S, (i + lech[1]) * S  # công thức (1)
        w, h = A * np.exp(r[3:5, i, j])
        loai = int(p[:, i, j].argmax())
        ra.append((co[i, j] * p[loai, i, j], loai,
                   (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)))
    return sorted(ra, reverse=True)


def nms(khung: list[tuple], nguong: float = 0.5) -> list[tuple]:
    giu = []
    for k in khung:
        if all(k[1] != g[1] or iou(k[2], g[2]) < nguong for g in giu):
            giu.append(k)
    return giu


def do_map(doan: list[list[tuple]], that: list, nguong: float) -> float:
    ap = []
    for loai in range(10):
        t = {b: [k for k, c in v if c == loai] for b, v in enumerate(that)}
        d = [(diem, b, k) for b, ds in enumerate(doan)
             for diem, c, k in ds if c == loai]
        ap.append(cham(d, t, nguong)[0])
    return float(np.mean(ap))


mang.eval()
X, _, that = lo(400, 1400, 1797)  # chữ số chưa từng thấy lúc học
with torch.no_grad():
    R = mang(X).numpy()
tho = [giai_ma(r) for r in R]
sach = [nms(k) for k in tho]
print(f"mỗi ảnh có {np.mean([len(v) for v in that]):.1f} chữ số thật")
for ten, doan in (("chưa dọn", tho), ("sau NMS", sach)):
    print(f"{ten:9s} {np.mean([len(k) for k in doan]):.1f} khung mỗi ảnh,"
          f" mAP@0.5 {do_map(doan, that, 0.5):.1%},"
          f" mAP@0.75 {do_map(doan, that, 0.75):.1%}")
```

```output
mỗi ảnh có 1.7 chữ số thật
chưa dọn  3.2 khung mỗi ảnh, mAP@0.5 96.8%, mAP@0.75 92.9%
sau NMS   1.9 khung mỗi ảnh, mAP@0.5 97.7%, mAP@0.75 92.1%
```

Trong 400 ảnh gồm toàn chữ số lạ, mAP@0.5 đạt gần 98%. NMS bỏ được hơn một phần ba số khung và nâng điểm thêm chút ít. Bạn có để ý mAP@0.75 lại *giảm* nhẹ sau NMS không? Khung bị bỏ đôi khi vẽ chuẩn hơn khung được giữ, vì NMS chỉ nhìn điểm tự tin chứ không biết khung nào khít hơn.

### U-Net, có và không có đường tắt

```python no-run title="Tô điểm ảnh của số chẵn và số lẻ"
import numpy as np
import torch
from sklearn.datasets import load_digits
from torch import nn
from torch.nn import functional as F

SO, CANH = load_digits(), 32


def lo(rng, n: int, tu: int = 0, den: int = 1400):
    """Ảnh nhiễu có 1 đến 3 chữ số. Nhãn: 0 là nền, 1 số chẵn, 2 số lẻ."""
    X = rng.normal(0, 0.35, (n, 1, CANH, CANH))
    Y = np.zeros((n, CANH, CANH), dtype=np.int64)
    for b in range(n):
        for _ in range(rng.integers(1, 4)):
            i, (y, x) = rng.integers(tu, den), rng.integers(0, 17, 2)
            to = np.kron(SO.images[i] / 16, np.ones((2, 2)))
            X[b, 0, y:y + 16, x:x + 16] += to
            Y[b, y:y + 16, x:x + 16][to > 0.4] = 1 + SO.target[i] % 2
    return torch.tensor(X, dtype=torch.float32), torch.tensor(Y)


def khoi(vao: int, ra: int) -> nn.Module:
    lop = []
    for a in (vao, ra):
        lop += [nn.Conv2d(a, ra, 3, padding=1, bias=False),
                nn.BatchNorm2d(ra), nn.ReLU()]
    return nn.Sequential(*lop)


class UNet(nn.Module):
    def __init__(self, duong_tat: bool):
        super().__init__()
        self.tat, k = duong_tat, 2 if duong_tat else 1
        self.xuong1, self.xuong2 = khoi(1, 16), khoi(16, 32)
        self.day = khoi(32, 64)
        self.to2 = nn.ConvTranspose2d(64, 32, 2, stride=2)
        self.to1 = nn.ConvTranspose2d(32, 16, 2, stride=2)
        self.len2, self.len1 = khoi(32 * k, 32), khoi(16 * k, 16)
        self.ra = nn.Conv2d(16, 3, 1)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        a = self.xuong1(x)  # (B, 16, 32, 32)
        b = self.xuong2(F.max_pool2d(a, 2))  # (B, 32, 16, 16)
        c = self.to2(self.day(F.max_pool2d(b, 2)))  # (B, 32, 16, 16)
        c = self.to1(self.len2(torch.cat([c, b], 1) if self.tat else c))
        return self.ra(self.len1(torch.cat([c, a], 1) if self.tat else c))


for tat in (False, True):
    torch.manual_seed(0)
    rng, mang = np.random.default_rng(0), UNet(tat)
    toi_uu = torch.optim.AdamW(mang.parameters())
    lich = torch.optim.lr_scheduler.OneCycleLR(toi_uu, 5e-3,
                                               total_steps=300)
    for _ in range(300):
        X, Y = lo(rng, 32)
        mat = F.cross_entropy(mang(X), Y)
        toi_uu.zero_grad()
        mat.backward()
        toi_uu.step()
        lich.step()
    mang.eval()
    X, Y = lo(np.random.default_rng(1), 400, 1400, 1797)
    with torch.no_grad():
        P = mang(X).argmax(1)
    dice = [2 * ((P == c) & (Y == c)).sum() / ((P == c).sum()
                                               + (Y == c).sum())
            for c in (1, 2)]  # công thức (4)
    if not tat:
        print(f"tô tất cả thành nền: đúng {(Y == 0).float().mean():.1%} "
              "số điểm ảnh, Dice bằng 0")
    print(f"{'có' if tat else 'không'} đường tắt: đúng "
          f"{(P == Y).float().mean():.1%} số điểm ảnh, "
          f"Dice số chẵn {dice[0]:.2f}, số lẻ {dice[1]:.2f}")
```

```output
tô tất cả thành nền: đúng 84.4% số điểm ảnh, Dice bằng 0
không đường tắt: đúng 93.9% số điểm ảnh, Dice số chẵn 0.72, số lẻ 0.74
có đường tắt: đúng 95.0% số điểm ảnh, Dice số chẵn 0.76, số lẻ 0.77
```

Nhìn cột "đúng số điểm ảnh", hai mạng chỉ hơn nhau một điểm phần trăm, và một mạng chẳng làm gì cũng được 84%. Dice mới cho thấy khác biệt thật: đường tắt nâng nó từ 0,72 lên 0,76 và từ 0,74 lên 0,77. Phần còn thiếu nằm ở những chỗ hai chữ số đè lên nhau, chuyện đó thì mắt người cũng khó.

### YOLO thật, trên ảnh thật

Cài bằng `pip install ultralytics scikit-image`. Mô hình nhỏ nhất, `yolo11n`, chỉ nặng 5 MB và biết 80 loại vật của bộ dữ liệu COCO. Đọc kỹ giấy phép trước khi đưa vào sản phẩm: thư viện này dùng AGPL-3.0.

```python no-run title="Ba bức ảnh có sẵn trong scikit-image"
from skimage import data
from ultralytics import YOLO

mang = YOLO("yolo11n.pt")
for ten, anh in (("tách cà phê", data.coffee()), ("mèo", data.chelsea()),
                 ("phi hành gia", data.astronaut())):
    # Thư viện này đợi ảnh theo thứ tự xanh dương, xanh lá, đỏ
    kq = mang(anh[..., ::-1], conf=0.25, verbose=False)[0]
    print(ten)
    for k in kq.boxes:
        x1, y1, x2, y2 = (round(float(v)) for v in k.xyxy[0])
        print(f"   {mang.names[int(k.cls)]:13s} {float(k.conf):.2f}  "
              f"khung ({x1}, {y1}) tới ({x2}, {y2})")
```

```output
tách cà phê
   cup           0.82  khung (170, 17) tới (421, 317)
   dining table  0.78  khung (10, 2) tới (598, 400)
   spoon         0.29  khung (324, 216) tới (407, 329)
mèo
   cat           0.85  khung (0, 1) tới (405, 296)
phi hành gia
   person        0.90  khung (13, 17) tới (364, 512)
   sports ball   0.68  khung (275, 343) tới (508, 512)
```

Tách cà phê, con mèo và người đều đúng. Nhưng chiếc mũ phi hành gia để trên bàn lại thành **quả bóng**, với 68% tự tin. COCO không có loại "mũ bảo hiểm", nên mạng chọn thứ tròn tròn giống nhất trong 80 loại nó biết. Nó không có cách nào nói "tôi chưa thấy vật này bao giờ".

Muốn mô hình nhận ra mũ bảo hiểm, bạn gom vài trăm ảnh, vẽ khung, rồi gọi `mang.train(data="mu.yaml", epochs=50)` để tinh chỉnh từ chính trọng số này. Còn nếu cần tìm vật theo lời mô tả mà không phải gán nhãn thì có dòng mô hình phát hiện theo câu chữ, ghép ý tưởng của [CLIP](/lesson/vit-clip-da-phuong-thuc) vào.

## Bẫy thường gặp trong production

### Vật nhỏ biến mất

Ảnh 4K bị thu về $640 \times 640$ trước khi vào mạng. Cái xe ở xa vốn cao 30 điểm ảnh nay còn 5, và lưới có ô rộng 32 điểm thì chịu. Cách chữa: cắt ảnh lớn thành các mảnh chồng mép nhau, chạy từng mảnh rồi gộp khung, hoặc tăng cỡ ảnh đầu vào và chấp nhận chậm hơn. Trong kiến trúc, thứ lo chuyện này là **FPN** (feature pyramid network): đem hiểu biết ở tầng sâu cộng ngược lên các tầng nông còn nét, rồi dò vật nhỏ ở lưới mịn, vật to ở lưới thô. Hầu hết mô hình phát hiện ngày nay đều có nó.

### Augmentation làm khung và ảnh lệch nhau

Lật ảnh mà quên lật tọa độ khung. Loss vẫn giảm chút ít, mô hình học ra thứ vô nghĩa. Trước khi huấn luyện, hãy vẽ khung lên 20 ảnh **sau** augmentation rồi nhìn tận mắt.

### Chọn ngưỡng tự tin theo mặc định

Mặc định 0,25 hợp cho bản demo. Hệ thống báo cháy cần ngưỡng thấp để khỏi bỏ sót, hệ thống tự mở cổng cần ngưỡng cao. Hãy vẽ precision và recall theo ngưỡng trên dữ liệu **của bạn** rồi chọn theo [cái giá của mỗi loại sai](/lesson/overfitting-va-danh-gia-mo-hinh).

### Nhãn vẽ mỗi người một kiểu

Người vẽ khung sát mép, người chừa lề, người bỏ qua vật bị che một nửa. Mô hình không thể nhất quán hơn dữ liệu của nó. Viết hướng dẫn vẽ nhãn có hình, cho hai người vẽ cùng 100 ảnh rồi đo IoU giữa hai người. Con số đó là mức trần mà mô hình có thể đạt.

### Đếm trên video bằng cách cộng các khung hình

Một chiếc xe đi qua 40 khung hình không phải là 40 chiếc xe. Muốn đếm phải **theo dõi** (tracking): nối khung ở hình này với khung ở hình sau dựa vào vị trí và tốc độ, rồi đếm số đường đi khác nhau.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "hai-khung",
    "prompt": "Trong ảnh có một con mèo. Mô hình đưa ra hai khung \"mèo\", điểm 0,9 và 0,8, cả hai đều có IoU 0,85 với con mèo. Tính mAP@0.5 thì sao?",
    "options": [
      { "text": "Khung 0,9 đúng, khung 0,8 sai", "explanation": "Mỗi vật thật chỉ được nhận một lần. Khung thứ hai là khung trùng, bước NMS đáng lẽ phải bỏ nó đi.", "correct": true },
      { "text": "Cả hai khung đều đúng", "explanation": "Nếu tính vậy thì mô hình chỉ cần vẽ trăm khung giống nhau là điểm cao." },
      { "text": "Cả hai khung đều sai", "explanation": "Khung điểm cao nhất vẫn được ghép với con mèo." },
      { "text": "Khung 0,8 đúng, khung 0,9 sai", "explanation": "Xét theo thứ tự điểm từ cao xuống, nên khung 0,9 được nhận trước." }
    ]
  },
  {
    "id": "o-trong",
    "prompt": "Bạn huấn luyện mô hình một bước, loss giảm đẹp nhưng nó không bao giờ đưa ra khung nào. Nghi phạm số một là gì?",
    "options": [
      { "text": "Ô trống quá đông, mạng học được cách luôn nói \"không có\"", "explanation": "Tăng trọng số cho ô có vật hoặc dùng focal loss.", "correct": true },
      { "text": "NMS bỏ nhầm hết các khung", "explanation": "NMS luôn giữ lại ít nhất khung có điểm cao nhất, nên không thể trống trơn." },
      { "text": "Hàm mũ trong công thức bề rộng làm khung quá to so với ảnh", "explanation": "Khung to vẫn là khung, và lỗi này sẽ hiện ra ở phần loss khung." },
      { "text": "Batch size quá lớn", "explanation": "Batch lớn không khiến mô hình im lặng với mọi ảnh." }
    ]
  },
  {
    "id": "nen-nhieu",
    "prompt": "Bài toán tìm vết nứt: vết nứt chiếm 0,5% số điểm ảnh. Mô hình đạt 99,5% điểm ảnh đúng. Kết luận nào hợp lý?",
    "options": [
      { "text": "Chưa biết gì cả, phải xem Dice của lớp vết nứt", "explanation": "Tô tất cả thành nền cũng được đúng 99,5%.", "correct": true },
      { "text": "Mô hình rất tốt, có thể đưa vào dùng", "explanation": "Con số này có thể đạt được mà không tìm ra vết nứt nào." },
      { "text": "Mô hình bị overfitting vì điểm quá cao", "explanation": "Muốn nói overfitting phải so điểm trên tập huấn luyện với tập kiểm tra." },
      { "text": "Cần thu nhỏ ảnh để giảm số điểm ảnh nền", "explanation": "Thu nhỏ còn làm vết nứt mảnh biến mất." }
    ]
  },
  {
    "id": "duong-tat",
    "prompt": "Bỏ đường tắt của U-Net thì chuyện gì thường xảy ra trước tiên?",
    "options": [
      { "text": "Đường viền và nét mảnh bị nhòe", "explanation": "Thông tin vị trí chính xác đã mất khi thu nhỏ, đường tắt là chỗ duy nhất mang nó sang.", "correct": true },
      { "text": "Mạng không chạy được vì sai shape", "explanation": "Chỉ cần sửa số kênh của nhánh lên là chạy được, như khối code trong bài." },
      { "text": "Mạng không còn biết vật đó là gì", "explanation": "Phần \"cái gì\" nằm ở đáy chữ U, vẫn còn nguyên." },
      { "text": "Gradient bùng nổ", "explanation": "Batch norm và khởi tạo tốt vẫn giữ mạng ổn định, nhất là khi mạng chỉ có vài tầng." }
    ]
  }
]
```

### Bài tập

Viết hàm `dice_loss(P, Y)` nhận xác suất `P` và nhãn 0 hoặc 1 `Y`, cùng shape $(H \times W)$, trả về $1 - \mathrm{Dice}$ dạng "mềm": thay số điểm ảnh bằng tổng xác suất. Hàm không được chia cho 0 khi ảnh không có vật nào. Thử với ảnh toàn nền và mô hình trả lời toàn 0, bạn muốn loss bằng bao nhiêu?

````solution title="Lời giải"
```python
import numpy as np


def dice_loss(P: np.ndarray, Y: np.ndarray, eps: float = 1.0) -> float:
    giao = (P * Y).sum()
    return float(1 - (2 * giao + eps) / (P.sum() + Y.sum() + eps))


Y = np.zeros((4, 4))
print("ảnh toàn nền, đoán đúng hết:", dice_loss(np.zeros((4, 4)), Y))
Y[1:3, 1:3] = 1
print("đoán 0,9 đúng chỗ:", round(dice_loss(0.9 * Y, Y), 3))
print("tô lệch hẳn:", round(dice_loss(1 - Y, Y), 3))
```

```output
ảnh toàn nền, đoán đúng hết: 0.0
đoán 0,9 đúng chỗ: 0.047
tô lệch hẳn: 0.941
```

Cộng `eps` vào cả tử lẫn mẫu làm ảnh toàn nền có loss bằng 0 khi đoán đúng, thay vì chia 0 cho 0. Trong thực tế người ta hay cộng Dice loss với cross-entropy: cross-entropy cho gradient đều đặn, Dice giữ cho lớp hiếm không bị bỏ quên.
````

Luyện thêm có chấm tự động: [IoU và NMS](/practice/iou-nms), [Average precision](/practice/average-precision) và [Dice và IoU của mặt nạ](/practice/dice-va-iou). Tiếp theo: mô hình học được gì khi **không có nhãn**? Xem [học biểu diễn](/lesson/hoc-bieu-dien).
