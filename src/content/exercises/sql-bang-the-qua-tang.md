---
title: Đặt luật cho thẻ quà tặng
level: vừa
track: sql
language: sql
lesson: sql-tao-bang-va-chi-muc
minutes: 18
---

Quán sắp bán thẻ quà tặng. Hãy tạo bảng `the_qua_tang` sao cho **dữ liệu sai không chui vào được**:

- `ma_the`: chữ, là khóa chính, bắt buộc phải có
- `menh_gia`: số nguyên, chỉ nhận 100000, 200000 hoặc 500000
- `so_du`: số nguyên, bắt buộc, không âm và không lớn hơn `menh_gia`
- `ngay_het_han`: chữ, bắt buộc

Sau khi bạn tạo bảng, máy chấm sẽ thử nhập một loạt thẻ, trong đó có nhiều thẻ sai luật. Kết quả cần ra là những thẻ **lọt được** vào bảng.

```output
ma_the | menh_gia |  so_du | ngay_het_han
-------+----------+--------+-------------
Q001   |   100000 | 100000 | 2026-06-30
Q002   |   200000 |  50000 | 2026-06-30
Q009   |   500000 |      0 | 2026-12-31
(3 hàng)
```

```setup
CREATE TABLE the_moi (stt INTEGER PRIMARY KEY, ma_the TEXT, menh_gia INTEGER, so_du INTEGER, ngay_het_han TEXT);
INSERT INTO the_moi (ma_the, menh_gia, so_du, ngay_het_han) VALUES
    ('Q001', 100000, 100000, '2026-06-30'),
    ('Q002', 200000, 50000, '2026-06-30'),
    ('Q001', 500000, 500000, '2026-12-31'),
    ('Q003', 150000, 150000, '2026-06-30'),
    ('Q004', 500000, -20000, '2026-06-30'),
    ('Q005', 100000, 300000, '2026-06-30'),
    ('Q006', 200000, 200000, NULL),
    (NULL, 100000, 100000, '2026-06-30'),
    ('Q007', 200000, NULL, '2026-06-30'),
    ('Q008', NULL, 0, '2026-06-30'),
    ('Q009', 500000, 0, '2026-12-31');
```

```starter
CREATE TABLE the_qua_tang (
    ma_the TEXT,
    menh_gia INTEGER,
    so_du INTEGER,
    ngay_het_han TEXT
);
```

```tests
-- test: mười một thẻ mẫu
-- test: thêm mấy thẻ sát ranh giới
INSERT INTO the_moi (ma_the, menh_gia, so_du, ngay_het_han) VALUES
    ('Q010', 100000, 100001, '2026-06-30'), ('Q011', 500000, 499999, '2026-06-30'), ('Q012', 0, 0, '2026-06-30');
-- test ẩn: hai thẻ đều thiếu mã
INSERT INTO the_moi (ma_the, menh_gia, so_du, ngay_het_han) VALUES
    (NULL, 200000, 1000, '2026-06-30'), ('Q013', 200000, 1000, '2026-06-30');
```

```check
INSERT OR IGNORE INTO the_qua_tang (ma_the, menh_gia, so_du, ngay_het_han)
SELECT ma_the, menh_gia, so_du, ngay_het_han FROM the_moi ORDER BY stt;
SELECT ma_the, menh_gia, so_du, ngay_het_han FROM the_qua_tang ORDER BY ma_the, menh_gia;
```

```mistake note="Thẻ không có mã vẫn lọt vào. Riêng SQLite cho phép khóa chính dạng chữ để trống, nên phải ghi thêm NOT NULL."
CREATE TABLE the_qua_tang (
    ma_the TEXT PRIMARY KEY, menh_gia INTEGER NOT NULL CHECK (menh_gia IN (100000, 200000, 500000)),
    so_du INTEGER NOT NULL CHECK (so_du BETWEEN 0 AND menh_gia), ngay_het_han TEXT NOT NULL
);
```

```mistake note="Thẻ không ghi mệnh giá vẫn lọt vào: CHECK chỉ chặn khi điều kiện ra sai, mà NULL thì không đúng cũng không sai. Thêm NOT NULL cho menh_gia."
CREATE TABLE the_qua_tang (
    ma_the TEXT NOT NULL PRIMARY KEY, menh_gia INTEGER CHECK (menh_gia IN (100000, 200000, 500000)),
    so_du INTEGER NOT NULL CHECK (so_du BETWEEN 0 AND menh_gia), ngay_het_han TEXT NOT NULL
);
```

```mistake note="Số dư đang được phép lớn hơn mệnh giá."
CREATE TABLE the_qua_tang (
    ma_the TEXT NOT NULL PRIMARY KEY, menh_gia INTEGER NOT NULL CHECK (menh_gia IN (100000, 200000, 500000)),
    so_du INTEGER NOT NULL CHECK (so_du >= 0), ngay_het_han TEXT NOT NULL
);
```

```mistake note="Bảng chưa có luật nào nên thẻ gì cũng lọt."
CREATE TABLE the_qua_tang (ma_the TEXT, menh_gia INTEGER, so_du INTEGER, ngay_het_han TEXT);
```

```hint
Luật nằm ngay sau kiểu dữ liệu của cột: `NOT NULL`, `PRIMARY KEY`, `CHECK (điều kiện)`. Một cột có thể mang nhiều luật.
```

```hint
Điều kiện trong `CHECK` được nhắc tới cột khác của cùng hàng: `CHECK (so_du <= menh_gia)`.
```

````solution
```sql
CREATE TABLE the_qua_tang (
    ma_the TEXT NOT NULL PRIMARY KEY,
    menh_gia INTEGER NOT NULL
        CHECK (menh_gia IN (100000, 200000, 500000)),
    so_du INTEGER NOT NULL
        CHECK (so_du BETWEEN 0 AND menh_gia),
    ngay_het_han TEXT NOT NULL
);
```

Hai chỗ dễ sót:

- `CHECK` chỉ từ chối khi điều kiện ra **sai**. Với ô trống, điều kiện ra `NULL`, và hàng đó được cho qua. Vì vậy `CHECK` gần như luôn phải đi cùng `NOT NULL`.
- Chuẩn SQL quy định khóa chính không được trống, nhưng SQLite giữ một lỗi cũ: khóa chính dạng chữ vẫn nhận `NULL`. PostgreSQL và MySQL thì chặn.

Viết luật mất năm phút. Đi dò xem vì sao tổng số dư thẻ quà tặng bị âm thì mất cả tuần.
````
