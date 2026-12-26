## Trực giác

Bạn có hai người bạn: An và Bình. Cuối tuần cả nhóm muốn thuê phim. An mê phim hành động, thỉnh thoảng xem hài, ghét phim tình cảm. Có hai phim đang chiếu. Bạn chọn phim nào cho An?

Bạn trả lời được ngay, nhưng máy thì cần số. Hãy cho điểm từ 0 tới 5:

| | Hành động | Hài | Lãng mạn |
|---|---|---|---|
| Sở thích của An | 5 | 1 | 0 |
| Phim A | 4 | 1 | 0 |
| Phim B | 0 | 2 | 5 |

Cách chấm tự nhiên nhất: thể loại nào An thích mà phim cũng có nhiều thì cộng nhiều điểm. Tức là nhân từng cặp rồi cộng lại.

- Phim A: $5 \cdot 4 + 1 \cdot 1 + 0 \cdot 0 = 21$ điểm.
- Phim B: $5 \cdot 0 + 1 \cdot 2 + 0 \cdot 5 = 2$ điểm.

An nên xem phim A. Bạn vừa làm ba việc mà gần như mọi mô hình ML, kể cả ChatGPT, đều làm:

1. **Biến một thứ ngoài đời thành danh sách số.** Danh sách đó gọi là **vector**. Một câu văn, một tấm ảnh, một khách hàng đều biến thành vector được.
2. **Đo xem hai vector hợp nhau tới đâu.** Phép "nhân từng cặp rồi cộng" gọi là **tích vô hướng** (dot product).
3. **Làm việc đó cho hàng nghìn cặp một lượt.** Xếp các vector thành bảng thì được **ma trận** (matrix). Nhân ma trận chỉ là tính rất nhiều tích vô hướng cùng lúc.

```video
{
  "title": "TÍCH VÔ HƯỚNG — phép toán bạn học lớp 10, đang chạy trong AI",
  "source": "Toán Thầy Việt",
  "youtubeId": "AkOna5w6yj0",
  "searchQuery": "Toán Thầy Việt TÍCH VÔ HƯỚNG — phép toán bạn học lớp 10, đang chạy trong AI",
  "length": "7:17",
  "lang": "vi",
  "note": "Phụ đề tiếng Việt. Bảy phút xem tích vô hướng bằng hình, nên xem trước khi đọc tiếp."
}
```

Cách chấm này có một lỗ hổng. Phim C có đủ mọi thứ ở mức cao nhất: $(5, 5, 5)$. Điểm của nó là 30, cao hơn cả phim A, dù nó đâu có hợp gu An hơn. Điểm cao chỉ vì *mọi con số đều to*. Tích vô hướng đang trộn hai chuyện vào nhau: hai vector có **cùng hướng** không, và chúng **dài** cỡ nào. Phần dưới đây sẽ tách hai chuyện đó ra.

## Nền tảng toán học

### Vector: một danh sách số, một mũi tên

Vector là $d$ con số xếp theo thứ tự. Viết $\mathbf{x} \in \mathbb{R}^{d}$, đọc là "x là một vector có $d$ số thực". Chữ $\mathbb{R}$ là tập số thực, tức mọi con số bạn biết, còn $d$ gọi là **số chiều**.

Có hai cách nhìn cùng một vector, và bạn nên dùng được cả hai:

- **Nhìn như danh sách:** $(5, 1, 0)$ là ba điểm sở thích.
- **Nhìn như mũi tên:** xuất phát từ gốc tọa độ, đi 5 bước theo trục thứ nhất, 1 bước theo trục thứ hai.

Hai phép tính cơ bản làm trên từng thành phần. Cộng: $(1, 2) + (3, 1) = (4, 3)$, tức là đặt hai mũi tên nối đuôi nhau. Nhân với một số: $2 \cdot (3, 1) = (6, 2)$, tức là kéo mũi tên dài gấp đôi mà không đổi hướng.

Trong khóa học này, vector mặc định được viết thành **cột**.

```video
{
  "title": "Vectors | Chapter 1, Essence of linear algebra",
  "source": "3Blue1Brown",
  "youtubeId": "fNk_zzaMoSs",
  "searchQuery": "3Blue1Brown Vectors Chapter 1, Essence of linear algebra",
  "length": "9:52",
  "lang": "en",
  "note": "Ba cách nhìn vector của dân vật lý, dân lập trình và dân toán. Phần cộng vector vẽ rất dễ hiểu."
}
```

### Độ dài của vector

Mũi tên $(3, 4)$ dài bao nhiêu? Đi ngang 3, đi lên 4, vậy theo định lý Pythagoras thì độ dài là $\sqrt{3^2 + 4^2} = 5$. Với $d$ chiều cũng y như vậy. Độ dài của vector gọi là **norm** (chuẩn). Có hai loại hay gặp:

$$
\lVert \mathbf{x} \rVert_2 = \sqrt{\sum_{j=1}^{d} x_j^2},
\qquad
\lVert \mathbf{x} \rVert_1 = \sum_{j=1}^{d} \lvert x_j \rvert
\tag{1}
$$

