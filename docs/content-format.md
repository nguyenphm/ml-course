# Định dạng nội dung

Toàn bộ nội dung khóa học là file Markdown trong `src/content/` và file JSON trong `src/data/`. Trang web, ô tìm kiếm, trang Video, notebook và bộ kiểm tra cùng đọc chúng bằng một bộ đọc chung ở `src/lib/content/`. Nhờ vậy viết sai cấu trúc thì trang hiện lỗi ngay tại khối đó, và `npm run check` cũng báo.

| Muốn thêm | File | Khai báo thêm ở đâu |
|---|---|---|
| Bài học | `src/content/lessons/<slug>.md` | `curriculum.json`, và ít nhất một từ trong `glossary.json` |
| Bài tập code | `src/content/exercises/<id>.md` | `tracks` trong `practice.json` |
| Bộ đề toán | `src/content/problem-sets/<id>.md` | không cần |
| Chương công thức | `src/content/formulas/<id>.md` | `formulas` trong `practice.json` |
| Thuật ngữ | `src/data/glossary.json` | không cần |
| Khóa học trọn bộ | `src/data/playlists.json` | không cần |
| Nguồn học thêm | `src/data/resources.json` | không cần |

Xem mọi khối hoạt động thế nào: chạy `npm run dev` rồi mở `http://localhost:5173/#/dev/content`. Nguồn của trang đó là `src/content/sample.md`.

## Quy tắc chung

**Giọng văn.** Xưng "mình", gọi người học là "bạn". Bắt đầu từ một tình huống cụ thể rồi mới tới định nghĩa. Thuật ngữ tiếng Anh giữ nguyên, giải thích ngay ở lần đầu xuất hiện và thêm vào `glossary.json`. Không chép câu chữ hay đề bài của trang khác; muốn nhắc tới thì đặt link. Dữ liệu tự sinh phải ghi rõ là mô phỏng.

**Tiêu đề.** Không viết `#` (h1): tên bài, mô tả, thời lượng và bài cần học trước đã lấy từ `curriculum.json`. Bắt đầu từ `##`. Mục lục bên phải lấy từ `##` và `###`, nên tránh đặt công thức trong tiêu đề.

**Số.** Trong câu văn và công thức dùng dấu phẩy thập phân (`0,5`, trong công thức là `0{,}5`) và dấu chấm ngăn hàng nghìn. Trong code vẫn là dấu chấm.

**Link nội bộ.** `[tên](/lesson/<slug>)`, `[tên](/practice/<id>)`, `[tên](/problems/<id>)`, `[tên](/playground?id=<id>)`, `[tên](/formulas?chuong=<id>)`. Link tới một mục trong cùng bài là `[tên](#id-muc)`, sang mục của bài khác là `/lesson/<slug>?muc=<id-muc>`. Id là tiêu đề bỏ dấu, viết thường, nối bằng gạch ngang: `## Câu hỏi kiểm tra` có id `cau-hoi-kiem-tra`.

**Ảnh.** Đặt trong `public/images/`, viết `![mô tả](/images/ten-anh.svg)`. Base path của GitHub Pages được thêm tự động. Hình minh họa vẽ bằng `scripts/figures/*.py`, muốn sửa thì sửa script rồi chạy lại, đừng sửa thẳng file ảnh. Hình nào cần kết quả của một mô hình học lâu thì đọc từ `scripts/figures/du_lieu/`, nên vẽ lại không phải học lại. Bấm vào hình thì hình mở toàn màn hình ở cỡ thật, nên chữ trong hình không cần phóng to cho điện thoại.

**Công thức.** Quy chuẩn đầy đủ nằm trong `CLAUDE.md`.

## Bài học

Mỗi bài có một mục trong `src/data/curriculum.json`. Trường `kind` quyết định khung của bài:

| `kind` | Dùng cho | Các phần `##` |
|---|---|---|
| không có | bài lý thuyết | đúng 6 phần theo thứ tự: `Trực giác`, `Nền tảng toán học`, `Trực quan hóa và video`, `Code thực hành`, `Bẫy thường gặp trong production`, `Kiểm tra hiểu bài` |
| `intro` | bài nhập môn, chưa cần công thức | tự đặt tên, ít nhất 3 phần, phần cuối là `Kiểm tra hiểu bài` |
| `project` | bài làm dự án | như `intro` |

Trường `group` là tên chặng, ghi giống nhau ở mọi bài cùng chặng. Chặng có tên bắt đầu bằng "Chuyên đề" chứa các bài mở rộng: bài nào ở đó mà không bài nào của lộ trình chính cần học trước (kể cả qua vài bậc `prerequisites`) thì được coi là bài **đào sâu**. Trang chủ đếm riêng loại này, cuối bài có lối đi tắt, và nút học tiếp ưu tiên lộ trình chính. Vì vậy thêm một bài đào sâu vào `prerequisites` của bài thường là kéo nó vào lộ trình chính.

Loại nào cũng phải có ít nhất 1.000 từ, một khối `video`, một `quiz` từ 3 câu trở lên và một khối code chạy được (`python` hoặc `sql`). Bài lý thuyết cần thêm một khối `solution`. Bài có `visualizerId` thì phải có khối `visualizer`, và ngược lại.

## Các khối trong bài

Mọi khối đứng sát lề trái, không thụt vào trong danh sách hay trích dẫn. Link viết ngay tại chỗ, không dùng link tham chiếu (`[chữ][ten]`) hay chú thích cuối trang (`[^1]`): trang đọc bài theo từng mục một, nên định nghĩa đặt ở mục khác sẽ không được thấy.

### Công thức riêng dòng

`$$` mở và đóng nằm trên dòng riêng. Khối này do `MathBlock` hiển thị và tự cuộn ngang khi dài. Đừng để tới mức phải cuộn trên máy tính: tách công thức dài thành nhiều dòng bằng `aligned`. Giữa hai hàng có phân số thì viết `\\[0.9em]`, có dấu tổng thì `\\[1.4em]`, nếu không chúng dính vào nhau.

### Code (`CodeBlock`)

````md
```python title="Tên hiển thị trên khối"
import numpy as np

print(np.arange(3))
```

```output
[0 1 2]
```
````

Khối `output` ngay sau khối `python` là kết quả mong đợi. Đừng gõ tay: để trống rồi chạy `npm run check -- --write <slug>`, output sẽ được điền từ lần chạy thật.

Khối `python` nào cũng có nút Chạy và sửa được ngay trên trang. Sau tên ngôn ngữ có thể thêm:

| Thêm | Tác dụng |
|---|---|
| `title="…"` | Tên khối, cũng là dòng chú thích đầu tiên của ô code trong notebook |
| `no-run` | Không có nút Chạy. Dùng khi code cần thứ trình duyệt không có, ví dụ PyTorch, hoặc chỉ để minh họa |
| `tiep` | Chạy tiếp từ các khối phía trên, dùng lại biến của chúng. Bấm Chạy ở khối này thì các khối trước chạy lại trong im lặng |
| `stdin="An\|2003"` | Điền sẵn các dòng cho `input()`, ngăn nhau bằng dấu gạch đứng |
| `file="capstone/…"` | Đoạn trích từ một file có thật trong repo. Bộ kiểm tra so từng ký tự, nên sửa file gốc thì phải sửa cả bài |

- Khối không có `tiep` chạy trong namespace riêng, nên phải tự `import` và tự định nghĩa thứ nó dùng.
- Hình vẽ bằng matplotlib hiện ngay dưới khối, không cần gì thêm ngoài `plt.show()`. `display(df)` hiện bảng của pandas.
- Đọc dữ liệu của khóa học bằng `pd.read_csv("data/nha-tro.csv")` hoặc `sqlite3.connect("data/quan-ca-phe.db")`. File nằm trong `public/data/`, trang tự nạp trước khi chạy.
- Ngôn ngữ được tô màu: `python`, `bash`, `json`, `yaml`, `sql`, `docker`. Thêm ngôn ngữ khác trong `src/lib/highlight.ts`.
- Dòng code dài quá 76 ký tự bị báo lỗi, vì phải cuộn ngang mới đọc được.

