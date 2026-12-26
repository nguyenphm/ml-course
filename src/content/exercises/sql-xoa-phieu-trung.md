---
title: Dọn phiếu đăng ký trùng
level: vừa
track: sql
language: sql
lesson: sql-tao-bang-va-chi-muc
minutes: 14
source: Delete Duplicate Emails <https://leetcode.com/problems/delete-duplicate-emails/>
---

Khách điền phiếu mở thẻ, có người sốt ruột bấm gửi mấy lần. Bảng `phieu` trông như sau:

| ma_phieu | ten | sdt |
|---|---|---|
| 1 | Lan | 0901 |
| 2 | Hùng | 0902 |
| 3 | Lan | 0901 |
| 4 | Mai | NULL |
| 5 | Hung | 0902 |
| 6 | Tú | 0903 |

Xóa các phiếu trùng: những phiếu **cùng số điện thoại** thì chỉ giữ phiếu có `ma_phieu` nhỏ nhất. Phiếu không ghi số điện thoại thì **giữ hết**, vì không biết có trùng hay không.

```output
ma_phieu | ten  | sdt
---------+------+-----
       1 | Lan  | 0901
       2 | Hùng | 0902
       4 | Mai  | NULL
       6 | Tú   | 0903
(4 hàng)
```

```setup
CREATE TABLE phieu (ma_phieu INTEGER PRIMARY KEY, ten TEXT NOT NULL, sdt TEXT);
INSERT INTO phieu VALUES
    (1, 'Lan', '0901'), (2, 'Hùng', '0902'), (3, 'Lan', '0901'),
    (4, 'Mai', NULL), (5, 'Hung', '0902'), (6, 'Tú', '0903');
```

```starter
-- Những số nào bị trùng?
SELECT sdt, COUNT(*) AS so_phieu
FROM phieu
GROUP BY sdt;
```

```tests
-- test: sáu phiếu trong đề
-- test: thêm hai phiếu không ghi số điện thoại
INSERT INTO phieu VALUES (7, 'Vy', NULL), (8, 'Sơn', NULL);
-- test ẩn: một người gửi năm lần
INSERT INTO phieu VALUES (10, 'Tú', '0903'), (11, 'Tú', '0903'), (12, 'Tú', '0903'), (13, 'Tú', '0903'), (14, 'An', '0904');
```

```check
SELECT * FROM phieu ORDER BY ma_phieu;
```

```mistake note="Phiếu không ghi số điện thoại cũng bị xóa bớt: GROUP BY dồn mọi ô trống vào chung một nhóm, rồi chỉ giữ lại một phiếu."
DELETE FROM phieu WHERE ma_phieu NOT IN (SELECT MIN(ma_phieu) FROM phieu GROUP BY sdt);
```

```mistake note="Xóa luôn cả phiếu gốc. Mỗi số điện thoại phải còn lại đúng một phiếu."
DELETE FROM phieu WHERE sdt IN (SELECT sdt FROM phieu GROUP BY sdt HAVING COUNT(*) > 1);
```

```mistake note="Đang giữ phiếu mới nhất. Đề cần giữ phiếu có mã nhỏ nhất."
DELETE FROM phieu WHERE sdt IS NOT NULL AND ma_phieu NOT IN (SELECT MAX(ma_phieu) FROM phieu GROUP BY sdt);
```

```hint
Viết câu `SELECT` tìm đúng những phiếu cần xóa trước, xem kết quả, rồi mới đổi `SELECT *` thành `DELETE`.
```

```hint
Một phiếu là thừa khi có một phiếu khác **cùng số điện thoại** mà mã **nhỏ hơn**. Câu đó viết thẳng bằng `EXISTS` được.
```

````solution
```sql
DELETE FROM phieu
WHERE EXISTS (
    SELECT 1
    FROM phieu AS truoc
    WHERE truoc.sdt = phieu.sdt
      AND truoc.ma_phieu < phieu.ma_phieu
);
```

Cách này tự lo được ô trống: `NULL = NULL` không ra đúng, nên phiếu không ghi số chẳng bao giờ bị coi là trùng với phiếu nào.

Cách thứ hai cũng hay gặp: `ma_phieu NOT IN (SELECT MIN(ma_phieu) FROM phieu GROUP BY sdt)`, nhưng phải nhớ thêm `sdt IS NOT NULL`.

Cả hai cách đều đọc lại chính bảng đang xóa, và MySQL cấm chuyện đó. Ở MySQL, người ta nối bảng với chính nó: `DELETE p FROM phieu AS p JOIN phieu AS truoc ON truoc.sdt = p.sdt AND truoc.ma_phieu < p.ma_phieu`.

Dọn xong thì đặt luật để lần sau khỏi phải dọn: `CREATE UNIQUE INDEX mot_so_mot_phieu ON phieu (sdt)`. Còn trong dữ liệu huấn luyện, hàng trùng còn hại hơn: một bản rơi vào tập học, một bản rơi vào tập thi, và điểm thi đẹp lên mà mô hình không hề giỏi hơn.
````