- $\mathbf{x}$: $(d)$, còn $x_j$ là con số thứ $j$ trong đó. Kết quả của cả hai norm là một số không âm.
- $\sum_{j=1}^{d}$ nghĩa là cộng hết từ số thứ 1 tới số thứ $d$, giống một vòng `for`.
- $\lVert \mathbf{x} \rVert_2$ (norm L2) là độ dài theo đường chim bay.
- $\lVert \mathbf{x} \rVert_1$ (norm L1) là quãng đường khi chỉ được đi dọc theo các trục, như chạy xe trong khu phố ô bàn cờ.

Với $\mathbf{x} = (3, -4)$: norm L2 bằng $\sqrt{9 + 16} = 5$, norm L1 bằng $3 + 4 = 7$.

Từ độ dài suy ra khoảng cách. Khoảng cách giữa hai điểm $\mathbf{a}$ và $\mathbf{b}$ là độ dài của mũi tên nối chúng: $\lVert \mathbf{a} - \mathbf{b} \rVert_2$.

### Tích vô hướng: hai công thức cho cùng một con số

$$
\mathbf{a}^\top \mathbf{b} = \sum_{j=1}^{d} a_j b_j = \lVert \mathbf{a} \rVert_2 \, \lVert \mathbf{b} \rVert_2 \cos\theta
\tag{2}
$$

- $\mathbf{a}, \mathbf{b}$: $(d)$, phải cùng số chiều. Kết quả là **một con số**, không phải vector.
- $\mathbf{a}^\top$ đọc là "a chuyển vị": viết cột $\mathbf{a}$ nằm ngang thành hàng, shape $(1 \times d)$.
- $\theta$ (đọc "tê-ta"): góc giữa hai mũi tên. Quên $\cos$ là gì thì xem lại [mục sin và cos](/lesson/toan-pho-thong-cho-ml?muc=sin-va-cos-toa-do-tren-mot-vong-tron).

Vế giữa là **cách tính**: nhân từng cặp rồi cộng. Vế phải là **ý nghĩa**: độ dài nhân độ dài nhân cosine của góc. Nhìn vế phải là thấy ngay lỗ hổng của phim C. Con số to lên khi hai mũi tên cùng hướng, *hoặc* khi chúng dài ra.

Dấu của kết quả cho biết quan hệ về hướng:

| Tích vô hướng | Góc | Đọc là |
|---|---|---|
| Dương | Nhọn, dưới 90° | Cùng phía |
| Bằng 0 | Đúng 90° | **Vuông góc**, không liên quan |
| Âm | Tù, trên 90° | Ngược phía |

Vì sao hai vế bằng nhau? Lấy tam giác có hai cạnh $\mathbf{a}$ và $\mathbf{b}$, cạnh thứ ba là $\mathbf{a} - \mathbf{b}$. Bình phương độ dài cạnh thứ ba, tính theo hai cách:

$$
\begin{aligned}
\lVert \mathbf{a} - \mathbf{b} \rVert_2^2 &= \lVert \mathbf{a} \rVert_2^2 + \lVert \mathbf{b} \rVert_2^2 - 2\,\mathbf{a}^\top\mathbf{b} \\
\lVert \mathbf{a} - \mathbf{b} \rVert_2^2 &= \lVert \mathbf{a} \rVert_2^2 + \lVert \mathbf{b} \rVert_2^2 - 2 \lVert \mathbf{a} \rVert_2 \lVert \mathbf{b} \rVert_2 \cos\theta
\end{aligned}
$$

Dòng đầu là khai triển bình phương từng thành phần. Dòng sau là định lý cosin học hồi lớp 10. Hai dòng bằng nhau nên phần cuối phải bằng nhau.

### Cosine similarity: chỉ quan tâm tới hướng

Muốn bỏ ảnh hưởng của độ dài thì chia cho độ dài:

$$
\cos(\mathbf{a}, \mathbf{b}) = \frac{\mathbf{a}^\top \mathbf{b}}{\lVert \mathbf{a} \rVert_2 \, \lVert \mathbf{b} \rVert_2}
\tag{3}
$$

Kết quả luôn nằm từ $-1$ (ngược hướng hoàn toàn) tới $1$ (cùng hướng hoàn toàn).

Thử với phim C. Tích vô hướng là 30, độ dài của An là $\sqrt{26} \approx 5{,}10$, độ dài của phim C là $\sqrt{75} \approx 8{,}66$. Vậy cosine là $30 / (5{,}10 \cdot 8{,}66) \approx 0{,}68$. Làm tương tự, phim A được 0,999. Phim A lại đứng đầu, đúng như ta mong.

Các hệ thống tìm kiếm thường làm trước một bước: chia mỗi vector cho độ dài của chính nó để mọi vector đều dài 1. Việc này gọi là **chuẩn hóa độ dài**. Sau đó tích vô hướng chính là cosine, khỏi phải chia nữa. Và vì lúc này $\lVert \mathbf{a} - \mathbf{b} \rVert_2^2 = 2 - 2\cos\theta$, xếp hạng theo cosine, theo tích vô hướng hay theo khoảng cách đều ra **cùng một thứ tự**.