### SQL (`CodeBlock`) và mô tả bảng (`SchemaPanel`)

````md
```schema
mon, don_hang
```

```sql title="Ba món đắt nhất"
SELECT ten, gia
FROM mon
ORDER BY gia DESC, ten
LIMIT 3;
```

```output
ten             |   gia
----------------+------
Matcha đá xay   | 59000
Sô cô la đá xay | 59000
Cold brew cam   | 49000
(3 hàng)
```
````

Khối `sql` chạy bằng SQLite ngay trên trang, với cơ sở dữ liệu mẫu `public/data/quan-ca-phe.db`: một chuỗi quán cà phê, 6 bảng, dữ liệu mô phỏng. Mỗi lần bấm Chạy là một bản sao mới, nên xóa hay sửa gì cũng không ảnh hưởng tới khối khác. Khối `schema` hiện các cột và vài hàng đầu của những bảng nêu tên.

| Thêm | Tác dụng |
|---|---|
| `title="…"`, `no-run`, `tiep` | Như khối `python` |
| `loi` | Khối cố ý viết sai để người học đọc thông báo lỗi. Các khối `tiep` phía dưới bỏ qua nó, và trong notebook nó chỉ là chữ |

- Khối `output` cũng điền bằng `npm run check -- --write <slug>`, và không cần Python. Bảng dài quá 20 hàng bị báo lỗi, hãy thêm `LIMIT`.
- Viết cho SQLite. Chỗ nào PostgreSQL, MySQL hay BigQuery ra kết quả khác hoặc báo lỗi thì nói rõ trong bài.
- Dữ liệu dừng ở ngày 31/12/2025, nên "hôm nay" trong bài là 1/1/2026. Đừng dùng `date('now')`, kết quả sẽ đổi theo ngày chạy.
- Muốn đổi dữ liệu thì sửa `scripts/data/make_quan_ca_phe.py` rồi chạy lại. Script ghi ra file `.db` và `src/data/database.json`, là phần mô tả bảng mà khối `schema` đọc. Sau đó phải ghi lại output của mọi bài SQL.

### Visualizer (`VisualizerSlot`)

````md
```visualizer
optimizer-arena
```
````

Id nằm trong `src/components/visualizers/registry.ts`. Khi viết mục "Thử làm gì với visualizer này?", dùng đúng tên nút và quy ước của mô phỏng:

| Id | Nút thử nhanh | Quy ước cần khớp với bài |
|---|---|---|
| `linear-transform` | Kéo giãn, Đối xứng, Trượt, Xoay 60°, Phản xạ, Suy biến | Cột của A là ảnh của î và ĵ |
| `probability-mle-map` | Không có prior, Prior mạnh nhưng sai, 3 lần tung đều ngửa | Độ mạnh prior s tính bằng số mẫu ảo: MAP = (s·m + tổng) / (s + n). Beta(1 + s·m, 1 + s·(1 − m)); Gaussian có σ = 1 |
| `optimizer-arena` | Convex bowl, Saddle point, Rosenbrock valley, Learning rate quá lớn, Đứng yên tại saddle, Nhiễu giúp thoát saddle | Momentum kiểu PyTorch: v = 0.9v + g. Adam có β₁ = 0.9, β₂ = 0.999. Rosenbrock dùng hệ số 10 |
| `decision-boundary` | Underfitting, Vừa đủ, Overfitting, Bậc cao nhưng có L2 | Loss = BCE trung bình + (λ/2)‖w‖², không phạt bias. Loss hiển thị không gồm phần phạt |
| `backprop-stepper` | Tanh và MSE, ReLU và BCE, ReLU chết, Tanh bão hòa | z = Wx + b, h = φ(z), z = v·h + c. MSE là (ŷ − y)², không có hệ số 1/2 |
| `self-attention` | Ba câu mẫu, Causal mask, Temperature | Vector thiết kế tay, d_k = 4, không lấy từ model thật |
| `serving-memory` | Llama 3 8B, Qwen2.5 14B, Llama 3 70B | GiB = 2³⁰ byte. INT8 và INT4 chỉ nén trọng số, KV-cache ở FP16 |

