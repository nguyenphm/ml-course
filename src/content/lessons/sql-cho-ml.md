Quay lại câu sếp hỏi ở bài đầu tiên của nhóm này: "Thử đoán xem khách nào sắp bỏ quán mình đi". Giờ bạn đã đủ đồ nghề để làm trọn việc đó: lấy dữ liệu từ cơ sở dữ liệu, dựng bảng huấn luyện, dạy một mô hình nhỏ, và quan trọng nhất là **không tự lừa mình**.

## SQL và Python chia việc thế nào?

Người mới hay viết `SELECT * FROM don_hang`, kéo hết về máy rồi làm mọi thứ bằng pandas. Với 6.000 đơn thì chẳng sao. Với 600 triệu đơn thì máy bạn hết bộ nhớ trước khi pandas kịp in ra dòng nào.

Quy tắc chung: **việc nào làm giảm số hàng thì làm bằng SQL**, ngay tại nơi chứa dữ liệu. Lọc, nối, gom nhóm xong, từ 600 triệu hàng còn vài trăm nghìn, mỗi khách một hàng. Lúc đó mới kéo về Python để vẽ, thử nghiệm và huấn luyện.

| Việc | Nên làm ở |
|---|---|
| Lọc theo ngày, bỏ đơn hủy | SQL |
| Nối nhiều bảng, đếm, cộng theo khách | SQL |
| Lần mua trước, xếp hạng, trung bình trượt | SQL (window function) |
| Vẽ biểu đồ, thử nhanh vài ý tưởng | Python |
| Chuẩn hóa thang đo, chia tập, huấn luyện | Python (scikit-learn) |

## Gọi SQL từ Python

Python có sẵn thư viện `sqlite3`, còn pandas có hàm `read_sql` nhận câu SQL và trả về một DataFrame:

```python title="Từ câu SQL thành DataFrame"
import sqlite3

import pandas as pd

ket_noi = sqlite3.connect("data/quan-ca-phe.db")

df = pd.read_sql(
    """
    SELECT q.ten AS quan, q.so_ghe, COUNT(*) AS so_don
    FROM don_hang AS d
    JOIN cua_hang AS q ON q.ma_cua_hang = d.ma_cua_hang
    GROUP BY q.ma_cua_hang
    ORDER BY so_don DESC
    """,
    ket_noi,
)
df["don_moi_ghe"] = (df["so_don"] / df["so_ghe"]).round(1)
print(df)
```

```output
       quan  so_ghe  so_don  don_moi_ghe
0  Hiên Nhà      42    1589         37.8
1  Vườn Sau      60    1529         25.5
2    Cầu Gỗ      34     986         29.0
3  Bến Nước      36     945         26.2
4    Gốc Đa      28     897         32.0
```

SQL lo phần nối và đếm, pandas thêm một cột. Khi đi làm, cơ sở dữ liệu nằm trên máy chủ chứ không phải một file, nên dòng `connect` sẽ khác: có địa chỉ, tên đăng nhập, mật khẩu, thường đi qua thư viện SQLAlchemy. Phần còn lại y hệt. Mật khẩu thì để trong biến môi trường, đừng viết vào code.

### Đừng ghép chữ của người dùng vào câu SQL

Trang web có ô tìm món. Cách viết đầu tiên ai cũng nghĩ ra là dùng f-string nhét chữ khách gõ vào câu lệnh. Xem chuyện gì xảy ra khi có kẻ gõ một thứ không phải tên món:

```python title="Một ô tìm kiếm bị lừa" tiep
go_vao = "Trà vải' OR '1'='1"        # chữ kẻ lạ gõ vào ô tìm món

cau_lenh = f"SELECT ten, gia FROM mon WHERE ten = '{go_vao}'"
print(cau_lenh)
print("Ghép chuỗi:", len(ket_noi.execute(cau_lenh).fetchall()), "món")

cau_lenh = "SELECT ten, gia FROM mon WHERE ten = ?"
ket_qua = ket_noi.execute(cau_lenh, (go_vao,)).fetchall()
print("Dùng tham số:", len(ket_qua), "món")
```

