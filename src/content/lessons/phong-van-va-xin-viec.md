Hai bạn cùng nộp đơn vào một chỗ. Hồ sơ của Huy ghi 14 công cụ: Python, PyTorch, TensorFlow, Docker, Spark, LangChain và nhiều thứ nữa. Hồ sơ của Vy ghi 5 công cụ và một câu: "Trợ lý trả lời khách cho cửa hàng xe đạp, trích đúng nguồn 87% trên 52 câu hỏi, tự báo người khi có con số lạ".

Vào phòng phỏng vấn, người ta hỏi Huy: "Bạn dùng Spark làm gì?". Huy đã xem một video về Spark. Người ta hỏi Vy: "87% là đo thế nào? 13% còn lại sai ra sao?". Vy nói được mười phút.

Bài này giúp bạn thành Vy. Mình không hứa đọc xong là có việc, nhưng bạn sẽ biết người ta hỏi gì ở từng vòng, luyện mỗi vòng bằng thứ gì, và nói sao khi không biết câu trả lời.

```video
{
  "title": "Tổng hợp các câu hỏi phỏng vấn phổ biến khi xin việc về AI",
  "source": "Việt Nguyễn AI",
  "youtubeId": "UYkT0B4QEgw",
  "searchQuery": "Việt Nguyễn AI Tổng hợp các câu hỏi phỏng vấn phổ biến khi xin việc về AI",
  "length": "15:43",
  "lang": "vi",
  "note": "Các câu hỏi hay gặp khi xin việc AI ở góc nhìn của một kỹ sư người Việt. Nghe một lượt trước, rồi quay lại sau khi làm xong phần câu hỏi bên dưới."
}
```

## Hồ sơ: một trang, vài con số

### Đọc tin tuyển dụng như đọc đề bài

Tin tuyển dụng thường liệt kê nhiều hơn mức họ thật sự cần. Hãy tách ra: thứ gì nằm ở phần *việc phải làm* thì gần như chắc chắn bị hỏi, thứ gì nằm ở *ưu tiên* thì biết là tốt. Dán một tin bạn thích vào biến `TIN` rồi chạy, đoạn code sẽ chỉ xem khóa học này dạy món nào ở đâu:

```python title="Tin này đòi gì, học ở đâu?"
import re

TIN = """
Tuyển ML Engineer (2 năm kinh nghiệm)
- Xây và vận hành mô hình gợi ý sản phẩm, đo bằng A/B test
- Thành thạo Python, SQL. Biết PyTorch là lợi thế
- Có kinh nghiệm đóng gói Docker, triển khai trên Kubernetes
- Từng làm việc với Spark hoặc BigQuery
- Ưu tiên ứng viên đã làm RAG, tinh chỉnh LLM
"""
KY_NANG = {
    "python": "0.4 tới 0.9", "sql": "0.13 tới 0.19",
    "gợi ý|recommend": "2.19", "a/b": "5.1 và 5.7",
    "pytorch|deep learning": "Module 3", "docker": "5.9",
    "kubernetes|k8s": "5.9", "spark|bigquery|dữ liệu lớn": "5.8",
    "rag|vector": "4.4 và 4.9", "llm|gpt|tinh chỉnh": "4.3, 4.6, 4.7",
    "mlflow|airflow|pipeline": "5.2", "computer vision|ảnh": "3.4, 3.6",
    "chuỗi thời gian|dự báo": "2.17 và 2.18", "nlp|văn bản": "2.16, 4.5",
    "giọng nói|speech": "4.13", "java|scala": "khóa học không dạy",
}
for mau, bai in KY_NANG.items():
    thay = re.search(rf"(?i)(?<!\w)({mau})", TIN)
    if thay:
        print(f"{thay[0]:12s} học ở: {bai}")
```

```output
Python       học ở: 0.4 tới 0.9
SQL          học ở: 0.13 tới 0.19
gợi ý        học ở: 2.19
A/B          học ở: 5.1 và 5.7
PyTorch      học ở: Module 3
Docker       học ở: 5.9
Kubernetes   học ở: 5.9
Spark        học ở: 5.8
RAG          học ở: 4.4 và 4.9
tinh chỉnh   học ở: 4.3, 4.6, 4.7
```

Làm vậy với mười tin rồi đếm. Món nào xuất hiện ở bảy tin trở lên mà bạn chưa chắc, đó là việc của tuần này.

### Những cái tên làm bạn hoang mang

Tin tuyển dụng hay kể một dãy công cụ. Phần lớn chỉ là tên riêng của thứ bạn đã học. Biết nó nằm ở ngăn nào là trả lời được câu "bạn dùng X chưa?": *mình chưa dùng X, nhưng đã làm đúng việc đó bằng Y*.

| Ngăn | Những tên hay gặp | Học ở bài |
|---|---|---|
| Lên lịch dây chuyền | Airflow, Prefect, Dagster, Kubeflow Pipelines | [5.2](/lesson/pipeline-va-experiment-tracking) |
| Sổ thí nghiệm | MLflow, Weights & Biases | [5.2](/lesson/pipeline-va-experiment-tracking) |
| Phiên bản dữ liệu | DVC, lakeFS, Delta Lake | [5.2](/lesson/pipeline-va-experiment-tracking) |
| Kho đặc trưng | Feast, Tecton | [5.1](/lesson/thiet-ke-he-thong-ml) |
| Dữ liệu lớn | Spark, BigQuery, Snowflake, Databricks | [5.8](/lesson/du-lieu-lon) |
| Dữ liệu chảy liên tục | Kafka, Flink | [5.8](/lesson/du-lieu-lon) |
| Chia việc cho nhiều máy bằng Python | Ray, Dask | [5.10](/lesson/huan-luyen-phan-tan) |
| Phục vụ mô hình | vLLM, Triton, KServe, BentoML | [5.3](/lesson/serving-va-toi-uu-inference) |
| Hạ tầng | Docker, Kubernetes, Helm, Terraform | [5.9](/lesson/docker-cloud-kubernetes) |
| Theo dõi | Prometheus, Grafana, Evidently | [5.4](/lesson/giam-sat-va-drift) |
| Kho vector | FAISS, Qdrant, Milvus, pgvector | [4.9](/lesson/rag-nang-cao) |
| Đám mây cho ML | SageMaker, Vertex AI, Azure Machine Learning | [5.9](/lesson/docker-cloud-kubernetes) |

