# Tiến độ dự án

**Cả 5 phase: DONE.** Số liệu hậu kiểm và những phần chưa kiểm tra được: [VERIFICATION_REPORT.md](VERIFICATION_REPORT.md).

| Phase | Trạng thái | Prompt |
|---|---|---|
| 1. Scaffold, kiến trúc và layout | **DONE** | `docs/prompts/phase-1-scaffold.md` |
| 2. 7 visualizer và trang Playground | **DONE** | `docs/prompts/phase-2-visualizers.md` |
| 3. Nội dung 6 module | **DONE** **[Module 0 = DONE] [Module 1 = DONE] [Module 2 = DONE] [Module 3 = DONE] [Module 4 = DONE] [Module 5 = DONE]** | `docs/prompts/phase-3-module-content.md` |
| 4. Hậu kiểm 5 lớp | **DONE** | `docs/prompts/phase-4-verification.md` |
| 5. Nâng cấp theo nhận xét | **DONE** | không có file riêng, xem mục Phase 5 |

Chỉ đánh dấu khi tiêu chí đã chạy thật và đạt. Phần Phase 1 đến Phase 4 bên dưới ghi trạng thái lúc phase đó kết thúc, khi khóa học có 28 bài; số bài trong ngoặc đã đổi theo cách đánh số mới.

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

- [x] `LinearTransformLab.tsx` (`linear-transform`, bài 1.5)
- [x] `ProbabilityMleMapLab.tsx` (`probability-mle-map`, bài 1.14)
- [x] `OptimizerArena.tsx` (`optimizer-arena`, bài 1.10)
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

Với từng module: `npx tsc --noEmit` 0 lỗi, mọi công thức qua `katex.renderToString` 0 lỗi, mọi snippet Python đã chạy thử. Hai điều kiện sau nay kiểm tra bằng `npm run check`.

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

## Phase 5: Nâng cấp theo nhận xét

Chủ dự án nhận xét bản đầu tiên quá hàn lâm, bỏ qua phần căn bản (ML là gì, nghề ML làm gì, ngôn ngữ lập trình là gì), thiếu video, không có chỗ để gõ code, thiếu bài tập, phần toán còn sơ sài và thiếu công thức. Hai agent cũng rà soát độc lập: một agent xem giao diện, tính năng và cài đặt, một agent xem nội dung.

**Nội dung**

- [x] 22 bài mới, tổng cộng 50 bài: 8 bài nhập môn (0.1 đến 0.8), 10 bài toán, 2 bài ML cổ điển (2.4, 2.5), 2 bài dự án (2.8, 5.5)
- [x] Viết lại 28 bài cũ cho người mới bắt đầu, sửa các lỗi lý thuyết báo cáo nội dung nêu ra
- [x] 253 video trong bài, bài nào cũng có video tiếng Việt và tiếng Anh; 41 khóa học trọn bộ, 18 khóa tiếng Việt
- [x] 136 bài tập code tự chấm, chia 7 chủ đề
- [x] 20 bộ đề toán, 231 bài, có đáp án tự chấm và lời giải từng bước
- [x] Sổ tay 289 công thức, từ điển 357 thuật ngữ, 52 nguồn học thêm
- [x] `capstone/`: khung code dự án tổng kết, đã huấn luyện, test, đo tải và đóng gói Docker thật

**Tính năng**

- [x] Sửa và chạy code ngay trong bài, có hình matplotlib, bảng pandas, `input()` và nút Dừng
- [x] Trang Notebook: ô code dùng chung biến, mở và lưu `.ipynb`, thêm file dữ liệu, notebook mẫu
- [x] Trang Luyện tập, Công thức, Video, Thuật ngữ, Nguồn học thêm; tìm kiếm phủ hết các trang này
- [x] Câu quiz trả lời sai được giữ lại để ôn; thẻ ôn từ mới ở cuối bài
- [x] `notebooks/*.ipynb` để mở mọi bài bằng Google Colab hoặc Jupyter
- [x] Sửa 22 lỗi sản phẩm trong báo cáo giao diện, tính năng và cài đặt

**Kiểm tra**

- [x] `scripts/check-content.mjs` thay cho `check-lessons.mjs`: thêm bài tập, bộ đề, công thức, thuật ngữ, link giữa các trang
- [x] `npm run check:browser`: bấm Chạy mọi khối code và chấm mọi lời giải bằng Pyodide thật
- [x] `npm run verify` đạt cả 5 lớp trên bản cuối cùng
- [x] Các khối cần PyTorch, XGBoost, MLflow, ONNX Runtime: chạy riêng, khớp output

### Sửa theo hai báo cáo review