### Video (`VideoEmbed`)

````md
```video
{
  "title": "Gradient descent, how neural networks learn",
  "source": "3Blue1Brown",
  "youtubeId": "IHZwWFHWa-w",
  "length": "20:33",
  "lang": "en",
  "note": "Xem hình viên bi lăn xuống đáy, rồi quay lại công thức (1).",
  "searchQuery": "3Blue1Brown gradient descent how neural networks learn"
}
```
````

- `title` và `searchQuery` là bắt buộc. `lang` là ngôn ngữ nói: `vi` hoặc `en`. `note` nói xem video để hiểu điều gì.
- Chỉ thêm `youtubeId` khi `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<id>&format=json` đã trả về 200 và đúng tên video, đúng kênh. Thiếu `youtubeId` thì trang hiện link tìm kiếm.
- Mỗi bài nên có cả video tiếng Việt lẫn tiếng Anh.

### Quiz (`InteractiveQuiz`)

````md
```quiz id="kiem-tra"
[
  {
    "id": "loss-tang",
    "prompt": "Train loss tăng dần rồi thành `nan`. Nguyên nhân nào đáng kiểm tra đầu tiên?",
    "options": [
      { "text": "Learning rate $\\eta$ quá lớn", "explanation": "Vì sao đúng.", "correct": true },
      { "text": "Mô hình quá nhỏ", "explanation": "Vì sao sai." }
    ]
  }
]
```
````

- Nội dung là JSON nên backslash trong LaTeX phải viết đôi.
- Mỗi câu có đúng một lựa chọn `"correct": true`, và mọi lựa chọn đều có `explanation`.
- Trang xáo thứ tự các lựa chọn mỗi lần hiện, nên đừng viết "đáp án A", "các ý trên" hay "cả hai câu trên".
- Đáp án nhiễu phải dài và cụ thể gần bằng đáp án đúng, kèm lý do nghe hợp lý. Đáp án đúng dài hơn 1,3 lần đáp án nhiễu dài nhất thì `npm run check` báo lỗi; ý phụ hãy chuyển sang `explanation`.
- Điểm, câu đã trả lời và câu cần ôn lại lưu theo slug của bài, id của quiz, id của câu hỏi và vị trí của lựa chọn trong file. Đổi id hay đổi thứ tự trong file là sai lệch dữ liệu cũ của người học.

### Lời giải (`CollapsibleSolution`)

Dùng 4 dấu backtick để bên trong chứa được khối code:

`````md
````solution title="Lời giải"
Giải thích, công thức và code như trong bài.

```python
print("xong")
```

```output
xong
```
````
`````

## Bài tập code

Một file cho mỗi bài. Trang tự chấm ngay trong trình duyệt bằng `src/lib/python/harness.py`, và `npm run check` dùng đúng file đó để chấm lời giải mẫu.

`````md
---
title: Tính tiền cà phê
level: dễ
track: python-co-ban
lesson: python-bien-va-kieu-du-lieu
minutes: 5
source: Tên bài gốc <https://leetcode.com/problems/…>
---

Đề bài, viết như trong bài học.

```example
tinh_tien(3, 25000)
# → 75000
```

```starter
def tinh_tien(so_ly: int, gia: int) -> int:
    ...