### Viết một dòng kinh nghiệm

Mỗi dòng trả lời ba câu: **làm gì, cho ai, kết quả đo được là bao nhiêu**.

| Dòng yếu | Dòng mạnh |
|---|---|
| Sử dụng PyTorch, CNN, transfer learning | Phân loại 37 giống chó mèo từ ảnh khách gửi: ba gợi ý đầu trúng 99%, máy chủ trả lời không cần GPU |
| Làm chatbot bằng RAG | Trợ lý trả lời theo sổ tay 61 mục, trích đúng nguồn 87%, biết nói "không có thông tin" ở cả 8 câu hỏi bẫy |
| Tham gia phân tích dữ liệu bán hàng | Tìm ra 12% đơn bị ghi trùng giờ vì lệch đồng hồ, sửa xong thì báo cáo ngày khớp với sổ quỹ |

Con số phải thật, và bạn phải kể được nó đo thế nào. Người phỏng vấn sẽ chọn đúng con số đẹp nhất để hỏi xoáy.

Bạn chưa đi làm bao giờ? Hai dự án trong khóa học ([giá thuê nhà](/lesson/du-an-du-lieu-bang), [dự án tổng kết](/lesson/du-an-tong-ket)) cộng một dự án **của riêng bạn** là đủ một trang. Dự án của riêng bạn mới là thứ được hỏi nhiều nhất, vì không ai khác có nó. Đừng đưa dữ liệu của công ty cũ lên GitHub, kể cả khi đã xóa tên khách.

```video
{
  "title": "5 Bước Viết CV Xin Việc Cho Người KHÔNG CÓ KINH NGHIỆM | Huỳnh Duy Khương",
  "source": "Huỳnh Duy Khương",
  "youtubeId": "2fqXC4RQyOw",
  "searchQuery": "Huỳnh Duy Khương 5 Bước Viết CV Xin Việc Cho Người KHÔNG CÓ KINH NGHIỆM Huỳnh Duy Khương",
  "length": "14:57",
  "lang": "vi",
  "note": "Năm bước viết CV cho người chưa có kinh nghiệm. Xem để biết phần nào nên bỏ đi, vì hồ sơ dài thường là hồ sơ yếu."
}
```

```video
{
  "title": "Stop Watching Tutorials - Build These 3 AI Projects to Get Hired in 2026",
  "source": "Sundas Khalid",
  "youtubeId": "IGEGgAKtA-4",
  "searchQuery": "Sundas Khalid Stop Watching Tutorials - Build These 3 AI Projects to Get Hired in 2026",
  "length": "12:47",
  "lang": "en",
  "note": "Ba kiểu dự án AI nên tự làm để có cái mà kể. So với dự án bạn đang định làm xem còn thiếu gì."
}
```

### Nộp bao nhiêu đơn thì đủ?

Giả sử cứ 10 đơn thì một nơi gọi lại, và mỗi vòng sau bạn qua được khoảng một nửa. Từng con số nghe không tệ, nhưng chúng **nhân** với nhau:

```python title="Phễu xin việc"
import math

VONG = {  # sửa thành con số của chính bạn
    "nộp đơn được gọi": 0.10,
    "qua vòng viết code": 0.40,
    "qua vòng kiến thức và thiết kế": 0.50,
    "qua vòng cuối": 0.50,
}


def so_don(p: float, muon: float) -> int:
    """Số đơn để có ít nhất một lời mời với xác suất `muon`."""
    return math.ceil(math.log(1 - muon) / math.log(1 - p))


p = math.prod(VONG.values())
print(f"mỗi đơn có {p:.1%} cơ hội thành lời mời làm việc")
for muon in (0.5, 0.9):
    print(f"muốn chắc {muon:.0%}: nộp {so_don(p, muon)} đơn")
print("nếu tăng riêng một vòng thêm 20 điểm phần trăm:")
for ten, ti_le in VONG.items():
    moi = p / ti_le * (ti_le + 0.2)
    print(f"  {ten:32s} còn {so_don(moi, 0.9):3d} đơn")
```

```output
mỗi đơn có 1.0% cơ hội thành lời mời làm việc
muốn chắc 50%: nộp 69 đơn
muốn chắc 90%: nộp 230 đơn
nếu tăng riêng một vòng thêm 20 điểm phần trăm:
  nộp đơn được gọi                 còn  76 đơn
  qua vòng viết code               còn 153 đơn
  qua vòng kiến thức và thiết kế   còn 164 đơn
  qua vòng cuối                    còn 164 đơn
```

Các tỉ lệ trên là mình đặt ra để minh họa. Công thức là xác suất của [ít nhất một lần thành công](/lesson/dem-va-xac-suat-co-ban), với giả định các nơi quyết định độc lập với nhau.

