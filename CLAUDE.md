@AGENTS.md

# Machine Learning Engineering from Zero to Production

Web khóa học ML bằng tiếng Việt, chạy local và deploy tĩnh lên GitHub Pages. 6 module, 104 bài học (71 bài lộ trình chính, 33 bài đào sâu), 7 visualizer tương tác, kèm bài tập Python và SQL tự chấm, notebook, sổ tay công thức và thư viện video. File này ghi các quy ước cố định; quy trình làm việc theo phase nằm trong `AGENTS.md`.

## Tech stack

| Phần | Lựa chọn | Ghi chú |
|---|---|---|
| Build | Vite + React + TypeScript | `base: process.env.VITE_BASE_PATH \|\| '/'` trong `vite.config.ts` |
| Style | Tailwind CSS | Màu, khoảng cách, font khai báo thành token, không viết hex rải rác trong component |
| Routing | `react-router-dom`, dùng `HashRouter` | Tránh lỗi 404 trên GitHub Pages |
| Icon | `lucide-react` | Không dùng emoji làm icon |
| Markdown | `react-markdown` + `remark-gfm` + `remark-math` | Bài học được đọc từng mục một bằng `readLesson.ts`, để bài dài không làm điện thoại yếu bị khựng |
| Toán | `katex` | `MathBlock` cho công thức riêng dòng, `InlineMath` cho công thức trong dòng. Xem quy chuẩn KaTeX bên dưới |
| Tô màu code | `shiki` | Đóng gói sẵn 6 ngôn ngữ trong `src/lib/highlight.ts`, tải khi có khối code đầu tiên |
| Soạn code | CodeMirror 6 | Tải khi mở khung soạn code đầu tiên; trong lúc chờ dùng ô nhập chữ thường |
| Chạy Python | Pyodide | Chạy trong Web Worker, chỉ tải khi người học bấm Chạy hoặc bắt đầu sửa code lần đầu, có hiện số MB đã tải; offline thì hiện `expectedOutput`. Bài tập được chấm bằng `src/lib/python/harness.py`, script kiểm tra dùng chung file này |
| Chạy SQL | SQLite (`sql.js`) | Chạy trong Web Worker riêng, trên cơ sở dữ liệu mẫu `public/data/quan-ca-phe.db`. Cũng chỉ tải khi bấm Chạy hoặc sửa code lần đầu, khoảng 1,4 MB. Bài tập được chấm bằng `src/lib/sql/judge.ts`, script kiểm tra dùng chung file này |
| Lưu trữ | `localStorage` | Theme, tiến độ, điểm quiz, câu cần ôn, bài làm, notebook, ghi chú; có Export/Import JSON |
| Deploy | GitHub Actions, `.github/workflows/deploy.yml` | Đặt `VITE_BASE_PATH=/<tên-repo>/` khi build |

Không có backend. Asset tĩnh phải đi qua `import` hoặc `import.meta.env.BASE_URL`, không viết cứng `/assets/...`.

## Cấu trúc chính

- `src/data/curriculum.json`: nguồn duy nhất cho module, bài học, slug, prerequisites, `kind`, `group`, `visualizerId`. Bài nằm trong chặng (`group`) tên bắt đầu bằng "Chuyên đề" mà không bài nào của lộ trình chính cần học trước thì là bài **đào sâu**, `src/lib/curriculum.ts` tự tính ra.
- `src/content/`: `lessons/`, `exercises/` (bài tập code), `problem-sets/` (bộ đề toán), `formulas/` (sổ tay công thức). Cú pháp từng loại file và từng khối: `docs/content-format.md`.
- `src/data/`: `practice.json` (chủ đề và thứ tự bài tập, thứ tự chương công thức), `glossary.json`, `playlists.json`, `resources.json`, `database.json` (mô tả các bảng của cơ sở dữ liệu mẫu, do script sinh ra).
- `src/lib/content/`: bộ đọc nội dung, dùng chung cho trang web, plugin lập chỉ mục lúc build và các script.
- `src/lib/run/`: phần chung của việc chạy code trong trình duyệt; `src/lib/python/` và `src/lib/sql/` là hai máy chạy.
- `src/components/lesson/`: `MathBlock`, `CodeBlock`, `SchemaPanel`, `VideoEmbed`, `InteractiveQuiz`, `CollapsibleSolution`, `VisualizerSlot`.
- `src/components/visualizers/`: 7 visualizer, khai báo trong `registry.ts`; `kit/` là control và biểu đồ dùng chung. Phần tính toán nằm ở `src/lib/viz/`, tách khỏi giao diện để `npm test` kiểm tra được. Mọi con số trang tự tính ra đều qua `src/lib/number.ts` để viết kiểu Việt Nam.
- `src/styles/index.css`: token màu cho dark và light, font, style thân bài. Màu `--m0`…`--m5` chỉ dùng để chỉ module.
- `notebooks/`: sinh từ bài học bằng `npm run notebooks`, không sửa tay.
- `capstone/`: khung code của dự án tổng kết. Bài `du-an-tong-ket` trích nguyên văn từ đây, bộ kiểm tra so từng ký tự.
- Route: `/`, `/lesson/:slug`, `/practice`, `/practice/:id`, `/problems/:id`, `/notebook`, `/formulas`, `/videos`, `/glossary`, `/resources`, `/playground`. `HashRouter` đã dùng phần sau `#`, nên link tới một mục trong trang viết là `?muc=<id>`.
- `PROGRESS.md`: trạng thái từng phase. `docs/prompts/`: prompt gốc của từng phase.

