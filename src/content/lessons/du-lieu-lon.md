## Trực giác

Bạn mới vào làm ở một ứng dụng gọi xe. 20.000 tài xế, cứ năm giây mỗi điện thoại gửi vị trí một lần, mỗi người chạy tám tiếng. Nhân nhẩm: $20.000 \times 12 \times 60 \times 8 = 115$ triệu dòng **mỗi ngày**. Sếp hỏi: "Tốc độ trung bình ở từng quận tuần rồi là bao nhiêu?"

Bạn gõ `pd.read_csv("tuan-roi.csv")` như mọi lần. Quạt máy rú lên, con chuột đứng hình, rồi hiện ra một chữ: `Killed`.

Không phải tại bạn kém. Mọi thứ ở [bài pandas](/lesson/du-lieu-voi-pandas) đều ngầm giả định *toàn bộ dữ liệu nằm vừa trong bộ nhớ*. Khi điều đó không còn đúng, có ba lối ra, và nên thử theo thứ tự này:

1. **Đọc ít đi.** Câu hỏi chỉ cần hai cột mà bạn bắt máy đọc cả sáu.
2. **Đọc từng khúc**, mỗi khúc tóm lại thành vài con số rồi ghép.
3. **Chia cho nhiều máy**, mỗi máy một phần. Đây là việc của Spark.

Hình dung một lớp học đếm phiếu bầu. Một người đếm hết thùng phiếu thì lâu. Chia mỗi tổ một xấp, tổ nào cũng ghi ra "An 12, Bình 9", rồi lớp trưởng cộng mấy tờ giấy nhỏ lại. Không ai phải bê cả thùng phiếu đi đâu. Gần như toàn bộ ngành dữ liệu lớn nằm trong hình ảnh đó, và phần khó nằm ở chỗ: *việc nào chia ra rồi ghép lại được, việc nào thì không*.

```video
{
  "title": "Spark - Bài 1: Spark Introduction",
  "source": "Study Data",
  "youtubeId": "c57j4POPZQI",
  "searchQuery": "Study Data Spark - Bài 1 Spark Introduction",
  "length": "10:49",
  "lang": "vi",
  "note": "Spark ra đời để giải quyết chuyện gì, bằng tiếng Việt."
}
```

## Nền tảng toán học

### Tính nhẩm trước khi mở máy

Trước khi chọn công cụ, hãy ước lượng. Đọc $S$ byte bằng $p$ ổ đĩa, mỗi ổ đọc được $B$ byte mỗi giây, thì mất ít nhất:

$$
T \approx \frac{S}{p\,B}
\tag{1}
$$

- $S$: dung lượng thật sự phải đọc. $p$: số ổ đĩa hoặc số máy đọc cùng lúc. $B$: ổ SSD thường cỡ 0,5 tới vài GB mỗi giây.

File CSV 60 GB trên một ổ 0,5 GB mỗi giây: hai phút chỉ để *đọc*, chưa tính toán gì. Công thức này cũng chỉ ra hai cách làm nhanh: giảm $S$, hoặc tăng $p$. Giảm $S$ rẻ hơn nhiều, nên luôn thử trước.

### Xếp theo cột thì đọc ít hơn và nén được nhiều hơn

CSV xếp dữ liệu theo dòng: xong tài xế này mới tới tài xế kia. Muốn lấy mỗi cột tốc độ cũng phải đi qua hết. **Parquet** xếp theo cột: mọi con số tốc độ nằm liền nhau, đọc cột nào thì mở đúng cột đó. ([Bài SQL cho ML](/lesson/sql-cho-ml) đã nói qua ý này khi so OLTP với OLAP.)

Các giá trị cùng cột lại rất giống nhau nên nén rất tốt. Ba mẹo chính:

- **Từ điển** (dictionary encoding): cột quận chỉ có 24 tên. Ghi bảng tên một lần, rồi mỗi dòng chỉ ghi số thứ tự.
- **Độ lặp** (run-length encoding): "Quận 1" lặp 5.000 lần liền thì ghi một lần kèm số 5.000.
- **Hiệu** (delta encoding): giờ gửi tăng dần từng chút, nên chỉ ghi phần tăng thêm.

Với từ điển, một cột có $n$ dòng và $k$ giá trị khác nhau tốn chừng:

$$
n \,\lceil \log_2 k \rceil \text{ bit}
\tag{2}
$$

- $\lceil \cdot \rceil$: làm tròn lên. Với $k = 24$ là 5 bit mỗi dòng, trong khi chữ "Quận 07" trong CSV tốn 9 byte, tức 72 bit.

Parquet còn cắt file thành từng **khối dòng** (row group) và ghi sẵn số nhỏ nhất, lớn nhất của mỗi cột trong khối. Hỏi "tốc độ trên 200" mà khối nào có số lớn nhất là 90 thì bỏ qua cả khối, không cần mở.

### Con số nào ghép lại được?

Muốn chia việc, mỗi phần phải tóm được thành vài con số, và ghép các bản tóm tắt lại phải ra đúng kết quả của cả bảng. Tổng, số đếm, lớn nhất, nhỏ nhất thì hiển nhiên. Trung bình thì phải mang theo **số dòng**. Độ lệch chuẩn cũng ghép được, nếu mỗi phần giữ ba số: số dòng $n$, trung bình $\bar{x}$ và tổng bình phương độ lệch $M$:

$$
\begin{aligned}
n &= n_a + n_b, \qquad \delta = \bar{x}_b - \bar{x}_a \\[0.6em]
\bar{x} &= \bar{x}_a + \delta\,\frac{n_b}{n} \\[0.9em]
M &= M_a + M_b + \delta^2\,\frac{n_a\,n_b}{n}, \qquad s = \sqrt{\frac{M}{n - 1}}
\end{aligned}
\tag{3}
$$

- $a, b$: hai phần dữ liệu. $s$: độ lệch chuẩn của cả hai phần gộp lại. Mọi ký hiệu đều là số vô hướng.

**Trung vị thì không ghép được**: biết trung vị của hai nửa không suy ra được trung vị của cả bảng. "Có bao nhiêu khách khác nhau" cũng vậy, vì một khách có thể xuất hiện ở cả hai nửa. Với những câu này, bạn phải gom dữ liệu lại một chỗ, hoặc chấp nhận con số gần đúng.

### MapReduce: chia, chuyển, gộp

Bài đếm phiếu có tên là **MapReduce**. Mỗi máy tóm phần của mình (**map**), gửi các bản tóm tắt cùng khóa về cùng một máy (**shuffle**), rồi máy đó gộp lại (**reduce**). "Cùng khóa về cùng máy" được bảo đảm bằng hàm băm:

$$
j(k) = h(k) \bmod R,
\qquad
T = \max_{j = 1, \dots, R} T_j
\tag{4}
$$

- $k$: khóa, ví dụ tên quận. $h$: hàm băm, biến khóa thành một số nguyên. $R$: số máy gộp. $j(k)$: máy phụ trách khóa $k$.
- $T_j$: thời gian làm việc của máy $j$. $T$: thời gian của cả bước.

Hai điều cần nhớ. Shuffle là bước đắt nhất, vì dữ liệu phải chạy qua mạng. Và cả bước chỉ xong khi **máy chậm nhất** xong. Nếu một nửa số chuyến xe nằm ở quận Hoàn Kiếm thì máy giữ Hoàn Kiếm làm việc quần quật còn những máy khác ngồi chơi. Bệnh này gọi là **lệch khóa** (data skew).

Kể cả khi chia đều, thêm máy cũng không nhanh lên mãi. Nếu phần $s$ của công việc không chia được, thì dù có $p$ máy, tốc độ chỉ tăng lên $G(p)$ lần:

$$
G(p) = \frac{1}{s + \dfrac{1 - s}{p}} \;\le\; \frac{1}{s}
\tag{5}
$$

Đó là **định luật Amdahl**. Chỉ cần 5% công việc phải làm tuần tự thì một nghìn máy cũng không nhanh quá 20 lần.

### Đếm số khách khác nhau bằng 4 KB

Đếm chính xác thì phải nhớ mã của mọi khách đã thấy. **HyperLogLog** dựa vào một trò tung đồng xu: tung tới khi ra mặt ngửa. Nếu ai đó khoe "có lần tôi ra 10 mặt sấp liền", bạn đoán người đó đã tung cỡ $2^{10}$ lượt. Băm mã khách ra một dãy bit ngẫu nhiên, đếm số bit 0 đứng đầu, và chỉ nhớ **kỷ lục**. Một khách xuất hiện một nghìn lần vẫn cho đúng dãy bit ấy, nên không bị đếm lại.

Một kỷ lục thì quá may rủi, nên chia khách vào $m$ ô, mỗi ô giữ kỷ lục riêng $M_j$, rồi lấy trung bình điều hòa:

$$
\hat{N} = \alpha_m\, m^2 \left( \sum_{j=1}^{m} 2^{-M_j} \right)^{-1},
\qquad
\frac{\mathrm{sd}(\hat{N})}{N} \approx \frac{1{,}04}{\sqrt{m}}
\tag{6}
$$

- $m$: số ô, là lũy thừa của 2. $M_j$: vị trí lớn nhất của bit 1 đầu tiên trong ô $j$. $\alpha_m \approx 0{,}72$: hằng số sửa độ lệch.
- Với $m = 4096$, mỗi ô 1 byte: 4 KB cho sai số khoảng 1,6%, dù có một nghìn hay một tỉ khách.

Và nó **ghép được**: kỷ lục của hai máy là số lớn hơn trong hai kỷ lục. Các kho dữ liệu lớn dùng đúng cách này đằng sau hàm `APPROX_COUNT_DISTINCT`.

### Dữ liệu chảy không ngừng: giờ xảy ra và giờ tới nơi

Có những việc không chờ được tới cuối ngày. Khi đó dữ liệu là một **dòng chảy** (stream), và mỗi sự kiện có hai mốc giờ: lúc nó *xảy ra* và lúc nó *tới máy chủ*. Xe chạy vào hầm, sáu phút sau mới có sóng. Muốn đếm số lượt đặt xe từng ô 5 phút, phải đếm theo giờ xảy ra, và phải quyết định chờ kẻ tới trễ bao lâu. **Mốc nước** (watermark) là lời hứa "mình nghĩ mọi sự kiện trước mốc này đã tới đủ":

$$
W(t) = \max_{i \in \mathcal{A}(t)} e_i - L
\tag{7}
$$

- $\mathcal{A}(t)$: những sự kiện đã tới máy chủ trước giờ $t$. $e_i$: giờ xảy ra của sự kiện $i$. $L$: thời gian bạn chịu chờ. Ô $[a, b)$ được đóng sổ khi $W(t) \ge b$.
- $L$ nhỏ: có số sớm nhưng sót người tới trễ. $L$ lớn: đủ số nhưng ai cũng phải đợi.

## Trực quan hóa và video

![Ba hình cạnh nhau. Hình trái: sáu cột của bảng vị trí xếp theo dòng thì hai cột cần đọc nằm rải khắp file, xếp theo cột thì chúng nằm gọn thành hai dải liền. Hình giữa: số dòng mà sáu máy nhận, chia theo quận thì một máy nhận gấp đôi trung bình, chia theo quận và khách thì sáu máy bằng nhau. Hình phải: số lượt đặt xe từng ô 5 phút, đếm theo giờ tin tới thì có một hố sâu rồi một đỉnh gấp đôi, đếm theo giờ xảy ra thì phẳng đều như thật.](/images/du-lieu-lon.svg)

Hình bên phải là một báo động giả kinh điển. Đường truyền đứt sáu phút, điện thoại giữ tin lại rồi gửi dồn. Bảng theo dõi đếm theo giờ tin tới thấy khách "biến mất" rồi "tăng gấp đôi", cả đội bị gọi dậy lúc nửa đêm, trong khi khách vẫn đặt xe đều như mọi hôm.

### Dùng công cụ nào?

| Dữ liệu | Nên thử | Ghi chú |
|---|---|---|
| Vừa trong bộ nhớ | pandas, Polars | pandas thường cần RAM gấp vài lần cỡ file CSV |
| Vừa ổ cứng một máy | **DuckDB**, Polars đọc lười (lazy) | vài chục tới vài trăm GB vẫn ổn |
| Nhiều TB, nhiều người cùng dùng | Spark, BigQuery, Snowflake | tốn công vận hành, tốn tiền |
| Chảy liên tục, cần trong vài giây | Kafka kèm Flink hoặc Spark Structured Streaming | chỉ làm khi thật sự cần nhanh |

Đa số công việc của người làm ML nằm ở hai hàng đầu.

**Tự thử:** Bảng vị trí một ngày có 115 triệu dòng. Trong CSV mỗi dòng tốn khoảng 52 byte. Trong Parquet mỗi dòng tốn 18 byte, trong đó cột quận 0,6 byte và cột tốc độ 1,2 byte. (Đây là số đo thật từ file ở phần code bên dưới.) Ổ đĩa đọc 0,5 GB mỗi giây.

