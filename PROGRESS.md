# Tiến độ dự án

**Toàn dự án: COMPLETE.** Số liệu hậu kiểm và những phần chưa kiểm tra được: [VERIFICATION_REPORT.md](VERIFICATION_REPORT.md).

| Phase | Trạng thái | Prompt |
|---|---|---|
| 1. Scaffold, kiến trúc và layout | **DONE** | `docs/prompts/phase-1-scaffold.md` |
| 2. 7 visualizer và trang Playground | **DONE** | `docs/prompts/phase-2-visualizers.md` |
| 3. Nội dung 6 module | **DONE** **[Module 0 = DONE] [Module 1 = DONE] [Module 2 = DONE] [Module 3 = DONE] [Module 4 = DONE] [Module 5 = DONE]** | `docs/prompts/phase-3-module-content.md` |
| 4. Hậu kiểm 5 lớp | **DONE** | `docs/prompts/phase-4-verification.md` |

Chỉ đánh dấu khi tiêu chí đã chạy thật và đạt.

## Phase 1: Scaffold, kiến trúc và layout

- [x] Vite, React, TypeScript, Tailwind CSS; `base` đọc từ `VITE_BASE_PATH`
- [x] `HashRouter` với các route `/`, `/lesson/:slug`, `/playground`
- [x] Dark mode mặc định, light mode, lưu lựa chọn
- [x] Layout 3 cột trên desktop, drawer trên mobile, % tiến độ từng module
- [x] Tìm kiếm Ctrl/Cmd + K theo tên bài, khái niệm, tag và nội dung bài
- [x] Đánh dấu hoàn thành, điểm quiz, ghi chú, xuất và nhập JSON
- [x] `MathBlock`, `CodeBlock`, `VideoEmbed`, `InteractiveQuiz`, `CollapsibleSolution`, `VisualizerSlot`
- [x] `src/data/curriculum.json`: 6 module, 28 bài
- [x] `.github/workflows/deploy.yml`
- [x] `README.md`, `PROGRESS.md`, `docs/content-format.md`
- [x] `npx tsc --noEmit`: 0 lỗi
- [x] `npm run build`: thành công với base `/` và `/ml-course/`

## Phase 2: 7 visualizer và trang Playground

Mỗi visualizer là một file trong `src/components/visualizers/`, gắn vào `component` của mục tương ứng trong `registry.ts`. Phần tính toán tách riêng trong `src/lib/viz/`, control và biểu đồ dùng chung nằm trong `src/components/visualizers/kit/`.

- [x] `LinearTransformLab.tsx` (`linear-transform`, bài 1.2)
- [x] `ProbabilityMleMapLab.tsx` (`probability-mle-map`, bài 1.5)
- [x] `OptimizerArena.tsx` (`optimizer-arena`, bài 1.6)
- [x] `DecisionBoundarySandbox.tsx` (`decision-boundary`, bài 2.3)
- [x] `BackpropStepper.tsx` (`backprop-stepper`, bài 3.1)
- [x] `SelfAttentionLab.tsx` (`self-attention`, bài 4.1)
- [x] `ServingMemoryCalc.tsx` (`serving-memory`, bài 5.3)
- [x] Mọi visualizer: 60fps, sắc nét trên màn Retina, dark và light, 390px và 1440px, có preset và chú thích theo thời gian thực
- [x] `/playground` chọn từng visualizer, địa chỉ dạng `/playground?id=optimizer-arena`
- [x] `npx tsc --noEmit` và `npm run build`: 0 lỗi
- [x] `npm test`: phần tính toán trong `src/lib/viz/` khớp công thức và sai phân

## Phase 3: Nội dung

Cách viết: `docs/content-format.md`. Mỗi bài đủ 6 phần, tối thiểu 1.000–1.500 từ.

- [x] Module 0: Nền tảng Lập trình & Hệ sinh thái MLE (4 bài) **DONE**
- [x] Module 1: Toán học cốt lõi cho ML từ con số 0 (6 bài) **DONE**
- [x] Module 2: Machine Learning Cổ điển – Code from Scratch (5 bài) **DONE**
- [x] Module 3: Deep Learning & PyTorch (5 bài) **DONE**
- [x] Module 4: Modern AI & Transformers (4 bài) **DONE**
- [x] Module 5: ML Engineering, MLOps & System Design (4 bài) **DONE**

Với từng module: `npx tsc --noEmit` 0 lỗi, mọi công thức qua `katex.renderToString` 0 lỗi, mọi snippet Python đã chạy thử. Hai điều kiện sau kiểm tra bằng `npm run check:lessons`.

Khối `no-run` dùng PyTorch và XGBoost trong Module 1, 2, 3 và 4 đã chạy riêng bằng PyTorch 2.15.0 (CPU) và XGBoost 3.4.2, khớp output. Khối `no-run` của Module 5 đã chạy riêng bằng MLflow 3.19.0, PyTorch 2.15.0, ONNX Runtime 1.32.0 và FastAPI 0.168.4; phần DVC chạy bằng DVC 3.67.1. Phase 4 đã build và chạy thật `Dockerfile` (bài 5.3). Workflow CI mẫu (bài 5.2) mới qua `actionlint`, chưa chạy trên GitHub.

Video: xem số liệu trong [VERIFICATION_REPORT.md](VERIFICATION_REPORT.md). `youtubeId` chỉ có ở video đã được oEmbed trả về 200; các video còn lại dùng `searchQuery`.

## Phase 4: Hậu kiểm

- [x] `scripts/verify-all.mjs` và lệnh `npm run verify`
- [x] Lớp 1: build, type safety, base path của GitHub Pages
- [x] Lớp 2: nội dung và công thức KaTeX
- [x] Lớp 3: code Python và đối soát 6 công thức trọng yếu
- [x] Lớp 4: link nội bộ và video
- [x] Lớp 5: Playwright trên mọi route, desktop và mobile
- [x] `VERIFICATION_REPORT.md`