### Phép chiếu: cái bóng của vector

Buổi trưa nắng thẳng đứng, bạn cầm nghiêng một cây gậy. Bóng của nó dưới đất là phần gậy "nằm dọc theo mặt đất". Phép chiếu tính cái bóng đó:

$$
\operatorname{proj}_{\mathbf{b}}(\mathbf{a}) = \frac{\mathbf{a}^\top \mathbf{b}}{\mathbf{b}^\top \mathbf{b}} \, \mathbf{b}
\tag{4}
$$

- Phân số là một con số, cho biết cái bóng dài bằng mấy lần $\mathbf{b}$.
- Nhân con số đó với $\mathbf{b}$ thì được một vector nằm dọc theo $\mathbf{b}$, shape $(d)$.

Thử với $\mathbf{a} = (2, 3)$ và $\mathbf{b} = (4, 1)$. Ta có $\mathbf{a}^\top\mathbf{b} = 8 + 3 = 11$ và $\mathbf{b}^\top\mathbf{b} = 16 + 1 = 17$. Cái bóng là $\frac{11}{17}(4, 1) \approx (2{,}59;\ 0{,}65)$.

Phần còn lại, $\mathbf{a}$ trừ cái bóng, luôn vuông góc với $\mathbf{b}$. Tách một vector thành "phần dọc theo" và "phần vuông góc" là một mẹo dùng đi dùng lại. Bạn sẽ gặp nó ở bài [trực giao và hình chiếu](/lesson/truc-giao-va-hinh-chieu), rồi trong [hồi quy tuyến tính](/lesson/hoi-quy-tuyen-tinh).

### Ma trận: nhiều vector xếp thành bảng

**Ma trận** $\mathbf{A} \in \mathbb{R}^{m \times k}$ là bảng số có $m$ hàng và $k$ cột. Cặp $(m \times k)$ gọi là **shape**, và luôn đọc hàng trước, cột sau. Con số ở hàng $i$, cột $j$ viết là $A_{ij}$.

Trong ML, bảng dữ liệu là ma trận $\mathbf{X}$: $(n \times d)$, có $n$ mẫu, mỗi mẫu là một hàng gồm $d$ đặc trưng.

**Nhân ma trận với vector** là lấy từng hàng tích vô hướng với vector đó. Chấm điểm cả ba phim cho An chỉ là một phép nhân:

$$
\begin{bmatrix} 4 & 1 & 0 \\ 0 & 2 & 5 \\ 5 & 5 & 5 \end{bmatrix}
\begin{bmatrix} 5 \\ 1 \\ 0 \end{bmatrix}
=
\begin{bmatrix} 21 \\ 2 \\ 30 \end{bmatrix}
$$

Shape: $(3 \times 3)$ nhân $(3)$ ra $(3)$, mỗi phim một điểm.

**Nhân ma trận với ma trận** là làm như thế cho nhiều người xem cùng lúc. Cho $\mathbf{A}$: $(m \times k)$ và $\mathbf{B}$: $(k \times n)$, tích $\mathbf{C} = \mathbf{A}\mathbf{B}$ có shape $(m \times n)$, và

$$
C_{ij} = \sum_{p=1}^{k} A_{ip} B_{pj}
\tag{5}
$$

Đọc thành lời: ô ở hàng $i$ cột $j$ là tích vô hướng của **hàng $i$ của $\mathbf{A}$** với **cột $j$ của $\mathbf{B}$**.

Mẹo nhớ shape: viết hai shape cạnh nhau, $(m \times \underline{k})(\underline{k} \times n)$. Hai số ở giữa phải bằng nhau, rồi chúng biến mất, còn lại $(m \times n)$. Đa số lỗi trong code deep learning bắt nguồn từ chỗ này, nên hãy tập viết shape ra giấy.

```video
{
  "title": "Matrix multiplication as composition | Chapter 4, Essence of linear algebra",
  "source": "3Blue1Brown",
  "youtubeId": "XkY2DOUCWMU",
  "searchQuery": "3Blue1Brown Matrix multiplication as composition Chapter 4, Essence of linear algebra",
  "length": "10:04",
  "lang": "en",
  "note": "Vì sao nhân ma trận lại có quy tắc \"hàng nhân cột\" kỳ lạ như vậy. Có phụ đề."
}
```

### Ba cách đọc cùng một phép nhân

Càng học sâu, bạn càng cần nhìn phép nhân ma trận theo nhiều kiểu. Chưa cần nhớ hết ngay, khi nào gặp lại thì quay về bảng này:

| Cách đọc | Nội dung | Dùng khi |
|---|---|---|
| Từng ô | Mỗi ô là tích vô hướng của một hàng và một cột | Tính điểm cho mọi cặp, như trong attention |
| Từng cột | Mỗi cột của $\mathbf{C}$ là các cột của $\mathbf{A}$ pha trộn theo tỉ lệ ghi trong cột tương ứng của $\mathbf{B}$ | Hiểu mô hình tuyến tính |
| Tổng nhiều bảng | $\mathbf{C}$ là tổng của $k$ bảng, bảng thứ $p$ tạo từ cột $p$ của $\mathbf{A}$ và hàng $p$ của $\mathbf{B}$ | Nén ma trận, [SVD](/lesson/ma-tran-doi-xung-va-svd) |