1. Đọc cả file CSV mất bao lâu? Chỉ đọc hai cột cần dùng của Parquet thì sao?
2. Dữ liệu cả năm chia cho 20 máy, mỗi máy một ổ đĩa như trên, đọc hai cột đó mất bao lâu?

````solution title="Đáp án phần Tự thử"
1. CSV: $115 \times 10^6 \times 52 \approx 6{,}0$ GB, mất khoảng 12 giây. Hai cột Parquet: $115 \times 10^6 \times 1{,}8 \approx 0{,}2$ GB, chưa tới nửa giây. Đọc ít đi gần 30 lần mà không cần thêm máy nào.
2. Mỗi ngày 0,207 GB, cả năm $0{,}207 \times 365 \approx 76$ GB. Chia cho $20 \times 0{,}5 = 10$ GB mỗi giây được khoảng 8 giây. Một máy cũng chỉ mất chừng hai phút rưỡi. Trước khi xin 20 máy, hãy đổi định dạng file.
````

```video
{
  "title": "MapReduce - Computerphile",
  "source": "Computerphile",
  "youtubeId": "cvhKoniK5Uo",
  "searchQuery": "Computerphile MapReduce - Computerphile",
  "length": "6:41",
  "lang": "en",
  "note": "MapReduce giải thích bằng bút và giấy."
}
```

```video
{
  "title": "Parquet File Format - Explained to a 5 Year Old!",
  "source": "Data Mozart",
  "youtubeId": "5NA57Pfpdr4",
  "searchQuery": "Data Mozart Parquet File Format - Explained to a 5 Year Old",
  "length": "11:28",
  "lang": "en",
  "note": "Bên trong một file Parquet, khối dòng và cột."
}
```

```video
{
  "title": "What is Spark? (Visual Explanation)",
  "source": "Data with Baraa",
  "youtubeId": "nKRwjXRs4mY",
  "searchQuery": "Data with Baraa What is Spark Visual Explanation",
  "length": "11:59",
  "lang": "en",
  "note": "Spark bằng hình vẽ: người điều phối, người làm, và ngăn dữ liệu."
}
```

```video
{
  "title": "Kafka là gì? Vì sao xử lý được hàng triệu message mỗi giây? Partition, Consumer Group, so với Rabbit",
  "source": "Nền Tảng IT",
  "youtubeId": "UJyoJ_0Pp8o",
  "searchQuery": "Nền Tảng IT Kafka là gì Vì sao xử lý được hàng triệu message mỗi giây Partition Consumer Group so với Rabbit",
  "length": "9:10",
  "lang": "vi",
  "note": "Kafka: ngăn, nhóm người đọc, và vì sao nó chịu được hàng triệu tin mỗi giây."
}
```

## Code thực hành

### Cùng dữ liệu, xếp theo cột thì nhỏ đi một nửa

```python title="Một giờ dữ liệu vị trí, hai cách xếp"
import zlib

import numpy as np

rng = np.random.default_rng(0)
n = 200_000
QUAN = np.array(["Ba Đình", "Cầu Giấy", "Đống Đa", "Hà Đông", "Hoàn Kiếm",
                 "Long Biên", "Tây Hồ", "Thanh Xuân"])
luc = np.sort(rng.integers(0, 3600, n)) + 1_798_160_400  # giây
xe = rng.integers(0, 5000, n)
quan = rng.integers(0, 8, n)
toc_do = rng.gamma(4, 6, n).round().astype(int)

# Xếp theo dòng như CSV: xong xe này mới tới xe kia
dong = "\n".join(f"{a},{b},{c},{d}" for a, b, c, d in
                 zip(luc, xe, QUAN[quan], toc_do)).encode()


def nen(x: np.ndarray) -> int:
    """Số byte sau khi nén bằng zlib."""
    return len(zlib.compress(x.tobytes(), 6))


cot = {  # mỗi cột một kiểu mã hóa hợp với nó
    "luc": nen(np.diff(luc, prepend=luc[0]).astype(np.uint8)),  # hiệu
    "xe": nen(xe.astype(np.uint16)),
    "quan": nen(quan.astype(np.uint8)),  # số thứ tự trong từ điển
    "toc_do": nen(toc_do.astype(np.uint8)),
}
print(f"CSV:                     {len(dong) / 1e6:.2f} MB")
print(f"CSV rồi nén:             {len(zlib.compress(dong)) / 1e6:.2f} MB")
print(f"theo cột rồi nén:        {sum(cot.values()) / 1e6:.2f} MB")
for ten, byte in cot.items():
    print(f"   {ten:8s} {8 * byte / n:5.2f} bit mỗi dòng")
can = cot["quan"] + cot["toc_do"]
print(f"chỉ đọc quan và toc_do:  {can / 1e6:.2f} MB")
```

```output
CSV:                     6.04 MB
CSV rồi nén:             1.11 MB
theo cột rồi nén:        0.58 MB
   luc       0.18 bit mỗi dòng
   xe       14.02 bit mỗi dòng
   quan      3.45 bit mỗi dòng
   toc_do    5.70 bit mỗi dòng
chỉ đọc quan và toc_do:  0.23 MB
```

Nhìn cột `luc`: con số mười chữ số trong CSV chỉ còn chưa tới một phần năm bit, vì đã sắp theo giờ nên hiệu giữa hai dòng gần như luôn bằng 0. Mã xe thì hoàn toàn ngẫu nhiên nên không nén được, đúng như [bài lý thuyết thông tin](/lesson/ly-thuyet-thong-tin) đã nói. **Thứ tự sắp xếp** quyết định file to hay nhỏ.

### Ba mươi triệu dòng thật

