# PHASE 4: QUY TRÌNH HẬU KIỂM 5 LỚP & CHỨNG NHẬN HOÀN THÀNH

## BỐI CẢNH
Đọc `PROGRESS.md` và toàn bộ cấu trúc mã nguồn. Toàn bộ 6 Modules và 7 Visualizers đã được xây dựng xong.
Nhiệm vụ duy nhất của bạn trong phiên này là đóng vai **QA & Release Engineer khó tính**: viết bộ công cụ kiểm định tự động, chạy đủ **5 lớp hậu kiểm**, **tự động sửa tận gốc mọi lỗi phát hiện được**, rồi chạy lại cho đến khi 100% tiêu chí đạt **PASS**.

## YÊU CẦU TẠO SCRIPT KIỂM ĐỊNH (`scripts/verify-all.mjs`)
Tạo script có thể chạy bằng lệnh `npm run verify` thực hiện đủ 5 lớp sau:

### Lớp 1: Build, Type Safety & GitHub Pages Compatibility
- Chạy `npx tsc --noEmit` (bắt buộc 0 lỗi).
- Chạy `npm run build` với cấu hình mặc định (`/`) VÀ chạy lại với `VITE_BASE_PATH=/ml-course/` để kiểm tra không có đường dẫn tĩnh (absolute `/assets/...`) bị gãy khi deploy lên GitHub Pages subpath.

### Lớp 2: Kiểm định Nội dung & Toán học KaTeX (Content Integrity Audit)
- Quét toàn bộ file nội dung bài học của cả 6 Modules:
  - Báo FAIL nếu tìm thấy bất kỳ chuỗi placeholder nào: `TODO`, `TBD`, `Coming soon`, `Lorem ipsum`, `placeholder`, `add more here`.
  - Xác nhận đủ 100% bài học trong `curriculum.json` có file nội dung tương ứng, đạt tối thiểu 800 từ, đủ 6 mục bắt buộc và >= 3 câu quiz có giải thích chi tiết.
  - Trích xuất **toàn bộ** biểu thức toán `$ ... $` và `$$ ... $$`, chạy qua `katex.renderToString(expr, { throwOnError: true, displayMode })` -> bắt buộc **0 lỗi render**.

### Lớp 3: Kiểm tra Code Python & Đối soát Công thức cốt lõi
- Trích xuất các khối code Python thuần / NumPy trong các bài học và chạy kiểm thử cú pháp (`python3 -m py_compile` và thực thi các snippet độc lập nếu môi trường có Python + NumPy) -> sửa ngay mọi lỗi `SyntaxError`, `NameError`, `Shape mismatch`.
- Tự thực hiện kiểm toán thủ công (và ghi kết quả đối soát vào báo cáo) cho 6 công thức trọng yếu: Gradient Descent + Adam update rule, Backpropagation Chain Rule, Binary/Categorical Cross-Entropy + LogSumExp, Định lý Bayes / MAP, Scaled Dot-Product Attention, và công thức tính KV-Cache memory.

### Lớp 4: Kiểm tra Link nội bộ & Video Embed
- Kiểm tra toàn bộ link nội bộ giữa các bài học / playground -> 0 broken routes.
- Với mọi YouTube Video ID tồn tại trong dữ liệu: gọi API `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<ID>&format=json` (nếu có mạng). Bất kỳ ID nào trả về non-200 phải được thay bằng ID hợp lệ đã verify hoặc chuyển sang fallback search query an toàn.

### Lớp 5: Kiểm thử E2E bằng Headless Browser (Playwright)
- Khởi chạy `vite preview` trong nền và chạy script Playwright kiểm thử thực tế:
  - Truy cập `/`, `/playground`, và toàn bộ các trang `/lesson/:slug` -> xác nhận **0 `console.error`** và **0 `pageerror`**.
  - Kiểm thử tương tác cả **7 Visualizers** trên `/playground`: kéo slider / bấm nút Play / click vào canvas và xác nhận không crash, state có thay đổi.
  - Kiểm tra layout ở 2 viewport: Desktop (`1440x900`) và Mobile (`390x844`) -> xác nhận `document.documentElement.scrollWidth <= window.innerWidth + 2` trên mọi trang (không bị tràn ngang bởi công thức KaTeX hoặc bảng).

## QUY TẮC XỬ LÝ LỖI & BÁO CÁO ĐẦU RA
- Nếu bất kỳ lớp nào FAIL -> tự sửa code/nội dung, sau đó chạy lại `npm run verify` cho đến khi toàn bộ 5 lớp đều **PASS**.
- Xuất kết quả thực tế (kèm số liệu đếm được: tổng số bài học, số công thức KaTeX đã kiểm tra, số snippet Python đã test, số route Playwright đã duyệt) ra file **`VERIFICATION_REPORT.md`**.
- Cập nhật `PROGRESS.md` đánh dấu toàn dự án = COMPLETE.
- Trả lời cuối cùng gồm:
  1. Bảng tổng hợp kết quả 5 lớp hậu kiểm (Pass/Fail + số liệu thật từ log).
  2. Danh sách các lỗi đã phát hiện và tự sửa trong quá trình hậu kiểm.
  3. Lệnh chạy local ngay lập tức và hướng dẫn bật GitHub Pages trong 3 bước.