Bảng tạo từ một cột $\mathbf{u}$ và một hàng $\mathbf{v}^\top$ gọi là **tích ngoài** (outer product): ô $(i, j)$ bằng $u_i v_j$, y như bảng cửu chương.

### Những gì được và không được làm

$$
\begin{aligned}
\mathbf{A}\mathbf{B} &\neq \mathbf{B}\mathbf{A} \\
(\mathbf{A}\mathbf{B})\mathbf{C} &= \mathbf{A}(\mathbf{B}\mathbf{C}) \\
(\mathbf{A}\mathbf{B})^\top &= \mathbf{B}^\top \mathbf{A}^\top
\end{aligned}
\tag{6}
$$

- **Không được đổi chỗ.** Với số thường thì $3 \cdot 5 = 5 \cdot 3$, với ma trận thì nói chung khác nhau. Giống như đi tất rồi đi giày khác hẳn đi giày rồi đi tất.
- **Được đặt ngoặc chỗ nào cũng được.** Kết quả như nhau, nhưng *công sức* thì không. Nhân $(m \times k)$ với $(k \times n)$ tốn $m \cdot k \cdot n$ phép nhân số. Với $\mathbf{A}, \mathbf{B}$ cỡ $(1000 \times 1000)$ và một vector $\mathbf{x}$, tính $(\mathbf{A}\mathbf{B})\mathbf{x}$ tốn khoảng một tỉ phép nhân, còn $\mathbf{A}(\mathbf{B}\mathbf{x})$ chỉ tốn hai triệu.
- **Chuyển vị thì đảo thứ tự.** Muốn cởi ra thì phải cởi giày trước rồi mới tới tất.

Hai ma trận đặc biệt nên biết mặt: **ma trận đơn vị** $\mathbf{I}$ có đường chéo toàn 1, chỗ khác toàn 0, nhân vào không đổi gì, giống số 1. **Ma trận chéo** chỉ có số trên đường chéo, nhân vào thì kéo dài hay co ngắn từng chiều.

### Hai bảng "ai giống ai" từ dữ liệu

Với $\mathbf{X}$: $(n \times d)$, mỗi hàng là một mẫu:

- $\mathbf{X}\mathbf{X}^\top$ có shape $(n \times n)$: ô $(i, j)$ cho biết **mẫu** $i$ và **mẫu** $j$ hợp nhau cỡ nào.
- $\mathbf{X}^\top\mathbf{X}$ có shape $(d \times d)$: ô $(i, j)$ cho biết **đặc trưng** $i$ và **đặc trưng** $j$ có hay cùng lớn cùng nhỏ không.

Quên cái nào là cái nào cũng không sao. Nhìn shape là biết mình đang so cái gì với cái gì.

## Trực quan hóa và video

![Bên trái: vector a và hình chiếu của nó lên b, phần dư vuông góc với b. Bên phải: ba vector so với cùng một vector q, góc nhọn cho tích dương, góc vuông cho 0, góc tù cho tích âm.](/images/tich-vo-huong.svg)

Hình trái là cái bóng trong công thức (4): mũi tên $\mathbf{a}$ tách thành phần nằm trên $\mathbf{b}$ và phần vuông góc. Hình phải cho thấy dấu của tích vô hướng chỉ phụ thuộc vào góc.

**Tự thử:** đoán trước rồi mới tính.

1. Ở hình trái, kéo $\mathbf{b}$ dài gấp đôi thì cái bóng có đổi không? Kiểm tra bằng (4).
2. Ở hình phải, nhân $\mathbf{q}$ với 3. Tích vô hướng nào đổi, cosine nào đổi?
3. Mở [trang Mô phỏng](/playground?id=linear-transform) và chọn "Xoay 60°". Góc giữa hai mũi tên màu trước và sau khi xoay có bằng nhau không? [Bài về biến đổi tuyến tính](/lesson/bien-doi-tuyen-tinh-va-eigenvector) giải thích phép này.

````solution title="Đáp án phần Tự thử"
1. Không đổi. Thay $\mathbf{b}$ bằng $2\mathbf{b}$ trong (4) thì tử gấp đôi, mẫu gấp bốn, rồi nhân với một vector dài gấp đôi. Ba thứ triệt tiêu hết. Cái bóng chỉ phụ thuộc vào *phương* của $\mathbf{b}$.
2. Tích dương và tích âm đều gấp 3, tích bằng 0 thì vẫn bằng 0. Cosine không đổi cái nào, vì phép chia cho độ dài đã khử mất số 3.
3. Bằng nhau. Phép xoay giữ nguyên độ dài mọi mũi tên và góc giữa chúng, nên tích vô hướng cũng giữ nguyên.
````

```video
{
  "title": "Dot products and duality | Chapter 9, Essence of linear algebra",
  "source": "3Blue1Brown",
  "youtubeId": "LyGKycYT2v0",
  "searchQuery": "3Blue1Brown Dot products and duality Chapter 9, Essence of linear algebra",
  "length": "14:12",
  "lang": "en",
  "note": "Vì sao phép chiếu và tích vô hướng lại là một, giải thích bằng hình động."
}
```

