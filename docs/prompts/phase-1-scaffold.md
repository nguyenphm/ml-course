# PHASE 1: SCAFFOLD, KIẾN TRÚC & LAYOUT KHÓA HỌC ML ENGINEERING

## BỐI CẢNH & VAI TRÒ
Bạn là Senior Frontend Architect kiêm Principal ML Engineer. Chúng ta đang xây dựng web khóa học **"Machine Learning Engineering from Zero to Production"** chạy local và deploy tĩnh lên GitHub Pages.
Trong phiên này, bạn **CHỈ thực hiện Phase 1** (dựng khung dự án, layout, routing, renderer, hệ thống lưu tiến độ và file kế hoạch). Chưa viết nội dung chi tiết bài học và chưa code 7 visualizers phức tạp.

## YÊU CẦU KỸ THUẬT
1. **Khởi tạo Tech Stack:**
   - Vite + React + TypeScript + Tailwind CSS.
   - Cài sẵn thư viện: `react-router-dom` (dùng `HashRouter` để không lỗi 404 trên GitHub Pages), `lucide-react`, `katex`, `react-markdown`, `remark-gfm`, `remark-math`, `rehype-katex`, `shiki` (hoặc `prism-react-renderer`).
   - Cấu hình `vite.config.ts` đọc `base: process.env.VITE_BASE_PATH || '/'`.
   - Tạo sẵn `.github/workflows/deploy.yml` để tự động build & deploy lên GitHub Pages khi push nhánh `main`.
2. **Hệ thống giao diện (UI/UX chuẩn tài liệu kỹ thuật kiểu Stripe Docs / Distill.pub):**
   - Hỗ trợ **Dark / Light mode** (mặc định Dark mode), lưu preference vào `localStorage`.
   - Layout 3 cột trên Desktop (Sidebar lộ trình bên trái có tiến độ % từng module, Nội dung chính ở giữa tối ưu đọc dài, Table of Contents bên phải) và Drawer gọn gàng trên Mobile.
   - **Thanh tìm kiếm toàn văn (Cmd/Ctrl + K):** tìm theo tên bài học, khái niệm, tag.
   - **Hệ thống Progress & Notes (`localStorage`):** Đánh dấu hoàn thành bài học, lưu điểm quiz, ghi chú cá nhân cho từng bài, và nút **Export/Import tiến độ dạng JSON**.
3. **Các Component dùng chung cho bài học (`src/components/lesson/`):**
   - `MathBlock.tsx`: wrapper KaTeX an toàn có cuộn ngang khi công thức dài trên mobile.
   - `CodeBlock.tsx`: hiển thị Python code có nút Copy + tích hợp nút **"Run in Browser (Pyodide)"** (lazy-load Pyodide khi user bấm lần đầu, có fallback hiện expected output nếu offline).
   - `VideoEmbed.tsx`: nhúng YouTube theo ID (có cơ chế fallback hiển thị link tìm kiếm học thuật an toàn nếu video chưa gán hoặc offline).
   - `InteractiveQuiz.tsx`: component trắc nghiệm nhiều câu, bấm chọn hiện giải thích chi tiết đúng/sai cho từng đáp án và lưu điểm.
   - `CollapsibleSolution.tsx`: ẩn/hiện lời giải cho bài tập coding.
   - `VisualizerSlot.tsx`: registry ánh xạ `visualizerId` sang component tương ứng (tạm thời hiển thị placeholder card có trạng thái `pending` để Phase 2 thay thế).
4. **Dữ liệu khung khóa học & Theo dõi tiến độ:**
   - Tạo `src/data/curriculum.json` định nghĩa đầy đủ **6 Modules (Module 0 → Module 5)** với tổng **28 bài học** (id, slug, title tiếng Việt kèm thuật ngữ tiếng Anh, description, estimatedMinutes, prerequisites, `visualizerId` nếu có).
     - Module 0: Nền tảng Lập trình & Hệ sinh thái MLE (4 bài)
     - Module 1: Toán học cốt lõi cho ML từ con số 0 (6 bài)
     - Module 2: Machine Learning Cổ điển – Code from Scratch (5 bài)
     - Module 3: Deep Learning & PyTorch (5 bài)
     - Module 4: Modern AI & Transformers (4 bài)
     - Module 5: ML Engineering, MLOps & System Design (4 bài)
   - Tạo trang `/` (Home Dashboard tổng quan lộ trình), `/lesson/:slug` (Trang bài học), và `/playground` (Trang gom toàn bộ Interactive Visualizers).
   - Tạo file `PROGRESS.md` tại thư mục gốc liệt kê toàn bộ checklist của 4 Phase để theo dõi xuyên suốt dự án.
   - Tạo `README.md` ghi rõ cách chạy local và deploy GitHub Pages.

## TIÊU CHÍ HOÀN THÀNH PHASE 1 (BẮT BUỘC KIỂM TRA TRƯỚC KHI DỪNG)
- Chạy `npx tsc --noEmit` -> 0 lỗi.
- Chạy `npm run build` -> build thành công, không lỗi asset.
- Cập nhật trạng thái Phase 1 = DONE trong `PROGRESS.md`.
- Báo cáo cấu trúc thư mục đã tạo và dừng lại chờ lệnh sang Phase 2.