```output
SELECT ten, gia FROM mon WHERE ten = 'Trà vải' OR '1'='1'
Ghép chuỗi: 17 món
Dùng tham số: 0 món
```

Dấu nháy trong chữ gõ vào đã **đóng sớm** chuỗi, và phần còn lại trở thành code SQL. `'1'='1'` luôn đúng nên cả bảng lọt ra. Hôm nay là thực đơn, ngày mai là bảng khách hàng. Kiểu tấn công này gọi là **SQL injection**, có từ mấy chục năm nay mà vẫn còn gặp.

Cách chặn rất đơn giản: đặt dấu `?` vào chỗ cần giá trị và đưa giá trị đi riêng. Cơ sở dữ liệu hiểu đó là **dữ liệu**, không bao giờ coi là code. Có nhiều giá trị thì đặt tên cho dễ đọc, viết `:chot` rồi đưa vào một dict, như ở phần dưới. Hãy dùng cách này cả khi chỉ mình bạn chạy, vì nó còn lo luôn chuyện tên khách có dấu nháy.

```video
{
  "title": "Running an SQL Injection Attack - Computerphile",
  "source": "Computerphile",
  "youtubeId": "ciNHn38EyRc",
  "searchQuery": "Computerphile Running an SQL Injection Attack",
  "length": "17:11",
  "lang": "en",
  "note": "Xem một cuộc tấn công SQL injection được làm thử từ đầu tới cuối. Chỉ thử trên hệ thống của chính bạn."
}
```

## Viết lại câu hỏi cho máy hiểu

"Khách sắp bỏ quán" nghe rõ ràng, nhưng máy cần định nghĩa đo được. Khách đâu có gửi đơn xin nghỉ. Mình chọn thế này:

- **Mỗi hàng là gì?** Một khách thành viên, nhìn tại một ngày cụ thể, gọi là **ngày chốt** (snapshot date).
- **Lấy những ai?** Người có mua ít nhất một đơn trong 90 ngày trước ngày chốt. Ai vắng lâu hơn thì coi như đã bỏ rồi, không cần đoán.
- **Nhãn (đáp án) là gì?** `bo_quan = 1` nếu trong 60 ngày sau ngày chốt khách không có đơn hoàn thành nào.
- **Đặc trưng là gì?** Bất cứ thứ gì **biết được vào ngày chốt**: vắng bao nhiêu ngày rồi, 30 ngày qua mua mấy đơn, 90 ngày qua mua mấy đơn.

![Trục thời gian có ngày chốt ở giữa. Phần 90 ngày bên trái dùng để tính đặc trưng, phần 60 ngày bên phải chỉ dùng để tính nhãn. Không đặc trưng nào được lấy từ bên phải.](/images/sql-ngay-chot.svg)

Ngày chốt là đường ranh không được bước qua. Bên trái là quá khứ, dùng để tính đặc trưng. Bên phải là tương lai, chỉ dùng để tính nhãn. Đứng ở ngày 31 tháng 8 mà biết tháng 9 khách mua gì, thì bạn không dự đoán nữa, bạn đang chép đáp án.

## Dựng bảng huấn luyện bằng một câu SQL

Đi từng bước, mỗi bước một CTE. Trước hết là các đặc trưng, tính tại ngày 31 tháng 8:

```sql title="Đặc trưng: chỉ nhìn 90 ngày trước ngày chốt"
WITH don AS (
    SELECT ma_khach, DATE(thoi_gian) AS ngay
    FROM don_hang
    WHERE ma_khach IS NOT NULL
      AND trang_thai = 'hoàn thành'
)
SELECT
    ma_khach,
    JULIANDAY('2025-08-31') - JULIANDAY(MAX(ngay)) AS ngay_vang,
    SUM(ngay > DATE('2025-08-31', '-30 days')) AS don_30_ngay,
    COUNT(*) AS don_90_ngay
FROM don
WHERE ngay <= '2025-08-31'
  AND ngay > DATE('2025-08-31', '-90 days')
GROUP BY ma_khach
LIMIT 5;
```