## Code thực hành

Hãy sửa các con số trong từng khối rồi bấm chạy lại. Đó là cách nhanh nhất để công thức ngấm vào đầu.

### Chấm điểm phim

```python title="Tích vô hướng, độ dài và cosine từ đầu"
import math

import numpy as np


def dot(a: list[float], b: list[float]) -> float:
    """Nhân từng cặp rồi cộng lại, công thức (2)."""
    if len(a) != len(b):  # zip sẽ âm thầm bỏ phần thừa nếu không kiểm tra
        raise ValueError(f"độ dài khác nhau: {len(a)} và {len(b)}")
    return sum(x * y for x, y in zip(a, b))


def norm(a: list[float]) -> float:
    """Norm L2 là căn của tích vô hướng với chính nó."""
    return math.sqrt(dot(a, a))


def cosine(a: list[float], b: list[float]) -> float:
    """Công thức (3). Không dùng được khi có vector toàn số 0."""
    return dot(a, b) / (norm(a) * norm(b))


an = [5.0, 1.0, 0.0]  # hành động, hài, lãng mạn
movies = {"A": [4.0, 1.0, 0.0], "B": [0.0, 2.0, 5.0], "C": [5.0, 5.0, 5.0]}
for name, movie in movies.items():
    print(f"{name}: dot = {dot(an, movie):4.0f}, "
          f"cosine = {cosine(an, movie):.3f}")

# Đối chiếu với NumPy trên phim C
u, v = np.array(an), np.array(movies["C"])  # shape: (3,), (3,)
reference = u @ v / (np.linalg.norm(u) * np.linalg.norm(v))
print("khớp NumPy:", math.isclose(cosine(an, movies["C"]), reference))
```

```output
A: dot =   21, cosine = 0.999
B: dot =    2, cosine = 0.073
C: dot =   30, cosine = 0.679
khớp NumPy: True
```

Theo tích vô hướng thì phim C đứng đầu, theo cosine thì phim A đứng đầu. Không có cách nào "đúng" tuyệt đối. Nếu độ dài mang ý nghĩa, ví dụ phim càng nổi tiếng thì vector càng dài, có thể bạn muốn giữ nó lại.

### Phép chiếu

```python title="Cái bóng của a trên b, công thức (4)"
import numpy as np


def project(a: np.ndarray, b: np.ndarray) -> np.ndarray:
    """Phần của a nằm dọc theo b. Cả hai có shape (d,)."""
    return (a @ b) / (b @ b) * b  # vô hướng * (d,) -> (d,)


a = np.array([2.0, 3.0])
b = np.array([4.0, 1.0])
along = project(a, b)  # phần dọc theo b
residual = a - along  # phần dư
print("dọc theo b:", along.round(3))
print("phần dư:   ", residual.round(3))
print("vuông góc với b:", np.isclose(residual @ b, 0.0))
print("b dài gấp đôi:", project(a, 2 * b).round(3))  # không đổi
```

```output
dọc theo b: [2.588 0.647]
phần dư:    [-0.588  2.353]
vuông góc với b: True
b dài gấp đôi: [2.588 0.647]
```

### Nhân ma trận theo ba cách đọc

```python title="Cùng một kết quả, ba góc nhìn"
import numpy as np


def matmul_entries(A: np.ndarray, B: np.ndarray) -> np.ndarray:
    """Từng ô: C[i, j] = hàng i của A nhân vô hướng cột j của B."""
    m, k = A.shape
    k2, n = B.shape
    if k != k2:  # hai chiều ở giữa phải khớp
        raise ValueError(f"không nhân được {A.shape} với {B.shape}")
    C = np.zeros((m, n))
    for i in range(m):
        for j in range(n):
            for p in range(k):
                C[i, j] += A[i, p] * B[p, j]
    return C


def matmul_columns(A: np.ndarray, B: np.ndarray) -> np.ndarray:
    """Từng cột: mỗi cột của C là tổ hợp các cột của A."""
    columns = [A @ B[:, j] for j in range(B.shape[1])]  # mỗi cột: (m,)
    return np.stack(columns, axis=1)  # shape: (m, n)


def matmul_outer(A: np.ndarray, B: np.ndarray) -> np.ndarray:
    """Tổng k tích ngoài, mỗi tích có shape (m, n)."""
    return sum(np.outer(A[:, p], B[p]) for p in range(A.shape[1]))


rng = np.random.default_rng(0)
A = rng.normal(size=(4, 3))  # m = 4, k = 3
B = rng.normal(size=(3, 2))  # k = 3, n = 2
for function in (matmul_entries, matmul_columns, matmul_outer):
    C = function(A, B)
    print(function.__name__, C.shape, np.allclose(C, A @ B))

print("(AB)^T = B^T A^T:", np.allclose((A @ B).T, B.T @ A.T))
```

```output
matmul_entries (4, 2) True
matmul_columns (4, 2) True
matmul_outer (4, 2) True
(AB)^T = B^T A^T: True
```