```python no-run title="CSV, Parquet, pandas và DuckDB trên cùng một câu hỏi"
import os
import subprocess
import sys

import numpy as np
import pyarrow as pa
import pyarrow.csv as pc
import pyarrow.parquet as pq

SO_DONG = 30_000_000
rng = np.random.default_rng(0)
quan = np.array([f"Quận {i:02d}" for i in range(1, 25)])
bang = pa.table({
    "luc": np.sort(rng.integers(0, 86_400_000, SO_DONG)),  # mili giây
    "tai_xe": rng.integers(0, 20_000, SO_DONG).astype(np.int32),
    "quan": pa.DictionaryArray.from_arrays(
        rng.integers(0, 24, SO_DONG).astype(np.int8), quan),
    "vi_do": rng.normal(21.03, 0.05, SO_DONG).round(6),
    "kinh_do": rng.normal(105.83, 0.05, SO_DONG).round(6),
    "toc_do": rng.gamma(4, 6, SO_DONG).round(1),
})
pc.write_csv(bang, "vi-tri.csv")
pq.write_table(bang, "vi-tri.parquet", compression="zstd")
for ten in ("vi-tri.csv", "vi-tri.parquet"):
    print(f"{ten:15s} {os.path.getsize(ten) / 1e6:7,.0f} MB")

SQL = "SELECT quan, avg(toc_do) FROM '{}' GROUP BY quan"
CACH = {
    "pandas, cả file CSV": """
import pandas as pd
d = pd.read_csv("vi-tri.csv")
d.groupby("quan").toc_do.mean()""",
    "pandas, 2 cột Parquet": """
import pandas as pd
d = pd.read_parquet("vi-tri.parquet", columns=["quan", "toc_do"])
d.groupby("quan", observed=True).toc_do.mean()""",
    "DuckDB, CSV": f"""
import duckdb
duckdb.sql("{SQL.format('vi-tri.csv')}").fetchall()""",
    "DuckDB, Parquet": f"""
import duckdb
duckdb.sql("{SQL.format('vi-tri.parquet')}").fetchall()""",
}
DO = """
ram = open("/proc/self/status").read().split("VmHWM:")[1].split()[0]
print(time.time() - t, int(ram) / 1e6)"""  # số này chỉ có trên Linux
for ten, code in CACH.items():  # mỗi cách một tiến trình để đo riêng RAM
    code = "import time; t = time.time()" + code + DO
    ra = subprocess.run([sys.executable, "-c", code],
                        capture_output=True, text=True, check=True)
    giay, gb = map(float, ra.stdout.split()[-2:])
    print(f"{ten:22s} {giay:5.1f} giây, RAM cao nhất {gb:4.1f} GB")
```

```output
vi-tri.csv        1,554 MB
vi-tri.parquet      539 MB
pandas, cả file CSV      3.4 giây, RAM cao nhất  4.5 GB
pandas, 2 cột Parquet    1.0 giây, RAM cao nhất  1.0 GB
DuckDB, CSV              1.8 giây, RAM cao nhất  0.4 GB
DuckDB, Parquet          0.2 giây, RAM cao nhất  0.1 GB
```

Cùng một câu hỏi, cùng một cái máy bốn lõi. pandas đọc cả file CSV cần **4,5 GB** bộ nhớ, gấp ba lần cỡ file. Chỉ xin hai cột từ Parquet thì còn 1 GB. DuckDB đọc từng khúc, tính tới đâu bỏ tới đó, nên chỉ cần 0,1 GB và xong trong 0,2 giây.

Nói cho công bằng: hai file vừa được ghi ra nên hệ điều hành còn giữ chúng trong bộ nhớ đệm, thời gian ở đây gần như chưa tính lúc đọc ổ đĩa. Với file nằm lâu trên ổ, khoảng cách giữa "đọc 1,5 GB" và "đọc 60 MB" còn lộ rõ hơn.

### Ghép từng khúc

```python title="Độ lệch chuẩn của dữ liệu không nằm vừa bộ nhớ"
from collections.abc import Iterator
from functools import reduce

import numpy as np

Tom = tuple[int, float, float]  # (số dòng, trung bình, tổng bình phương)


def doc_tung_khuc() -> Iterator[np.ndarray]:
    """Giả vờ đọc file: mỗi quận một khúc, to nhỏ khác nhau."""
    rng = np.random.default_rng(0)
    for nhanh, so_dong in ((2, 90_000), (3, 40_000), (4, 60_000),
                           (6, 9_000), (8, 1_000)):
        yield rng.gamma(nhanh, 5, so_dong)


def tom(x: np.ndarray) -> Tom:
    return len(x), x.mean(), ((x - x.mean()) ** 2).sum()


def ghep(a: Tom, b: Tom) -> Tom:
    """Công thức (3)."""
    n, lech = a[0] + b[0], b[1] - a[1]
    return (n, a[1] + lech * b[0] / n,
            a[2] + b[2] + lech**2 * a[0] * b[0] / n)


n, tb, M = reduce(ghep, map(tom, doc_tung_khuc()))
print(f"ghép từng khúc:   {n:,} dòng, trung bình {tb:.3f}, "
      f"độ lệch chuẩn {np.sqrt(M / (n - 1)):.3f}")

ca = np.concatenate(list(doc_tung_khuc()))  # chỉ để kiểm tra
print(f"đọc cả một lần:   {len(ca):,} dòng, trung bình {ca.mean():.3f}, "
      f"độ lệch chuẩn {ca.std(ddof=1):.3f}")

khuc = list(doc_tung_khuc())
print(f"trung bình của 5 trung bình: "
      f"{np.mean([k.mean() for k in khuc]):.1f}")
print(f"trung vị của 5 trung vị:     "
      f"{np.median([np.median(k) for k in khuc]):.1f}, "
      f"trung vị thật: {np.median(ca):.1f}")
```

```output
ghép từng khúc:   200,000 dòng, trung bình 15.073, độ lệch chuẩn 10.369
đọc cả một lần:   200,000 dòng, trung bình 15.073, độ lệch chuẩn 10.369
trung bình của 5 trung bình: 23.0
trung vị của 5 trung vị:     18.4, trung vị thật: 12.8
```

Hai dòng cuối là lỗi hay gặp nhất khi ghép báo cáo từ nhiều nơi. Quận chỉ có 1.000 dòng được tính ngang với quận có 90.000 dòng, nên trung bình của các trung bình lệch hẳn đi. Từ giờ, bảng tổng hợp nào cũng nên lưu **tổng và số đếm**, đừng lưu trung bình.

### Tự viết MapReduce, rồi gặp quận đông khách