```output
ma_khach | ngay_vang | don_30_ngay | don_90_ngay
---------+-----------+-------------+------------
       2 |       8.0 |           2 |           2
       3 |      12.0 |           2 |           4
       4 |       4.0 |           3 |           9
       6 |      15.0 |           1 |           3
       7 |       5.0 |           1 |           4
(5 hàng)
```

Rồi tới nhãn. Tìm những ai **có** mua trong 60 ngày sau, xong dùng `LEFT JOIN`: ai không có mặt trong danh sách đó thì là người bỏ quán. Đúng mẹo anti join của [bài 0.16](/lesson/sql-noi-bang?muc=tim-nguoi-chua-tung-lam-gi).

```sql title="Ghép đặc trưng với nhãn"
WITH don AS (
    SELECT ma_khach, DATE(thoi_gian) AS ngay
    FROM don_hang
    WHERE ma_khach IS NOT NULL
      AND trang_thai = 'hoàn thành'
),
dac_trung AS (
    SELECT ma_khach, COUNT(*) AS don_90_ngay
    FROM don
    WHERE ngay <= '2025-08-31'
      AND ngay > DATE('2025-08-31', '-90 days')
    GROUP BY ma_khach
),
mua_tiep AS (
    SELECT DISTINCT ma_khach
    FROM don
    WHERE ngay > '2025-08-31'
      AND ngay <= DATE('2025-08-31', '+60 days')
)
SELECT
    COUNT(*) AS so_khach,
    SUM(m.ma_khach IS NULL) AS bo_quan,
    ROUND(100.0 * AVG(m.ma_khach IS NULL), 1) AS phan_tram
FROM dac_trung AS f
LEFT JOIN mua_tiep AS m ON m.ma_khach = f.ma_khach;
```

```output
so_khach | bo_quan | phan_tram
---------+---------+----------
     252 |      50 |      19.8
(1 hàng)
```

Tại ngày 31 tháng 8 có 252 khách đang hoạt động, gần một phần năm trong số đó sẽ không quay lại trong hai tháng tới. Để ý chữ `DISTINCT` ở `mua_tiep`: thiếu nó thì khách mua 5 đơn sau ngày chốt sẽ bị chép thành 5 hàng, đúng cái bẫy nhân hàng.

## Dạy mô hình, và chấm điểm cho thật

Một ngày chốt chỉ có 252 hàng, hơi ít. Mẹo quen thuộc là chốt ở **nhiều ngày** rồi xếp chồng lại. Câu SQL giữ nguyên, chỉ thay ngày, nên tham số `:chot` rất hợp:

```python title="Bảng huấn luyện từ bốn ngày chốt"
import sqlite3

import pandas as pd

CAU_LENH = """
WITH don AS (
    SELECT ma_khach, DATE(thoi_gian) AS ngay
    FROM don_hang
    WHERE ma_khach IS NOT NULL AND trang_thai = 'hoàn thành'
),
dac_trung AS (
    SELECT
        ma_khach,
        JULIANDAY(:chot) - JULIANDAY(MAX(ngay)) AS ngay_vang,
        SUM(ngay > DATE(:chot, '-30 days')) AS don_30_ngay,
        COUNT(*) AS don_90_ngay
    FROM don
    WHERE ngay <= :chot AND ngay > DATE(:chot, '-90 days')
    GROUP BY ma_khach
),
mua_tiep AS (
    SELECT DISTINCT ma_khach
    FROM don
    WHERE ngay > :chot AND ngay <= DATE(:chot, '+60 days')
)
SELECT f.*, m.ma_khach IS NULL AS bo_quan
FROM dac_trung AS f
LEFT JOIN mua_tiep AS m ON m.ma_khach = f.ma_khach
"""

ket_noi = sqlite3.connect("data/quan-ca-phe.db")


def lay_du_lieu(chot: str) -> pd.DataFrame:
    return pd.read_sql(CAU_LENH, ket_noi, params={"chot": chot})


ngay_hoc = ["2025-05-31", "2025-06-30", "2025-07-31", "2025-08-31"]
tap_hoc = pd.concat([lay_du_lieu(ngay) for ngay in ngay_hoc])
tap_thi = lay_du_lieu("2025-10-31")

print("Tập học:", len(tap_hoc), "hàng, tập thi:", len(tap_thi), "hàng")
print("Tỉ lệ bỏ quán lúc thi:", round(tap_thi["bo_quan"].mean(), 3))
```