Trong code thật bạn chỉ viết `A @ B`. Ba hàm trên để thấy bên trong nó làm gì. Các vòng lặp Python này chậm hơn `@` hàng trăm lần, đúng như bài [NumPy](/lesson/numpy-va-vectorization) đã đo.

### Ai giống ai trong cả bảng

```python title="Ma trận cosine, đối chiếu với scikit-learn"
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity


def cosine_matrix(X: np.ndarray) -> np.ndarray:
    """X: (n, d) -> (n, n), mọi cặp hàng của X."""
    lengths = np.linalg.norm(X, axis=1, keepdims=True)  # shape: (n, 1)
    unit = X / np.maximum(lengths, 1e-12)  # mỗi hàng dài 1, (n, d)
    return unit @ unit.T  # (n, d) @ (d, n) -> (n, n)


X = np.array([[5.0, 1.0, 0.0], [4.0, 1.0, 0.0], [0.0, 2.0, 5.0]])
S = cosine_matrix(X)
print(S.round(3))
print("đối xứng:", np.allclose(S, S.T))
print("khớp sklearn:", np.allclose(S, cosine_similarity(X)))

# Với vector dài 1: bình phương khoảng cách = 2 - 2 cos
unit = X / np.linalg.norm(X, axis=1, keepdims=True)
sq_dist = ((unit[0] - unit[2]) ** 2).sum()
print("2 - 2cos:", np.isclose(sq_dist, 2 - 2 * S[0, 2]))
```

```output
[[1.    0.999 0.073]
 [0.999 1.    0.09 ]
 [0.073 0.09  1.   ]]
đối xứng: True
khớp sklearn: True
2 - 2cos: True
```

Đường chéo bằng 1 vì vector nào cũng cùng hướng với chính nó. Đây là phép kiểm tra nhanh mỗi khi bạn tự viết ma trận độ giống nhau.

### Đếm công trước khi chạy

```python title="Đặt ngoặc ở đâu thì rẻ?"
import numpy as np


def cost(left: tuple[int, int], right: tuple[int, int]) -> int:
    """Số phép nhân khi nhân (m, k) với (k, n)."""
    m, k = left
    k2, n = right
    assert k == k2, "hai chiều ở giữa phải khớp"
    return m * k * n


d = 1000
square, column = (d, d), (d, 1)
print("(AB)x:", f"{cost(square, square) + cost(square, column):,}")
print("A(Bx):", f"{cost(square, column) + cost(square, column):,}")

rng = np.random.default_rng(0)
A, B = rng.normal(size=(2, 50, 50))  # hai ma trận (50, 50)
x = rng.normal(size=50)
print("cùng kết quả:", np.allclose((A @ B) @ x, A @ (B @ x)))
```

```output
(AB)x: 1,001,000,000
A(Bx): 2,000,000
cùng kết quả: True
```

## Bẫy thường gặp trong production

### Dùng `*` khi muốn `@`

Trong NumPy và PyTorch, `*` nhân từng ô với nhau, còn `@` mới là nhân ma trận. Trong công thức, phép nhân từng ô viết là $\mathbf{A} \odot \mathbf{B}$ và có tên là **tích Hadamard**. Khi cả hai ma trận đều vuông, dùng nhầm vẫn ra đúng shape và không báo lỗi gì.

```python title="Đúng shape, sai kết quả"
import numpy as np

A = np.array([[1, 2], [3, 4]])
swap = np.array([[0, 1], [1, 0]])  # nhân bên phải sẽ đổi chỗ hai cột
print("A * swap:", (A * swap).tolist())  # chỉ là nhân từng ô
print("A @ swap:", (A @ swap).tolist())  # đổi chỗ hai cột của A

v = np.array([1.0, 2.0, 3.0])  # shape: (3,)
print("v.T:", v.T.shape)  # chuyển vị mảng một chiều không làm gì cả
print("v @ v.T:", v @ v.T)  # vẫn là tích vô hướng
print("tích ngoài:", np.outer(v, v).shape)
```

```output
A * swap: [[0, 2], [3, 0]]
A @ swap: [[2, 1], [4, 3]]
v.T: (3,)
v @ v.T: 14.0
tích ngoài: (3, 3)
```

Nửa sau là một biến thể của cùng loại lỗi: với mảng một chiều, `v.T` vẫn có shape `(3,)`. Muốn có bảng $(3 \times 3)$ thì dùng `np.outer(v, v)`. Khi viết test cho code có ma trận, luôn chọn các chiều **khác nhau**, ví dụ 4, 3, 2 thay vì 3, 3, 3, để lỗi kiểu này lộ ra ngay.

### Đơn vị đo quyết định ai giống ai

Mỗi khách hàng có tuổi và thu nhập tính bằng đồng: $(25;\ 20\,000\,000)$. Khi tính khoảng cách hay cosine, thu nhập lớn gấp gần triệu lần nên tuổi coi như không tồn tại. Đổi sang triệu đồng thì danh sách "khách hàng giống nhất" đổi theo, dù chẳng ai thay đổi gì. Hãy đưa các cột về cùng thang đo trước, như bài tập [chuẩn hóa từng cột](/practice/chuan-hoa-cot), và lưu lại các con số dùng để chuẩn hóa cho lúc phục vụ thật.