Hai điều rút ra. Bị từ chối năm mươi lần chưa nói gì về bạn, xác suất đã như thế sẵn rồi. Và hãy chữa vòng yếu nhất trước: ở ví dụ này là làm sao để được gọi, tức là sửa hồ sơ và nhờ người quen giới thiệu, chứ không phải giải thêm một trăm bài thuật toán.

## Người ta hỏi gì ở từng vòng

| Vòng | Họ muốn biết | Luyện bằng |
|---|---|---|
| Gọi điện sàng lọc | Bạn có hợp vị trí không, nói chuyện có rõ ràng không | Kể về mình trong 90 giây, bấm giờ |
| Viết code thuật toán | Bạn nghĩ có thứ tự không, code có chạy không | [Luyện tập](/practice), nhóm Thuật toán |
| Viết code ML hoặc SQL | Bạn hiểu thật hay chỉ gọi thư viện | Nhóm ML từ đầu, Deep learning, SQL |
| Kiến thức ML | Bạn có chẩn đoán được khi mô hình hỏng không | 32 câu hỏi ở dưới |
| Thiết kế hệ thống | Bạn có đi được từ mong muốn mơ hồ tới một hệ thống không | [Thiết kế theo tình huống](/lesson/thiet-ke-he-thong-tinh-huong) |
| Kể chuyện đã làm | Làm việc cùng bạn thì thế nào | Bốn câu chuyện viết sẵn |