```

```tests
case(tinh_tien, 3, 25000, expected=75000)
case(tinh_tien, 0, 25000, expected=0, label="không mua ly nào")
case(tinh_tien, 200, 45000, expected=9000000, hidden=True)
```

```hint
Gợi ý, có thể có nhiều khối.
```

````solution
```python
def tinh_tien(so_ly: int, gia: int) -> int:
    return so_ly * gia
```

Giải thích cách làm.
````
`````

- `level` là `dễ`, `vừa` hoặc `khó`. `track` là một chủ đề trong `practice.json`, và id của bài phải có mặt trong danh sách `exercises` của đúng chủ đề đó, xếp từ dễ tới khó. `source` không bắt buộc.
- Tên hàm viết tiếng Việt không dấu. Khối python đầu tiên trong `solution` là lời giải mẫu: phải qua mọi test, còn khung `starter` thì phải trượt.
- `example` là các lần gọi hàm, dưới mỗi lần là dòng `# → kết quả`. Bỏ khối này thì trang tự lấy tối đa hai test gọi thẳng hàm và đủ ngắn để làm ví dụ.
- Cần ít nhất 3 test. Bộ test import thư viện của riêng nó, không dựa vào phần import trong bài làm.

`case(hàm, *tham_số, ...)` nhận thêm:

| Tham số | Nghĩa |
|---|---|
| `expected=…` | Kết quả phải trả về. Số thực được so với sai số `tol`, mặc định `1e-6` |
| `check=…` | Hàm nhận kết quả, trả về `True`, `False` hoặc một câu báo lỗi. Dùng khi có nhiều đáp án đúng |
| `raises=ValueError` | Phải ném ra lỗi loại này |
| `prints="…"` | Phải in ra đúng nội dung này |
| `inplace=True` | So tham số đầu tiên sau khi gọi, cho bài sửa thẳng vào list |
| `kwargs={…}` | Tham số gọi theo tên |
| `label="…"` | Tên của test, thay cho dòng gọi hàm |
| `hidden=True` | Khi đạt, danh sách test chỉ ghi “test ẩn”. Khi trượt thì vẫn hiện đủ dữ liệu, để người học biết mình sai ở đâu |

### Bài tập SQL

`````md
---
title: Món nào chưa ai gọi?
level: vừa
track: sql
language: sql
tables: mon, chi_tiet_don
lesson: sql-noi-bang
minutes: 10
---

Đề bài: cần những cột nào, tên gì, xếp theo gì.

```output
```

```starter
SELECT ten
FROM mon;
```

```tests
-- test: dữ liệu của quán
-- test: thêm một món mới
INSERT INTO mon (ma_mon, ten, loai, gia) VALUES (99, 'Trà thử', 'trà', 30000);
-- test ẩn: chưa bán được gì
DELETE FROM chi_tiet_don;
```

```mistake note="JOIN chỉ giữ món đã bán được, tức là ngược với đề."
SELECT DISTINCT m.ten
FROM mon AS m
JOIN chi_tiet_don AS c ON c.ma_mon = m.ma_mon
ORDER BY m.ten;
```

```hint
Gợi ý, có thể có nhiều khối.
```

````solution
```sql
SELECT ten
FROM mon AS m
WHERE NOT EXISTS (SELECT 1 FROM chi_tiet_don AS c WHERE c.ma_mon = m.ma_mon)
ORDER BY ten;
```

Giải thích cách làm.
````
`````

Mỗi dòng `-- test: mô tả` hoặc `-- test ẩn: mô tả` mở đầu một bộ dữ liệu. Các lệnh bên dưới nó đổi dữ liệu mẫu, rồi máy chạy cả bài làm lẫn khối `sql` đầu tiên của lời giải và so hai bảng kết quả. Câu tham khảo có `ORDER BY` ngoài cùng thì thứ tự hàng cũng phải đúng. Bộ chấm nằm ở `src/lib/sql/judge.ts`, trang web và `npm run check` dùng chung.