### Tìm kiếm bằng tích vô hướng mà quên chuẩn hóa

**Embedding** là vector do mô hình tạo ra để đại diện cho một văn bản hay tấm ảnh. Kho lưu embedding thường cho chọn cách so: cosine, inner product (chính là tích vô hướng) hoặc L2. Nếu chọn inner product mà embedding chưa có độ dài 1, các vector dài sẽ lọt vào kết quả của mọi câu hỏi, đúng kiểu phim C. Dấu hiệu là vài tài liệu xuất hiện đi xuất hiện lại khắp nơi. In thử `np.linalg.norm(embeddings, axis=1)` là biết.

### Tràn số khi nén embedding

Để tiết kiệm bộ nhớ, người ta nén mỗi số từ 4 byte xuống 1 byte (kiểu `int8`), chỉ chứa được từ $-128$ tới $127$. Tích của hai số như vậy có thể lên tới $(-128) \times (-128) = 16\,384$, vượt xa sức chứa.

```python title="Tích vô hướng trên int8"
import numpy as np

q = np.array([100, 100, 100], dtype=np.int8)
print("sai:", q @ q)  # quay vòng trong khoảng -128..127
wide = q.astype(np.int32)  # mở rộng kiểu trước khi nhân
print("đúng:", wide @ wide)
```

```output
sai: 48
đúng: 30000
```

Kết quả sai mà không có cảnh báo nào. Nhớ đổi sang kiểu rộng hơn trước khi nhân.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "tai-lieu-lap-lai",
    "prompt": "Trang tìm kiếm của bạn luôn trả về cùng ba tài liệu dài cho gần như mọi câu hỏi. Hệ thống đang so embedding bằng inner product. Kiểm tra gì trước?",
    "options": [
      { "text": "Độ dài của các embedding trong kho", "explanation": "Đúng. Tích vô hướng lớn theo độ dài vector. Nếu ba tài liệu đó có vector dài bất thường, chúng thắng ở mọi câu hỏi. Chuẩn hóa về độ dài 1 sẽ loại yếu tố này.", "correct": true },
      { "text": "Số chiều của embedding, vì có thể quá nhỏ", "explanation": "Số chiều nhỏ làm kết quả kém chính xác nói chung, nhưng không giải thích vì sao luôn là đúng ba tài liệu đó." },
      { "text": "Thứ tự nhân trong `Q @ X.T`", "explanation": "Sai thứ tự sẽ báo lỗi shape hoặc cho điểm vô nghĩa ở khắp nơi, không tạo ra một nhóm nhỏ luôn đứng đầu." },
      { "text": "Đổi inner product sang khoảng cách L1", "explanation": "Đổi cách so trước khi biết nguyên nhân chỉ che triệu chứng, và L1 cũng bị độ dài của vector ảnh hưởng." }
    ]
  },
  {
    "id": "xtx-hay-xxt",
    "prompt": "`X` có shape `(10000, 50)`: 10.000 khách hàng, 50 đặc trưng. Bạn muốn biết những **đặc trưng** nào gần như trùng lặp nhau. Sau khi chuẩn hóa từng cột, nên tính gì?",
    "options": [
      { "text": "`X @ X.T`", "explanation": "Kết quả có shape `(10000, 10000)`: so khách hàng với khách hàng, sai đối tượng và tốn 800 MB bộ nhớ." },
      { "text": "`X.T @ X`", "explanation": "Đúng. `(50, 10000) @ (10000, 50)` ra `(50, 50)`, mỗi ô so một cặp đặc trưng. Chuẩn hóa cột rồi chia cho n thì đây chính là bảng tương quan.", "correct": true },
      { "text": "`X * X`", "explanation": "Đây là bình phương từng ô, shape vẫn `(10000, 50)`, không so sánh cặp nào cả." }
    ]
  },
  {
    "id": "thu-tu-lora",
    "prompt": "LoRA là cách tinh chỉnh mô hình ngôn ngữ lớn cho rẻ: thay vì sửa một ma trận khổng lồ, người ta cộng thêm phần `B @ A @ x` với hai ma trận mỏng, `B`: `(4096, 8)` và `A`: `(8, 4096)`, còn `x`: `(4096,)`. Đồng nghiệp viết `(B @ A) @ x` và thấy chậm hơn hẳn. Vì sao?",
    "options": [
      { "text": "Vì hai cách cho kết quả khác nhau, nên cách này phải tính thêm một lượt để sửa", "explanation": "Đặt ngoặc chỗ nào cũng ra cùng kết quả, theo (6), chỉ lệch ở mức sai số làm tròn." },
      { "text": "Vì `@` trong Python tính từ phải sang trái, dấu ngoặc bắt nó làm ngược lại", "explanation": "Ngược lại, `@` tính từ trái sang phải. Chính vì thế viết `B @ A @ x` không ngoặc cũng rơi vào cách chậm." },
      { "text": "Vì `B @ A` tạo ma trận `(4096, 4096)`, tốn thêm hơn 130 triệu phép nhân", "explanation": "Đúng. `B @ A` tốn 4096·8·4096 phép nhân. Viết `B @ (A @ x)` chỉ tốn 8·4096 + 4096·8 = 65.536 phép và không tạo ma trận lớn nào.", "correct": true },
      { "text": "Vì `A` và `B` không vuông nên thư viện không chạy song song được", "explanation": "Thư viện tính toán chạy song song với ma trận chữ nhật bình thường. Vấn đề là số phép tính." }
    ]
  },
  {
    "id": "cosine-am",
    "prompt": "Hai embedding có cosine bằng 0. Kết luận nào chắc chắn đúng?",
    "options": [
      { "text": "Hai văn bản có nghĩa trái ngược nhau", "explanation": "Ngược hướng ứng với cosine gần -1. Ngay cả khi đó, \"trái nghĩa\" vẫn tùy vào cách mô hình được huấn luyện." },
      { "text": "Cái bóng của vector này trên vector kia là vector 0", "explanation": "Đúng. Cosine bằng 0 thì tích vô hướng bằng 0, nên theo (4) hình chiếu là vector 0.", "correct": true },
      { "text": "Khoảng cách giữa hai vector là lớn nhất có thể", "explanation": "Với hai vector dài 1, bình phương khoảng cách bằng 2 khi cosine bằng 0, nhưng lên tới 4 khi cosine bằng -1." },
      { "text": "Ít nhất một vector là vector 0", "explanation": "Vector 0 làm cosine không tính được (chia cho 0), chứ không phải bằng 0. Hai vector khác 0 mà vuông góc là đủ." }
    ]
  }
]
```

### Bài tập

Trong một kho embedding, bạn tìm ra một hướng $\mathbf{u}$ thể hiện "văn bản dài hay ngắn". Bạn không muốn chuyện dài ngắn ảnh hưởng tới tìm kiếm. Viết hàm `remove_direction(X, u)` xóa phần dọc theo $\mathbf{u}$ khỏi **mọi hàng** của `X` shape $(n \times d)$, trả về ma trận cùng shape.

Yêu cầu: không dùng vòng lặp, không tạo ma trận $(d \times d)$, và đừng cho rằng $\mathbf{u}$ có độ dài 1.

````solution title="Lời giải"
Áp dụng công thức (4) cho từng hàng $\mathbf{x}_i$: trừ đi hình chiếu của nó lên $\mathbf{u}$. Gộp mọi hàng lại, với $\hat{\mathbf{u}} = \mathbf{u} / \lVert \mathbf{u} \rVert_2$:

$$
\mathbf{X}' = \mathbf{X} - (\mathbf{X}\hat{\mathbf{u}})\,\hat{\mathbf{u}}^\top
$$

- $\mathbf{X}\hat{\mathbf{u}}$: $(n \times d)(d) = (n)$, hệ số chiếu của từng hàng.
- Tích ngoài của vector $(n)$ và vector $(d)$ có shape $(n \times d)$, trừ được cho $\mathbf{X}$.

```python title="Loại bỏ một hướng khỏi embedding"
import numpy as np