| Module | Chủ đề | Số bài |
|---|---|---|
| 0 | Nhập môn: ML, Python, SQL và công cụ | 25 |
| 1 | Toán học cốt lõi cho ML từ con số 0 | 20 |
| 2 | Machine Learning Cổ điển – Code from Scratch | 19 |
| 3 | Deep Learning & PyTorch | 13 |
| 4 | Modern AI & Transformers | 14 |
| 5 | ML Engineering, MLOps & System Design | 13 |

## Viết cho người mới bắt đầu

Người học có thể chưa biết ML hay lập trình là gì. Bản đầu tiên bị chủ dự án chê là quá hàn lâm, diễn đạt chưa đủ tự nhiên và lược bỏ nhiều thứ cơ bản. Để không lặp lại:

- Viết như đang giảng cho một người bạn: xưng "mình", gọi "bạn", câu ngắn, ví dụ đời thường trước, định nghĩa sau.
- Khái niệm nào cũng phải được giải thích trước khi dùng, hoặc có link tới bài đã dạy nó. Từ mới thì thêm vào `glossary.json`.
- Đừng để người học chỉ đọc: mỗi ý chính nên có code chạy được, video, mô phỏng hoặc bài tập đi kèm.
- SQL trong bài viết cho SQLite. Chỗ nào PostgreSQL, MySQL hay BigQuery viết khác hoặc ra kết quả khác thì nói rõ.
- Không chép câu chữ, đề bài hay hình của trang khác; muốn nhắc tới thì đặt link.

## Cấu trúc bài học: đủ 6 phần, đúng thứ tự

Áp dụng cho bài lý thuyết (không có `kind` trong `curriculum.json`). Bài nhập môn (`kind: "intro"`) và bài dự án (`kind: "project"`) tự đặt tên phần, ít nhất 3 phần, phần cuối là "Kiểm tra hiểu bài", và vẫn cần video, code chạy được và quiz.

1. **Trực giác (Intuition):** bài toán thực tế đặt vấn đề trước khi vào công thức.
2. **Toán học chặt chẽ (Mathematical Foundation):** giải thích từng ký hiệu và shape của mọi vector, ma trận, tensor.
3. **Trực quan hóa & Tài liệu Video:** gắn `visualizerId` nếu bài có visualizer, kèm mục "Thử làm gì với visualizer này?" (2–3 thí nghiệm). Có mục video tham khảo.
4. **Code thực hành (`CodeBlock`):** NumPy thuần từ đầu trước, sau đó đối chiếu PyTorch/scikit-learn. Đủ `import`, type hint, chú thích từng dòng, `expectedOutput` lấy từ lần chạy thật.
5. **Bẫy thường gặp trong Production (Production Pitfalls):** ít nhất 2 lỗi thực chiến cụ thể.
6. **Kiểm tra hiểu bài:** `InteractiveQuiz` với ít nhất 3 câu tư duy/chẩn đoán, giải thích cả đáp án đúng lẫn từng đáp án nhiễu; 1 bài coding ngắn có lời giải trong `CollapsibleSolution`.

Tiêu chuẩn nội dung:

- Tiếng Việt mạch lạc, giữ thuật ngữ tiếng Anh và giải thích ở lần xuất hiện đầu.
- Tối thiểu 1.000 từ mỗi bài, `npm run check` chặn bài ngắn hơn. Đủ ý quan trọng hơn đủ chữ.
- Không để lại `TODO`, `TBD`, `Coming soon`, `Lorem ipsum` hay đoạn "tự hoàn thiện".
- Không điền YouTube ID theo trí nhớ, kể cả ID playlist và ảnh bìa. Chỉ dùng ID đã trả về 200 từ `https://www.youtube.com/oembed`; không kiểm tra được thì dùng `searchQuery` của `VideoEmbed`.
- Mỗi bài nên có video tiếng Việt lẫn tiếng Anh, kèm một câu nói xem để hiểu điều gì.

## Quy chuẩn KaTeX

Các quy tắc cú pháp dưới đây đã được chạy thử với KaTeX 0.19.1 và remark-math.

**Dấu phân cách**

- Inline: `$...$`.
- Display: `$$` mở và đóng phải nằm trên dòng riêng. Viết `$$x^2$$` trên một dòng thì remark-math vẫn coi là inline.
- Ký hiệu tiền tệ trong văn bản phải viết `\$5`, nếu không `$5 và $10` sẽ bị hiểu là công thức.

```md
$$
\hat{y} = \sigma(Xw + b)
$$
```

**Cú pháp**

- Công thức nhiều dòng: dùng `aligned` bên trong `$$`. Không dùng `align` cho inline vì KaTeX báo lỗi.
- Không dùng `\label`, `\ref`, `\eqref`: KaTeX không hỗ trợ. Đánh số bằng `\tag{1}`.
- Phần trăm viết `\%`. Dấu `%` trần bắt đầu một comment và nuốt phần còn lại của dòng.
- Không đặt tiếng Việt có dấu trong công thức, kể cả trong `\text{}`: KaTeX thiếu metrics cho các chữ như ộ, ệ, ẩ và in cảnh báo ra console. Đặt lời giải thích ở văn bản bên ngoài.
- Trong ô bảng Markdown, dùng `\lvert x \rvert`, `\mid` thay cho ký tự `|`.
- LaTeX trong chuỗi TS/TSX: dùng `String.raw`. Trong JSON: nhân đôi backslash (`\\frac`).
- Dấu phẩy thập phân viết `0{,}5`, nếu không KaTeX chèn khoảng trắng sau dấu phẩy.
- Trong `aligned`, giữa hai hàng có phân số viết `\\[0.9em]`, có dấu tổng viết `\\[1.4em]`, nếu không hai hàng dính vào nhau.
- Chỉ số dưới là toán tử thì viết `_{\mathrm{max}}`, không viết `_{\max}`: KaTeX sinh MathML sai và trình đọc màn hình đọc nhầm.

**Ký hiệu thống nhất**

| Đối tượng | Cách viết | Ví dụ |
|---|---|---|
| Vô hướng | chữ thường nghiêng | `$x$, $\eta$` |
| Vector (mặc định là cột) | `\mathbf` thường | `$\mathbf{x} \in \mathbb{R}^{d}$` |
| Ma trận | `\mathbf` hoa | `$\mathbf{X} \in \mathbb{R}^{n \times d}$` |
| Tham số Hy Lạp dạng vector | `\boldsymbol` | `$\boldsymbol{\theta}$` |
| Chuyển vị | `^\top` | `$\mathbf{X}^\top$` |
| Loss | `\mathcal{L}` | `$\mathcal{L}(\boldsymbol{\theta})$` |
| Argmin/argmax | `\operatorname*` | `$\operatorname*{arg\,min}_{\boldsymbol{\theta}}$` |
| Kỳ vọng, xác suất | `\mathbb{E}`, `P` | `$\mathbb{E}[X]$, $P(A \mid B)$` |
| Logarit tự nhiên | `\log`, không dùng `\ln` | `$\log p$` |
| Hàm chỉ thị | ngoặc vuông, nói rõ nghĩa ở lần đầu | `$[y_i = c]$` |

`n` là số mẫu, `d` là số đặc trưng, trừ khi bài nói rõ khác.

**Shape:** sau mỗi công thức có vector, ma trận hoặc tensor, ghi shape từng thành phần, ví dụ `$\mathbf{X}$: $(n \times d)$`. Shape trong công thức phải khớp với shape trong code của cùng bài.

**Hiển thị và kiểm tra**

- Công thức dài nằm trong `MathBlock` và cuộn ngang trong khung của nó, không làm trang tràn ngang ở 390px.
- Mọi công thức phải qua `katex.renderToString(expr, { throwOnError: true, displayMode })` với 0 lỗi.