```output
Tập học: 923 hàng, tập thi: 272 hàng
Tỉ lệ bỏ quán lúc thi: 0.165
```

Vì sao tập thi chốt tận ngày 31 tháng 10 mà không phải 30 tháng 9? Vì nhãn của ngày chốt 31 tháng 8 phải đợi 60 ngày, tới 30 tháng 10, mới biết. Muốn thi công bằng thì mọi thứ dùng để học phải xảy ra **trước** ngày thi. Chia ngẫu nhiên các hàng thành tập học và tập thi thì cùng một khách nằm ở cả hai bên, điểm sẽ đẹp giả.

Giờ dạy một mô hình đơn giản là [hồi quy logistic](/lesson/hoi-quy-logistic-va-cross-entropy). Chưa học cũng không sao, cứ coi nó là cái máy nhận ba con số và trả ra khả năng khách bỏ quán.

```python title="Mô hình có hơn gì cách làm thủ công không?" tiep
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

cot = ["ngay_vang", "don_30_ngay", "don_90_ngay"]
mo_hinh = make_pipeline(StandardScaler(), LogisticRegression())
mo_hinh.fit(tap_hoc[cot], tap_hoc["bo_quan"])

that = tap_thi["bo_quan"]
diem = mo_hinh.predict_proba(tap_thi[cot])[:, 1]
auc_thu_cong = roc_auc_score(that, tap_thi["ngay_vang"])
auc_mo_hinh = roc_auc_score(that, diem)
print("Xếp theo số ngày vắng:", round(auc_thu_cong, 3))
print("Dùng mô hình:", round(auc_mo_hinh, 3))

nghi = tap_thi.assign(diem=diem).nlargest(30, "diem")
print("Trong 30 người bị nghi nhất, bỏ thật:", nghi["bo_quan"].sum())
```

```output
Xếp theo số ngày vắng: 0.787
Dùng mô hình: 0.821
Trong 30 người bị nghi nhất, bỏ thật: 16
```

Con số in ra là [AUC](/lesson/overfitting-va-danh-gia-mo-hinh?muc=roc-auc-cham-kha-nang-xep-hang). Bốc ngẫu nhiên một người sẽ bỏ và một người ở lại, AUC là khả năng mô hình nghi đúng người. Đoán bừa thì được 0,5, hoàn hảo thì được 1.

Dòng đầu là **cách làm thủ công**: ai vắng lâu nhất thì nghi nhất, chẳng cần máy học. Nó đã được 0,79. Mô hình nhỉnh hơn một chút, 0,82. Luôn đặt một mốc đơn giản như vậy bên cạnh, để biết công sức bỏ ra được thêm bao nhiêu.

Dòng cuối là thứ sếp quan tâm. Gọi điện cho 30 người bất kỳ thì gặp chừng 5 người sắp bỏ, còn gọi theo danh sách này thì gặp gấp ba.

## Một dòng WHERE biến 0,79 thành 0,98

Giờ mình cố ý làm sai. Lúc tính số ngày vắng, bỏ quên điều kiện `ngay <= :chot`:

```python title="Quên chặn ngày chốt" tiep
SAI = CAU_LENH.replace("ngay <= :chot AND ngay > DATE(:chot, '-90 days')",
                       "ngay > DATE(:chot, '-90 days')")
sai = pd.read_sql(SAI, ket_noi, params={"chot": "2025-10-31"})
# Giữ đúng những khách của tập thi để so cho công bằng
sai = sai[sai["ma_khach"].isin(tap_thi["ma_khach"])]
auc_sai = roc_auc_score(sai["bo_quan"], sai["ngay_vang"])

print("Chặn đúng:", round(auc_thu_cong, 3))
print("Quên chặn:", round(auc_sai, 3))
print(sai[["ma_khach", "ngay_vang", "bo_quan"]].head(4))
```

```output
Chặn đúng: 0.787
Quên chặn: 0.978
   ma_khach  ngay_vang  bo_quan
0         2      -38.0        0
1         3      -56.0        0
2         4       26.0        1
3         6      -19.0        0
```

Từ 0,79 nhảy lên 0,98, chỉ nhờ xóa một điều kiện. Nhìn bảng là hiểu: `ngay_vang` ra số âm, nghĩa là lần mua gần nhất nằm **sau** ngày chốt. Khách có mua sau ngày chốt thì đương nhiên không bỏ quán. Cột đặc trưng đã chứa sẵn đáp án.

Chuyện này gọi là **rò rỉ dữ liệu** (data leakage). Nó nguy hiểm vì không báo lỗi, lại còn làm bạn vui. Mô hình lên báo cáo với điểm 0,98, đem ra chạy thật thì hỏng, vì ngoài đời làm gì có dữ liệu của ngày mai. Hai dấu hiệu nên nghi:

- Điểm cao bất ngờ. Hành vi con người mà đoán đúng 98% thì gần như chắc chắn có gì đó sai.
- Một cột nào đó một mình đã đoán được gần hết.

Rò rỉ còn núp ở chỗ khó thấy hơn: cột bị **ghi đè theo thời gian**. Bảng `khach_hang` chỉ giữ thành phố **hiện tại**. Khách chuyển nhà vào tháng 9 thì ở ngày chốt 31 tháng 8 bạn vẫn đang dùng địa chỉ của tháng 9. Muốn đúng thì phải có bảng lịch sử và lấy giá trị **mới nhất tính tới ngày chốt**. Ví dụ với số sao khách từng cho:

```sql title="Đánh giá gần nhất, tính tới ngày chốt"
WITH xep AS (
    SELECT
        d.ma_khach,
        g.so_sao,
        DATE(d.thoi_gian) AS ngay,
        ROW_NUMBER() OVER (
            PARTITION BY d.ma_khach
            ORDER BY d.thoi_gian DESC
        ) AS thu
    FROM danh_gia AS g
    JOIN don_hang AS d ON d.ma_don = g.ma_don
    WHERE d.ma_khach IS NOT NULL
      AND d.thoi_gian < '2025-09-01'
)
SELECT ma_khach, so_sao, ngay
FROM xep
WHERE thu = 1
ORDER BY ngay DESC, ma_khach
LIMIT 4;
```

```output
ma_khach | so_sao | ngay
---------+--------+-----------
     259 |      4 | 2025-08-31
     300 |      3 | 2025-08-31
     308 |      3 | 2025-08-31
     306 |      5 | 2025-08-30
(4 hàng)
```

Kiểu nối "lấy giá trị tại thời điểm ấy" có tên là **point-in-time join**. Các công ty lớn dựng hẳn một hệ thống tên là feature store, mà việc chính của nó là làm đúng chuyện này cho bạn.

```video
{
  "title": "Data Leakage",
  "source": "Cynthia Rudin",
  "youtubeId": "fE_25esn-5U",
  "searchQuery": "Cynthia Rudin Data Leakage",
  "length": "3:20",
  "lang": "en",
  "note": "Ba phút của một giáo sư ML về rò rỉ dữ liệu. Xem xong, thử kể ra một cột trong dữ liệu quán có thể gây rò rỉ."
}
```

```video
{
  "title": "What is Data Leakage In Machine Learning?",
  "source": "Krish Naik",
  "youtubeId": "n9jz7G68pVg",
  "searchQuery": "Krish Naik What is Data Leakage In Machine Learning",
  "length": "10:49",
  "lang": "en",
  "note": "Thêm một cách giải thích nữa về rò rỉ dữ liệu, dài hơn. Xem nếu ví dụ ngay_vang còn chưa ngấm."
}
```