def remove_direction(X: np.ndarray, u: np.ndarray) -> np.ndarray:
    """X: (n, d), u: (d,) -> (n, d), mọi hàng vuông góc với u."""
    length = np.linalg.norm(u)
    if length == 0:  # vector 0 không chỉ hướng nào
        raise ValueError("u phải khác vector 0")
    unit = u / length  # shape: (d,)
    coefficients = X @ unit  # shape: (n,)
    return X - np.outer(coefficients, unit)  # (n, d) - (n, d)


rng = np.random.default_rng(0)
X = rng.normal(size=(5, 4))
u = np.array([1.0, 2.0, 0.0, -1.0])
cleaned = remove_direction(X, u)
print("shape:", cleaned.shape)
print("vuông góc với u:", np.allclose(cleaned @ u, 0.0))
again = remove_direction(cleaned, u)  # làm lần nữa không đổi gì
print("làm lại không đổi:", np.allclose(again, cleaned))
```

```output
shape: (5, 4)
vuông góc với u: True
làm lại không đổi: True
```

Cách khác là nhân với $\mathbf{I} - \hat{\mathbf{u}}\hat{\mathbf{u}}^\top$ shape $(d \times d)$. Kết quả giống hệt, nhưng tốn $n \cdot d^2$ phép nhân thay vì khoảng $2nd$. Đây lại là chuyện đặt ngoặc ở đâu.
````

Muốn luyện thêm thì có:

- [Bộ đề vector và ma trận](/problems/vector-ma-tran): tính tay có đáp án, giải từng bước.
- [Khoảng cách từng cặp](/practice/khoang-cach-tung-cap) và [cosine từng cặp](/practice/cosine-tung-cap): viết code không dùng vòng lặp.
- [Sổ tay công thức](/formulas) khi cần tra nhanh.

Bài tiếp theo, [hệ phương trình và hạng](/lesson/he-phuong-trinh-va-hang), dùng ma trận để giải thứ bạn đã làm từ cấp hai, rồi hỏi khi nào thì không giải được.