```python title="Bao nhiêu dòng chạy qua mạng, máy nào mệt nhất?"
import numpy as np

rng = np.random.default_rng(0)
n, MAY = 300_000, 6
# 200 quận huyện, đông vắng rất lệch: vài nơi chiếm phần lớn chuyến xe
ti_le = 1 / np.arange(1, 201) ** 1.3
quan = rng.choice(200, n, p=ti_le / ti_le.sum())
khach = rng.integers(0, 40_000, n)
nam_o = rng.integers(0, MAY, n)  # lúc đầu mỗi dòng nằm bừa ở một máy


def bam(k: np.ndarray) -> np.ndarray:
    """Hàm băm nhỏ: cùng khóa thì luôn về cùng một máy."""
    return k * 2_654_435_761 % 2**32 // 1009 % MAY


def ke(ten: str, ve: np.ndarray) -> None:
    viec = np.bincount(ve, minlength=MAY)
    print(f"  {ten:24s} gửi {len(ve):7,} dòng, máy bận nhất nhận "
          f"{viec.max():7,}, gấp {viec.max() / viec.mean():.1f} trung bình")


print("Mỗi quận có bao nhiêu chuyến?")
ke("gửi mọi dòng", bam(quan))
goi = np.unique(np.column_stack([nam_o, quan]), axis=0)
ke("đếm trước rồi mới gửi", bam(goi[:, 1]))

print("Mỗi quận có bao nhiêu khách khác nhau?")
cap = np.unique(np.column_stack([nam_o, quan, khach]), axis=0)
q, k = cap[:, 1], cap[:, 2]
ke("chia theo quận", bam(q))
ve = (bam(q) + bam(k)) % MAY
ke("chia theo quận và khách", ve)

# Cùng khách, cùng quận thì luôn về một máy, nên cộng sáu máy lại là đúng
tung_may = [np.unique(np.column_stack([q, k])[ve == m], axis=0)[:, 0]
            for m in range(MAY)]
cong = sum(np.bincount(x, minlength=200) for x in tung_may)
that = np.bincount(np.unique(np.column_stack([quan, khach]), axis=0)[:, 0])
print("  cộng sáu máy có khớp đếm thẳng không?", np.array_equal(cong, that))
```

```output
Mỗi quận có bao nhiêu chuyến?
  gửi mọi dòng             gửi 300,000 dòng, máy bận nhất nhận 113,033, gấp 2.3 trung bình
  đếm trước rồi mới gửi    gửi   1,200 dòng, máy bận nhất nhận     210, gấp 1.1 trung bình
Mỗi quận có bao nhiêu khách khác nhau?
  chia theo quận           gửi 279,081 dòng, máy bận nhất nhận  97,162, gấp 2.1 trung bình
  chia theo quận và khách  gửi 279,081 dòng, máy bận nhất nhận  46,757, gấp 1.0 trung bình
  cộng sáu máy có khớp đếm thẳng không? True
```

Đếm chuyến thì ghép được, nên mỗi máy đếm trước phần của mình (**combiner**) và số dòng qua mạng giảm 250 lần. Đếm *khách khác nhau* thì không ghép thẳng được, và một máy phải ôm gấp đôi phần việc vì trúng quận đông.

Mẹo sửa là thêm một mẩu vào khóa để xé quận đông ra nhiều máy, gọi là **rắc muối** (salting). Ở đây muối chính là khách, chọn có chủ ý: một khách không bao giờ nằm ở hai máy cho cùng một quận, nên kết quả vẫn chính xác.

### Spark thật

```python no-run title="PySpark trên cùng 30 triệu dòng"
import contextlib
import io
import time

from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = (SparkSession.builder.master("local[4]")  # 4 lõi đóng vai 4 máy
         .config("spark.sql.shuffle.partitions", 8)
         .config("spark.ui.enabled", False)
         .config("spark.log.level", "OFF").getOrCreate())
vi_tri = spark.read.parquet("vi-tri.parquet")

# Chưa có gì chạy: Spark mới chỉ ghi lại công thức
nhanh = (vi_tri.where(F.col("toc_do") > 60)
         .groupBy("quan").agg(F.count("*").alias("lan"),
                              F.avg("toc_do").alias("tb")))
ke_hoach = io.StringIO()
with contextlib.redirect_stdout(ke_hoach):
    nhanh.explain()
for dong in ke_hoach.getvalue().strip().splitlines():
    print(dong[:70])

t = time.time()
ba = nhanh.orderBy(F.desc("lan")).limit(3).collect()  # giờ mới chạy
print(f"chạy thật mất {time.time() - t:.1f} giây")
for d in ba:
    print(f"  {d.quan}: {d.lan:,} lần quá 60 km/h, trung bình {d.tb:.1f}")

khu = spark.createDataFrame(
    [(f"Quận {i:02d}", "nội thành" if i < 13 else "ngoại thành")
     for i in range(1, 25)], ["quan", "khu"])
for ten, bang in (("chia cả hai bảng theo quận", khu.hint("merge")),
                  ("phát bảng nhỏ cho mọi máy", F.broadcast(khu))):
    t = time.time()
    vi_tri.join(bang, "quan").groupBy("khu").agg(F.avg("toc_do")).collect()
    print(f"nối bảng, {ten}: {time.time() - t:.1f} giây")
spark.stop()
```

```output
== Physical Plan ==
AdaptiveSparkPlan isFinalPlan=false
+- HashAggregate(keys=[quan#2], functions=[count(1), avg(toc_do#5)])
   +- Exchange hashpartitioning(quan#2, 8), ENSURE_REQUIREMENTS, [plan
      +- HashAggregate(keys=[quan#2], functions=[partial_count(1), par
         +- Filter (isnotnull(toc_do#5) AND (toc_do#5 > 60.0))
            +- FileScan parquet [quan#2,toc_do#5] Batched: true, DataF
chạy thật mất 1.9 giây
  Quận 18: 13,199 lần quá 60 km/h, trung bình 68.0
  Quận 07: 13,165 lần quá 60 km/h, trung bình 67.8
  Quận 04: 13,114 lần quá 60 km/h, trung bình 68.0
nối bảng, chia cả hai bảng theo quận: 13.0 giây
nối bảng, phát bảng nhỏ cho mọi máy: 2.9 giây
```

Đọc bản kế hoạch từ dưới lên, bạn sẽ gặp lại từng ý của bài này:

- `FileScan parquet [quan, toc_do]`: chỉ mở hai cột cần dùng.
- `Filter`: bỏ những dòng không quá 60 km/h càng sớm càng tốt.
- `HashAggregate … partial_count`: mỗi máy tự tóm phần của mình trước. Đây là combiner.
- `Exchange hashpartitioning`: shuffle, mỗi quận về một ngăn theo hàm băm.
- `HashAggregate` trên cùng: cộng các bản tóm tắt lại.

Bạn chỉ viết "gom theo quận", Spark tự lo phần còn lại. Nhưng Spark không biết mọi thứ: khi bị ép chia cả hai bảng, phép nối mất **13 giây**, còn phát bảng 24 dòng cho mọi máy thì mất **2,9 giây**, vì 30 triệu dòng khỏi phải chạy đi đâu.