## SQL hay pandas?

Hai bên làm được gần như cùng những việc. Bảng này để bạn đổi qua đổi lại cho nhanh:

| SQL | pandas |
|---|---|
| `SELECT ten, gia` | `df[["ten", "gia"]]` |
| `WHERE gia < 30000` | `df[df["gia"] < 30000]` |
| `ORDER BY gia DESC LIMIT 5` | `df.nlargest(5, "gia")` |
| `GROUP BY loai` rồi `AVG(gia)` | `df.groupby("loai")["gia"].mean()` |
| `LEFT JOIN b ON ...` | `a.merge(b, on="ma", how="left")` |
| `AVG(gia) OVER (PARTITION BY loai)` | `df.groupby("loai")["gia"].transform("mean")` |
| `LAG(x) OVER (...)` | `df["x"].shift(1)` |
| `CASE WHEN ... END` | `np.where(...)` hoặc `np.select(...)` |

Hai chỗ khác nhau dễ vấp: pandas tự bỏ các hàng có khóa trống khi `groupby`, còn SQL gom chúng thành một nhóm. Và khi nối, pandas coi hai ô trống là **khớp nhau**, SQL thì không.

## Hai loại cơ sở dữ liệu

Khi quán đông lên, bạn sẽ gặp hai loại hệ thống, cùng nói tiếng SQL mà sinh ra cho hai việc khác nhau.

| | OLTP | OLAP |
|---|---|---|
| Phục vụ | phần mềm bán hàng | người phân tích và mô hình |
| Câu hỏi điển hình | "đơn 5807 gồm gì?" | "doanh thu ba năm qua theo tháng?" |
| Mỗi lần đọc | vài hàng, mọi cột | hàng trăm triệu hàng, vài cột |
| Cất dữ liệu | theo **hàng** | theo **cột** |
| Ví dụ | PostgreSQL, MySQL | BigQuery, Snowflake, Redshift |

Nơi gom dữ liệu từ mọi hệ thống về để phân tích gọi là **kho dữ liệu** (data warehouse). Dữ liệu cất theo cột nên hỏi `SUM(gia)` thì máy chỉ đọc đúng cột `gia`, bỏ qua mọi cột khác. Hệ quả rất thực tế: BigQuery mặc định tính tiền theo **số byte phải đọc**, nên `SELECT *` trên một bảng lớn vừa chậm vừa tốn tiền, mà thêm `LIMIT 10` cũng không rẻ hơn. Chỉ lấy cột cần dùng, và luôn lọc theo ngày.

Đừng chạy câu truy vấn nặng trên cơ sở dữ liệu của phần mềm bán hàng đang chạy. Bạn đọc hết bảng đơn hàng để làm đặc trưng, và ngoài quán máy tính tiền đứng hình. Hãy xin quyền vào kho dữ liệu hoặc một bản sao chỉ để đọc.

Muốn thử cảm giác OLAP ngay trên máy mình thì có **DuckDB**: cài bằng `pip install duckdb`, chạy SQL thẳng trên file CSV hay Parquet, không cần máy chủ. Rất hợp cho dữ liệu vài chục triệu hàng, chỗ mà pandas bắt đầu đuối.

```video
{
  "title": "So sánh Snowflake và Star Schema (OLTP vs OLAP)",
  "source": "Vịt làm Data",
  "youtubeId": "VYMm3jK4aPU",
  "searchQuery": "Vịt làm Data So sánh Snowflake và Star Schema OLTP vs OLAP",
  "length": "10:39",
  "lang": "vi",
  "note": "OLTP và OLAP, kèm cách bày bảng trong kho dữ liệu. Star schema là một bảng sự kiện ở giữa, các bảng mô tả bao quanh."
}
```

