# Machine Learning Engineering from Zero to Production

Khóa học Machine Learning Engineering bằng tiếng Việt: 6 module, 28 bài học, đi từ Python và toán nền tảng tới Transformer và MLOps. Trang web tĩnh, không có backend; tiến độ, điểm quiz và ghi chú nằm trong trình duyệt của người học.

Trạng thái từng phần: [PROGRESS.md](PROGRESS.md).

## Chạy trên máy

Cần Node.js 22.12 trở lên.

```bash
npm install
npm run dev
```

Mở `http://localhost:5173`. Khi chạy ở chế độ này có thêm trang `/#/dev/content` để xem mọi khối nội dung mà bài học dùng được.

| Lệnh | Việc |
|---|---|
| `npm run dev` | Chạy và tự tải lại khi sửa code |
| `npm run typecheck` | Kiểm tra TypeScript |
| `npm test` | Kiểm tra phần tính toán của các mô phỏng |
| `npm run check:lessons` | Kiểm tra bài học: đủ 6 phần, quiz, KaTeX, link, chạy thật code Python |
| `npm run verify` | Hậu kiểm 5 lớp, gồm cả các lệnh trên và Playwright |
| `npm run build` | Kiểm tra TypeScript rồi build ra `dist/` |
| `npm run preview` | Xem thử bản vừa build |

`npm run verify` cần thêm Python có NumPy, pandas, scikit-learn, SciPy, matplotlib (cách cài: [docs/content-format.md](docs/content-format.md)) và Chromium của Playwright:

```bash
npx playwright install chromium
PYTHON=/tmp/lesson-env/bin/python npm run verify
```

Kết quả lần chạy gần nhất: [VERIFICATION_REPORT.md](VERIFICATION_REPORT.md).

## Deploy lên GitHub Pages

1. Trên GitHub, mở **Settings → Pages**, ở mục **Source** chọn **GitHub Actions**. Chỉ cần làm một lần.
2. Push hoặc merge vào nhánh `main`. Workflow `.github/workflows/deploy.yml` tự build và deploy.
3. Trang có ở `https://<tài-khoản>.github.io/<tên-repo>/`.

Workflow đặt `VITE_BASE_PATH` theo tên repo. Để xem thử đúng đường dẫn đó trên máy:

```bash
VITE_BASE_PATH=/ml-course/ npm run build
VITE_BASE_PATH=/ml-course/ npm run preview
```

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `src/data/curriculum.json` | Module, bài học, slug, bài cần học trước |
| `src/content/lessons/` | Nội dung bài học, mỗi bài một file Markdown |
| `src/components/lesson/` | Khối dùng trong bài: công thức, code, video, quiz, lời giải |
| `src/components/visualizers/` | Mô phỏng tương tác và `registry.ts` |
| `src/lib/viz/` | Phần tính toán của các mô phỏng, kèm test |
| `src/components/layout/` | Header, sidebar, tìm kiếm, mục lục, xuất và nhập tiến độ |
| `src/pages/` | Trang chủ, bài học, playground |
| `src/lib/` | Tiến độ, tìm kiếm, theme, chạy Python, tô màu code |
| `docs/content-format.md` | Cách viết nội dung bài học |

Code Python trong bài chạy bằng [Pyodide](https://pyodide.org), chỉ tải từ CDN khi người học bấm Chạy lần đầu.
