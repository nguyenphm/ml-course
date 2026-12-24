@AGENTS.md

# Machine Learning Engineering from Zero to Production

Web khóa học ML bằng tiếng Việt, chạy local và deploy tĩnh lên GitHub Pages. 6 module, 28 bài học, 7 visualizer tương tác. File này ghi các quy ước cố định; quy trình làm việc theo phase nằm trong `AGENTS.md`.

## Tech stack

| Phần | Lựa chọn | Ghi chú |
|---|---|---|
| Build | Vite + React + TypeScript | `base: process.env.VITE_BASE_PATH \|\| '/'` trong `vite.config.ts` |
| Style | Tailwind CSS | Màu, khoảng cách, font khai báo thành token, không viết hex rải rác trong component |
| Routing | `react-router-dom`, dùng `HashRouter` | Tránh lỗi 404 trên GitHub Pages |
| Icon | `lucide-react` | Không dùng emoji làm icon |
| Markdown | `react-markdown` + `remark-gfm` + `remark-math` + `rehype-katex` | |
| Toán | `katex` | Xem quy chuẩn KaTeX bên dưới |
| Tô màu code | `shiki` | Đóng gói sẵn 6 ngôn ngữ trong `src/lib/highlight.ts`, tải khi có khối code đầu tiên |
| Chạy Python | Pyodide | Chạy trong Web Worker, chỉ tải khi người học bấm Chạy lần đầu; offline thì hiện `expectedOutput` |
| Lưu trữ | `localStorage` | Theme, tiến độ, điểm quiz, ghi chú; có Export/Import JSON |
| Deploy | GitHub Actions, `.github/workflows/deploy.yml` | Đặt `VITE_BASE_PATH=/<tên-repo>/` khi build |

Không có backend. Asset tĩnh phải đi qua `import` hoặc `import.meta.env.BASE_URL`, không viết cứng `/assets/...`.

## Cấu trúc chính

- `src/data/curriculum.json`: nguồn duy nhất cho module, bài học, slug, prerequisites, `visualizerId`.
- `src/content/lessons/<slug>.md`: nội dung bài học. Cú pháp các khối (code, quiz, video, visualizer, lời giải): `docs/content-format.md`.
- `src/components/lesson/`: `MathBlock`, `CodeBlock`, `VideoEmbed`, `InteractiveQuiz`, `CollapsibleSolution`, `VisualizerSlot`.
- `src/components/visualizers/`: 7 visualizer (Phase 2), khai báo trong `registry.ts`; `kit/` là control và biểu đồ dùng chung.
- `src/lib/viz/`: phần tính toán của visualizer, tách khỏi giao diện để `npm test` kiểm tra được.
- `src/styles/index.css`: token màu cho dark và light, font, style thân bài. Màu `--m0`…`--m5` chỉ dùng để chỉ module.
- Route: `/`, `/lesson/:slug`, `/playground`. `HashRouter` đã dùng phần sau `#`, nên link tới một mục trong trang viết là `?muc=<id>`.
- `PROGRESS.md`: trạng thái 4 phase.
- `docs/prompts/`: prompt gốc của từng phase.

| Module | Chủ đề | Số bài |
|---|---|---|
| 0 | Nền tảng Lập trình & Hệ sinh thái MLE | 4 |
| 1 | Toán học cốt lõi cho ML từ con số 0 | 6 |
| 2 | Machine Learning Cổ điển – Code from Scratch | 5 |
| 3 | Deep Learning & PyTorch | 5 |
| 4 | Modern AI & Transformers | 4 |
| 5 | ML Engineering, MLOps & System Design | 4 |

## Cấu trúc bài học: đủ 6 phần, đúng thứ tự

1. **Trực giác (Intuition):** bài toán thực tế đặt vấn đề trước khi vào công thức.
2. **Toán học chặt chẽ (Mathematical Foundation):** giải thích từng ký hiệu và shape của mọi vector, ma trận, tensor.
3. **Trực quan hóa & Tài liệu Video:** gắn `visualizerId` nếu bài có visualizer, kèm mục "Thử làm gì với visualizer này?" (2–3 thí nghiệm). Có mục video tham khảo.
4. **Code thực hành (`CodeBlock`):** NumPy thuần từ đầu trước, sau đó đối chiếu PyTorch/scikit-learn. Đủ `import`, type hint, chú thích từng dòng, `expectedOutput` lấy từ lần chạy thật.
5. **Bẫy thường gặp trong Production (Production Pitfalls):** ít nhất 2 lỗi thực chiến cụ thể.
6. **Kiểm tra hiểu bài:** `InteractiveQuiz` với ít nhất 3 câu tư duy/chẩn đoán, giải thích cả đáp án đúng lẫn từng đáp án nhiễu; 1 bài coding ngắn có lời giải trong `CollapsibleSolution`.

Tiêu chuẩn nội dung:

- Tiếng Việt mạch lạc, giữ thuật ngữ tiếng Anh và giải thích ở lần xuất hiện đầu.
- Tối thiểu 1.000–1.500 từ mỗi bài. Phase 4 chỉ chặn dưới 800 từ, nhưng 800 không phải mục tiêu.
- Không để lại `TODO`, `TBD`, `Coming soon`, `Lorem ipsum` hay đoạn "tự hoàn thiện".
- Không điền YouTube ID theo trí nhớ. Chỉ dùng ID đã trả về 200 từ `https://www.youtube.com/oembed`; không kiểm tra được thì dùng `searchQuery` của `VideoEmbed`.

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

`n` là số mẫu, `d` là số đặc trưng, trừ khi bài nói rõ khác.

**Shape:** sau mỗi công thức có vector, ma trận hoặc tensor, ghi shape từng thành phần, ví dụ `$\mathbf{X}$: $(n \times d)$`. Shape trong công thức phải khớp với shape trong code của cùng bài.

**Hiển thị và kiểm tra**

- Công thức dài nằm trong `MathBlock` và cuộn ngang trong khung của nó, không làm trang tràn ngang ở 390px.
- Mọi công thức phải qua `katex.renderToString(expr, { throwOnError: true, displayMode })` với 0 lỗi.