```video
{
  "title": "DuckDB in 100 Seconds",
  "source": "Fireship",
  "youtubeId": "uHm6FEb2Re4",
  "searchQuery": "Fireship DuckDB in 100 Seconds",
  "length": "2:23",
  "lang": "en",
  "note": "Hai phút để biết DuckDB là gì và khi nào nên thử."
}
```

```video
{
  "title": "Tổng hợp bộ câu hỏi phỏng vấn SQL thường gặp trong 45 phút",
  "source": "Test Mentor",
  "youtubeId": "wCsa0sxooHs",
  "searchQuery": "Test Mentor Tổng hợp bộ câu hỏi phỏng vấn SQL thường gặp trong 45 phút",
  "length": "46:30",
  "lang": "vi",
  "note": "Để dành tới lúc chuẩn bị phỏng vấn. Nghe câu hỏi xong thì dừng lại, tự trả lời rồi mới xem tiếp."
}
```

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "diem-cao",
    "prompt": "Mô hình đoán khách bỏ quán được AUC 0,99 ngay lần đầu, trong khi cách xếp theo số ngày vắng chỉ được 0,79. Bạn làm gì trước?",
    "options": [
      { "text": "Báo cáo ngay, vì chênh lệch lớn chứng tỏ mô hình rất tốt", "explanation": "Chênh lệch quá lớn trên hành vi con người là dấu hiệu xấu. Báo cáo xong mới phát hiện thì mất lòng tin." },
      { "text": "Xem từng đặc trưng có dùng dữ liệu sau ngày chốt không", "explanation": "Đúng. Điểm cao bất thường thì nghi rò rỉ trước tiên. Thử từng cột một, cột nào một mình đã gần 1 thì soi câu SQL của cột đó.", "correct": true },
      { "text": "Đổi sang mô hình phức tạp hơn để lên được 1,0", "explanation": "Mô hình phức tạp hơn chỉ chép đáp án giỏi hơn, vấn đề nằm ở dữ liệu." },
      { "text": "Thêm nhiều ngày chốt để tập học lớn hơn", "explanation": "Nhiều dữ liệu bị rò rỉ thì vẫn là dữ liệu bị rò rỉ." }
    ]
  },
  {
    "id": "injection",
    "prompt": "Cách nào chặn được SQL injection?",
    "options": [
      { "text": "Xóa chữ DROP và DELETE khỏi những gì người dùng gõ", "explanation": "Kẻ tấn công còn vô số cách khác, ví dụ trong bài không cần chữ nào trong hai chữ đó." },
      { "text": "Dùng f-string nhưng bọc giá trị trong hai dấu nháy đơn", "explanation": "Đó chính là cách bị lừa trong bài. Dấu nháy trong chữ gõ vào sẽ đóng chuỗi lại." },
      { "text": "Viết câu lệnh có dấu `?` và truyền giá trị đi riêng", "explanation": "Đúng. Giá trị không bao giờ được đọc như code, dù bên trong có dấu nháy hay lệnh gì.", "correct": true },
      { "text": "Giới hạn ô nhập còn tối đa 20 ký tự cho an toàn", "explanation": "Chuỗi trong bài chỉ 18 ký tự. Giới hạn độ dài không giải quyết được gốc rễ." }
    ]
  },
  {
    "id": "chia-tap",
    "prompt": "Bảng huấn luyện gồm nhiều ngày chốt, nên một khách có thể xuất hiện nhiều lần. Chia tập học và tập thi thế nào?",
    "options": [
      { "text": "Học ở các ngày chốt sớm, thi ở ngày chốt muộn hơn hẳn", "explanation": "Đúng. Giống lúc chạy thật: học từ quá khứ, đoán tương lai. Ngày thi còn phải cách đủ xa để nhãn của tập học đã biết hết.", "correct": true },
      { "text": "Trộn đều mọi hàng rồi bốc ngẫu nhiên 20% làm tập thi", "explanation": "Cùng một khách ở tháng 7 nằm trong tập học, ở tháng 8 nằm trong tập thi, nên mô hình gần như gặp lại người quen." },
      { "text": "Học bằng tất cả, rồi thi trên đúng những hàng đã học", "explanation": "Đó là cho thi lại đề đã giải, điểm không nói lên điều gì." },
      { "text": "Thi ở ngày chốt sớm nhất, học ở các ngày sau đó", "explanation": "Ngược chiều thời gian. Mô hình học từ tương lai rồi đoán quá khứ." }
    ]
  },
  {
    "id": "select-sao",
    "prompt": "Trên BigQuery, bảng sự kiện có 200 cột và 2 tỉ hàng. Bạn chỉ cần tổng tiền theo ngày của tháng trước. Câu nào rẻ nhất?",
    "options": [
      { "text": "`SELECT *` rồi thêm `LIMIT 1000` để đọc ít hàng", "explanation": "Hệ cất theo cột tính tiền theo lượng dữ liệu phải đọc, và LIMIT không làm giảm lượng đó." },
      { "text": "`SELECT *` có lọc ngày, rồi tính tổng bằng pandas", "explanation": "Vẫn phải đọc cả 200 cột, lại còn kéo hết về máy." },
      { "text": "Chọn hai cột ngày và tiền, không lọc, để chắc chắn đủ", "explanation": "Đỡ hơn nhiều, nhưng vẫn đọc cả những năm không cần tới." },
      { "text": "Chọn hai cột ngày và tiền, lọc đúng tháng, gom theo ngày", "explanation": "Đúng. Ít cột, ít ngày, và phần tính toán làm ngay tại kho, chỉ khoảng 30 hàng được gửi về.", "correct": true }
    ]
  }
]
```

**Bài tập nhỏ.** Sếp đoán rằng khách từng bị hủy đơn thì dễ bỏ quán. Viết câu SQL tính cho mỗi khách số đơn **bị hủy** trong 90 ngày trước ngày chốt 31 tháng 8, khách không bị hủy đơn nào thì ghi 0. Chỉ lấy khách có ít nhất một đơn hoàn thành trong 90 ngày đó.

````solution title="Lời giải bài tập nhỏ"
```sql title="Thêm một đặc trưng: số đơn bị hủy"
SELECT
    ma_khach,
    SUM(trang_thai = 'đã hủy') AS don_huy,
    SUM(trang_thai = 'hoàn thành') AS don_xong