Sau Phase 5, hai agent khác xem lại toàn bộ: một agent xem sản phẩm, một agent xem nội dung. Từng lỗi trong hai báo cáo được kiểm chứng lại trước khi sửa.

- [x] Bài tập đầu khóa chỉ dùng thứ đã dạy: ba bài dời chỗ, thêm bài "Tiền xăng"; bài 0.8 giới thiệu đủ tám kỹ thuật mà bài tập đi kèm cần
- [x] Thêm lượng giác và radian (bài 1.1), kiểm định t (bài 1.15), kế thừa, `*args`, `__call__` (bài 0.9); dự án 2.8 tách xu hướng tăng giá khỏi mùa cao điểm tháng 8
- [x] Viết đủ các bước biến đổi ở những công thức từng bỏ bước, từ module 1 tới module 4; 22 lời giải chỉ có code nay có giải thích
- [x] Trắc nghiệm xáo thứ tự lựa chọn; viết lại 104 câu mà nhìn độ dài là đoán được đáp án
- [x] Lần chạy Python đầu hiện số MB đã tải, và khối đầu tiên chỉ cần 6 MB thay vì 27 MB
- [x] Bộ chấm chấm đủ mọi test khi bài làm trả về sai kiểu; toán tự chấm phân biệt chưa điền, viết chưa đọc được và sai
- [x] Bài dài mở nhẹ hơn, menu gọn ở màn hình vừa, phóng to hình, hoàn tác sau khi khôi phục code, bộ lọc nhớ trong địa chỉ, hình trong file `.ipynb` tải về
- [x] `npm run lint`; đẩy lên `main` phải qua đủ kiểm tra của pull request rồi mới deploy

### Thêm nhóm bài SQL

Chủ dự án hỏi SQL đâu. Trước đó SQL chỉ được nhắc tên ở vài bài, không có chỗ nào dạy.

- [x] 7 bài ở cuối Module 0 (0.13 đến 0.19), từ "cơ sở dữ liệu là gì" tới dựng dữ liệu huấn luyện không nhìn trộm tương lai; 33 video, trong đó 19 video tiếng Việt
- [x] Chạy SQL ngay trong trang bằng SQLite, lỗi được giải thích bằng tiếng Việt, mỗi lần chạy là một bản sao mới của dữ liệu
- [x] Cơ sở dữ liệu mẫu: chuỗi quán cà phê, 6 bảng, gần 6.000 đơn hàng mô phỏng, do `scripts/data/make_quan_ca_phe.py` sinh ra
- [x] 43 bài tập SQL tự chấm (13 dễ, 21 vừa, 9 khó); bộ chấm chỉ ra đúng hàng bị lệch và nhận ra các cách làm sai hay gặp
- [x] Sổ tay 41 mẫu câu SQL bấm chạy được, 48 thuật ngữ, 8 khóa video trọn bộ, 9 trang luyện thêm, một notebook mẫu
- [x] Các bài cũ nhắc tới SQL nay có link sang nhóm bài mới

### Lấp phần còn thiếu và còn mỏng

Chủ dự án yêu cầu tự rà cả khóa, chỗ nào thiếu hay còn sơ sài thì bổ sung hết.

- [x] 49 bài mới, tổng cộng 106 bài: 6 bài ở Module 0, 6 ở Module 1, 11 ở Module 2, 8 ở Module 3, 10 ở Module 4, 8 ở Module 5
- [x] Tách lộ trình chính 71 bài và 35 bài đào sâu; trang chủ, cuối bài và bài 0.2 đều chỉ rõ bài nào bỏ qua được
- [x] Viết sâu thêm các bài cũ: toán phổ thông, đại số tuyến tính, giải tích, xác suất, thống kê, lý thuyết thông tin, cây quyết định, CNN, RNN, PyTorch, LLM, vận hành
- [x] Hai dự án mới có code chạy thật: phân loại ảnh thú cưng (3.13) và trợ lý trả lời theo tài liệu (4.14)
- [x] 214 bài tập code mới, tổng cộng 394; 14 bộ đề mới với 147 bài toán, tổng cộng 34 bộ và 379 bài
- [x] 200 thẻ công thức mới, tổng cộng 530; 595 thuật ngữ mới, tổng cộng 1.017
- [x] 304 video mới trong bài, tổng cộng 592; thêm 16 khóa video trọn bộ và 10 nguồn đọc
- [x] Dữ liệu và hình minh họa đều có script dựng lại trong `scripts/`, nguồn gốc và giấy phép ghi trong `docs/`
- [x] Hậu kiểm trong trình duyệt thật, notebook, ba loại CPU và 5 lớp tự động: xem [VERIFICATION_REPORT.md](VERIFICATION_REPORT.md)