Để ý thêm: trên một máy, câu này Spark mất 1,9 giây trong khi DuckDB trả lời câu tương tự trong 0,2 giây. Spark phải trả phí điều phối. Nó chỉ đáng dùng khi dữ liệu thật sự không vừa một máy.

### Đếm khách khác nhau mà gần như không tốn bộ nhớ

```python title="HyperLogLog trong hai mươi dòng"
import hashlib

import numpy as np


class DemKhac:
    """Công thức (6) với 2**p ô, mỗi ô 1 byte."""

    def __init__(self, p: int = 12) -> None:
        self.p, self.o = p, np.zeros(1 << p, np.uint8)

    def them(self, ma: str) -> None:
        h = int.from_bytes(hashlib.blake2b(ma.encode(),
                                           digest_size=8).digest())
        o = h >> (64 - self.p)  # p bit đầu chọn ô
        con = h & ((1 << (64 - self.p)) - 1)  # các bit còn lại
        ky_luc = 64 - self.p - con.bit_length() + 1  # vị trí bit 1 đầu tiên
        self.o[o] = max(self.o[o], ky_luc)

    def dem(self) -> float:
        m = len(self.o)
        he_so = 0.7213 / (1 + 1.079 / m)
        n = he_so * m**2 / np.sum(0.5 ** self.o.astype(float))
        trong = np.count_nonzero(self.o == 0)
        if n < 2.5 * m and trong:  # ít khách thì đếm ô trống đúng hơn
            n = m * np.log(m / trong)
        return n


may_1, may_2 = DemKhac(), DemKhac()
for i in range(120_000):  # khách 0 tới 119.999, mỗi người ghé hai lần
    may_1.them(f"khach-{i}")
    may_1.them(f"khach-{i}")
for i in range(80_000, 200_000):  # 40.000 khách có mặt ở cả hai máy
    may_2.them(f"khach-{i}")
chung = DemKhac()
chung.o = np.maximum(may_1.o, may_2.o)  # ghép: lấy kỷ lục lớn hơn

for ten, may, that in (("máy 1", may_1, 120_000), ("máy 2", may_2, 120_000),
                       ("ghép lại", chung, 200_000)):
    print(f"{ten:9s} đoán {may.dem():9,.0f}, thật {that:,}, "
          f"sai {may.dem() / that - 1:+.1%}")
print(f"bộ nhớ: {chung.o.nbytes:,} byte")
```

```output
máy 1     đoán   119,763, thật 120,000, sai -0.2%
máy 2     đoán   119,337, thật 120,000, sai -0.6%
ghép lại  đoán   198,303, thật 200,000, sai -0.8%
bộ nhớ: 4,096 byte
```

Cộng thẳng hai máy thì ra 240.000, thừa 40.000 người. Ghép kỷ lục thì ra đúng con số của hợp hai tập, vì khách trùng cho ra cùng một dãy bit ở cả hai máy.

### Kafka: hộp thư mà ai cũng đọc lại được

Khi dữ liệu chảy liên tục, các hệ thống không gọi thẳng nhau mà gửi tin vào **Kafka**. Một chủ đề (**topic**) được cắt thành nhiều **ngăn** (partition), mỗi ngăn là một cuốn sổ chỉ ghi thêm vào cuối. Người đọc tự nhớ mình đã đọc tới dòng nào (**offset**). Khối dưới chạy với một máy chủ Kafka 4.4 thật.

```python no-run title="Mười hai tin, ba ngăn, một lần sập máy"
import json
import uuid
from collections import Counter

from confluent_kafka import Consumer, Producer
from confluent_kafka.admin import AdminClient, NewTopic

MAY = {"bootstrap.servers": "localhost:9092"}
TOPIC = "chuyen-xe-" + uuid.uuid4().hex[:6]
quan_tri = AdminClient(MAY)
quan_tri.create_topics([NewTopic(TOPIC, num_partitions=3)])[TOPIC].result()

gui = Producer(MAY)
for i in range(12):  # khóa là mã tài xế, quyết định tin rơi vào ngăn nào
    tin = {"id": i, "tai_xe": f"tx-{i % 4}", "tien": 50}
    gui.produce(TOPIC, key=tin["tai_xe"], value=json.dumps(tin))
gui.flush()


def doc(nhom: str, toi_da: int, chot: int) -> list[tuple[int, dict]]:
    """Đọc tối đa `toi_da` tin, mới chốt sổ `chot` tin thì máy sập."""
    may = Consumer({**MAY, "group.id": nhom, "enable.auto.commit": False,
                    "auto.offset.reset": "earliest"})
    may.subscribe([TOPIC])
    nhan, cho = [], 0
    while len(nhan) < toi_da and cho < 40:
        tin = may.poll(0.25)
        if tin is None:
            cho += 1
            continue
        nhan.append((tin.partition(), json.loads(tin.value())))
        if len(nhan) <= chot:
            may.commit(tin, asynchronous=False)
    may.close()  # đóng mà chưa chốt nốt, giống như sập giữa chừng
    return nhan


tat_ca = doc("xem-thu", 12, 12)
for ngan in range(3):
    print(f"ngăn {ngan}:", *(f"{t['tai_xe']}#{t['id']}"
                             for so, t in tat_ca if so == ngan))

dau = doc("tinh-tien", 7, 5)  # xử lý 7 tin, mới chốt 5 thì sập
sau = doc("tinh-tien", 12, 12)  # máy khác lên thay, đọc tiếp theo sổ
tin = [t for _, t in dau + sau]
lap = [i for i, c in Counter(t["id"] for t in tin).items() if c > 1]
print(f"\nlần đầu đọc {len(dau)} tin, máy thay thế đọc {len(sau)} tin")
print(f"cộng thẳng: {sum(t['tien'] for t in tin)} nghìn, sự thật: 600")
print("tin bị đọc hai lần:", sorted(lap))
mot_lan = {t["id"]: t["tien"] for t in tin}  # cùng mã thì ghi đè
print(f"nhớ mã những tin đã tính: {sum(mot_lan.values())} nghìn")
```

```output
ngăn 0: tx-2#2 tx-2#6 tx-2#10
ngăn 1: tx-0#0 tx-3#3 tx-0#4 tx-3#7 tx-0#8 tx-3#11
ngăn 2: tx-1#1 tx-1#5 tx-1#9

lần đầu đọc 7 tin, máy thay thế đọc 7 tin
cộng thẳng: 700 nghìn, sự thật: 600
tin bị đọc hai lần: [4, 7]
nhớ mã những tin đã tính: 600 nghìn
```

