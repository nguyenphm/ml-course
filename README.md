# Machine Learning Engineering from Zero to Production

Khóa học machine learning bằng tiếng Việt, bắt đầu từ câu "machine learning là gì" và kết thúc bằng một dịch vụ chạy thật. Trang web tĩnh, không có backend: code Python và SQL chạy ngay trong trình duyệt, còn tiến độ, bài làm và ghi chú nằm trên máy người học.

**Học ngay:** <https://nguyenphm.github.io/ml-course/>

| Có gì | Số lượng |
|---|---|
| Bài học, chia 6 module | 106 bài. Lộ trình chính 71 bài: khoảng 96 giờ đọc và chạy code, 270 giờ nếu làm hết bài tập và bốn dự án. Thêm 35 bài đào sâu, bỏ qua được |
| Video trong bài, tiếng Việt và tiếng Anh | 592, thêm 65 khóa học trọn bộ |
| Khối code sửa và chạy được trong bài | 603 khối Python, 86 khối SQL |
| Bài tập code tự chấm (Python, thuật toán, NumPy, SQL, toán, ML, deep learning) | 394, trong đó 43 bài SQL |
| Bài toán tự chấm, có lời giải từng bước | 379 bài trong 34 bộ đề |
| Sổ tay công thức và mẫu câu SQL | 530 thẻ, 14 chương |
| Từ điển thuật ngữ | 1.017 từ |
| Mô phỏng tương tác | 7 |
| Khung code dự án tổng kết | [`capstone/`](capstone/README.md) |

Bài nào cũng mở được bằng Google Colab hoặc Jupyter từ thư mục [`notebooks/`](notebooks).

## Chạy trên máy

Cần Node.js 22.18 trở lên.

```bash
npm install
npm run dev
```

Mở `http://localhost:5173`. Khi chạy ở chế độ này có thêm trang `/#/dev/content` để xem mọi khối nội dung mà bài học dùng được.

| Lệnh | Việc |
|---|---|
| `npm run dev` | Chạy và tự tải lại khi sửa code |
| `npm run build` | Kiểm tra TypeScript rồi build ra `dist/` |
| `npm run preview` | Xem thử bản vừa build |
| `npm run typecheck` | Chỉ kiểm tra TypeScript |
| `npm run lint` | Soát lỗi hay gặp trong code bằng [oxlint](https://oxc.rs), quy tắc nằm trong `.oxlintrc.json` |
| `npm test` | Test phần tính toán, bộ chấm đáp án, bộ đọc nội dung |
| `npm run check` | Kiểm tra nội dung: cấu trúc bài, công thức, link, đáp án; chạy thật code Python, SQL và chấm lời giải của bài tập |
| `npm run check:browser` | Bấm Chạy mọi khối code trong Chromium, Python bằng Pyodide và SQL bằng SQLite, cần `npm run build` trước |
| `npm run notebooks` | Ghi lại `notebooks/*.ipynb` sau khi sửa bài học |
| `npm run verify` | Hậu kiểm đủ 5 lớp rồi ghi số liệu vào [VERIFICATION_REPORT.md](VERIFICATION_REPORT.md) |

`npm run check` cần Python có NumPy, pandas, scikit-learn, SciPy và matplotlib (cách cài: [docs/content-format.md](docs/content-format.md#kiểm-tra)). Không có Python thì dùng `npm run check -- --static`. `check:browser` và `verify` cần thêm Chromium của Playwright: `npx playwright install chromium`.

macOS và Linux:

```bash
PYTHON="$PWD/.venv/bin/python" npm run verify
```

Windows PowerShell:

```powershell
$env:PYTHON = "$PWD\.venv\Scripts\python.exe"
npm run verify
```

Sửa một chỗ thì không cần chạy lại tất cả: `npm run check -- <slug>` chỉ kiểm tra một bài, `npm run verify -- --layer 5 --only /videos` chỉ mở trang Video.

## Deploy lên GitHub Pages

1. Trên GitHub, mở **Settings → Pages**, ở mục **Source** chọn **GitHub Actions**. Chỉ cần làm một lần.
2. Push hoặc merge vào nhánh `main`. Workflow `.github/workflows/deploy.yml` build trang, đồng thời gọi `.github/workflows/check.yml` để lint, build thử và chạy lại toàn bộ code Python trong bài. Cả hai đạt thì mới deploy. Mỗi pull request cũng chạy đúng `check.yml` đó.
3. Trang có ở `https://<tài-khoản>.github.io/<tên-repo>/`.

Workflow đặt `VITE_BASE_PATH` theo tên repo. Để xem thử đúng đường dẫn đó trên máy:

```bash
VITE_BASE_PATH=/ml-course/ npm run build
VITE_BASE_PATH=/ml-course/ npm run preview
```

```powershell
$env:VITE_BASE_PATH = "/ml-course/"
npm run build
npm run preview
Remove-Item Env:VITE_BASE_PATH
```

Fork sang tài khoản khác thì đổi `REPO` và `SITE_URL` trong `src/lib/site.ts` rồi chạy `npm run notebooks`, vì notebook dùng địa chỉ đầy đủ để tải dữ liệu và ảnh.

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `src/content/` | Bài học, bài tập code, bộ đề toán, sổ tay công thức: mỗi mục một file Markdown |
| `src/data/` | Danh sách module và bài học, thứ tự bài tập, thuật ngữ, khóa học video, nguồn học thêm |
| `src/pages/` | Mỗi trang một file: trang chủ, bài học, luyện tập, notebook, công thức, video, thuật ngữ, mô phỏng, nguồn học thêm |
| `src/components/lesson/` | Các khối trong bài: công thức, code, video, quiz, lời giải |
| `src/components/practice/`, `notebook/`, `code/` | Trang làm bài tập, notebook và ô soạn code |
| `src/components/visualizers/` | Mô phỏng tương tác và `registry.ts` |
| `src/lib/content/` | Bộ đọc nội dung, dùng chung cho trang web và các script |
| `src/lib/python/`, `sql/`, `run/` | Chạy Python và SQL trong Web Worker, bộ chấm bài, phần chung của hai máy chạy |
| `src/lib/viz/`, `src/lib/math/` | Phần tính toán của mô phỏng và bộ chấm đáp án toán, kèm test |
| `public/` | Hình minh họa và dữ liệu cho các khối code ([nguồn và giấy phép](docs/content-format.md#dữ-liệu-trong-publicdata)) |
| `scripts/` | Kiểm tra nội dung, hậu kiểm, tạo notebook, vẽ hình, sinh cơ sở dữ liệu mẫu |
| `capstone/` | Khung code của dự án tổng kết: huấn luyện, API, test, Docker |

Cách viết nội dung: [docs/content-format.md](docs/content-format.md). Quy ước chung: [CLAUDE.md](CLAUDE.md). Tiến độ: [PROGRESS.md](PROGRESS.md).

Code Python chạy bằng [Pyodide](https://pyodide.org), chỉ tải từ CDN khi người học bấm Chạy hoặc bắt đầu sửa code lần đầu, và trang hiện số MB đã tải. SQL chạy bằng SQLite, qua [sql.js](https://sql.js.org), trên dữ liệu mô phỏng của một chuỗi quán cà phê; cả hai nằm sẵn trong trang, tổng cộng khoảng 1,4 MB.