Mỗi nơi ghép các vòng này một kiểu, nơi nhỏ có khi gộp lại còn hai buổi. Trước mỗi vòng, cứ hỏi thẳng người tuyển dụng ba câu: vòng này dài bao lâu, hỏi dạng gì, và **có được dùng trợ lý AI không**. Câu cuối ngày càng quan trọng: một [bài tổng hợp giữa năm 2026](https://www.kdnuggets.com/the-data-science-interview-in-2026-whats-changed-and-how-to-prepare) ước chừng một phần tư nhà tuyển dụng ở Mỹ cho dùng AI ở ít nhất một vòng. Khi đó họ chấm cách bạn kiểm tra và sửa code của AI, chứ không chấm tốc độ gõ.

```video
{
  "title": "ML Engineer Interviews Explained (in 5 Minutes)",
  "source": "Aced (formerly Exponent)",
  "youtubeId": "s-MaQ6S9_DA",
  "searchQuery": "Aced formerly Exponent ML Engineer Interviews Explained in 5 Minutes",
  "length": "4:59",
  "lang": "en",
  "note": "Toàn cảnh các vòng phỏng vấn ML engineer trong năm phút."
}
```

## Vòng viết code

### Mười lăm bài, nếu chỉ có hai tuần

Đừng cày hết ba trăm bài. Mỗi bài dưới đây đại diện cho một *kiểu* suy nghĩ, làm kỹ từng bài thì gặp bài lạ cùng kiểu bạn vẫn xoay được:

| Kiểu | Bài |
|---|---|
| Nhớ bằng dict | [Hai số có tổng cho trước](/practice/hai-so-co-tong-cho-truoc), [Gom từ đảo chữ](/practice/gom-tu-dao-chu) |
| Hai con trỏ, cửa sổ trượt | [Bình chứa nước](/practice/binh-chua-nuoc), [Đoạn không lặp ký tự](/practice/chuoi-con-khong-lap) |
| Sắp xếp rồi quét | [Gộp khoảng thời gian](/practice/gop-khoang-thoi-gian) |
| Chia đôi | [Tìm kiếm nhị phân](/practice/tim-nhi-phan) |
| Ngăn xếp | [Dấu ngoặc](/practice/ngoac-hop-le) |
| Heap | [K phần tử hay gặp nhất](/practice/top-k-phan-tu) |
| Cây và đồ thị | [Duyệt cây theo tầng](/practice/duyet-cay-theo-tang), [Đếm hòn đảo](/practice/dem-hon-dao), [Thứ tự môn học](/practice/thu-tu-mon-hoc) |
| Quay lui | [Ghép món vừa đủ tiền](/practice/ghep-mon-vua-tien) |
| Quy hoạch động | [Đổi tiền ít tờ nhất](/practice/doi-tien-it-to-nhat), [Chọn việc cho một tháng](/practice/chon-viec-mot-thang) |
| Thiết kế một lớp | [Bộ nhớ đệm LRU](/practice/bo-nho-dem-lru) |

Lịch hợp lý là mỗi ngày một bài mới và một bài làm lại từ đầu. Kẹt thì theo [năm bước giải bài](/lesson/tu-duy-thuat-toan).

### Viết thuật toán ML từ giấy trắng

Dạng này đặc trưng của ngành: "viết k-means, không dùng thư viện, bạn có 20 phút". Người ta không cần code đẹp, họ cần **nghe bạn nghĩ**. Dưới đây là một bài làm tốt, các dòng chú thích là những câu nên nói thành tiếng:

```python title="k-means trong 20 phút, vừa viết vừa nói"
import numpy as np


def k_means(X: np.ndarray, k: int, vong: int = 50,
            seed: int = 0) -> tuple[np.ndarray, np.ndarray]:
    # "Em chọn k điểm có sẵn làm tâm. Đơn giản, nhưng có thể xui,
    #  chạy thật thì em sẽ thử vài lần hoặc dùng k-means++."
    rng = np.random.default_rng(seed)
    tam = X[rng.choice(len(X), k, replace=False)]
    for _ in range(vong):
        # "Khoảng cách từ mọi điểm tới mọi tâm, shape (n, k)."
        cach = ((X[:, None] - tam[None]) ** 2).sum(-1)
        nhom = cach.argmin(1)
        # "Nhóm có thể rỗng. Em dời tâm đó tới điểm lạc lõng nhất."
        moi = np.array([X[nhom == j].mean(0) if (nhom == j).any()
                        else X[cach.min(1).argmax()]
                        for j in range(k)])
        if np.allclose(moi, tam):  # "Tâm đứng yên thì dừng."
            break
        tam = moi
    return tam, nhom


# "Em thử với ba cụm mà em biết trước đáp án."
rng = np.random.default_rng(1)
X = np.concatenate([rng.normal(c, 0.5, (40, 2))
                    for c in ([0, 0], [5, 0], [0, 5])])
tam, nhom = k_means(X, 3)
print("tâm:", *tam.round(1).tolist())
print("số điểm mỗi nhóm:", np.bincount(nhom))
# "Thêm một phép thử: k = 1 thì tâm phải đúng bằng trung bình."
print(np.allclose(k_means(X, 1)[0][0], X.mean(0)))
```

```output
tâm: [4.9, -0.0] [-0.0, -0.1] [-0.1, 5.0]
số điểm mỗi nhóm: [40 40 40]
True
```

Bốn điều người chấm ghi nhận: hỏi về trường hợp xấu trước khi được nhắc, nói shape, tự nghĩ ra cách thử, và biết bản này còn thiếu gì.

Các bài hay bị yêu cầu viết từ đầu, theo thứ tự nên luyện: [softmax](/practice/softmax-on-dinh), [hồi quy logistic](/practice/logistic-tu-dau), [precision và recall](/practice/precision-recall), [AUC](/practice/roc-auc), [KNN](/practice/knn), [k-means](/practice/k-means), [attention](/practice/attention), [IoU và NMS](/practice/iou-nms), [tích chập](/practice/conv2d), [chọn token](/practice/lay-mau-token). Với SQL thì ba bài này gom đủ ý hay hỏi: [mức cao thứ hai](/practice/sql-gia-cao-thu-hai), [khách chi nhiều nhất từng thành phố](/practice/sql-khach-chi-nhieu-nhat), [ba ngày liên tiếp](/practice/sql-ba-ngay-lien-tiep).

### Soi code do AI viết

Bạn nhờ một trợ lý AI viết hàm chấm KNN. Nó trả về đoạn dưới đây, gọn gàng, có type hint, có docstring. Chạy thử trên bộ dữ liệu 178 chai rượu thuộc 3 loại:

```python title="Đoạn này có bốn lỗi"
import numpy as np
from sklearn.datasets import load_wine


def cham_knn(X: np.ndarray, y: np.ndarray, k: int = 5,
             ti_le_thi: float = 0.2) -> float:
    """Chuẩn hóa, chia tập, rồi chấm k láng giềng gần nhất."""
    X = (X - X.mean(axis=0)) / X.std(axis=0)
    cat = int(len(X) * (1 - ti_le_thi))
    X_hoc, X_thi = X[:cat], X[cat:]
    y_hoc, y_thi = y[:cat], y[cat:]
    cach = ((X_thi[:, None] - X_hoc[None]) ** 2).sum(axis=-1)
    gan_nhat = np.argsort(-cach, axis=1)[:, :k]
    doan = y_hoc[gan_nhat].mean(axis=1).round()
    return float((doan == y_thi).mean())


X, y = load_wine(return_X_y=True)
print(f"độ chính xác: {cham_knn(X, y):.0%}")
```

```output
độ chính xác: 0%
```

0% thì ai cũng biết là có lỗi. Đọc kỹ từng dòng và ghi ra cả bốn trước khi mở đáp án. Mẹo: in thử `y` ra xem nó xếp thế nào.

````solution title="Bốn lỗi, và cái bẫy nằm ở lỗi đầu tiên"
1. **`np.argsort(-cach)`** lấy 5 điểm *xa* nhất. Bỏ dấu trừ, độ chính xác nhảy từ 0% lên 97%. Đa số người dừng ở đây, vì con số đã đẹp.
2. **Không xáo trộn.** `y` xếp sẵn theo loại, nên 36 chai cuối toàn là loại 2, tức loại cuối cùng. Con số 97% kia chỉ nói về một loại rượu, không nói gì về hai loại còn lại.
3. **Lấy trung bình nhãn.** Năm hàng xóm gồm loại 0 và loại 2 lẫn lộn thì trung bình ra loại 1, một loại chẳng ai bỏ phiếu. Phải đếm phiếu.
4. **Chuẩn hóa trước khi chia.** Trung bình và độ lệch chuẩn được tính cả trên tập thi, tức là [rò rỉ](/lesson/overfitting-va-danh-gia-mo-hinh).

```python
import numpy as np
from sklearn.datasets import load_wine


def cham_knn(X: np.ndarray, y: np.ndarray, k: int = 5,
             ti_le_thi: float = 0.2, seed: int = 0) -> float:
    tron = np.random.default_rng(seed).permutation(len(X))
    X, y = X[tron], y[tron]
    cat = int(len(X) * (1 - ti_le_thi))
    X_hoc, X_thi = X[:cat], X[cat:]
    tam, lech = X_hoc.mean(axis=0), X_hoc.std(axis=0)
    X_hoc, X_thi = (X_hoc - tam) / lech, (X_thi - tam) / lech
    cach = ((X_thi[:, None] - X_hoc[None]) ** 2).sum(axis=-1)
    gan_nhat = np.argsort(cach, axis=1)[:, :k]
    doan = [np.bincount(phieu).argmax() for phieu in y[:cat][gan_nhat]]
    return float((np.array(doan) == y[cat:]).mean())


X, y = load_wine(return_X_y=True)
diem = [cham_knn(X, y, seed=s) for s in range(50)]
print(f"trung bình {np.mean(diem):.0%}, "
      f"từ {min(diem):.0%} tới {max(diem):.0%}")
```

```output
trung bình 97%, từ 83% tới 100%
```

Ba lỗi sau hầu như không làm con số xấu đi, nên chạy thử không bắt được chúng. Chỉ có đọc hiểu mới bắt được. Đó chính là điều vòng phỏng vấn có AI muốn đo.
````

## Vòng kiến thức: 32 câu hay gặp

Đọc từng câu, **trả lời thành tiếng** trong một phút, rồi mới mở gợi ý. Nói ra được mới là hiểu, đọc thấy quen thì chưa chắc.

**Đánh giá và dữ liệu**

1. Bias và variance là gì? Nhìn đâu để biết đang bị cái nào?
2. Đã có tập validation rồi, sao còn cần tập test?
3. Rò rỉ dữ liệu là gì? Kể một ví dụ.
4. Vì sao accuracy đánh lừa khi dữ liệu lệch?
5. Precision hay recall quan trọng hơn?
6. AUC bằng 0,8 nghĩa là gì?
7. Khi nào dùng MAE thay cho RMSE?
8. p-value bằng 0,03 nghĩa là gì?

````solution title="Gợi ý trả lời câu 1 tới 8"
1. Bias cao là mô hình quá đơn giản, sai nhiều ngay trên dữ liệu đã học. Variance cao là học thuộc: tập học rất tốt, tập kiểm định kém hẳn. Cứ nhìn [khoảng cách giữa hai con số](/lesson/overfitting-va-danh-gia-mo-hinh) đó.
2. Bạn chọn mô hình theo điểm validation. Chọn càng nhiều lần thì điểm đó càng dễ dãi. Tập test chỉ mở một lần ở cuối nên còn trung thực.
3. Mô hình được xem thông tin mà lúc chạy thật chưa có. Ví dụ đoán khách sắp rời đi mà dùng cột "lý do hủy hợp đồng".
4. Nếu 1% giao dịch là gian lận, một cái máy luôn nói "không" đã đúng 99%. Hãy báo cáo precision và recall.
5. Tùy sai kiểu nào đắt hơn. Lọc thư rác sợ chặn nhầm nên giữ precision, sàng lọc bệnh sợ bỏ sót nên giữ recall. Rồi [chọn ngưỡng theo chi phí](/lesson/thiet-ke-he-thong-ml).
6. Bốc ngẫu nhiên một mẫu dương và một mẫu âm, 80% số lần mẫu dương được điểm cao hơn. Nó không cho biết nên đặt ngưỡng ở đâu.
7. RMSE phạt nặng những lần sai lớn. Khi dữ liệu có vài giá trị lạ mà bạn không muốn chúng chi phối cả mô hình thì dùng MAE.
8. Nếu hai bên thật ra như nhau, khả năng thấy chênh lệch lớn cỡ này trở lên là 3%. Nó [không phải](/lesson/thong-ke-suy-luan) xác suất hai bên như nhau.
````

**Mô hình cổ điển**

9. Vì sao hồi quy logistic dùng cross-entropy mà không dùng MSE?
10. Phạt L1 khác phạt L2 chỗ nào?
11. Random forest khác gradient boosting thế nào?
12. Vì sao cây quyết định không cần chuẩn hóa dữ liệu, còn KNN thì cần?
13. k-means hỏng khi nào?
14. PCA để làm gì? Khi nào không nên dùng?
15. Chỉ 1% mẫu là dương thì xử lý ra sao?

````solution title="Gợi ý trả lời câu 9 tới 15"
9. Cross-entropy chính là log-likelihood của nhãn 0 và 1, và là hàm lồi theo trọng số. MSE đi qua sigmoid thì gradient [gần như tắt](/lesson/hoi-quy-logistic-va-cross-entropy) đúng lúc mô hình sai mà tự tin.
10. L2 kéo mọi trọng số nhỏ lại. L1 đẩy hẳn nhiều trọng số về 0, nên hợp khi muốn bớt đặc trưng.
11. Rừng trồng nhiều cây sâu độc lập rồi lấy trung bình, chủ yếu giảm variance. Boosting trồng các cây nông nối tiếp, cây sau sửa lỗi cây trước, chủ yếu giảm bias. Xem [bài 2.6](/lesson/cay-quyet-dinh-va-ensemble).
12. Cây chỉ hỏi "có lớn hơn ngưỡng không" trên từng cột, đổi mét ra xăng-ti-mét thì câu trả lời vẫn vậy. KNN cộng khoảng cách của mọi cột, cột nào mang số to sẽ lấn át.
13. Khi cụm không tròn, to nhỏ quá chênh nhau, hoặc có điểm lạ. Kết quả còn tùy tâm ban đầu, nên phải chạy vài lần.
14. Gom nhiều cột thành vài trục giữ được nhiều phương sai nhất. Đừng dùng khi cần giải thích từng cột, hoặc khi thứ phân biệt được nhãn lại nằm ở [hướng ít phương sai](/lesson/kmeans-va-pca).
15. Theo thứ tự: chọn thước đo đúng, chỉnh ngưỡng, đặt trọng số cho lớp hiếm, cuối cùng mới lấy mẫu lại. Chỉ lấy mẫu lại trên tập học, và nhớ rằng việc đó làm lệch xác suất đầu ra.
````

**Deep learning**

16. Loss train giảm mà loss validation tăng, bạn làm gì?
17. Loss không giảm chút nào, kiểm tra gì trước?
18. Vanishing gradient là gì, chữa thế nào?
19. BatchNorm khác LayerNorm chỗ nào?
20. Dropout lúc học và lúc chạy khác nhau ra sao?
21. Vì sao attention chia cho $\sqrt{d_k}$?
22. Chỉ có 500 ảnh thì huấn luyện kiểu gì?

````solution title="Gợi ý trả lời câu 16 tới 22"
16. Đó là overfitting. Dừng sớm, thêm dữ liệu hoặc augmentation, dropout, weight decay, thu nhỏ mạng. Thử từng thứ một, nếu không bạn chẳng biết thứ nào có ích.
17. Cho mạng học thuộc đúng một lô nhỏ. Không thuộc nổi thì lỗi nằm trong code: nhãn lệch hàng, quên `zero_grad`, áp softmax hai lần, learning rate sai cỡ.
18. Gradient nhân qua nhiều lớp nhỏ dần, các lớp đầu gần như không học. Chữa bằng ReLU, [khởi tạo đúng](/lesson/huan-luyen-mang-sau), lớp chuẩn hóa, và đường tắt kiểu ResNet.
19. BatchNorm lấy trung bình trên cả lô, nên lúc học và lúc chạy khác nhau, và lô quá nhỏ thì kém. LayerNorm tính trong từng mẫu, không cần biết lô có gì.
20. Lúc học thì tắt ngẫu nhiên một phần nơ-ron và bù lại cho phần còn sống. Lúc chạy thì bật hết. Quên `model.eval()` là lỗi kinh điển.
21. Tích vô hướng của hai vector dài có phương sai lớn dần theo $d_k$. Không chia thì softmax dồn hết vào một chỗ và [gradient gần như tắt](/lesson/self-attention).
22. Lấy mạng đã học trên tập ảnh lớn, đóng băng phần thân, chỉ học lớp cuối. Xong rồi mới thử chỉnh cả mạng với learning rate thật nhỏ.
````

**Mô hình ngôn ngữ**

23. Khi nào dùng RAG, khi nào fine-tuning?
24. LoRA tiết kiệm ở đâu?
25. Làm sao bớt chuyện LLM bịa?
26. Temperature làm gì?
27. KV cache là gì, đổi lại phải trả giá gì?
28. Không có đáp án duy nhất thì chấm chatbot thế nào?

````solution title="Gợi ý trả lời câu 23 tới 28"
23. RAG khi cần kiến thức hay thay đổi và cần chỉ ra nguồn. Fine-tuning khi cần đổi *cách* trả lời: giọng, định dạng, một việc hẹp lặp đi lặp lại. Thử lời dặn tốt trước cả hai.
24. Đóng băng ma trận gốc, chỉ học hai ma trận mỏng có tích được cộng thêm vào. Ít tham số học thì ít bộ nhớ cho [gradient và optimizer](/lesson/llm-va-fine-tuning).
25. Đưa tài liệu vào, cho phép nói không biết, bắt trích nguồn rồi kiểm tra bằng code, và đo tỉ lệ bịa trên một bộ câu hỏi cố định. Không cách nào đưa nó về 0.
26. Chia điểm của các token trước khi qua softmax. Thấp thì gần như luôn chọn token chắc nhất, cao thì đa dạng hơn và cũng dễ lạc đề hơn.
27. Giữ lại key và value của những token đã qua để khỏi tính lại từ đầu ở mỗi bước. Đổi lại, [bộ nhớ](/lesson/serving-va-toi-uu-inference) tăng theo độ dài và theo số người dùng cùng lúc.
28. Chuẩn bị bộ câu hỏi thật. Chấm bằng code những gì chấm được: số, mã nguồn, định dạng. Phần còn lại nhờ LLM làm giám khảo, sau khi đã [kiểm tra giám khảo](/lesson/danh-gia-llm) bằng nhãn của người.
````

**Đưa vào chạy thật**

29. Điểm offline tăng mà A/B test không nhúc nhích, vì sao?
30. Làm sao biết mô hình đã cũ?
31. Khi nào dự đoán theo lô, khi nào theo từng yêu cầu?
32. Độ trễ trung bình tốt mà p99 rất tệ, bạn tìm ở đâu?

````solution title="Gợi ý trả lời câu 29 tới 32"
29. Bốn nghi phạm: dữ liệu offline do mô hình cũ tạo ra, thước đo offline không phải điều người dùng quan tâm, đặc trưng lúc chạy tính khác lúc học, hoặc thí nghiệm quá nhỏ để thấy khác biệt.
30. Theo dõi ba thứ: đầu vào, dự đoán, và chất lượng khi nhãn về. Nhãn về trễ thì hai thứ đầu là [chuông báo sớm](/lesson/giam-sat-va-drift).
31. Theo lô khi biết trước cần đoán cho ai và kết quả còn dùng được trong nhiều giờ. Theo yêu cầu khi câu trả lời phụ thuộc vào điều vừa xảy ra.
32. Đo riêng từng chặng: chờ hàng đợi, lấy đặc trưng, chạy mô hình. p99 thường xấu vì chờ, hoặc vì một nguồn dữ liệu thỉnh thoảng mới chậm.
````

```video
{
  "title": "Top 6 ML Engineer Interview Questions (with Snapchat MLE)",
  "source": "Aced (formerly Exponent)",
  "youtubeId": "7tLMslk1Zm8",
  "searchQuery": "Aced formerly Exponent Top 6 ML Engineer Interview Questions with Snapchat MLE",
  "length": "20:05",
  "lang": "en",
  "note": "Sáu câu hỏi ML engineer hay gặp, do một người từng làm ở Snapchat trả lời. Dừng video trước mỗi câu trả lời để tự nói trước."
}
```

### Khi bạn không biết

Chuyện này chắc chắn xảy ra, và cách bạn xử lý cũng được chấm. Đừng im lặng, đừng bịa. Nói theo ba bước: **điều mình biết** ("Em biết nó dùng để giảm bộ nhớ lúc huấn luyện"), **điều mình đoán, nói rõ là đoán** ("Em đoán là nó tính lại thay vì lưu"), rồi **cách mình sẽ kiểm tra** ("Em sẽ đo bộ nhớ khi bật và khi tắt").

## Vòng kể chuyện

"Kể về một lần dự án không như ý." Ai cũng gặp câu này, và ai không chuẩn bị cũng kể lan man. Khuôn hay dùng tên là **STAR**: bối cảnh (situation), nhiệm vụ (task), việc *bạn* đã làm (action), kết quả (result).

> **Bối cảnh.** Em làm trợ lý trả lời khách cho một chuỗi cửa hàng xe đạp, đặt ngưỡng trích đúng nguồn là 85%.
>
> **Nhiệm vụ.** Bản đầu chỉ được 81%, còn hai ngày.
>
> **Việc em làm.** Em định sửa lời dặn ngay, rồi dừng lại đọc hết 13 câu hỏng. Hóa ra hai câu là do lời dặn của chính em có ghi một mã ví dụ và mô hình chép y nguyên. Một câu nữa hỏng vì hàm chấm của em coi 432.000 khác 432 nghìn.
>
> **Kết quả.** Sửa xong được 87%. Nhưng so từng câu thì năm câu khá lên mà bốn câu tệ đi, nên em báo cáo là *đạt ngưỡng*, không báo là *tốt hơn*. Lần sau em sẽ tách riêng một bộ câu hỏi chỉ dùng để chấm lần cuối.

Đoạn này hay vì ba lẽ: có con số, có lỗi của chính người kể, và có điều rút ra. Nó lấy từ [dự án trợ lý tài liệu](/lesson/du-an-tro-ly-tai-lieu) trong khóa học này.

Viết sẵn **bốn** câu chuyện: một lần sai, một lần bất đồng với người khác, một lần phải quyết định khi thiếu thông tin, một việc bạn tự hào nhất. Bốn chuyện đó xoay được cho gần hết các câu hỏi kiểu này.

Cuối buổi họ sẽ hỏi "bạn có muốn hỏi gì không?". Luôn có, và câu hỏi hay cho bạn biết có nên vào làm không:

- Mô hình gần nhất anh chị đưa lên chạy thật là gì, mất bao lâu từ ý tưởng tới lúc đó?
- Ai là người gắn nhãn dữ liệu, ai trực khi mô hình hỏng?
- Sau sáu tháng, một người làm tốt ở vị trí này sẽ làm được gì?

## Bốn tuần chuẩn bị

| Tuần | Ban ngày, 1 tiếng | Buổi tối, 1 tiếng |
|---|---|---|
| 1 | Sửa hồ sơ, đọc mười tin tuyển dụng | Bảy bài thuật toán đầu trong bảng |
| 2 | Nộp mười đơn, viết bốn câu chuyện | Tám bài còn lại, làm lại bài cũ |
| 3 | 32 câu hỏi, mỗi ngày năm câu, nói thành tiếng | Viết từ đầu: logistic, k-means, AUC, attention |
| 4 | Hai bài thiết kế, vẽ ra giấy | Phỏng vấn thử với một người bạn, thu âm lại |

Thu âm nghe ngượng thật, nhưng nó cho bạn nghe những chữ "ờ thì" và những câu bỏ lửng mà lúc nói không nhận ra.

Sau mỗi buổi phỏng vấn, ghi lại ngay các câu hỏi khi còn nhớ, rồi trả lời lại cho tử tế. Câu nào hỏi hai lần ở hai nơi thì gần như chắc chắn sẽ gặp lần thứ ba. Còn một điều nữa: nơi tuyển dụng tử tế không bao giờ thu tiền của bạn, dù gọi là phí hồ sơ, phí đào tạo hay tiền đặt cọc.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "con-so",
    "prompt": "Bạn viết trong hồ sơ \"tăng độ chính xác lên 97%\". Người phỏng vấn sẽ hỏi gì ngay sau đó, và bạn cần có sẵn điều gì?",
    "options": [
      { "text": "Tên thư viện đã dùng, nên chuẩn bị danh sách phiên bản", "explanation": "Phiên bản thư viện gần như không ai hỏi." },
      { "text": "Kiến trúc mạng, nên học thuộc số lớp và số tham số", "explanation": "Có thể hỏi, nhưng không phải câu đầu tiên về một con số kết quả." },
      { "text": "So với mốc nào, đo trên dữ liệu nào, 3% còn lại sai ra sao", "explanation": "Đúng. Một con số chỉ có nghĩa khi biết mốc so sánh, tập đo và kiểu sai.", "correct": true },
      { "text": "Có bằng chứng ảnh chụp màn hình không, nên chụp sẵn", "explanation": "Kể được cách đo thuyết phục hơn ảnh chụp." }
    ]
  },
  {
    "id": "vong-ai",
    "prompt": "Vòng này cho dùng trợ lý AI. Nó viết ra một hàm chạy được ngay, in ra 97%. Bạn làm gì tiếp?",
    "options": [
      { "text": "Đọc từng dòng, nói ra chỗ mình nghi, rồi thử với trường hợp biết trước đáp án", "explanation": "Đúng. Vòng này chấm khả năng phát hiện và bác bỏ, chứ không chấm việc có ra kết quả hay không.", "correct": true },
      { "text": "Nộp luôn cho nhanh, vì thời gian cũng là một tiêu chí được chấm", "explanation": "Nhận một đoạn code sai mà không đọc là lý do trượt nhanh nhất ở vòng này." },
      { "text": "Nhờ chính trợ lý đó kiểm tra lại, nó bảo đúng thì yên tâm nộp", "explanation": "Nó có thể giúp soi, nhưng người chịu trách nhiệm là bạn, và người chấm muốn nghe *bạn* lập luận." },
      { "text": "Xóa đi viết lại bằng tay, để chứng tỏ mình không cần tới AI", "explanation": "Đề cho phép thì cứ dùng. Viết lại từ đầu làm mất thời gian mà không cho thấy khả năng soi code." }
    ]
  },
  {
    "id": "khong-biet",
    "prompt": "Người phỏng vấn hỏi về một kỹ thuật bạn chỉ mới nghe tên. Cách trả lời nào tốt nhất?",
    "options": [
      { "text": "Đổi sang một chủ đề mình nắm chắc hơn rồi nói thật kỹ", "explanation": "Người ta nhận ra ngay, và câu hỏi vẫn chưa được trả lời." },
      { "text": "Trả lời thật tự tin, vì ngập ngừng sẽ bị trừ điểm nặng", "explanation": "Bịa mà bị hỏi tiếp một câu là lộ, và mất luôn lòng tin vào những câu trước đó." },
      { "text": "Xin lỗi rồi im lặng chờ câu hỏi tiếp theo cho an toàn", "explanation": "Bạn bỏ phí cơ hội cho thấy mình suy nghĩ ra sao khi gặp chuyện lạ." },
      { "text": "Nói phần mình biết, phần mình đoán, và cách mình sẽ kiểm tra", "explanation": "Đúng. Đó cũng là việc bạn sẽ làm hằng ngày khi đi làm.", "correct": true }
    ]
  },
  {
    "id": "pheu",
    "prompt": "Phễu của bạn: 30% đơn được gọi, 10% qua vòng code, 60% qua các vòng sau. Nên dồn sức vào đâu?",
    "options": [
      { "text": "Nộp gấp đôi số đơn, giữ nguyên cách chuẩn bị", "explanation": "Vẫn được gấp đôi cơ hội, nhưng tốn công hơn nhiều so với sửa đúng chỗ yếu." },
      { "text": "Luyện vòng code, từ 10% lên 20% là gấp đôi cơ hội", "explanation": "Đúng. Các tỉ lệ nhân với nhau, nên vòng thấp nhất là chỗ dễ nhân đôi nhất.", "correct": true },
      { "text": "Sửa hồ sơ, vì đó là vòng đầu tiên trong phễu", "explanation": "Tỉ lệ được gọi đang là 30%, tăng gấp đôi khó hơn nhiều." },
      { "text": "Luyện vòng cuối, vì vòng cuối quyết định tất cả", "explanation": "Vòng cuối đã ở mức 60%, tăng tối đa cũng chưa tới gấp đôi." }
    ]
  }
]
```

### Bài tập

Viết đoạn giới thiệu bản thân dài 90 giây, gồm đúng bốn phần: bạn là ai, dự án bạn hiểu rõ nhất kèm một con số, vì sao bạn thích vị trí này, và một câu hỏi ngược lại. Viết xong thì đọc thành tiếng, bấm giờ, thu âm. Mỗi người nói một tốc độ, nên hãy đo tốc độ của chính bạn để biết 90 giây chứa được bao nhiêu chữ.

````solution title="Một bài mẫu, kèm cách đo"
```python
BAI_NOI = """
Em là Vy, học kinh tế, hai năm nay tự học machine learning vào buổi
tối. Dự án em hiểu rõ nhất là trợ lý trả lời khách cho một chuỗi cửa
hàng xe đạp. Nó đọc sổ tay sáu mươi mốt mục, trả lời và chỉ ra lấy từ
mục nào, trích đúng nguồn tám mươi bảy phần trăm. Phần em thích nhất
không phải con số đó, mà là lúc ngồi đọc mười ba câu trả lời hỏng và
nhận ra hai câu là lỗi của chính mình.
Em nộp vào đây vì tin tuyển dụng ghi rõ người làm mô hình cũng là
người theo dõi nó sau khi chạy. Em muốn học đúng việc đó.
Cho em hỏi, mô hình gần nhất của nhóm hỏng vì lý do gì ạ?
"""
GIAY = 45  # bấm giờ lúc bạn đọc to đoạn trên, rồi sửa số này
tieng = len(BAI_NOI.split())
toc_do = tieng / GIAY
print(f"{tieng} tiếng trong {GIAY} giây, tức {toc_do:.1f} tiếng mỗi giây")
print(f"90 giây chứa được khoảng {90 * toc_do:.0f} tiếng")
```

```output
134 tiếng trong 45 giây, tức 3.0 tiếng mỗi giây
90 giây chứa được khoảng 268 tiếng
```

Bài mẫu ngắn hơn 90 giây, và như vậy là tốt: người ta sẽ hỏi tiếp vào đúng chỗ bạn muốn được hỏi.
````

Luyện thêm có chấm tự động: [Ghép món vừa đủ tiền](/practice/ghep-mon-vua-tien), [Chọn việc cho một tháng](/practice/chon-viec-mot-thang) và [Sửa hàm recall do AI viết](/practice/sua-recall-ai-viet). Đây là bài cuối của khóa học. Chúc bạn may mắn, và nhớ quay lại sửa hồ sơ sau mỗi dự án mới.