Tin của cùng một tài xế luôn vào cùng một ngăn và giữ đúng thứ tự, vì ngăn được chọn bằng hàm băm của khóa. Giữa các ngăn thì không có thứ tự chung nào cả.

Máy đầu đọc 7 tin nhưng mới kịp báo "đã xong 5 tin" thì sập. Máy thay thế đọc tiếp từ chỗ đã báo, nên hai tin 4 và 7 bị đọc lại, và phép cộng thẳng dư ra 100 nghìn đồng. Kiểu giao hàng này gọi là **ít nhất một lần** (at-least-once): không mất tin nào, nhưng có thể trùng. Cách chữa không nằm ở Kafka mà ở code của bạn: gắn mã cho mỗi tin, và bỏ qua mã đã tính rồi. Việc làm hai lần mà kết quả vẫn như một lần gọi là **idempotent**.

### Ô thời gian và kẻ tới trễ

```python title="Đứt mạng sáu phút, rồi tin dồn về một lúc"
import numpy as np

rng = np.random.default_rng(0)
n, RONG = 20_000, 5  # 20.000 lượt đặt xe trong một giờ, ô rộng 5 phút
xay_ra = np.sort(rng.uniform(0, 60, n))
toi = xay_ra + rng.exponential(0.1, n)  # thường trễ vài giây
dut = (xay_ra > 21) & (xay_ra < 27)  # đứt đường truyền 6 phút
toi[dut] = 27 + rng.uniform(0, 1, dut.sum())  # có mạng lại thì dồn về

lap = rng.random(n) < 0.03  # 3% số tin bị gửi hai lần
ma = np.r_[np.arange(n), np.flatnonzero(lap)]
ra = np.r_[xay_ra, xay_ra[lap]]
toi = np.r_[toi, toi[lap] + rng.uniform(0, 1, lap.sum())]
thu_tu = np.argsort(toi)  # máy chủ xử lý theo thứ tự tin tới
ma, ra, toi = ma[thu_tu], ra[thu_tu], toi[thu_tu]
moi = np.zeros(len(ma), bool)
moi[np.unique(ma, return_index=True)[1]] = True  # lần đầu thấy mã này


def in_ra(ten: str, phut: np.ndarray, them: str = "") -> None:
    dem = np.histogram(phut, bins=np.arange(0, 65, RONG))[0]
    print(f"{ten:29s}", *(f"{x:6,}" for x in dem[3:7]), them)


print(f"{'ô bắt đầu ở phút':29s}", *(f"{x:6d}" for x in (15, 20, 25, 30)))
in_ra("sự thật", xay_ra)
in_ra("đếm theo giờ tin tới", toi)
for cho in (1, 7):
    # Công thức (7): giờ xảy ra muộn nhất từng thấy, lùi lại `cho` phút
    moc = np.r_[-np.inf, np.maximum.accumulate(ra)[:-1]] - cho
    con_mo = (ra // RONG + 1) * RONG > moc  # ô của tin này chưa đóng
    in_ra(f"theo giờ xảy ra, chờ {cho} phút", ra[con_mo & moi],
          f" bỏ {(moi & ~con_mo).sum():,} tin")
in_ra("  như trên, quên lọc trùng", ra[con_mo])
```

```output
ô bắt đầu ở phút                  15     20     25     30
sự thật                        1,610  1,688  1,742  1,671 
đếm theo giờ tin tới           1,662    361  3,172  1,704 
theo giờ xảy ra, chờ 1 phút    1,610    324  1,742  1,671  bỏ 1,364 tin
theo giờ xảy ra, chờ 7 phút    1,610  1,688  1,742  1,671  bỏ 0 tin
  như trên, quên lọc trùng     1,658  1,738  1,789  1,720
```

Đếm theo giờ tin tới cho một cái hố rồi một đỉnh gấp đôi, cả hai đều không có thật. Chờ một phút thì sửa được cái đỉnh, còn cái hố vẫn nguyên vì ô đã đóng sổ trước khi tin tới. Chờ bảy phút thì đúng từng lượt. Hàng cuối nhắc lại bài học của Kafka: quên lọc tin trùng là mọi ô đều dư 3%.

## Bẫy thường gặp trong production

### Một triệu file tí hon

Cứ mỗi phút ghi một file cho mỗi quận thì một năm có hơn 12 triệu file. Mỗi file phải mở, đọc phần đầu, đóng lại, nên câu truy vấn mất cả tiếng chỉ để *mở file*. Hãy có một việc chạy hằng ngày gộp chúng lại, mỗi file chừng 100 MB tới 1 GB, và chia thư mục theo ngày để bỏ qua được những ngày không cần.

### Kéo hết về một máy

`df.toPandas()` hay `df.collect()` gom mọi thứ về máy điều phối. Bao công chia cho 50 máy, rồi máy thứ 51 chết vì hết bộ nhớ. Chỉ gọi chúng *sau khi* đã gộp hoặc lấy mẫu còn vài nghìn dòng. Cần cả bảng thì ghi ra Parquet.

### Ngày của ai?

Máy chủ ghi giờ UTC, Việt Nam đi trước 7 tiếng. Chia thư mục theo ngày UTC thì đơn hàng lúc 6 giờ sáng ngày 5 nằm trong thư mục ngày 4, và báo cáo "doanh thu ngày 5" của hai đội không bao giờ khớp nhau. Hãy lưu mốc giờ kèm múi giờ, và ghi rõ "ngày" trong mỗi bảng là ngày ở đâu.

### Chạy lại mà không nhân đôi

Việc ban đêm chết giữa chừng, người trực bấm chạy lại, và nửa đầu của dữ liệu được ghi hai lần. Mọi bước phải **chạy lại bao nhiêu lần cũng ra cùng một kết quả** (idempotent): ghi đè cả thư mục của ngày đó thay vì ghi nối thêm, hoặc dùng mã sự kiện để lọc trùng như khối Kafka ở trên. Các định dạng bảng như Delta Lake và Apache Iceberg đặt thêm sổ giao dịch lên trên Parquet để làm việc này an toàn.

### Dựng Spark cho 5 GB