| Khối hoặc trường | Nghĩa |
|---|---|
| `tables` | Các bảng mẫu mà lời giải dùng tới, hiện cạnh đề bài. Bỏ trống khi bài tự tạo bảng riêng |
| `output` | 8 hàng đầu của kết quả đúng. Để trống rồi chạy `npm run check -- --write <id>` |
| `setup` | Lệnh chạy trước mọi test, ví dụ tạo một bảng riêng cho bài |
| `check` | Dành cho bài sửa dữ liệu hoặc tạo bảng: câu này chạy sau bài làm, và kết quả của nó mới được đem so |
| `mistake note="…"` | Một cách làm sai hay gặp. Bài làm ra đúng kết quả sai đó thì trang hiện `note` |

`npm run check` đòi hỏi: ít nhất hai bộ dữ liệu và chúng cho kết quả khác nhau, khung `starter` phải trượt, cách làm sai nào cũng chạy được nhưng phải trượt, mọi cột có tên gọn đặt bằng `AS`, và đề phải nói đủ rõ để chỉ có một kết quả đúng.

## Bộ đề toán

`````md
---
title: Vector và ma trận
description: Một, hai câu nói bộ đề luyện gì.
lesson: vector-va-ma-tran
---

## Tên bài {#id-bai co-ban}

Đề bài.

```answer
$\mathbf{a} + 2\mathbf{b}$ = (7; 2; 7)
```

```hint
Gợi ý, có thể có nhiều khối.
```

````solution
Lời giải từng bước.
````
`````

Mức độ là `co-ban`, `van-dung` hoặc `nang-cao`. Mỗi dòng của khối `answer` có dạng `nhãn = giá trị`:

| Viết | Người học nhập |
|---|---|
| `$x$ = 3/4` | một ô. Đáp án có thể chứa biến, ví dụ `2x*cos(x^2)` |
| `$\mathbf{v}$ = (1; -2; 3)` | vector, mỗi phần tử một ô |
| `$\mathbf{A}$ = [1, 2; 3, 4]` | ma trận, các hàng cách nhau bằng dấu chấm phẩy |
| `Eigenvalue = {1; 3}` | tập giá trị, không xét thứ tự |
| `Kết luận = chọn: Đúng \| *Sai` | trắc nghiệm, dấu `*` trước đáp án đúng |

Lựa chọn trắc nghiệm phải có chữ, không chỉ có công thức, để trình đọc màn hình đọc được. Người học gõ được cả `0,5`, `3/4`, `2√3`, `2pi`, `e^(-x)`, `25%`; đáp án từ 1.000 trở lên thì nhận cả `109386` lẫn `109.386`. Đáp án nguyên phải đúng hẳn, đáp án lẻ được lệch 1%; muốn đổi thì thêm ` ~ 0.01` ở cuối dòng. Bài chứng minh không có khối `answer`: người học tự so với lời giải rồi tự đánh dấu.

## Sổ tay công thức

Mỗi chương một file, có `title` và `description` ở đầu. `##` là nhóm, `###` là một công thức: đặt công thức trước, rồi vài câu nói nó dùng để làm gì và từng ký hiệu là gì. Tên công thức không được trùng trong cùng chương. Thẻ chứa được khối `sql` và `python` có nút Chạy; khối trong sổ tay không cần `output`, nhưng `npm run check` vẫn chạy thử từng khối. Thứ tự chương nằm ở `formulas` trong `practice.json`.

## Các file dữ liệu

| File | Mỗi mục gồm |
|---|---|
| `glossary.json` | `term`, `vi` (nghĩa tiếng Việt ngắn), `meaning` (giải thích bằng lời thường), `lesson` (bài dạy từ này) |
| `playlists.json` | `id` của playlist, `topic`, `title`, `source`, `lang`, `videos` (số video), `hours`, `cover` (ID video làm ảnh bìa), `description` |
| `resources.json` | nhóm có `id`, `title`, `description` và `items`: `title`, `url` dạng https, `by`, `lang`, `use` (dùng để làm gì) |
| `notebook-templates.json` | các notebook mẫu ở trang Notebook |
| `database.json` | mô tả các bảng của cơ sở dữ liệu mẫu. Script tạo dữ liệu ghi ra, không sửa tay |