FROM don_hang
WHERE ma_khach IS NOT NULL
  AND thoi_gian < '2025-09-01'
  AND thoi_gian >= '2025-06-03'
GROUP BY ma_khach
HAVING don_xong > 0
ORDER BY don_huy DESC, ma_khach
LIMIT 5;
```

```output
ma_khach | don_huy | don_xong
---------+---------+---------
     178 |       3 |       11
       7 |       2 |        4
      13 |       2 |        5
      54 |       2 |       12
      63 |       2 |        9
(5 hàng)
```

Cả hai con số lấy từ cùng một bảng, nên đếm có điều kiện trong một lần gom là đủ, khỏi cần nối gì. Ngày bắt đầu là 3 tháng 6 vì 90 ngày tính lùi từ hết ngày 31 tháng 8. Trước khi tin sếp, thêm cột này vào mô hình rồi xem AUC có tăng không. Ý tưởng hay cũng phải qua được bước đo.
````

Hết bảy bài SQL. Giờ bạn tự hỏi được dữ liệu, ghép được các bảng, và dựng được một bảng huấn luyện không nhìn trộm tương lai. Muốn quen tay thì làm tiếp nhóm SQL ở trang [Luyện tập](/practice), quên cú pháp thì mở [sổ tay mẫu câu SQL](/formulas?chuong=sql).

Chặng cuối của module 0 là sáu bài về những công cụ dùng hằng ngày, mở đầu bằng [dòng lệnh và Git](/lesson/dong-lenh-va-git). Nếu bạn muốn biết ngay các mô hình hoạt động nhờ đâu thì sang [ôn toán phổ thông](/lesson/toan-pho-thong-cho-ml) trước, rồi quay lại sau.