Một cụm máy cần người trông, mỗi việc mất cả phút chỉ để khởi động. Với 5 GB, DuckDB trên máy tính xách tay trả lời trong vài giây. Hãy lên cụm khi một máy *đã thử mà không kham nổi*, đừng lên vì nghe tên công cụ sang.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "doc-it",
    "prompt": "File CSV 200 GB có 80 cột. Câu hỏi hằng ngày chỉ cần 3 cột của dữ liệu hôm qua. Việc nào nên làm đầu tiên?",
    "options": [
      { "text": "Thuê máy có 512 GB bộ nhớ để đọc cho vừa", "explanation": "Chữa được triệu chứng nhưng mỗi ngày vẫn đọc 200 GB để dùng vài trăm MB." },
      { "text": "Dựng một cụm Spark 20 máy", "explanation": "Hai mươi máy cùng đọc những thứ không cần. Nên giảm phần phải đọc trước." },
      { "text": "Đổi sang Parquet, chia thư mục theo ngày", "explanation": "Đúng. Chỉ còn đọc 3 trên 80 cột của một ngày, thường nhẹ tới mức một máy làm trong vài giây.", "correct": true },
      { "text": "Lấy ngẫu nhiên 1% số dòng rồi nhân kết quả lên 100", "explanation": "Lấy mẫu có lúc dùng được, nhưng muốn lấy mẫu từ CSV thì vẫn phải đọc hết file." }
    ]
  },
  {
    "id": "ghep-duoc",
    "prompt": "Mỗi chi nhánh gửi về một con số mỗi ngày. Con số nào *không* đủ để tính ra kết quả chung của cả công ty?",
    "options": [
      { "text": "Tổng doanh thu và số hóa đơn", "explanation": "Cộng lại rồi chia là ra trung bình chung chính xác." },
      { "text": "Hóa đơn lớn nhất", "explanation": "Số lớn nhất trong các số lớn nhất là đáp án." },
      { "text": "Bảng kỷ lục HyperLogLog của mã khách", "explanation": "Lấy kỷ lục lớn hơn ở từng ô là ghép được." },
      { "text": "Trung vị giá trị hóa đơn", "explanation": "Đúng. Biết trung vị từng nơi không suy ra được trung vị chung, phải có dữ liệu gốc hoặc một bản tóm tắt gần đúng.", "correct": true }
    ]
  },
  {
    "id": "may-cham",
    "prompt": "Việc gộp chạy trên 100 máy. 99 máy xong sau 2 phút, máy cuối chạy 3 tiếng. Nguyên nhân dễ xảy ra nhất?",
    "options": [
      { "text": "Một khóa chiếm phần lớn số dòng và rơi hết vào máy đó", "explanation": "Đúng. Ví dụ mã khách để trống. Lọc nó ra xử lý riêng, đếm trước, hoặc rắc muối.", "correct": true },
      { "text": "Máy đó bị hỏng phần cứng nên chạy chậm hơn hẳn", "explanation": "Có thể, nhưng các hệ thống thường tự chạy lại phần việc chậm trên máy khác. Chậm 90 lần thường là do dữ liệu." },
      { "text": "Số máy quá ít so với dữ liệu", "explanation": "Thêm máy không giúp được, vì cùng một khóa vẫn phải về cùng một máy." },
      { "text": "Định luật Amdahl: phần việc tuần tự chiếm hết thời gian", "explanation": "Phần tuần tự nằm ở máy điều phối, còn ở đây là một máy gộp bị quá tải." }
    ]
  },
  {
    "id": "kafka-hai-lan",
    "prompt": "Dịch vụ trừ tiền ví đọc tin từ Kafka. Máy sập ngay sau khi trừ tiền nhưng trước khi chốt offset. Cách phòng nào đúng?",
    "options": [
      { "text": "Chốt offset trước rồi mới trừ tiền", "explanation": "Sập ở giữa thì tin bị coi là đã xong mà tiền chưa trừ, tức là mất giao dịch." },
      { "text": "Tắt việc chốt offset cho an toàn", "explanation": "Mỗi lần khởi động lại sẽ đọc lại toàn bộ từ đầu." },
      { "text": "Lưu mã giao dịch lúc trừ tiền, gặp mã cũ thì bỏ qua", "explanation": "Đúng. Tin có thể tới hai lần, nhưng xử lý hai lần cho kết quả y như một lần.", "correct": true },
      { "text": "Chỉ dùng một ngăn để tin không bao giờ bị đọc lại", "explanation": "Số ngăn không liên quan tới chuyện sập trước khi chốt." }
    ]
  }
]
```

### Bài tập

Bạn cần 1.000 dòng **ngẫu nhiên đều** từ một file dài vô tận, không biết trước có bao nhiêu dòng, và chỉ được giữ 1.000 dòng trong bộ nhớ. Hãy viết hàm lấy mẫu, rồi kiểm tra rằng dòng đầu và dòng cuối có cơ hội được chọn như nhau.

````solution title="Lời giải"
```python
from collections.abc import Iterable

import numpy as np


def lay_mau(dong: Iterable, k: int, rng: np.random.Generator) -> list:
    """Giữ k dòng đầu, sau đó dòng thứ i thế chỗ với xác suất k / i."""
    ho = []
    for i, x in enumerate(dong, 1):
        if len(ho) < k:
            ho.append(x)
        elif (j := rng.integers(i)) < k:  # j đều trong 0 .. i-1
            ho[j] = x
    return ho


rng = np.random.default_rng(0)
dem = np.zeros(50, int)
for _ in range(4000):
    dem[lay_mau(range(50), 5, rng)] += 1
print("mong đợi mỗi dòng được chọn:", 4000 * 5 // 50, "lần")
print("5 dòng đầu:", dem[:5], " 5 dòng cuối:", dem[-5:])
```

```output
mong đợi mỗi dòng được chọn: 400 lần
5 dòng đầu: [393 424 425 404 378]  5 dòng cuối: [396 400 389 406 399]
```

Vì sao đều? Dòng thứ $i$ vào hồ với xác suất $k/i$. Nó sống sót qua dòng $i + 1$ với xác suất $1 - \frac{k}{i+1} \cdot \frac{1}{k} = \frac{i}{i+1}$, qua dòng tiếp theo với xác suất $\frac{i+1}{i+2}$, và cứ thế. Nhân hết lại, các tử và mẫu triệt tiêu nhau, còn đúng $k/n$ cho mọi dòng. Tên của cách này là **reservoir sampling**, câu hỏi phỏng vấn quen mặt.
````

Luyện thêm có chấm tự động: [ghép phương sai](/practice/ghep-phuong-sai), [lấy mẫu từ dòng chảy](/practice/lay-mau-dong-chay), [đếm khách khác nhau](/practice/dem-khach-khac-nhau) và [ô thời gian có mốc nước](/practice/o-thoi-gian). Tiếp theo, đưa mọi thứ lên máy chủ thật: [Docker, đám mây và Kubernetes](/lesson/docker-cloud-kubernetes).