ID playlist và ảnh bìa cũng phải được oEmbed xác nhận như với video.

### Dữ liệu trong `public/data`

Khối code đọc file bằng đường dẫn `data/<tên>`, trang tự tải đúng file mà code nhắc tới. Dữ liệu mô phỏng phải nói rõ là mô phỏng, dữ liệu thật phải ghi nguồn và giấy phép ngay trong bài.

| File | Bài dùng | Từ đâu ra |
|---|---|---|
| `quan-ca-phe.db` | nhóm bài SQL | mô phỏng, `scripts/data/make_quan_ca_phe.py` |
| `nha-tro.csv`, `nha-tro-sach.csv` | 0.23, 2.4, 2.6, 2.8, 2.10, 5.2, 5.5 | mô phỏng, `scripts/data/make_nha_tro.py` |
| `ca-phe-theo-ngay.csv` | 0.11, 0.23, 2.17, 2.18 | mô phỏng, `scripts/data/make_ca_phe_theo_ngay.py` |
| `quan-an.csv`, `danh-gia.csv` | 0.23, 2.19 | mô phỏng, `scripts/data/make_danh_gia.py` |
| `binh-luan-quan-an.csv` | 2.16, 4.5, 4.6 | 360 bình luận tự soạn cho khóa học, sửa thẳng trong file |
| `chu-la.json` | 3.7 | vector của các chữ trong [Omniglot](https://github.com/brendenlake/omniglot) (MIT), do khối `no-run` trong bài tạo ra |
| `du-doan-thu-cung.json` | 3.13 | dự đoán của mô hình trên tập thi [Oxford-IIIT Pet](https://www.robots.ox.ac.uk/~vgg/data/pets/), do khối `no-run` trong bài tạo ra. Không kèm ảnh, vì ảnh có bản quyền riêng |
| `toan-do.csv`, `toan-do-tra-loi.csv` | 4.8 | đề tự soạn ở `scripts/data/toan_do.py`; câu trả lời của Qwen3 lấy bằng `scripts/data/tra_loi_toan_do.py` |
| `so-tay-vong-quay.json`, `cau-hoi-vong-quay.json` | 4.9, 4.14, 5.11 | sổ tay cửa hàng giả tưởng, `scripts/data/so_tay_vong_quay.py` |
| `so-tay-vecto.json` | 4.9 | vector của sổ tay trên, do khối `no-run` trong bài tạo ra |
| `tra-loi-vong-quay.json` | 4.11 | câu trả lời của Qwen3, `scripts/data/tra_loi_vong_quay.py` |
| `nhan-vong-quay.csv` | 4.11 | nhãn đúng sai ghi tay khi đọc từng câu trả lời |
| `cham-vong-quay.csv`, `cap-vong-quay.csv` | 4.11 | điểm của giám khảo LLM, do khối `no-run` trong bài tạo ra |
| `lenh-giong-noi.json` | 4.13 | giọng người thật, trích từ [Speech Commands](https://www.tensorflow.org/datasets/catalog/speech_commands) của Google, CC BY 4.0: bảng log-mel của 1.200 đoạn và 8 đoạn sóng âm, `scripts/data/make_lenh_giong_noi.py` |

Đổi một file thì phải chạy lại `npm run check -- --write` cho mọi bài dùng nó, rồi đọc lại những con số nhắc trong câu văn.

## Kiểm tra

Cần Python 3.14 có đủ thư viện, đúng phiên bản mà Pyodide dùng để kết quả in ra khớp nhau. Cách nhanh nhất là dùng [uv](https://docs.astral.sh/uv/), chạy từ thư mục gốc của repo:

```bash
uv venv --python 3.14
uv pip install numpy==2.4.6 pandas==3.0.2 scikit-learn==1.8.0 scipy==1.18.0 matplotlib==3.10.8
```

Rồi chỉ cho script biết Python nằm ở đâu:

```bash
# macOS, Linux
export PYTHON="$PWD/.venv/bin/python"
```

```powershell
# Windows PowerShell
$env:PYTHON = "$PWD\.venv\Scripts\python.exe"
```

| Lệnh | Việc |
|---|---|
| `npm run check` | Kiểm tra mọi nội dung: cấu trúc, công thức, link, đáp án toán; chạy thật code Python và SQL, chấm lời giải của bài tập |
| `npm run check -- <id> <id>` | Chỉ các file nêu tên |
| `npm run check -- --static` | Bỏ phần chạy Python, phần SQL vẫn chạy. Xong trong chưa đầy nửa phút |
| `npm run check -- --write <slug>` | Ghi output thật vào các khối `output` của bài |
| `npm run check -- --all-python` | Chạy cả các khối `no-run` có output, cần PyTorch, XGBoost, MLflow, ONNX Runtime |
| `npm run check:browser -- <id>` | Bấm Chạy từng khối Python và SQL trong Chromium, cần `npm run build` trước |
| `npm run notebooks` | Ghi lại `notebooks/*.ipynb` sau khi sửa bài học, để nút mở bằng Google Colab có bản mới |

## Trình duyệt khác máy của bạn ở đâu

Code Python trong bài chạy bằng Pyodide 314.0.8: Python 3.14, NumPy 2.4.6, pandas 3.0.2, scikit-learn 1.8.0, SciPy 1.18.0, matplotlib 3.10.8.

- Pyodide là bản 32 bit, nên số nguyên mặc định của NumPy là `int32` và tràn sớm hơn. Bài nào in `dtype` hoặc nhân số lớn thì ghi rõ `dtype=np.int64`.
- NumPy trong trình duyệt không in `RuntimeWarning` khi chia cho 0 hay tràn số. Đừng viết bài dựa vào cảnh báo đó.
- `np.linalg.inv`, `solve` và `cholesky` vẫn báo `LinAlgError` như trên máy, nhờ đoạn vá trong `src/lib/python/worker.ts`.
- Hai cách làm hòa nhau thì sai số làm tròn quyết định, nên cây quyết định có thể chia khác đi ở vài nhánh. Gặp trường hợp này hãy ghi chú trong bài và thêm tên khối vào `MAY_DIFFER` của `scripts/verify/pyodide.mjs`.
- Máy của GitHub có lúc dùng CPU khác máy bạn, và loại CPU cũng làm lệch chữ số cuối của những thuật toán dừng ở lời giải gần đúng như K-means. Chỉ in hai chữ số thập phân ở những chỗ đó. Thử trước bằng `OPENBLAS_CORETYPE=Haswell npm run check -- <id>`.

SQL trên trang chạy bằng SQLite 3.54.1, do `sql.js` biên dịch sang WebAssembly.

- `sql.js` tự thêm vài hàm mà SQLite không có (`MEDIAN`, `STDEV`) và đổi `LOG` sang cơ số e. Trang đã tắt chúng bằng `SQLJS_OPTIONS` trong `src/lib/sql/engine.ts`, để câu chạy được ở đây cũng chạy được ở nơi khác.
- Khóa ngoại luôn được kiểm tra (`PRAGMA foreign_keys = ON`), giống PostgreSQL và MySQL. SQLite mở bằng công cụ khác thì mặc định không kiểm tra.
- Bài SQL mở thành notebook thì chạy qua module `sqlite3` của Python. Pyodide kèm SQLite 3.39, nên bài học chưa dùng được các hàm mới hơn như `CONCAT` hay `STRING_AGG`.
